// Calex mira la pantalla: barra mínima abajo. Ctrl+Alt+P, usted pregunta (hablando o escribiendo) y Calex responde sobre la ventana que tiene delante.
// Solo mira y escucha cuando usted lo pide. La captura se toma al enviar la pregunta; nunca bancos, contraseñas ni consolas.
using System;
using System.Collections.Generic;
using System.IO;
using System.Net;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;
using System.Windows.Interop;
using System.Windows.Media;
using System.Windows.Media.Animation;
using System.Windows.Media.Imaging;

// grabación corta del micrófono: termina sola cuando usted deja de hablar
static class Oido
{
  [StructLayout(LayoutKind.Sequential)] struct Formato { public ushort tag, canales; public uint hz, bps; public ushort bloque, bits, extra; }
  [StructLayout(LayoutKind.Sequential)] struct Cab { public IntPtr datos; public uint largo, grabado; public IntPtr usuario; public uint banderas, vueltas; public IntPtr sig, res; }
  [DllImport("winmm.dll")] static extern int waveInOpen(out IntPtr h, uint id, ref Formato f, IntPtr cb, IntPtr inst, uint modo);
  [DllImport("winmm.dll")] static extern int waveInPrepareHeader(IntPtr h, IntPtr c, int n);
  [DllImport("winmm.dll")] static extern int waveInUnprepareHeader(IntPtr h, IntPtr c, int n);
  [DllImport("winmm.dll")] static extern int waveInAddBuffer(IntPtr h, IntPtr c, int n);
  [DllImport("winmm.dll")] static extern int waveInStart(IntPtr h);
  [DllImport("winmm.dll")] static extern int waveInReset(IntPtr h);
  [DllImport("winmm.dll")] static extern int waveInClose(IntPtr h);
  const int Hz = 16000, Trozo = 3200, Cuantos = 8; // 100 ms por trozo

  // devuelve un WAV, o null si no se oyó a nadie
  public static byte[] Escuchar(Func<bool> terminar, Action<double> nivel)
  {
    Formato f = new Formato { tag = 1, canales = 1, hz = Hz, bps = Hz * 2, bloque = 2, bits = 16 }; IntPtr h;
    if (waveInOpen(out h, 0xFFFFFFFF, ref f, IntPtr.Zero, IntPtr.Zero, 0) != 0) throw new Exception("No pude usar el micrófono. Revise que esté conectado y permitido en Configuración > Privacidad > Micrófono.");
    int n = Marshal.SizeOf(typeof(Cab)); IntPtr[] cabs = new IntPtr[Cuantos]; MemoryStream audio = new MemoryStream();
    try
    {
      for (int i = 0; i < Cuantos; i++) { Cab c = new Cab { datos = Marshal.AllocHGlobal(Trozo), largo = Trozo }; cabs[i] = Marshal.AllocHGlobal(n); Marshal.StructureToPtr(c, cabs[i], false); waveInPrepareHeader(h, cabs[i], n); waveInAddBuffer(h, cabs[i], n); }
      waveInStart(h); int turno = 0, trozos = 0, silencio = 0, voz = 0; double fondo = 0.006; DateTime ultimo = DateTime.UtcNow;
      while (trozos < 200 && !terminar())
      {
        Cab c = (Cab)Marshal.PtrToStructure(cabs[turno], typeof(Cab));
        if ((c.banderas & 1) == 0) { if ((DateTime.UtcNow - ultimo).TotalSeconds > 3) throw new Exception("El micrófono no responde."); Thread.Sleep(15); continue; }
        ultimo = DateTime.UtcNow; byte[] b = new byte[c.grabado]; Marshal.Copy(c.datos, b, 0, b.Length); audio.Write(b, 0, b.Length);
        double s = 0; for (int i = 0; i + 1 < b.Length; i += 2) { double v = BitConverter.ToInt16(b, i) / 32768.0; s += v * v; } double r = Math.Sqrt(s / Math.Max(1, b.Length / 2));
        nivel(Math.Min(1, r * 9)); trozos++;
        if (trozos <= 3) fondo = Math.Max(fondo, Math.Min(r, 0.03));
        if (r > fondo * 2.2 + 0.006) { voz++; silencio = 0; } else silencio++;
        if (voz >= 3 && silencio >= 15) break;
        if (voz < 3 && trozos >= 70) break;
        waveInAddBuffer(h, cabs[turno], n); turno = (turno + 1) % Cuantos;
      }
      if (voz < 3) return null;
    }
    finally
    {
      waveInReset(h);
      foreach (IntPtr p in cabs) if (p != IntPtr.Zero) { Cab c = (Cab)Marshal.PtrToStructure(p, typeof(Cab)); waveInUnprepareHeader(h, p, n); Marshal.FreeHGlobal(c.datos); Marshal.FreeHGlobal(p); }
      waveInClose(h);
    }
    byte[] d = audio.ToArray(); MemoryStream w = new MemoryStream(); BinaryWriter e = new BinaryWriter(w);
    e.Write(Encoding.ASCII.GetBytes("RIFF")); e.Write(36 + d.Length); e.Write(Encoding.ASCII.GetBytes("WAVEfmt ")); e.Write(16); e.Write((short)1); e.Write((short)1); e.Write(Hz); e.Write(Hz * 2); e.Write((short)2); e.Write((short)16); e.Write(Encoding.ASCII.GetBytes("data")); e.Write(d.Length); e.Write(d); e.Flush();
    return w.ToArray();
  }
}

