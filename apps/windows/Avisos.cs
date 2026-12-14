// Calex Avisos: gestor de notificaciones para Windows 10 y 11 (solo PC).
// Lee las notificaciones de Windows con la API oficial UserNotificationListener y las muestra con desenfoque y animación elástica.
// Todo queda en la computadora: no envía ni guarda nada.   Ctrl+Espacio abre y cierra el centro con todas.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Runtime.InteropServices.WindowsRuntime;
using System.Threading;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;
using System.Windows.Interop;
using System.Windows.Media;
using System.Windows.Media.Animation;
using System.Windows.Media.Imaging;
using System.Windows.Threading;
using Microsoft.Win32;
using Windows.UI.Notifications;
using Windows.UI.Notifications.Management;
using WinForms = System.Windows.Forms;
#if !EN_CALEX
[assembly: AssemblyTitle("Calex Avisos")]
[assembly: AssemblyProduct("Calex Avisos")]
[assembly: AssemblyVersion("1.0.0.0")]
#endif

class Aviso
{
  public uint Id; public string App = "", Aumid = "", Titulo = "", Texto = ""; public DateTime Hora = DateTime.Now; public ImageSource Logo;
}

static class Nativo
{
  [StructLayout(LayoutKind.Sequential)] struct Accent { public int State, Flags; public uint Color; public int Anim; }
  [StructLayout(LayoutKind.Sequential)] struct Data { public int Attr; public IntPtr Ptr; public int Size; }
  [StructLayout(LayoutKind.Sequential)] struct SIZE { public int cx, cy; }
  [DllImport("user32.dll")] static extern int SetWindowCompositionAttribute(IntPtr h, ref Data d);
  [DllImport("dwmapi.dll")] static extern int DwmSetWindowAttribute(IntPtr h, int a, ref int v, int s);
  [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr h, IntPtr after, int x, int y, int cx, int cy, uint flags);
  [DllImport("user32.dll")] public static extern bool RegisterHotKey(IntPtr h, int id, uint mod, uint vk);
  [DllImport("user32.dll")] public static extern int GetWindowLong(IntPtr h, int i);
  [DllImport("user32.dll")] public static extern int SetWindowLong(IntPtr h, int i, int v);
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int c);
  [DllImport("gdi32.dll")] static extern bool DeleteObject(IntPtr o);
  [ComImport, Guid("bcc18b79-ba16-442f-80c4-8a59c30c463b"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
  interface IShellItemImageFactory { [PreserveSig] int GetImage(SIZE size, int flags, out IntPtr hbm); }
  [DllImport("shell32.dll", CharSet = CharSet.Unicode, PreserveSig = false)] static extern void SHCreateItemFromParsingName(string path, IntPtr ctx, [MarshalAs(UnmanagedType.LPStruct)] Guid iid, [MarshalAs(UnmanagedType.Interface)] out IShellItemImageFactory item);

  [DllImport("gdi32.dll")] static extern int GetDeviceCaps(IntPtr dc, int i);
  [DllImport("user32.dll")] static extern IntPtr GetDC(IntPtr h);
  [DllImport("user32.dll")] static extern int ReleaseDC(IntPtr h, IntPtr dc);
  public static int Hz() { IntPtr d = GetDC(IntPtr.Zero); int v = GetDeviceCaps(d, 116); ReleaseDC(IntPtr.Zero, d); return v >= 30 && v <= 500 ? v : 60; }
  // ícono de la aplicación según el menú Inicio
  public static ImageSource Icono(string aumid)
  {
    try
    {
      IShellItemImageFactory f; SHCreateItemFromParsingName("shell:AppsFolder\\" + aumid, IntPtr.Zero, typeof(IShellItemImageFactory).GUID, out f);
      SIZE s = new SIZE(); s.cx = s.cy = 96; IntPtr hbm; if (f.GetImage(s, 0, out hbm) != 0) return null;
      try { BitmapSource b = Imaging.CreateBitmapSourceFromHBitmap(hbm, IntPtr.Zero, Int32Rect.Empty, BitmapSizeOptions.FromEmptyOptions()); b.Freeze(); return b; }
      finally { DeleteObject(hbm); }
    }
    catch { return null; }
  }
}

// los cuatro diseños de Calex aplicados a las notificaciones
static class Estilo
{
  public static readonly string[] Claves = { "ios", "material", "atelier", "clasica" };
  public static readonly string[] Nombres = { "iOS", "Material 3 Expressive", "Atelier", "Clásica" };
  public static string Actual
  {
    get { using (RegistryKey k = Registry.CurrentUser.OpenSubKey(@"Software\Calex")) { string v = k == null ? null : k.GetValue("Estilo") as string; return Array.IndexOf(Claves, v) >= 0 ? v : "ios"; } }
    set { using (RegistryKey k = Registry.CurrentUser.CreateSubKey(@"Software\Calex")) k.SetValue("Estilo", value); }
  }
  static string e; static string E { get { return e ?? (e = Actual); } }
  public static void Releer() { e = null; }
  static T V<T>(T ios, T material, T atelier, T clasica) { return E == "material" ? material : E == "atelier" ? atelier : E == "clasica" ? clasica : ios; }
  static Color C(byte a, byte r, byte g, byte b) { return Color.FromArgb(a, r, g, b); }
  public static FontFamily Letra { get { return new FontFamily(V("Segoe UI Variable Text, Segoe UI", "Google Sans, Roboto, Segoe UI Variable Display, Segoe UI", "Palatino Linotype, Georgia", "Segoe UI")); } }
  public static double Radio(double r) { return V(r, r * 1.15, Math.Min(r, 3), Math.Min(r, 18)); }
  public static Color Arriba { get { return V(C(174, 62, 62, 74), C(250, 54, 44, 74), C(252, 24, 22, 18), C(150, 40, 66, 120)); } }
  public static Color Abajo { get { return V(C(212, 24, 24, 30), C(250, 30, 24, 44), C(252, 16, 15, 12), C(205, 14, 22, 48)); } }
  public static Color Sombra { get { return V(C(255, 28, 28, 34), C(255, 40, 32, 58), C(255, 20, 18, 14), C(255, 18, 28, 56)); } }
  public static Brush Borde
  {
    get
    {
      if (E == "material") return Brushes.Transparent; if (E == "atelier") return UI.B(70, 236, 230, 214);
      LinearGradientBrush b = new LinearGradientBrush { StartPoint = new Point(0, 0), EndPoint = new Point(.6, 1) }; b.GradientStops.Add(new GradientStop(C(120, 255, 255, 255), 0)); b.GradientStops.Add(new GradientStop(C(22, 255, 255, 255), .45)); b.GradientStops.Add(new GradientStop(C(55, 255, 255, 255), 1)); return b;
    }
  }
  public static Brush Tarjeta(bool encima) { byte m = (byte)(encima ? 22 : 0); return V(UI.B((byte)(30 + m), 255, 255, 255), UI.B(255, (byte)(74 + m), (byte)(62 + m), (byte)(100 + m)), UI.B(m, 236, 230, 214), UI.B((byte)(34 + m), 120, 170, 255)); }
  public static Thickness TarjetaLinea { get { return V(new Thickness(1), new Thickness(0), new Thickness(0, 0, 0, 1), new Thickness(1)); } }
  public static Brush TarjetaBorde { get { return V(UI.B(34, 255, 255, 255), Brushes.Transparent, UI.B(60, 236, 230, 214), UI.B(70, 150, 190, 255)); } }
  public static CornerRadius TarjetaRadio { get { return V(new CornerRadius(28), new CornerRadius(32, 14, 32, 14), new CornerRadius(0), new CornerRadius(16)); } }
  public static double LogoRadio(double lado) { return V(lado * .3, lado * .5, 0, lado * .22); }
  public static Brush Relleno { get { return V<Brush>(Degradado(C(255, 91, 140, 255), C(255, 122, 82, 220)), UI.B(255, 150, 112, 220), UI.B(255, 156, 130, 77), Degradado(C(255, 60, 160, 255), C(255, 40, 90, 200))); } }
  static Brush Degradado(Color a, Color b) { return new LinearGradientBrush(a, b, 45); }
}

static class UI
{
  public static FontFamily Letra { get { return Estilo.Letra; } }
  public static Brush B(byte a, byte r, byte g, byte b) { SolidColorBrush x = new SolidColorBrush(Color.FromArgb(a, r, g, b)); x.Freeze(); return x; }
  public static TextBlock T(string t, double s, Brush c, FontWeight p) { TextBlock x = new TextBlock(); x.Text = t; x.FontSize = s; x.Foreground = c; x.FontWeight = p; x.FontFamily = Letra; x.TextTrimming = TextTrimming.CharacterEllipsis; return x; }
  public static FrameworkElement Logo(Aviso a, double lado)
  {
    Border b = new Border(); b.Width = b.Height = lado; b.CornerRadius = new CornerRadius(Estilo.LogoRadio(lado)); b.VerticalAlignment = VerticalAlignment.Center;
    if (a.Logo != null) { ImageBrush i = new ImageBrush(a.Logo); i.Stretch = Stretch.Uniform; b.Background = i; }
    else
    {
      b.Background = Estilo.Relleno;
      TextBlock l = T(a.App.Length > 0 ? a.App.Substring(0, 1).ToUpper() : "C", lado * .46, Brushes.White, FontWeights.SemiBold); l.HorizontalAlignment = HorizontalAlignment.Center; l.VerticalAlignment = VerticalAlignment.Center; b.Child = l;
    }
    return b;
  }
  public static string Hace(DateTime h) { TimeSpan s = DateTime.Now - h; return s.TotalMinutes < 1 ? "ahora" : s.TotalHours < 1 ? "hace " + (int)s.TotalMinutes + " min" : s.TotalDays < 1 ? "hace " + (int)s.TotalHours + " h" : h.ToString("d/M HH:mm"); }
  public static Grid Contenido(Aviso a, int lineas)
  {
    Grid g = new Grid();
    g.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto }); g.ColumnDefinitions.Add(new ColumnDefinition());
    g.Children.Add(Logo(a, 44));
    StackPanel s = new StackPanel(); s.Margin = new Thickness(14, 0, 0, 0); s.VerticalAlignment = VerticalAlignment.Center; Grid.SetColumn(s, 1); g.Children.Add(s);
    DockPanel d = new DockPanel(); TextBlock h = T(Hace(a.Hora), 11.5, B(150, 255, 255, 255), FontWeights.Normal); DockPanel.SetDock(h, Dock.Right); h.Margin = new Thickness(8, 0, 0, 0); d.Children.Add(h);
    d.Children.Add(T(a.App, 11.5, B(170, 255, 255, 255), FontWeights.SemiBold)); s.Children.Add(d);
    if (a.Titulo.Length > 0) { TextBlock t = T(a.Titulo, 14, Brushes.White, FontWeights.SemiBold); t.Margin = new Thickness(0, 2, 0, 0); s.Children.Add(t); }
    if (a.Texto.Length > 0) { TextBlock x = T(a.Texto, 13, B(215, 255, 255, 255), FontWeights.Normal); x.TextWrapping = TextWrapping.Wrap; x.LineHeight = 18; x.MaxHeight = 18 * lineas; s.Children.Add(x); }
    return g;
  }
  public static void Gelatina(FrameworkElement e, double desde)
  {
    ScaleTransform s = new ScaleTransform(1, 1); e.RenderTransform = s; e.RenderTransformOrigin = new Point(.5, .5);
    ElasticEase x = new ElasticEase { Oscillations = 3, Springiness = 4 }, y = new ElasticEase { Oscillations = 4, Springiness = 4 };
    s.BeginAnimation(ScaleTransform.ScaleXProperty, new DoubleAnimation(desde, 1, TimeSpan.FromMilliseconds(850)) { EasingFunction = x });
    s.BeginAnimation(ScaleTransform.ScaleYProperty, new DoubleAnimation(2 - desde, 1, TimeSpan.FromMilliseconds(950)) { EasingFunction = y });
  }
  public static void Abrir(Aviso a) { AbrirApp.Ir(a); }
}