class Pantalla : Window
{
  const string Casa = "https://calex.federicoreta773.workers.dev";
  public const string Evento = @"Local\Calex.Pantalla.Escuchar";
  [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();

  readonly TextBox pregunta = new TextBox { Background = Brushes.Transparent, BorderThickness = new Thickness(0), Foreground = Brushes.White, CaretBrush = Brushes.White, FontSize = 15, VerticalAlignment = VerticalAlignment.Center, MaxLength = 500 };
  readonly TextBlock guia = UI.T("Pregunte sobre lo que ve…", 15, UI.B(120, 255, 255, 255), FontWeights.Normal);
  readonly TextBlock estado = UI.T("", 11.5, UI.B(150, 255, 255, 255), FontWeights.Normal);
  readonly TextBlock respuesta = UI.T("", 15, Brushes.White, FontWeights.Normal);
  readonly WrapPanel fuentes = new WrapPanel { Margin = new Thickness(0, 12, 0, 0) };
  readonly Border panel, linea; readonly ScrollViewer rollo; readonly Button mic;
  readonly List<object> historial = new List<object>();
  readonly MediaPlayer voz = new MediaPlayer(); string audio; int turno, intentos; Button altavoz; bool conVoz = LeerVoz();
  static bool LeerVoz() { using (var k = Microsoft.Win32.Registry.CurrentUser.OpenSubKey(@"Software\Calex")) return k == null || !"0".Equals(k.GetValue("PantallaVoz")); }
  void Callar() { turno++; try { voz.Stop(); voz.Close(); if (audio != null) File.Delete(audio); } catch { } audio = null; }
  // deja el audio abierto antes de mostrar el texto, así los dos salen juntos
  async Task Sonar(string base64)
  {
    audio = Path.Combine(Path.GetTempPath(), "calex-voz-" + Guid.NewGuid().ToString("N") + ".mp3"); File.WriteAllBytes(audio, Convert.FromBase64String(base64));
    voz.Open(new Uri(audio));
    for (int i = 0; i < 40 && !voz.NaturalDuration.HasTimeSpan; i++) await Task.Delay(25);
  }
  async void Leer(string texto, string codigo)
  {
    Callar(); if (!conVoz) return; int mio = turno;
    try
    {
      byte[] cuerpo = Encoding.UTF8.GetBytes(new JavaScriptSerializer().Serialize(new { texto = texto.Length > 700 ? texto.Substring(0, 700) : texto }));
      var j = await Task.Run(() => Enviar("/pc/voz", codigo, "application/json", cuerpo));
      if (mio != turno || cerrado) return;
      await Sonar(S(j, "audio")); if (mio == turno && !cerrado) voz.Play();
    }
    catch { if (mio == turno && !cerrado) estado.Text = "No pude generar la voz; la respuesta está escrita."; }
  }
  // cuando no puede: muestra el motivo 3 segundos, lo quita y vuelve a escuchar (hasta dos veces seguidas, para no dejar el micrófono abierto)
  async void Reintentar(string motivo, string codigo)
  {
    intentos++; Decir(motivo); bool otra = intentos <= 2; estado.Text = otra ? "Enseguida vuelvo a escuchar…" : "Cuando quiera, pulse Ctrl+Alt+P.";
    if (otra && codigo != null) Leer(motivo, codigo);
    int mio = turno; await Task.Delay(3000); if (cerrado || mio != turno || oyendo || ocupado) return;
    panel.Visibility = Visibility.Collapsed; Callar(); if (otra && !pregunta.IsKeyboardFocused) Escuchar();
  }
  string adjunta; Button quitar, detener; int orden;
  // la charla queda guardada en esta PC, cifrada para su usuario de Windows
  static string ArchivoMemoria() { return Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Calex", "pantalla.dat"); }
  void Cargar()
  {
    try
    {
      byte[] b = System.Security.Cryptography.ProtectedData.Unprotect(File.ReadAllBytes(ArchivoMemoria()), null, System.Security.Cryptography.DataProtectionScope.CurrentUser);
      var l = new JavaScriptSerializer().Deserialize<List<Dictionary<string, object>>>(Encoding.UTF8.GetString(b));
      foreach (var d in l) historial.Add(new { p = S(d, "p"), r = S(d, "r") });
    }
    catch { }
  }
  void Guardar()
  {
    try
    {
      Directory.CreateDirectory(Path.GetDirectoryName(ArchivoMemoria()));
      File.WriteAllBytes(ArchivoMemoria(), System.Security.Cryptography.ProtectedData.Protect(Encoding.UTF8.GetBytes(new JavaScriptSerializer().Serialize(historial)), null, System.Security.Cryptography.DataProtectionScope.CurrentUser));
    }
    catch { }
  }
  // corta todo: micrófono, respuesta en camino y voz
  void Detener() { orden++; intentos = 0; cortar = true; oyendo = false; ocupado = false; Callar(); Quieta(); guia.Text = "Pregunte sobre lo que ve…"; estado.Text = "Detenido"; }
  void Adjuntar(BitmapSource img)
  {
    if (img == null) { adjunta = null; quitar.Visibility = Visibility.Collapsed; return; }
    double lado = 1280; byte[] jpg;
    do
    {
      double k = Math.Min(1, lado / Math.Max(img.PixelWidth, img.PixelHeight)); BitmapSource c = k < 1 ? new TransformedBitmap(img, new ScaleTransform(k, k)) : img;
      JpegBitmapEncoder e = new JpegBitmapEncoder { QualityLevel = 82 }; e.Frames.Add(BitmapFrame.Create(c)); using (MemoryStream m = new MemoryStream()) { e.Save(m); jpg = m.ToArray(); } lado *= .75;
    } while (jpg.Length > 1100000 && lado > 300);
    adjunta = "data:image/jpeg;base64," + Convert.ToBase64String(jpg);
    quitar.Background = new ImageBrush(img) { Stretch = Stretch.UniformToFill }; quitar.Visibility = Visibility.Visible; estado.Text = "Imagen lista: pregunte sobre ella (toque la miniatura para quitarla)";
  }
  void AbrirImagen(string ruta)
  {
    try { BitmapImage b = new BitmapImage(); b.BeginInit(); b.CacheOption = BitmapCacheOption.OnLoad; b.UriSource = new Uri(ruta); b.DecodePixelWidth = 1600; b.EndInit(); Adjuntar(b); }
    catch { estado.Text = "No pude abrir esa imagen."; }
  }
  IntPtr objetivo; volatile bool cortar, cerrado; bool oyendo, ocupado; readonly bool muestra;

  public Pantalla(bool prueba)
  {
    muestra = prueba; Title = "Calex"; WindowStyle = WindowStyle.None; AllowsTransparency = true; Background = Brushes.Transparent; Topmost = true; ShowInTaskbar = false; ShowActivated = false; ResizeMode = ResizeMode.NoResize; Width = 700; SizeToContent = SizeToContent.Height; FontFamily = UI.Letra;
    StackPanel todo = new StackPanel { Margin = new Thickness(14) }; Content = todo;
    respuesta.TextWrapping = TextWrapping.Wrap; respuesta.LineHeight = 23;
    StackPanel texto = new StackPanel(); texto.Children.Add(respuesta); texto.Children.Add(fuentes);
    rollo = new ScrollViewer { Content = texto, MaxHeight = 380, VerticalScrollBarVisibility = ScrollBarVisibility.Auto };
    panel = new Border { Child = rollo, CornerRadius = new CornerRadius(22), Background = UI.B(242, 14, 16, 26), BorderBrush = UI.B(36, 255, 255, 255), BorderThickness = new Thickness(1), Padding = new Thickness(20, 16, 14, 16), Margin = new Thickness(0, 0, 0, 8), Visibility = Visibility.Collapsed }; todo.Children.Add(panel);
    DockPanel fila = new DockPanel { Height = 46 };
    Button x = Redondo("✕", "Cerrar (Esc)"); DockPanel.SetDock(x, Dock.Right); fila.Children.Add(x); x.Click += delegate { Close(); };
    mic = Redondo("", "Hablar (Ctrl+Alt+P)"); mic.FontFamily = new FontFamily("Segoe MDL2 Assets"); DockPanel.SetDock(mic, Dock.Right); fila.Children.Add(mic); mic.Click += delegate { Hablar(); };
    altavoz = Redondo(conVoz ? "\uE767" : "\uE74F", "Respuestas en voz alta"); altavoz.FontFamily = new FontFamily("Segoe MDL2 Assets"); DockPanel.SetDock(altavoz, Dock.Right); fila.Children.Add(altavoz);
    altavoz.Click += delegate { conVoz = !conVoz; altavoz.Content = conVoz ? "\uE767" : "\uE74F"; using (var k = Microsoft.Win32.Registry.CurrentUser.CreateSubKey(@"Software\Calex")) k.SetValue("PantallaVoz", conVoz ? "1" : "0"); if (!conVoz) Callar(); };
    Button foto = Redondo("\uEB9F", "Adjuntar una imagen (también puede pegarla o arrastrarla)"); foto.FontFamily = new FontFamily("Segoe MDL2 Assets"); DockPanel.SetDock(foto, Dock.Left); foto.Margin = new Thickness(0); fila.Children.Add(foto);
    foto.Click += delegate { cortar = true; var d = new Microsoft.Win32.OpenFileDialog { Filter = "Imágenes|*.jpg;*.jpeg;*.png;*.bmp;*.gif" }; if (d.ShowDialog() == true) AbrirImagen(d.FileName); };
    quitar = Redondo("", "Quitar la imagen"); quitar.Visibility = Visibility.Collapsed; DockPanel.SetDock(quitar, Dock.Left); fila.Children.Add(quitar); quitar.Template = Miniatura(); quitar.Click += delegate { Adjuntar(null); estado.Text = ""; };
    detener = Redondo("\uE71A", "Detener"); detener.FontFamily = new FontFamily("Segoe MDL2 Assets"); DockPanel.SetDock(detener, Dock.Right); fila.Children.Add(detener); detener.Click += delegate { Detener(); };
    AllowDrop = true; Drop += delegate(object s, DragEventArgs e) { var f = e.Data.GetData(DataFormats.FileDrop) as string[]; if (f != null && f.Length > 0) AbrirImagen(f[0]); };
    PreviewKeyDown += delegate(object s, KeyEventArgs e) { if (e.Key == Key.V && (Keyboard.Modifiers & ModifierKeys.Control) != 0) try { if (Clipboard.ContainsImage()) { e.Handled = true; cortar = true; Adjuntar(Clipboard.GetImage()); } } catch { } };
    if (!muestra) Cargar();
    Grid campo = new Grid { Margin = new Thickness(12, 0, 8, 0) }; guia.IsHitTestVisible = false; guia.VerticalAlignment = VerticalAlignment.Center; guia.Margin = new Thickness(3, 0, 0, 0); campo.Children.Add(guia); campo.Children.Add(pregunta); fila.Children.Add(campo);
    LinearGradientBrush brillo = new LinearGradientBrush(); brillo.EndPoint = new Point(1, 0); brillo.GradientStops.Add(new GradientStop(Color.FromArgb(0, 46, 230, 197), 0)); brillo.GradientStops.Add(new GradientStop(Color.FromRgb(46, 230, 197), .25)); brillo.GradientStops.Add(new GradientStop(Color.FromRgb(92, 124, 255), .55)); brillo.GradientStops.Add(new GradientStop(Color.FromRgb(197, 139, 255), .8)); brillo.GradientStops.Add(new GradientStop(Color.FromArgb(0, 197, 139, 255), 1));
    linea = new Border { Height = 3, CornerRadius = new CornerRadius(2), Background = brillo, Width = 80, HorizontalAlignment = HorizontalAlignment.Center, Opacity = .35 };
    StackPanel dentro = new StackPanel(); dentro.Children.Add(fila); estado.HorizontalAlignment = HorizontalAlignment.Center; estado.TextTrimming = TextTrimming.CharacterEllipsis; estado.MaxWidth = 540; dentro.Children.Add(estado); linea.Margin = new Thickness(0, 4, 0, 0); dentro.Children.Add(linea);
    todo.Children.Add(new Border { Child = dentro, CornerRadius = new CornerRadius(30), Background = UI.B(242, 14, 16, 26), BorderBrush = UI.B(36, 255, 255, 255), BorderThickness = new Thickness(1), Padding = new Thickness(8, 6, 8, 7) });
    pregunta.TextChanged += delegate { guia.Visibility = pregunta.Text.Length == 0 ? Visibility.Visible : Visibility.Hidden; };
    pregunta.PreviewMouseDown += delegate { cortar = true; Callar(); Activate(); };
    pregunta.KeyDown += delegate(object s, KeyEventArgs e) { if (e.Key == Key.Enter) { e.Handled = true; Preguntar(pregunta.Text); } };
    PreviewKeyDown += delegate(object s, KeyEventArgs e) { if (e.Key == Key.Escape) { if (oyendo || ocupado || audio != null) Detener(); else Close(); } };
    SizeChanged += delegate { Ubicar(); };
    SourceInitialized += delegate { if (!muestra) Ventanas.SetWindowDisplayAffinity(new WindowInteropHelper(this).Handle, 0x11); };
    Closed += delegate { cerrado = true; cortar = true; Callar(); };
    estado.Text = "Calex solo mira y escucha cuando usted lo pide";
  }
  static Button Redondo(string t, string ayuda)
  {
    Button b = new Button { Content = t, ToolTip = ayuda, Width = 38, Height = 38, Margin = new Thickness(4, 0, 0, 0), Foreground = Brushes.White, FontSize = 15, Cursor = Cursors.Hand, Focusable = false };
    FrameworkElementFactory f = new FrameworkElementFactory(typeof(Border)); f.SetValue(Border.CornerRadiusProperty, new CornerRadius(19)); f.SetValue(Border.BackgroundProperty, UI.B(34, 255, 255, 255));
    FrameworkElementFactory c = new FrameworkElementFactory(typeof(ContentPresenter)); c.SetValue(FrameworkElement.HorizontalAlignmentProperty, HorizontalAlignment.Center); c.SetValue(FrameworkElement.VerticalAlignmentProperty, VerticalAlignment.Center);
    f.AppendChild(c); b.Template = new ControlTemplate(typeof(Button)) { VisualTree = f }; return b;
  }
  void Ubicar() { Rect a = SystemParameters.WorkArea; Left = a.Left + (a.Width - ActualWidth) / 2; Top = a.Bottom - ActualHeight - 2; }
  void Nivel(double v) { linea.BeginAnimation(FrameworkElement.WidthProperty, new DoubleAnimation(80 + v * 440, TimeSpan.FromMilliseconds(110))); linea.Opacity = .55 + v * .45; }
  void Quieta() { linea.BeginAnimation(UIElement.OpacityProperty, null); linea.BeginAnimation(FrameworkElement.WidthProperty, new DoubleAnimation(80, TimeSpan.FromMilliseconds(250))); linea.Opacity = .35; }
  void Pensando() { linea.BeginAnimation(FrameworkElement.WidthProperty, new DoubleAnimation(70, 420, TimeSpan.FromMilliseconds(750)) { AutoReverse = true, RepeatBehavior = RepeatBehavior.Forever, EasingFunction = new SineEase { EasingMode = EasingMode.EaseInOut } }); linea.Opacity = 1; }
  // las fuentes se abren en su navegador, solo si son https
  void Fuentes(Dictionary<string, object> j)
  {
    object o; if (!j.TryGetValue("fuentes", out o) || !(o is System.Collections.ArrayList)) return;
    foreach (object x in (System.Collections.ArrayList)o)
    {
      var d = x as Dictionary<string, object>; if (d == null) continue; string url = S(d, "url"); if (!url.StartsWith("https://")) continue;
      Button b = Redondo(S(d, "n") + "  " + S(d, "host"), S(d, "titulo")); b.Width = double.NaN; b.Height = 30; b.FontSize = 12; b.Margin = new Thickness(0, 0, 6, 6);
      b.Template = Pastilla(); b.Click += delegate { try { System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo(url) { UseShellExecute = true }); } catch { } }; fuentes.Children.Add(b);
    }
  }
  static ControlTemplate Miniatura()
  {
    FrameworkElementFactory f = new FrameworkElementFactory(typeof(Border)); f.SetValue(Border.CornerRadiusProperty, new CornerRadius(12)); f.SetValue(Border.BackgroundProperty, new TemplateBindingExtension(Control.BackgroundProperty));
    return new ControlTemplate(typeof(Button)) { VisualTree = f };
  }
  static ControlTemplate Pastilla()
  {
    FrameworkElementFactory f = new FrameworkElementFactory(typeof(Border)); f.SetValue(Border.CornerRadiusProperty, new CornerRadius(15)); f.SetValue(Border.BackgroundProperty, UI.B(34, 255, 255, 255)); f.SetValue(Border.PaddingProperty, new Thickness(12, 6, 12, 6));
    f.AppendChild(new FrameworkElementFactory(typeof(ContentPresenter))); return new ControlTemplate(typeof(Button)) { VisualTree = f };
  }
  void Decir(string t) { fuentes.Children.Clear(); respuesta.Text = t; panel.Visibility = Visibility.Visible; rollo.ScrollToTop(); }
  // la ventana que usted tiene delante (si el foco está en la barra, la última que miraba)
  void Mirar() { IntPtr f = GetForegroundWindow(); if (f != IntPtr.Zero && f != new WindowInteropHelper(this).Handle) objetivo = f; }

  // cuando lo pide usted (atajo o botón) se empieza de cero
  public void Hablar() { if (!oyendo) intentos = 0; Escuchar(); }
  async void Escuchar()
  {
    if (oyendo) { cortar = true; return; }
    Callar();
    if (ocupado) return; Mirar();
    string codigo = ControlPC.Codigo(false); if (codigo == null) { SinPermiso(); return; }
    int mia = ++orden; oyendo = true; cortar = false; estado.Text = "Escuchando… (Ctrl+Alt+P para terminar)"; pregunta.Text = ""; guia.Text = "Diga su pregunta";
    try
    {
      byte[] wav = await Task.Run(() => Oido.Escuchar(() => cortar, v => Dispatcher.BeginInvoke(new Action(() => { if (oyendo) Nivel(v); }))));
      if (mia != orden) return;
      oyendo = false; Quieta(); guia.Text = "Pregunte sobre lo que ve…";
      if (cerrado) return;
      if (wav == null) { Reintentar("No lo escuché. Repita la pregunta.", codigo); return; }
      ocupado = true; Pensando(); estado.Text = "Entendiendo…";
      var j = await Task.Run(() => Enviar("/pc/oir", codigo, "audio/wav", wav));
      if (mia != orden || cerrado) return; ocupado = false;
      string t = S(j, "text"); if (t.Length < 2) { Quieta(); Reintentar("No entendí. Repita la pregunta.", codigo); return; }
      pregunta.Text = t; Preguntar(t);
    }
    catch (Exception e) { if (mia != orden) return; oyendo = false; ocupado = false; Quieta(); guia.Text = "Pregunte sobre lo que ve…"; Reintentar(e.Message, codigo); }
  }
  async void Preguntar(string t)
  {
    Callar();
    t = (t ?? "").Trim(); if (t.Length == 0 || ocupado) return;
    Mirar(); string codigo = ControlPC.Codigo(false); if (codigo == null) { SinPermiso(); return; }
    int mia = ++orden; ocupado = true; Pensando(); string fallo = null; string conImagen = adjunta;
    try
    {
      string titulo = objetivo == IntPtr.Zero ? "Escritorio" : Titulo(objetivo); IntPtr propia = new WindowInteropHelper(this).Handle;
      estado.Text = "Mirando su pantalla y buscando en la web…";
      byte[] foto = await Task.Run(() => Ventanas.Escritorio(propia)); if (cerrado || mia != orden) return;
      byte[] cuerpo = Encoding.UTF8.GetBytes(new JavaScriptSerializer { MaxJsonLength = 8000000 }.Serialize(new { pregunta = t, ventana = titulo, historial = historial, imagen = "data:image/jpeg;base64," + Convert.ToBase64String(foto), adjunta = conImagen ?? "", voz = conVoz }));
      var j = await Task.Run(() => Enviar("/pc/mirar", codigo, "application/json", cuerpo)); if (cerrado || mia != orden) return;
      if (conImagen != null) Adjuntar(null);
      string r = S(j, "respuesta"); if (S(j, "noPude") == "True") { fallo = r; return; }
      intentos = 0; bool junto = conVoz && S(j, "audio").Length > 0;
      if (junto) { try { await Sonar(S(j, "audio")); } catch { junto = false; } if (cerrado || mia != orden) return; }
      Decir(r); Fuentes(j); if (junto) voz.Play(); else Leer(r, codigo); historial.Add(new { p = t, r = r }); while (historial.Count > 6) historial.RemoveAt(0); Guardar();
      if (r.StartsWith("Listo, borré")) { historial.Clear(); Guardar(); }
      estado.Text = "Miré su pantalla" + (fuentes.Children.Count > 0 ? " y consulté " + fuentes.Children.Count + " fuentes" : ""); pregunta.Text = "";
    }
    catch (Exception e) { fallo = e.Message; }
    finally { if (mia == orden && !cerrado) { ocupado = false; Quieta(); if (fallo != null) { pregunta.Text = ""; Reintentar(fallo, codigo); } } }
  }
  void SinPermiso() { Decir("Primero hay que autorizar esta computadora una vez. Se abre la ventana: toque «Autorizar esta computadora» y después vuelva a pulsar Ctrl+Alt+P."); try { System.Diagnostics.Process.Start(System.Reflection.Assembly.GetExecutingAssembly().Location, "--pc"); } catch { } }
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  static string Titulo(IntPtr h) { StringBuilder s = new StringBuilder(200); GetWindowText(h, s, 200); return s.ToString(); }
  static string S(Dictionary<string, object> d, string k) { object v; return d != null && d.TryGetValue(k, out v) && v != null ? v.ToString() : ""; }
  static Dictionary<string, object> Enviar(string ruta, string codigo, string tipo, byte[] b)
  {
    ServicePointManager.SecurityProtocol = (SecurityProtocolType)3072; JavaScriptSerializer js = new JavaScriptSerializer();
    HttpWebRequest r = (HttpWebRequest)WebRequest.Create(Casa + ruta); r.Method = "POST"; r.ContentType = tipo; r.Headers["Authorization"] = "Bearer " + codigo; r.Timeout = 100000; r.AllowAutoRedirect = false;
    using (Stream s = r.GetRequestStream()) s.Write(b, 0, b.Length);
    try { using (var p = r.GetResponse()) using (var l = new StreamReader(p.GetResponseStream(), Encoding.UTF8)) return js.Deserialize<Dictionary<string, object>>(l.ReadToEnd()); }
    catch (WebException e)
    {
      var p = e.Response as HttpWebResponse; if (p == null) throw new Exception("Sin conexión con Calex.");
      if ((int)p.StatusCode == 401) throw new Exception("La autorización de esta computadora venció. Abra «Guíame en cualquier programa» y toque «Volver a autorizar».");
      using (var l = new StreamReader(p.GetResponseStream(), Encoding.UTF8)) { Dictionary<string, object> j = null; try { j = js.Deserialize<Dictionary<string, object>>(l.ReadToEnd()); } catch { } throw new Exception(S(j, "error").Length > 0 ? S(j, "error") : "Calex no pudo responder."); }
    }
  }

  public static void Main(string[] args)
  {
    int i = Array.IndexOf(args, "--muestra");
    if (i >= 0 && i + 1 < args.Length) { Muestra(args[i + 1]); return; }
    bool primero; using (Mutex u = new Mutex(true, @"Local\Calex.Pantalla", out primero))
    {
      if (!primero) { Calex.Orden(Evento); Thread.Sleep(3200); return; }
      Application app = new Application(); Pantalla w = new Pantalla(false);
      EventWaitHandle ev = new EventWaitHandle(false, EventResetMode.AutoReset, Evento);
      ThreadPool.RegisterWaitForSingleObject(ev, delegate { w.Dispatcher.BeginInvoke(new Action(w.Hablar)); }, null, -1, false);
      w.Loaded += delegate { w.Ubicar(); w.Hablar(); };
      app.Run(w);
    }
  }
  // imagen de la barra con un ejemplo, sin micrófono ni captura (para revisar el diseño)
  static void Muestra(string archivo)
  {
    Application app = new Application(); Pantalla w = new Pantalla(true);
    w.Loaded += async delegate
    {
      w.Ubicar(); w.pregunta.Text = "¿Cuál es la mejor bici?"; w.estado.Text = "Miré «Marketplace»"; w.Decir("Ejemplo: de las que se ven, la segunda conviene más por precio y estado. Antes de comprarla, pregunte por el rodado y los frenos."); w.Nivel(.6);
      w.Fuentes(new JavaScriptSerializer().Deserialize<Dictionary<string, object>>("{\"fuentes\":[{\"n\":1,\"host\":\"ejemplo.com\",\"titulo\":\"Ejemplo\",\"url\":\"https://ejemplo.com\"},{\"n\":2,\"host\":\"es.wikipedia.org\",\"titulo\":\"Ejemplo\",\"url\":\"https://es.wikipedia.org\"}]}"));
      await Task.Delay(700);
      FrameworkElement c = (FrameworkElement)w.Content; int an = (int)w.ActualWidth, al = (int)w.ActualHeight;
      RenderTargetBitmap r = new RenderTargetBitmap(an, al, 96, 96, PixelFormats.Pbgra32); r.Render(w);
      PngBitmapEncoder p = new PngBitmapEncoder(); p.Frames.Add(BitmapFrame.Create(r)); using (FileStream f = File.Create(archivo)) p.Save(f); w.Close();
    };
    app.Run(w);
  }
}