// abre la app de la notificación: activación oficial por AUMID, si no, explorer, si no, la ventana abierta y al final el centro nativo de Windows
[ComImport, Guid("2e941141-7f97-4756-ba1d-9decde894a3d"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IActivador
{
  [PreserveSig] int ActivateApplication([MarshalAs(UnmanagedType.LPWStr)] string appUserModelId, [MarshalAs(UnmanagedType.LPWStr)] string argumentos, uint opciones, out uint proceso);
  [PreserveSig] int ActivateForFile([MarshalAs(UnmanagedType.LPWStr)] string appUserModelId, IntPtr items, [MarshalAs(UnmanagedType.LPWStr)] string verbo, out uint proceso);
  [PreserveSig] int ActivateForProtocol([MarshalAs(UnmanagedType.LPWStr)] string appUserModelId, IntPtr items, out uint proceso);
}
[ComImport, Guid("45BA127D-10A8-46EA-8AB7-56EA9078943C")]
class ActivadorWindows { }

static class AbrirApp
{
  public static bool Ir(Aviso a)
  {
    string id = a.Aumid ?? "";
    if (id.Length > 0 && id.IndexOf('"') < 0)
    {
      try { IActivador m = (IActivador)new ActivadorWindows(); uint p; if (m.ActivateApplication(id, null, 0, out p) == 0) return true; } catch { }
      try { Process.Start("explorer.exe", "shell:AppsFolder\\" + id); return true; } catch { }
    }
    if (Ventana(a.App)) return true;
    try { Process.Start("explorer.exe", "ms-actioncenter:"); return true; } catch { }
    return false;
  }
  // trae al frente una ventana de esa app si ya está abierta
  static bool Ventana(string app)
  {
    string x = Llano(app); if (x.Length < 3) return false;
    foreach (Process p in Process.GetProcesses())
    {
      try
      {
        if (p.MainWindowHandle == IntPtr.Zero) continue;
        string n = Llano(p.ProcessName), t = Llano(p.MainWindowTitle);
        if ((n.Length >= 3 && (x.IndexOf(n) >= 0 || n.IndexOf(x) >= 0)) || (t.Length >= 3 && (t.IndexOf(x) >= 0 || x.IndexOf(t) >= 0)))
        {
          Nativo.ShowWindow(p.MainWindowHandle, 9); Nativo.SetForegroundWindow(p.MainWindowHandle); return true;
        }
      }
      catch { }
    }
    return false;
  }
  static string Llano(string s)
  {
    if (s == null) return "";
    string n = s.ToLowerInvariant().Normalize(System.Text.NormalizationForm.FormD);
    System.Text.StringBuilder b = new System.Text.StringBuilder(n.Length);
    foreach (char c in n)
    {
      if (System.Globalization.CharUnicodeInfo.GetUnicodeCategory(c) != System.Globalization.UnicodeCategory.NonSpacingMark && (char.IsLetterOrDigit(c) || c == ' ')) b.Append(c);
    }
    return b.ToString().Trim();
  }
}

// resorte físico: da el rebote de gelatina
class Resorte
{
  public double Valor, Meta, Vel;
  public Resorte(double v) { Valor = Meta = v; }
  public bool Paso(double dt, double rigidez, double freno)
  {
    for (int i = 0; i < 4; i++) { Vel += ((Meta - Valor) * rigidez - Vel * freno) * dt / 4; Valor += Vel * dt / 4; }
    if (Math.Abs(Meta - Valor) < .3 && Math.Abs(Vel) < 3) { Valor = Meta; Vel = 0; return true; }
    return false;
  }
}

// vidrio esmerilado propio: se fotografía lo que hay detrás, se desenfoca y se recorta con esquinas bien redondas
class Fondo
{
  public ImageSource Imagen; public Rect Zona; // en unidades de la pantalla (DIP)
  public static double Escala() { using (var g = System.Drawing.Graphics.FromHwnd(IntPtr.Zero)) return g.DpiX / 96.0; }
  public static Fondo Tomar(Rect z)
  {
    Fondo f = new Fondo { Zona = z };
    try
    {
      double e = Escala(); int w = (int)(z.Width * e), h = (int)(z.Height * e), cw = Math.Max(8, w / 7), ch = Math.Max(8, h / 7);
      using (var grande = new System.Drawing.Bitmap(w, h))
      using (var chica = new System.Drawing.Bitmap(cw, ch, System.Drawing.Imaging.PixelFormat.Format32bppArgb))
      {
        using (var g = System.Drawing.Graphics.FromImage(grande)) g.CopyFromScreen((int)(z.X * e), (int)(z.Y * e), 0, 0, grande.Size);
        using (var g = System.Drawing.Graphics.FromImage(chica)) { g.InterpolationMode = System.Drawing.Drawing2D.InterpolationMode.HighQualityBilinear; g.PixelOffsetMode = System.Drawing.Drawing2D.PixelOffsetMode.HighQuality; g.DrawImage(grande, 0, 0, cw, ch); }
        var d = chica.LockBits(new System.Drawing.Rectangle(0, 0, cw, ch), System.Drawing.Imaging.ImageLockMode.ReadOnly, chica.PixelFormat);
        byte[] p = new byte[cw * ch * 4]; Marshal.Copy(d.Scan0, p, 0, p.Length); chica.UnlockBits(d);
        for (int k = 0; k < 3; k++) { p = Difuminar(p, cw, ch, 4, true); p = Difuminar(p, cw, ch, 4, false); }
        for (int i = 0; i < p.Length; i += 4) // más color, como en iOS
        {
          double gris = p[i] * .11 + p[i + 1] * .59 + p[i + 2] * .3;
          for (int c = 0; c < 3; c++) p[i + c] = (byte)Math.Max(0, Math.Min(255, gris + (p[i + c] - gris) * 1.7));
          p[i + 3] = 255;
        }
        BitmapSource b = BitmapSource.Create(cw, ch, 96, 96, PixelFormats.Bgra32, null, p, cw * 4); b.Freeze(); f.Imagen = b;
      }
    }
    catch { }
    return f;
  }
  static byte[] Difuminar(byte[] p, int w, int h, int r, bool horizontal)
  {
    byte[] o = new byte[p.Length]; int largo = horizontal ? w : h, filas = horizontal ? h : w, paso = horizontal ? 4 : w * 4, salto = horizontal ? w * 4 : 4;
    for (int y = 0; y < filas; y++) for (int c = 0; c < 4; c++)
    {
      int ini = y * salto + c, suma = 0;
      for (int k = -r; k <= r; k++) suma += p[ini + Math.Max(0, Math.Min(largo - 1, k)) * paso];
      for (int x = 0; x < largo; x++) { o[ini + x * paso] = (byte)(suma / (2 * r + 1)); suma += p[ini + Math.Min(largo - 1, x + r + 1) * paso] - p[ini + Math.Max(0, x - r) * paso]; }
    }
    return o;
  }
}

// placa de vidrio: sombra, fondo desenfocado, tinte, brillo y borde
class Placa : Grid
{
  readonly Border sombra = new Border(), foto = new Border(), tinte = new Border(); ImageBrush pincel; Fondo fondo;
  public Placa(UIElement hijo, byte oscuro)
  {
    sombra.Background = new SolidColorBrush(Estilo.Sombra); sombra.Effect = new System.Windows.Media.Effects.DropShadowEffect { BlurRadius = 30, ShadowDepth = 9, Direction = 270, Opacity = .38, Color = Colors.Black };
    LinearGradientBrush t = new LinearGradientBrush(); t.StartPoint = new Point(0, 0); t.EndPoint = new Point(.35, 1);
    t.GradientStops.Add(new GradientStop(Estilo.Arriba, 0)); t.GradientStops.Add(new GradientStop(Estilo.Abajo, 1)); tinte.Background = t;
    LinearGradientBrush bo = new LinearGradientBrush(); bo.StartPoint = new Point(0, 0); bo.EndPoint = new Point(.6, 1);
    bo.GradientStops.Add(new GradientStop(Color.FromArgb(120, 255, 255, 255), 0)); bo.GradientStops.Add(new GradientStop(Color.FromArgb(22, 255, 255, 255), .45)); bo.GradientStops.Add(new GradientStop(Color.FromArgb(55, 255, 255, 255), 1));
    tinte.BorderBrush = Estilo.Borde; tinte.BorderThickness = new Thickness(1.2); tinte.Child = hijo;
    Children.Add(sombra); Children.Add(foto); Children.Add(tinte);
  }
  public void Radio(double r) { sombra.CornerRadius = foto.CornerRadius = tinte.CornerRadius = new CornerRadius(Estilo.Radio(r)); }
  public void Usar(Fondo f) { fondo = f; if (f.Imagen == null) { foto.Background = UI.B(255, 34, 34, 42); return; } pincel = new ImageBrush(f.Imagen) { ViewportUnits = BrushMappingMode.Absolute, Stretch = Stretch.Fill, TileMode = TileMode.FlipXY }; foto.Background = pincel; }
  // el fondo queda quieto respecto de la pantalla mientras la placa se mueve
  public void Alinear(double x, double y) { if (pincel != null) pincel.Viewport = new Rect(fondo.Zona.X - x, fondo.Zona.Y - y, fondo.Zona.Width, fondo.Zona.Height); }
}

class Ventana : Window
{
  protected IntPtr H;
  public Ventana()
  {
    WindowStyle = WindowStyle.None; ResizeMode = ResizeMode.NoResize; ShowInTaskbar = false; Topmost = true; AllowsTransparency = true; Background = Brushes.Transparent; UseLayoutRounding = true; WindowStartupLocation = WindowStartupLocation.Manual;
    SourceInitialized += delegate { H = new WindowInteropHelper(this).Handle; Nativo.SetWindowLong(H, -20, Nativo.GetWindowLong(H, -20) | 0x80); };
  }
}

// aviso emergente: nace como una burbuja redonda con el logo y se estira hacia un lado
class Globo : Ventana
{
  const double Ancho = 400, Alto = 96, Chico = 84, M = 40;
  readonly Resorte w = new Resorte(Chico), y, entra = new Resorte(130); readonly DispatcherTimer vida = new DispatcherTimer();
  readonly Stopwatch reloj = new Stopwatch(); bool cerrando; double antes; readonly Placa placa; readonly Grid texto;
  public readonly Aviso A; public Action<Globo> Cerrado;
  static Fondo guardado; public static int Abiertos;
  public Globo(Aviso a, double arriba)
  {
    A = a; y = new Resorte(arriba); Rect wa = SystemParameters.WorkArea;
    if (Abiertos == 0 || guardado == null) guardado = Fondo.Tomar(new Rect(wa.Right - Ancho - 80, wa.Top, Ancho + 80, Math.Min(wa.Height, 560)));
    Abiertos++;
    Width = Ancho + M * 2 + 20; Height = Alto + M * 2; ShowActivated = false; Left = wa.Right - Width + M - 14; Top = arriba - M;
    texto = UI.Contenido(a, 2); texto.Width = Ancho - 40; texto.HorizontalAlignment = HorizontalAlignment.Left; texto.VerticalAlignment = VerticalAlignment.Center; texto.Margin = new Thickness(19, 0, 0, 0);
    ((FrameworkElement)texto.Children[1]).Opacity = 0;
    Canvas lienzo = new Canvas { Width = Ancho, Height = Alto, HorizontalAlignment = HorizontalAlignment.Left, ClipToBounds = false }; Grid caja = new Grid { ClipToBounds = true, Background = UI.B(1, 0, 0, 0) }; caja.Children.Add(texto);
    placa = new Placa(caja, 212) { Width = Chico, Height = Alto, HorizontalAlignment = HorizontalAlignment.Right, VerticalAlignment = VerticalAlignment.Top, Margin = new Thickness(0, M, M, 0), Cursor = Cursors.Hand };
    placa.ToolTip = "Abrir " + (a.App.Length > 0 ? a.App : "la notificación");
    placa.Usar(guardado); placa.Radio(Alto / 2);
    TranslateTransform tr = new TranslateTransform(Ancho, 0); Grid mueve = new Grid { RenderTransform = tr }; mueve.Children.Add(placa); Content = mueve;
    vida.Interval = TimeSpan.FromSeconds(6.5); vida.Tick += delegate { Cerrar(); };
    placa.MouseEnter += delegate { vida.Stop(); UI.Gelatina(placa, 1.035); }; placa.MouseLeave += delegate { if (!cerrando) vida.Start(); };
    placa.MouseLeftButtonUp += delegate { UI.Abrir(A); Cerrar(); }; placa.MouseRightButtonUp += delegate { Cerrar(); };
    Loaded += delegate
    {
      reloj.Start(); Despertar(); vida.Start(); UI.Gelatina((FrameworkElement)texto.Children[0], .35);
      DispatcherTimer t = new DispatcherTimer { Interval = TimeSpan.FromMilliseconds(70) };
      t.Tick += delegate { t.Stop(); if (cerrando) return; Despertar(); w.Meta = Ancho; ((FrameworkElement)texto.Children[1]).BeginAnimation(OpacityProperty, new DoubleAnimation(0, 1, TimeSpan.FromMilliseconds(360))); }; t.Start();
    };
  }
  // solo se dibuja mientras algo se mueve (a los Hz del monitor); quieta, la burbuja no gasta cuadros
  bool dibujando;
  void Despertar() { if (dibujando) return; dibujando = true; antes = reloj.Elapsed.TotalSeconds - .008; CompositionTarget.Rendering += Cuadro; }
  void Dormir() { if (!dibujando) return; dibujando = false; CompositionTarget.Rendering -= Cuadro; }
  void Cuadro(object s, EventArgs e)
  {
    double t = reloj.Elapsed.TotalSeconds, dt = Math.Min(.033, t - antes); if (dt <= 0) return; antes = t;
    entra.Meta = cerrando ? 130 : 0; if (cerrando) w.Meta = Chico;
    bool q1 = entra.Paso(dt, 420, cerrando ? 40 : 26), q2 = w.Paso(dt, 360, 24), q3 = y.Paso(dt, 320, 28);
    double ancho = Math.Max(Chico - 14, Math.Min(Ancho + 18, w.Valor)), estira = Math.Max(-9, Math.Min(9, w.Vel * .006)), corre = entra.Valor / 100 * (ancho + 40); // se aplasta mientras se estira
    placa.Width = ancho; placa.Height = Alto - estira; placa.Margin = new Thickness(0, M + estira / 2, M, 0);
    double abre = Math.Max(0, Math.Min(1, (ancho - Chico) / (Ancho - Chico))); placa.Radio(Math.Min(placa.Height / 2, Alto / 2 - (Alto / 2 - 34) * abre));
    ((TranslateTransform)((Grid)Content).RenderTransform).X = corre; Top = y.Valor - M;
    placa.Alinear(Left + Width - M - ancho + corre, y.Valor + estira / 2);
    if (cerrando && entra.Valor >= 122) { Dormir(); Abiertos--; Close(); if (Cerrado != null) Cerrado(this); }
    else if (!cerrando && q1 && q2 && q3) Dormir();
  }
  public void Mover(double arriba) { y.Meta = arriba; Despertar(); }
  public void Cerrar() { if (cerrando) return; cerrando = true; vida.Stop(); Despertar(); ((FrameworkElement)texto.Children[1]).BeginAnimation(OpacityProperty, new DoubleAnimation(0, TimeSpan.FromMilliseconds(160))); }
}

// centro con todas las notificaciones (Ctrl+Espacio)
class Centro : Ventana
{
  const double Ancho = 440, M = 40;
  readonly StackPanel lista = new StackPanel(); readonly Resorte x = new Resorte(Ancho + 60); readonly Stopwatch reloj = new Stopwatch(); double antes; bool abierto, anim;
  public Action<Aviso> Quitar; public Action Limpiar; List<Aviso> avisos = new List<Aviso>(); public string Falta;
  readonly Placa placa; readonly TextBlock hora = UI.T("", 58, Brushes.White, FontWeights.SemiBold), fecha = UI.T("", 15, UI.B(205, 255, 255, 255), FontWeights.SemiBold);
  public Centro()
  {
    Width = Ancho + M * 2 + 60;
    DockPanel d = new DockPanel { Margin = new Thickness(18, 24, 18, 14) };
    StackPanel arriba = new StackPanel(); DockPanel.SetDock(arriba, Dock.Top);
    fecha.HorizontalAlignment = hora.HorizontalAlignment = HorizontalAlignment.Center; hora.Margin = new Thickness(0, -6, 0, 12); arriba.Children.Add(fecha); arriba.Children.Add(hora);
    DockPanel cab = new DockPanel { Margin = new Thickness(8, 0, 4, 14) };
    Button b = Boton("✕", 32); b.ToolTip = "Borrar todas"; b.Click += delegate { if (Limpiar != null) Limpiar(); }; DockPanel.SetDock(b, Dock.Right); cab.Children.Add(b);
    TextBlock tit = UI.T("Notificaciones", 22, Brushes.White, FontWeights.Bold); tit.VerticalAlignment = VerticalAlignment.Center; cab.Children.Add(tit); arriba.Children.Add(cab); d.Children.Add(arriba);
    Border barra = new Border { Width = 130, Height = 5, CornerRadius = new CornerRadius(3), Background = UI.B(150, 255, 255, 255), Margin = new Thickness(0, 12, 0, 0), Cursor = Cursors.Hand, ToolTip = "Cerrar (Esc o Ctrl+Espacio)" }; barra.MouseLeftButtonUp += delegate { Ocultar(); }; DockPanel.SetDock(barra, Dock.Bottom); d.Children.Add(barra);
    ScrollViewer sv = new ScrollViewer { VerticalScrollBarVisibility = ScrollBarVisibility.Hidden, Content = lista }; d.Children.Add(sv);
    placa = new Placa(d, 205) { Width = Ancho, HorizontalAlignment = HorizontalAlignment.Right, Margin = new Thickness(0, M, M, M), RenderTransform = new TranslateTransform() }; placa.Radio(44); Content = placa;
    PreviewKeyDown += delegate(object s, KeyEventArgs e) { if (e.Key == Key.Escape) Ocultar(); };
    Deactivated += delegate { Ocultar(); };
    DispatcherTimer t = new DispatcherTimer { Interval = TimeSpan.FromSeconds(1) }; t.Tick += delegate { Reloj(); }; t.Start(); Reloj();
  }
  void Reloj() { var es = new System.Globalization.CultureInfo("es-AR"); string f = DateTime.Now.ToString("dddd, d 'de' MMMM", es); fecha.Text = char.ToUpper(f[0]) + f.Substring(1); hora.Text = DateTime.Now.ToString("HH:mm"); }
  static Button Boton(string t, double lado)
  {
    Button b = new Button { Content = t, Width = lado, Height = lado, Foreground = Brushes.White, FontFamily = UI.Letra, FontSize = lado * .38, Cursor = Cursors.Hand, VerticalAlignment = VerticalAlignment.Center };
    FrameworkElementFactory f = new FrameworkElementFactory(typeof(Border)); f.SetValue(Border.CornerRadiusProperty, new CornerRadius(lado / 2)); f.SetValue(Border.BackgroundProperty, UI.B(52, 255, 255, 255));
    FrameworkElementFactory p = new FrameworkElementFactory(typeof(ContentPresenter)); p.SetValue(HorizontalAlignmentProperty, HorizontalAlignment.Center); p.SetValue(VerticalAlignmentProperty, VerticalAlignment.Center); f.AppendChild(p); b.Template = new ControlTemplate(typeof(Button)) { VisualTree = f }; return b;
  }
  public void Datos(List<Aviso> l) { avisos = l; if (abierto) Llenar(false); }
  void Llenar(bool animar)
  {
    lista.Children.Clear(); int i = 0;
    if (Falta != null || avisos.Count == 0) { TextBlock t = UI.T(Falta ?? "No hay notificaciones", 15, UI.B(180, 255, 255, 255), FontWeights.SemiBold); t.TextWrapping = TextWrapping.Wrap; t.Margin = new Thickness(8, 40, 8, 0); t.TextAlignment = TextAlignment.Center; lista.Children.Add(t); }
    foreach (Aviso av in avisos.OrderByDescending(v => v.Hora))
    {
      Aviso a = av; Grid g = new Grid(); g.Children.Add(UI.Contenido(a, 4));
      Button q = Boton("✕", 24); q.HorizontalAlignment = HorizontalAlignment.Left; q.VerticalAlignment = VerticalAlignment.Top; q.Margin = new Thickness(-10, -10, 0, 0); q.Opacity = 0; g.Children.Add(q); q.Click += delegate(object s, RoutedEventArgs e) { e.Handled = true; if (Quitar != null) Quitar(a); };
      Border c = new Border { Background = Estilo.Tarjeta(false), BorderBrush = Estilo.TarjetaBorde, BorderThickness = Estilo.TarjetaLinea, CornerRadius = Estilo.TarjetaRadio, Padding = new Thickness(16, 15, 18, 15), Margin = new Thickness(5, 0, 5, 10), Child = g, Cursor = Cursors.Hand };
      c.ToolTip = "Abrir " + (a.App.Length > 0 ? a.App : "la notificación");
      c.MouseEnter += delegate { c.Background = Estilo.Tarjeta(true); q.Opacity = 1; UI.Gelatina(c, 1.025); }; c.MouseLeave += delegate { c.Background = Estilo.Tarjeta(false); q.Opacity = 0; };
      c.MouseLeftButtonUp += delegate { UI.Abrir(a); Ocultar(); };
      lista.Children.Add(c);
      if (animar && i < 0)
      {
        c.Opacity = 0; DispatcherTimer t = new DispatcherTimer { Interval = TimeSpan.FromMilliseconds(60 + i * 50) };
        t.Tick += delegate { t.Stop(); c.BeginAnimation(OpacityProperty, new DoubleAnimation(0, 1, TimeSpan.FromMilliseconds(220))); UI.Gelatina(c, .8); }; t.Start();
      }
      i++;
    }
  }
  public void Alternar() { if (abierto) Ocultar(); else Mostrar(); }
  public void Mostrar()
  {
    if (abierto) { Activate(); return; }
    Rect a = SystemParameters.WorkArea; Height = a.Height - 20 + M * 2; Left = a.Right - Width + M - 10; Top = a.Top + 10 - M;
    if (!IsVisible) placa.Usar(Fondo.Tomar(new Rect(a.Right - Ancho - 90, a.Top, Ancho + 90, a.Height)));
    abierto = true; Reloj(); Llenar(true); Mueve(); x.Valor = 46; x.Vel = 0; Mueve(); Show(); Activate(); Nativo.SetForegroundWindow(H); x.Meta = 0; Animar();
  }
  public void Ocultar() { if (!abierto) return; abierto = false; x.Meta = Ancho + 60; x.Vel = 2600; Animar(); }
  void Animar() { if (anim) return; anim = true; reloj.Restart(); antes = 0; CompositionTarget.Rendering += Cuadro; }
  void Mueve()
  {
    Rect a = SystemParameters.WorkArea; double estira = Math.Max(0, Math.Min(34, -x.Valor)), corre = Math.Max(0, x.Valor); // al rebotar se estira
    placa.Width = Ancho + estira; ((TranslateTransform)placa.RenderTransform).X = corre; placa.Alinear(a.Right - 10 - Ancho - estira + corre, a.Top + 10);
  }
  void Cuadro(object s, EventArgs e)
  {
    double t = reloj.Elapsed.TotalSeconds, dt = Math.Min(.033, t - antes); if (dt <= 0) return; antes = t;
    bool quieto = x.Paso(dt, abierto ? 720 : 520, abierto ? 40 : 44); Mueve();
    if (quieto || (!abierto && x.Valor > Ancho + 40)) { CompositionTarget.Rendering -= Cuadro; anim = false; if (!abierto) Hide(); }
  }
}

class Programa : Application
{
  readonly List<Globo> globos = new List<Globo>(); readonly Dictionary<uint, Aviso> actuales = new Dictionary<uint, Aviso>(); readonly Dictionary<string, ImageSource> logos = new Dictionary<string, ImageSource>();
  Centro centro; UserNotificationListener oyente; WinForms.NotifyIcon icono; bool primera = true, leyendo, prueba;
  const string Arranque = @"Software\Microsoft\Windows\CurrentVersion\Run";

  // espera una operación de Windows
  static Task<T> Espera<T>(global::Windows.Foundation.IAsyncOperation<T> op)
  {
    TaskCompletionSource<T> t = new TaskCompletionSource<T>();
    op.Completed = delegate(global::Windows.Foundation.IAsyncOperation<T> o, global::Windows.Foundation.AsyncStatus s) { try { if (s == global::Windows.Foundation.AsyncStatus.Completed) t.TrySetResult(o.GetResults()); else t.TrySetException(new Exception("Windows no respondió")); } catch (Exception e) { t.TrySetException(e); } };
    return t.Task;
  }

  async void Iniciar()
  {
    centro = new Centro(); new WindowInteropHelper(centro).EnsureHandle(); // preparada de antemano para abrir sin demora
    centro.Quitar = delegate(Aviso a) { try { if (!prueba && oyente != null) oyente.RemoveNotification(a.Id); } catch { } actuales.Remove(a.Id); centro.Datos(actuales.Values.ToList()); };
    centro.Limpiar = delegate { if (MessageBox.Show("¿Borrar todas las notificaciones de Windows?", "Calex Avisos", MessageBoxButton.YesNo) != MessageBoxResult.Yes) return; foreach (Aviso a in actuales.Values.ToList()) { try { if (!prueba && oyente != null) oyente.RemoveNotification(a.Id); } catch { } } actuales.Clear(); centro.Datos(new List<Aviso>()); };
    // ventana invisible para recibir Ctrl+Espacio
    HwndSource src = new HwndSource(new HwndSourceParameters("CalexAvisos") { Width = 0, Height = 0, WindowStyle = 0 });
    src.AddHook(delegate(IntPtr h, int m, IntPtr w, IntPtr l, ref bool listo) { if (m == 0x312 || m == 0x8001) { centro.Alternar(); listo = true; } return IntPtr.Zero; });
    bool atajo = Nativo.RegisterHotKey(src.Handle, 1, 0x2 | 0x4000, 0x20);
#if EN_CALEX
    Ordenes("Local\\Calex.Avisos.Abrir", delegate { centro.Mostrar(); });
    Ordenes("Local\\Calex.Avisos.Salir", delegate { Shutdown(); });
#else
    Bandeja(atajo);
#endif
    if (prueba) { Ejemplos(); return; }
    try
    {
      oyente = UserNotificationListener.Current;
      UserNotificationListenerAccessStatus st = oyente.GetAccessStatus();
      if (st == UserNotificationListenerAccessStatus.Unspecified) st = await Espera(oyente.RequestAccessAsync());
      if (st != UserNotificationListenerAccessStatus.Allowed) { centro.Falta = "Windows no permite leer las notificaciones. Actívelo en Configuración > Privacidad y seguridad > Notificaciones, y vuelva a abrir Calex Avisos."; centro.Mostrar(); return; }
    }
    catch (Exception e) { centro.Falta = "No se pudo acceder a las notificaciones: " + e.Message; centro.Mostrar(); return; }
    DispatcherTimer t = new DispatcherTimer { Interval = TimeSpan.FromMilliseconds(300) }; t.Tick += delegate { Leer(); }; t.Start(); Leer();
  }

  async void Leer()
  {
    if (leyendo) return; leyendo = true;
    try
    {
      var l = await Espera(oyente.GetNotificationsAsync(NotificationKinds.Toast));
      HashSet<uint> vivos = new HashSet<uint>(); bool cambio = false; List<Aviso> nuevos = new List<Aviso>();
      foreach (UserNotification n in l)
      {
        vivos.Add(n.Id); if (actuales.ContainsKey(n.Id)) continue;
        Aviso a = new Aviso { Id = n.Id, Hora = n.CreationTime.LocalDateTime, App = "Windows" };
        try { a.App = n.AppInfo.DisplayInfo.DisplayName; a.Aumid = n.AppInfo.AppUserModelId; } catch { }
        try
        {
          var v = n.Notification.Visual.GetBinding(KnownNotificationBindings.ToastGeneric);
          if (v != null) { var tx = v.GetTextElements().Select(e => e.Text).ToList(); if (tx.Count > 0) a.Titulo = tx[0]; if (tx.Count > 1) a.Texto = string.Join(" ", Enumerable.ToArray(tx.Skip(1))); }
        }
        catch { }
        a.Logo = Logo(a.Aumid);
        actuales[n.Id] = a; cambio = true; nuevos.Add(a);
      }
      foreach (uint id in actuales.Keys.Where(k => !vivos.Contains(k)).ToList()) { actuales.Remove(id); cambio = true; foreach (Globo g in globos.Where(g => g.A.Id == id).ToList()) g.Cerrar(); }
      if (!primera) foreach (Aviso a in nuevos.OrderBy(v => v.Hora)) Emerger(a);
      primera = false; if (cambio) centro.Datos(actuales.Values.ToList());
    }
    catch { }
    finally { leyendo = false; }
  }

  ImageSource Logo(string aumid)
  {
    ImageSource img; if (aumid.Length > 0 && logos.TryGetValue(aumid, out img)) return img;
    img = aumid.Length > 0 ? Nativo.Icono(aumid) : null;
    if (aumid.Length > 0) logos[aumid] = img; return img;
  }

  void Emerger(Aviso a)
  {
    if (centro.IsVisible) return;
    while (globos.Count >= 4) { Globo v = globos[0]; globos.RemoveAt(0); v.Cerrar(); }
    Globo g = new Globo(a, SystemParameters.WorkArea.Top + 14 + globos.Count * 108);
    g.Cerrado = delegate(Globo x) { globos.Remove(x); for (int i = 0; i < globos.Count; i++) globos[i].Mover(SystemParameters.WorkArea.Top + 14 + i * 108); };
    globos.Add(g); g.Show();
  }

  void Ejemplos()
  {
    string[][] e = { new[] { "Calex", "Su asistente está listo", "Pulse Ctrl y Espacio para ver todas las notificaciones." }, new[] { "Calendario", "Reunión de la familia", "Hoy a las 20:00." }, new[] { "Correo", "Mensaje de ejemplo", "Así se ve un aviso con un texto más largo, que ocupa dos líneas dentro de la burbuja." } };
    for (int i = 0; i < e.Length; i++) { Aviso a = new Aviso { Id = (uint)(i + 1), App = e[i][0], Titulo = e[i][1], Texto = e[i][2] }; actuales[a.Id] = a; DispatcherTimer t = new DispatcherTimer { Interval = TimeSpan.FromMilliseconds(500 + i * 700) }; t.Tick += delegate { t.Stop(); Emerger(a); }; t.Start(); }
    centro.Datos(actuales.Values.ToList());
  }

  // órdenes que llegan desde el ícono de Calex
  void Ordenes(string nombre, Action hacer)
  {
    EventWaitHandle e = new EventWaitHandle(false, EventResetMode.AutoReset, nombre);
    ThreadPool.RegisterWaitForSingleObject(e, delegate { Dispatcher.BeginInvoke(hacer); }, null, -1, false);
  }

  void Bandeja(bool atajo)
  {
    icono = new WinForms.NotifyIcon();
    try { icono.Icon = System.Drawing.Icon.ExtractAssociatedIcon(Assembly.GetExecutingAssembly().Location); } catch { icono.Icon = System.Drawing.SystemIcons.Information; }
    icono.Text = "Calex Avisos"; var m = new WinForms.ContextMenuStrip();
    m.Items.Add(atajo ? "Ver todas\tCtrl+Espacio" : "Ver todas", null, delegate { centro.Mostrar(); });
    m.Items.Add("Mostrar ejemplos", null, delegate { foreach (var a in new[] { new Aviso { Id = 0, App = "Calex", Titulo = "Aviso de prueba", Texto = "Así llegan sus notificaciones." } }) Emerger(a); });
    var ini = new WinForms.ToolStripMenuItem("Iniciar con Windows"); using (RegistryKey k = Registry.CurrentUser.OpenSubKey(Arranque)) ini.Checked = k != null && k.GetValue("CalexAvisos") != null;
    ini.Click += delegate { using (RegistryKey k = Registry.CurrentUser.OpenSubKey(Arranque, true)) { if (k == null) return; if (ini.Checked) k.DeleteValue("CalexAvisos", false); else k.SetValue("CalexAvisos", "\"" + Assembly.GetExecutingAssembly().Location + "\""); ini.Checked = !ini.Checked; } };
    m.Items.Add(ini); m.Items.Add("Salir", null, delegate { icono.Visible = false; Shutdown(); });
    icono.ContextMenuStrip = m; icono.MouseClick += delegate(object s, WinForms.MouseEventArgs e) { if (e.Button == WinForms.MouseButtons.Left) centro.Mostrar(); }; icono.Visible = true;
    if (!atajo) icono.ShowBalloonTip(5000, "Calex Avisos", "Otro programa usa Ctrl+Espacio. Haga clic en este ícono para ver todas.", WinForms.ToolTipIcon.Info);
  }

  [STAThread]
  public static void Main(string[] args)
  {
    bool primero; using (Mutex u = new Mutex(true, @"Local\Calex.Avisos", out primero))
    {
      if (!primero) return;
      // las animaciones corren a los Hz reales del monitor (sin el tope de 60 de Windows Presentation)
      System.Windows.Media.Animation.Timeline.DesiredFrameRateProperty.OverrideMetadata(typeof(System.Windows.Media.Animation.Timeline), new FrameworkPropertyMetadata(Nativo.Hz()));
      Programa p = new Programa(); p.prueba = args.Contains("--prueba"); p.ShutdownMode = ShutdownMode.OnExplicitShutdown;
      p.Startup += delegate { p.Iniciar(); }; p.Run();
    }
  }
}
