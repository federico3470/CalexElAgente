// Calex ve y usa una ventana de la PC. Está apagado hasta que usted lo abre y escribe un pedido.
// Ve SOLO la ventana elegida (aunque esté detrás), la envía a la nube de Calex y usa sus botones sin mover el ratón.
// Pide permiso antes de cada paso; nunca toca bancos, contraseñas, consolas ni ajustes del sistema.
using System;
using System.Collections;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Net;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using System.Windows;
using System.Windows.Automation;
using System.Windows.Controls;
using System.Windows.Input;
using System.Windows.Interop;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using Microsoft.Win32;

class Destino { public IntPtr H; public string Titulo; public override string ToString() { return Titulo; } }
class Mando { public int Id; public string Tipo, Nombre; public AutomationElement E; }

static class Ventanas
{
  [StructLayout(LayoutKind.Sequential)] public struct R { public int L, T, Ri, B; }
  delegate bool Enum(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] static extern bool EnumWindows(Enum e, IntPtr l);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint id);
  [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h, out R r);
  [DllImport("user32.dll")] static extern bool PrintWindow(IntPtr h, IntPtr dc, uint flags);
  [DllImport("user32.dll")] public static extern bool SetWindowDisplayAffinity(IntPtr h, uint a);

  // nunca se miran ni se usan: dinero, contraseñas, consolas y herramientas del sistema
  static readonly Regex Prohibido = new Regex(@"banco|bank|paypal|mercado ?pago|ual[aá]|brubank|contrase|password|passkey|1password|bitwarden|keepass|lastpass|wallet|binance|coinbase|tarjeta|checkout|home ?banking|ibkr|interactive brokers|iniciar sesi|sign ?in|log ?in|seguridad de windows", RegexOptions.IgnoreCase);
  static readonly string[] ProcesosProhibidos = { "cmd", "powershell", "pwsh", "windowsterminal", "conhost", "regedit", "mmc", "taskmgr", "systemsettings", "credentialuibroker", "securityhealthui", "wsl", "bash", "mintty", "claude", "calex", "calexavisos", "keepass", "keepassxc", "bitwarden", "1password" };
  static string Titulo(IntPtr h) { StringBuilder s = new StringBuilder(300); GetWindowText(h, s, 300); return s.ToString(); }
  public static bool Permitida(IntPtr h)
  {
    string t = Titulo(h); if (t.Length == 0 || Prohibido.IsMatch(t)) return false;
    try { uint id; GetWindowThreadProcessId(h, out id); if (id == Process.GetCurrentProcess().Id) return false; return !ProcesosProhibidos.Contains(Process.GetProcessById((int)id).ProcessName.ToLower()); } catch { return false; }
  }
  public static List<Destino> Lista()
  {
    List<Destino> l = new List<Destino>();
    EnumWindows(delegate(IntPtr h, IntPtr x) { R r; if (IsWindowVisible(h) && !IsIconic(h) && GetWindowRect(h, out r) && r.Ri - r.L > 200 && r.B - r.T > 150 && Permitida(h) && Titulo(h) != "Program Manager") l.Add(new Destino { H = h, Titulo = Titulo(h) }); return true; }, IntPtr.Zero);
    return l;
  }
  [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr h);
  public static void AlFrente(IntPtr h) { SetForegroundWindow(h); }
  public static bool EstaAlFrente(IntPtr h) { return GetForegroundWindow() == h; }
  public static IntPtr AlfrenteActual() { return GetForegroundWindow(); }
  // foto de esa ventana solamente, aunque esté tapada
  public static byte[] Foto(IntPtr h)
  {
    if (IsIconic(h)) throw new Exception("La ventana está minimizada. Restáurela (puede quedar detrás de otras).");
    R r; if (!GetWindowRect(h, out r)) throw new Exception("La ventana ya no existe.");
    int w = Math.Max(1, r.Ri - r.L), a = Math.Max(1, r.B - r.T);
    using (var b = new System.Drawing.Bitmap(w, a))
    {
      using (var g = System.Drawing.Graphics.FromImage(b)) { IntPtr dc = g.GetHdc(); bool ok = PrintWindow(h, dc, 2); g.ReleaseHdc(dc); if (!ok) throw new Exception("Esa aplicación no permite capturar su ventana."); }
      double k = Math.Min(1.0, 1280.0 / w);
      using (var c = new System.Drawing.Bitmap(b, new System.Drawing.Size((int)(w * k), (int)(a * k))))
      using (MemoryStream m = new MemoryStream()) { c.Save(m, System.Drawing.Imaging.ImageFormat.Jpeg); return m.ToArray(); }
    }
  }
  // sin esto los programas clásicos de Windows muestran sus botones y campos como paneles vacíos
  static bool registrados;
  static void Proveedores() { if (registrados) return; registrados = true; try { ClientSettings.RegisterClientSideProviderAssembly(new System.Reflection.AssemblyName("UIAutomationClientsideProviders, Version=4.0.0.0, Culture=neutral, PublicKeyToken=31bf3856ad364e35")); } catch { } }
  public static List<Mando> Controles(IntPtr h)
  {
    Proveedores();
    List<Mando> l = new List<Mando>(); AutomationElement raiz = AutomationElement.FromHandle(h);
    var tipos = new[] { ControlType.Button, ControlType.Edit, ControlType.MenuItem, ControlType.TabItem, ControlType.ListItem, ControlType.CheckBox, ControlType.RadioButton, ControlType.Hyperlink, ControlType.ComboBox, ControlType.TreeItem, ControlType.Document };
    System.Windows.Automation.Condition c = new AndCondition(new OrCondition(tipos.Select(t => (System.Windows.Automation.Condition)new PropertyCondition(AutomationElement.ControlTypeProperty, t)).ToArray()), new PropertyCondition(AutomationElement.IsEnabledProperty, true), new PropertyCondition(AutomationElement.IsOffscreenProperty, false));
    foreach (AutomationElement e in raiz.FindAll(TreeScope.Descendants, c))
    {
      try { if (e.Current.IsPassword) continue; string n = e.Current.Name; if (string.IsNullOrEmpty(n)) n = e.Current.AutomationId; l.Add(new Mando { Id = l.Count + 1, Tipo = e.Current.ControlType.ProgrammaticName.Replace("ControlType.", ""), Nombre = n ?? "", E = e }); } catch { }
      if (l.Count >= 80) break;
    }
    return l;
  }
  // aplicaciones del menú Inicio (nombre y su identificador); nunca consolas, ajustes del sistema ni desinstaladores
  static readonly Regex AppVedada = new Regex(@"s[ií]mbolo del sistema|command prompt|\bcmd\b|powershell|terminal|consola|console|regist|regedit|\bejecutar\b|\brun\b|administrador|task manager|panel de control|control panel|configuraci|settings|herramientas|tools|desinstal|uninstall|\bwsl\b|ubuntu|debian|bash|python|node|seguridad|security|claude|^calex", RegexOptions.IgnoreCase);
  static string Llano(string s) { return new string((s ?? "").ToLowerInvariant().Normalize(NormalizationForm.FormD).Where(c => char.IsLetterOrDigit(c) || c == ' ').ToArray()).Trim(); }
  static object Com(object o, string n, System.Reflection.BindingFlags f, params object[] a) { return o.GetType().InvokeMember(n, f, null, o, a); }
  public static KeyValuePair<string, string> BuscarApp(string pedido)
  {
    object shell = Activator.CreateInstance(Type.GetTypeFromProgID("Shell.Application"));
    object carpeta = Com(shell, "NameSpace", System.Reflection.BindingFlags.InvokeMethod, "shell:AppsFolder"), items = Com(carpeta, "Items", System.Reflection.BindingFlags.InvokeMethod);
    int n = (int)Com(items, "Count", System.Reflection.BindingFlags.GetProperty); string q = Llano(pedido); var mejor = new KeyValuePair<string, string>(null, null); int puntos = 0;
    for (int i = 0; i < n; i++)
    {
      object it = Com(items, "Item", System.Reflection.BindingFlags.InvokeMethod, i); string nombre = (string)Com(it, "Name", System.Reflection.BindingFlags.GetProperty), id = (string)Com(it, "Path", System.Reflection.BindingFlags.GetProperty), x = Llano(nombre);
      if (q.Length < 2 || x.Length < 2 || AppVedada.IsMatch(nombre) || Prohibido.IsMatch(nombre) || AppVedada.IsMatch(id) || id.IndexOf('"') >= 0 || id.StartsWith("http", StringComparison.OrdinalIgnoreCase)) continue;
      int p = x == q ? 1000 : x.StartsWith(q) ? 800 - x.Length : (" " + x + " ").Contains(" " + q + " ") ? 600 - x.Length : x.Length > 3 && (" " + q + " ").Contains(" " + x + " ") ? 400 + x.Length : 0;
      if (p > puntos) { puntos = p; mejor = new KeyValuePair<string, string>(nombre, id); }
    }
    return mejor;
  }
  public static void AbrirApp(string id) { Process.Start("explorer.exe", "\"shell:AppsFolder\\" + id + "\""); }
  public static void Navegar(string consulta) { Process.Start(new ProcessStartInfo("https://www.google.com/search?q=" + Uri.EscapeDataString(consulta)) { UseShellExecute = true }); }
  // la ventana nueva que apareció (o la que quedó al frente) pasa a ser la que se mira
  [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
  public static Destino Nueva(List<Destino> antes)
  {
    var ahora = Lista(); IntPtr frente = GetForegroundWindow();
    return ahora.FirstOrDefault(v => v.H == frente) ?? ahora.FirstOrDefault(v => !antes.Any(a => a.H == v.H));
  }
  // toda la pantalla (todos los monitores); lo visible de bancos y gestores de contraseñas se tapa antes de enviar
  [DllImport("user32.dll", EntryPoint = "GetWindowRect")] static extern bool Marco(IntPtr h, out R r);
  public static byte[] Escritorio(IntPtr propia)
  {
    var v = System.Windows.Forms.SystemInformation.VirtualScreen;
    using (var b = new System.Drawing.Bitmap(v.Width, v.Height))
    {
      using (var g = System.Drawing.Graphics.FromImage(b))
      {
        g.CopyFromScreen(v.X, v.Y, 0, 0, b.Size);
        var arriba = new System.Drawing.Region(); arriba.MakeEmpty(); var tapar = new System.Drawing.Region(); tapar.MakeEmpty();
        EnumWindows(delegate(IntPtr h, IntPtr x)
        {
          R r; if (h == propia || !IsWindowVisible(h) || IsIconic(h) || !Marco(h, out r) || r.Ri - r.L < 80 || r.B - r.T < 60) return true;
          string t = Titulo(h); if (t.Length == 0 || t == "Program Manager") return true;
          bool secreto = Prohibido.IsMatch(t);
          if (!secreto) try { uint id; GetWindowThreadProcessId(h, out id); string p = Process.GetProcessById((int)id).ProcessName.ToLower(); secreto = p.Contains("keepass") || p.Contains("bitwarden") || p.Contains("1password") || p == "credentialuibroker"; } catch { }
          var zona = new System.Drawing.Rectangle(r.L - v.X, r.T - v.Y, r.Ri - r.L, r.B - r.T);
          if (secreto) { using (var parte = new System.Drawing.Region(zona)) { parte.Exclude(arriba); tapar.Union(parte); } }
          arriba.Union(zona); return true;
        }, IntPtr.Zero);
        g.FillRegion(System.Drawing.Brushes.Black, tapar); arriba.Dispose(); tapar.Dispose();
      }
      double k = Math.Min(1.0, 1800.0 / v.Width); long calidad = 82;
      while (true)
      {
        using (var c = new System.Drawing.Bitmap(b, new System.Drawing.Size((int)(v.Width * k), (int)(v.Height * k))))
        using (MemoryStream m = new MemoryStream())
        {
          var jpg = System.Drawing.Imaging.ImageCodecInfo.GetImageEncoders().First(e => e.MimeType == "image/jpeg");
          var p = new System.Drawing.Imaging.EncoderParameters(1); p.Param[0] = new System.Drawing.Imaging.EncoderParameter(System.Drawing.Imaging.Encoder.Quality, calidad); c.Save(m, jpg, p);
          if (m.Length < 1200000 || k < .3) return m.ToArray();
        }
        k *= .85; calidad = 75;
      }
    }
  }
  // imagen vacía para cuando no hay ninguna ventana elegida
  public static byte[] Vacia() { using (var b = new System.Drawing.Bitmap(64, 64)) using (MemoryStream m = new MemoryStream()) { b.Save(m, System.Drawing.Imaging.ImageFormat.Jpeg); return m.ToArray(); } }

  public static void Pulsar(AutomationElement e)
  {
    object p;
    if (e.TryGetCurrentPattern(InvokePattern.Pattern, out p)) ((InvokePattern)p).Invoke();
    else if (e.TryGetCurrentPattern(SelectionItemPattern.Pattern, out p)) ((SelectionItemPattern)p).Select();
    else if (e.TryGetCurrentPattern(TogglePattern.Pattern, out p)) ((TogglePattern)p).Toggle();
    else if (e.TryGetCurrentPattern(ExpandCollapsePattern.Pattern, out p)) ((ExpandCollapsePattern)p).Expand();
    else throw new Exception("Ese control no se puede usar en segundo plano.");
  }
  public static void Escribir(AutomationElement e, string t)
  {
    object p; if (e.Current.IsPassword) throw new Exception("No escribo contraseñas.");
    if (e.TryGetCurrentPattern(ValuePattern.Pattern, out p) && !((ValuePattern)p).Current.IsReadOnly) ((ValuePattern)p).SetValue(t);
    else throw new Exception("Ese campo no admite escritura en segundo plano.");
  }
}

class ControlPC : Window
{
  const string Casa = "https://calex.federicoreta773.workers.dev", Clave = @"Software\Calex";
  readonly ComboBox ventanas = new ComboBox { Margin = new Thickness(0, 6, 0, 10), Padding = new Thickness(8, 6, 8, 6) };
  readonly TextBox pedido = new TextBox { Height = 62, TextWrapping = TextWrapping.Wrap, AcceptsReturn = false, MaxLength = 600, Padding = new Thickness(10), Background = UI.B(255, 32, 36, 52), Foreground = Brushes.White, CaretBrush = Brushes.White, BorderBrush = UI.B(60, 255, 255, 255) };
  readonly StackPanel diario = new StackPanel(), pregunta = new StackPanel { Visibility = Visibility.Collapsed };
  readonly TextBlock preguntaTexto = UI.T("", 14, Brushes.White, FontWeights.SemiBold);
  readonly Image vista = new Image { MaxHeight = 150, Margin = new Thickness(0, 8, 0, 0) };
  readonly Button empezar, detener, autorizar; readonly ScrollViewer rollo;
  readonly Foco foco = new Foco(); bool guiando; Button guiame;
  TaskCompletionSource<bool> respuesta; volatile bool parar; bool corriendo;

  ControlPC()
  {
    Title = "Calex en su PC"; Width = 430; Height = 680; Background = UI.B(255, 14, 17, 28); Topmost = true; FontFamily = UI.Letra;
    Rect a = SystemParameters.WorkArea; WindowStartupLocation = WindowStartupLocation.Manual; Left = a.Left + 16; Top = a.Bottom - Height - 16;
    DockPanel d = new DockPanel { Margin = new Thickness(18) }; Content = d;
    StackPanel arriba = new StackPanel(); DockPanel.SetDock(arriba, Dock.Top); d.Children.Add(arriba);
    arriba.Children.Add(UI.T("Calex en su PC", 22, Brushes.White, FontWeights.Bold));
    PreviewKeyDown += delegate { };
    TextBlock av = UI.T("Calex ve solo la ventana elegida y envía su captura a la nube. Le pregunta antes de cada paso.", 12.5, UI.B(180, 255, 255, 255), FontWeights.Normal); av.TextWrapping = TextWrapping.Wrap; av.Margin = new Thickness(0, 4, 0, 14); arriba.Children.Add(av);
    autorizar = Boton("Autorizar esta computadora", false); autorizar.Click += delegate { Autorizar(); }; autorizar.Margin = new Thickness(0, 0, 0, 12); arriba.Children.Add(autorizar);
    arriba.Children.Add(UI.T("Ventana", 12, UI.B(170, 255, 255, 255), FontWeights.SemiBold)); arriba.Children.Add(ventanas);
    ventanas.DropDownOpened += delegate { Cargar(); };
    arriba.Children.Add(UI.T("¿Qué necesita?", 12, UI.B(170, 255, 255, 255), FontWeights.SemiBold)); pedido.Margin = new Thickness(0, 6, 0, 10); arriba.Children.Add(pedido);
    StackPanel bs = new StackPanel { Orientation = Orientation.Horizontal }; empezar = Boton("Empezar", true); detener = Boton("Detener (Esc)", false); detener.IsEnabled = false; detener.Margin = new Thickness(10, 0, 0, 0); guiame = Boton("Guíame", false); guiame.Margin = new Thickness(0, 0, 10, 0); guiame.ToolTip = "Ilumina lo que hay que tocar y usted lo toca. Calex no pulsa nada."; bs.Children.Add(guiame); bs.Children.Add(empezar); bs.Children.Add(detener); arriba.Children.Add(bs);
    guiame.Click += delegate { guiando = true; Correr(); };
    empezar.Click += delegate { guiando = false; Correr(); }; detener.Click += delegate { Parar(); };
    preguntaTexto.TextWrapping = TextWrapping.Wrap; preguntaTexto.Margin = new Thickness(0, 14, 0, 8); pregunta.Children.Add(preguntaTexto);
    WrapPanel sn = new WrapPanel(); Button si = Boton("Solo esta acción", true), siempre = Boton("Autorizar todo en este chat", false), no = Boton("No", false); si.Margin = siempre.Margin = no.Margin = new Thickness(0, 0, 8, 8); siempre.ToolTip = "Hace los demás pasos sin preguntar hasta que cierre esta ventana, salvo los delicados (enviar, borrar, pagar…)"; sn.Children.Add(si); sn.Children.Add(siempre); sn.Children.Add(no); pregunta.Children.Add(sn); arriba.Children.Add(pregunta);
    si.Click += delegate { Responder(true); }; siempre.Click += delegate { todo = true; Responder(true); }; no.Click += delegate { Responder(false); };
    arriba.Children.Add(vista);
    rollo = new ScrollViewer { Content = diario, Margin = new Thickness(0, 10, 0, 0), VerticalScrollBarVisibility = ScrollBarVisibility.Auto }; d.Children.Add(rollo);
    PreviewKeyDown += delegate(object s, KeyEventArgs e) { if (e.Key == Key.Escape) Parar(); };
    Closed += delegate { Parar(); };
    SourceInitialized += delegate { Ventanas.SetWindowDisplayAffinity(new WindowInteropHelper(this).Handle, 0x11); };
    Cargar(); if (Codigo(false) != null) autorizar.Content = "Volver a autorizar";
  }
  static Button Boton(string t, bool fuerte)
  {
    Button b = new Button { Content = t, Foreground = Brushes.White, FontSize = 13.5, Cursor = Cursors.Hand, HorizontalAlignment = HorizontalAlignment.Left };
    FrameworkElementFactory f = new FrameworkElementFactory(typeof(Border)); f.SetValue(Border.CornerRadiusProperty, new CornerRadius(18)); f.SetValue(Border.BackgroundProperty, fuerte ? UI.B(255, 56, 108, 240) : UI.B(48, 255, 255, 255)); f.SetValue(Border.PaddingProperty, new Thickness(18, 9, 18, 9));
    f.AppendChild(new FrameworkElementFactory(typeof(ContentPresenter))); b.Template = new ControlTemplate(typeof(Button)) { VisualTree = f };
    b.IsEnabledChanged += delegate { b.Opacity = b.IsEnabled ? 1 : .4; }; return b;
  }
  void Cargar() { Destino antes = ventanas.SelectedItem as Destino; var l = Ventanas.Lista(); l.Insert(0, new Destino { H = IntPtr.Zero, Titulo = "Ninguna: abrir una aplicación o buscar" }); ventanas.ItemsSource = l; ventanas.SelectedItem = l.FirstOrDefault(v => antes != null && v.H == antes.H) ?? l[0]; }
  void Anotar(string t) { TextBlock x = UI.T(t, 13, UI.B(215, 255, 255, 255), FontWeights.Normal); x.TextWrapping = TextWrapping.Wrap; x.Margin = new Thickness(0, 0, 0, 7); diario.Children.Add(x); rollo.ScrollToEnd(); }

  // código propio de esta PC, guardado cifrado para este usuario de Windows
  public static string Codigo(bool nuevo)
  {
    using (RegistryKey k = Registry.CurrentUser.CreateSubKey(Clave))
    {
      byte[] g = k.GetValue("PC") as byte[];
      if (!nuevo) { try { return g == null ? null : Encoding.ASCII.GetString(ProtectedData.Unprotect(g, null, DataProtectionScope.CurrentUser)); } catch { return null; } }
      byte[] r = new byte[32]; using (var azar = new RNGCryptoServiceProvider()) azar.GetBytes(r); string c = BitConverter.ToString(r).Replace("-", "").ToLowerInvariant();
      k.SetValue("PC", ProtectedData.Protect(Encoding.ASCII.GetBytes(c), null, DataProtectionScope.CurrentUser), RegistryValueKind.Binary); return c;
    }
  }
  void Autorizar()
  {
    string url = Casa + "/?pc=" + Codigo(true), perfil = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Calex", "perfil"), exe = null;
    foreach (string c in new[] { @"Microsoft\Edge\Application\msedge.exe", @"Google\Chrome\Application\chrome.exe" }) foreach (var dir in new[] { Environment.SpecialFolder.ProgramFilesX86, Environment.SpecialFolder.ProgramFiles }) { string p = Path.Combine(Environment.GetFolderPath(dir), c); if (exe == null && File.Exists(p)) exe = p; }
    try { if (exe == null) Process.Start(new ProcessStartInfo(url) { UseShellExecute = true }); else Process.Start(new ProcessStartInfo(exe, "--app=" + url + " --user-data-dir=\"" + perfil + "\" --window-size=520,640 --no-first-run") { UseShellExecute = false }); Topmost = false; Anotar("En la ventana que se abrió, toque Autorizar y vuelva aquí."); }
    catch (Exception e) { Anotar("No se pudo abrir el navegador: " + e.Message); }
  }
  bool todo; // «autorizar todo»: dura mientras esta ventana siga abierta o hasta Detener
  // aun con «autorizar todo», estas acciones siempre preguntan
  static readonly Regex Delicado = new Regex(@"envi|send|borr|elimin|delete|remove|quitar|descart|discard|vaciar|compr|buy|purchase|pagar|pago|payment|transfer|public|publish|post|submit|confirm|acept|accept|instal|install|permit|allow|compart|share|cerrar sesi|sign ?out|format|restabl|reset|reemplaz|overwrite|sobrescrib|guardar|save|^s[ií]$|^yes$|^ok$|^aceptar$", RegexOptions.IgnoreCase);
  void Parar() { todo = false; parar = true; foco.Cerrar(false, true); Responder(false); }
  void Responder(bool si) { pregunta.Visibility = Visibility.Collapsed; var r = respuesta; respuesta = null; if (r != null) r.TrySetResult(si); }
  Task<bool> Preguntar(string t) { preguntaTexto.Text = t; pregunta.Visibility = Visibility.Visible; respuesta = new TaskCompletionSource<bool>(); Topmost = true; Activate(); return respuesta.Task; }

  static Dictionary<string, object> Enviar(string codigo, object cuerpo)
  {
    ServicePointManager.SecurityProtocol = (SecurityProtocolType)3072;
    JavaScriptSerializer js = new JavaScriptSerializer { MaxJsonLength = 8000000 };
    HttpWebRequest r = (HttpWebRequest)WebRequest.Create(Casa + "/pc/paso"); r.Method = "POST"; r.ContentType = "application/json"; r.Headers["Authorization"] = "Bearer " + codigo; r.Timeout = 60000; r.AllowAutoRedirect = false;
    byte[] b = Encoding.UTF8.GetBytes(js.Serialize(cuerpo)); using (Stream s = r.GetRequestStream()) s.Write(b, 0, b.Length);
    try { using (var p = r.GetResponse()) using (var l = new StreamReader(p.GetResponseStream(), Encoding.UTF8)) return js.Deserialize<Dictionary<string, object>>(l.ReadToEnd()); }
    catch (WebException e) { var p = e.Response as HttpWebResponse; if (p != null) using (var l = new StreamReader(p.GetResponseStream(), Encoding.UTF8)) { var j = js.Deserialize<Dictionary<string, object>>(l.ReadToEnd()); if (j != null && j.ContainsKey("error")) throw new Exception((string)j["error"]); } throw; }
  }
  static string S(Dictionary<string, object> d, string k) { object v; return d.TryGetValue(k, out v) && v != null ? v.ToString() : ""; }

  async void Correr()
  {
    if (corriendo) return; string tarea = pedido.Text.Trim(), codigo = Codigo(false); Destino v = ventanas.SelectedItem as Destino;
    if (codigo == null) { Anotar("Primero toque «Autorizar esta computadora»."); return; }
    if (v == null || tarea.Length == 0) { Anotar("Elija una ventana y escriba qué necesita."); return; }
    corriendo = true; parar = false; empezar.IsEnabled = false; detener.IsEnabled = true; ventanas.IsEnabled = false; diario.Children.Clear();
    List<string> hechos = new List<string>();
    try
    {
      for (int paso = 1; paso <= 12 && !parar; paso++)
      {
        bool sin = v.H == IntPtr.Zero;
        if (!sin && !Ventanas.Permitida(v.H)) { Anotar("Me detuve: esa ventana ahora muestra algo que no puedo mirar (dinero, contraseñas o sistema)."); break; }
        Anotar(sin ? "Pensando…" : "Mirando «" + v.Titulo + "»…");
        byte[] foto = sin ? Ventanas.Vacia() : await Task.Run(() => Ventanas.Foto(v.H)); List<Mando> mandos = sin ? new List<Mando>() : await Task.Run(() => Ventanas.Controles(v.H));
        BitmapImage img = new BitmapImage(); img.BeginInit(); img.CacheOption = BitmapCacheOption.OnLoad; img.StreamSource = new MemoryStream(foto); img.EndInit(); vista.Source = sin ? null : img;
        var cuerpo = new { tarea = tarea, ventana = sin ? "(ninguna)" : v.Titulo, hechos = hechos, imagen = "data:image/jpeg;base64," + Convert.ToBase64String(foto), controles = mandos.Select(m => new { id = m.Id, tipo = m.Tipo, nombre = m.Nombre }).ToArray() };
        if (parar) break;
        var j = await Task.Run(() => Enviar(codigo, cuerpo));
        if (parar) break;
        string accion = S(j, "accion"), dice = S(j, "explicacion");
        if (guiando && (accion == "abrir" || accion == "buscar" || accion == "pulsar" || accion == "escribir"))
        {
          WindowState = WindowState.Minimized; bool sigue;
          if (accion == "abrir" || accion == "buscar")
          {
            string q = S(j, "texto"), titulo = accion == "abrir" ? "Abra «" + q + "»" : "Busque en internet: " + q;
            await Task.Delay(250); sigue = await foco.Mostrar("Paso " + paso, titulo, (accion == "abrir" ? "Toque el botón Inicio, escriba el nombre y ábrala. Después toque «Listo, siguiente»." : "Hágalo en su navegador y después toque «Listo, siguiente».") + "\n" + dice, null, false);
            if (!sigue) break; await Task.Delay(600); Destino otra = Ventanas.Nueva(Ventanas.Lista()); if (otra != null) v = otra; hechos.Add(titulo + " (hecho por el usuario)"); continue;
          }
          int ig; int.TryParse(S(j, "id"), out ig); Mando mg = mandos.FirstOrDefault(x => x.Id == ig); if (mg == null) { Anotar("El paso propuesto no es válido."); WindowState = WindowState.Normal; break; }
          string ng = mg.Nombre.Length > 70 ? mg.Nombre.Substring(0, 70) : mg.Nombre, tg = S(j, "texto");
          Ventanas.AlFrente(v.H); await Task.Delay(450);
          System.Windows.Automation.AutomationElement el = mg.E;
          sigue = await foco.Mostrar("Paso " + paso, accion == "pulsar" ? "Toque «" + ng + "»" : "Escriba en «" + ng + "»", accion == "pulsar" ? dice : "Escriba: " + tg + "\nCuando termine, toque «Listo, siguiente».\n" + dice, () => el.Current.BoundingRectangle, accion == "pulsar");
          if (!sigue) break; hechos.Add((accion == "pulsar" ? "el usuario tocó «" : "el usuario escribió en «") + ng + "»"); await Task.Delay(1200); continue;
        }
        if (guiando) { WindowState = WindowState.Normal; Anotar((accion == "listo" ? "Listo. " : "No puedo seguir la guía. ") + dice); break; }
        if (accion == "abrir" || accion == "buscar")
        {
          string q = S(j, "texto"); var app = new KeyValuePair<string, string>(null, null);
          if (accion == "abrir") { app = Ventanas.BuscarApp(q); if (app.Value == null) { Anotar("No encontré una aplicación que pueda abrir llamada «" + q + "»."); break; } }
          string haré = accion == "abrir" ? "Abrir la aplicación «" + app.Key + "»" : "Buscar en internet: " + q;
          if (hechos.Contains(haré + " (hecho)")) { Anotar("Listo."); break; }
          if (!todo && !await Preguntar(haré + "\n\n" + dice)) { Anotar("No se hizo el paso."); break; }
          if (parar) break;
          var antes = Ventanas.Lista(); if (accion == "abrir") Ventanas.AbrirApp(app.Value); else Ventanas.Navegar(q);
          hechos.Add(haré + " (hecho)"); Anotar("Hecho: " + haré);
          await Task.Delay(3500); Destino nueva = Ventanas.Nueva(antes);
          if (nueva != null) { v = nueva; Cargar(); ventanas.SelectedItem = ((List<Destino>)ventanas.ItemsSource).FirstOrDefault(x => x.H == nueva.H); }
          else if (accion == "buscar") { Anotar("Listo. La búsqueda quedó abierta en su navegador."); break; }
          continue;
        }
        if (accion == "enter" && !guiando && !sin)
        {
          int ie; int.TryParse(S(j, "id"), out ie); Mando me = mandos.FirstOrDefault(x => x.Id == ie); if (me == null) { Anotar("El paso propuesto no es válido."); break; }
          // Enter puede enviar o confirmar: se pregunta siempre, aun con «autorizar todo»
          if (!await Preguntar("Presionar Enter en «" + me.Nombre + "». La ventana pasará al frente.\n\n" + dice)) { Anotar("No se hizo el paso."); break; }
          if (parar || !Ventanas.Permitida(v.H)) break;
          Ventanas.AlFrente(v.H); await Task.Delay(350); me.E.SetFocus(); await Task.Delay(150);
          if (!Ventanas.EstaAlFrente(v.H)) { Anotar("No pude traer la ventana al frente; no presioné nada."); break; }
          System.Windows.Forms.SendKeys.SendWait("{ENTER}"); hechos.Add("presioné Enter en «" + me.Nombre + "»"); Anotar("Hecho: Enter"); await Task.Delay(1500); continue;
        }
        if (accion != "pulsar" && accion != "escribir") { Anotar((accion == "listo" ? "Listo. " : "No puedo seguir. ") + dice); break; }
        int id; int.TryParse(S(j, "id"), out id); Mando m2 = mandos.FirstOrDefault(x => x.Id == id); if (m2 == null) { Anotar("El paso propuesto no es válido."); break; }
        string texto = S(j, "texto"), nombre = m2.Nombre.Length > 80 ? m2.Nombre.Substring(0, 80) : m2.Nombre;
        // se muestra lo que realmente se va a hacer, no solo lo que explica la inteligencia
        string que = accion == "pulsar" ? "Pulsar «" + nombre + "» (" + m2.Tipo + ")" : "Escribir en «" + nombre + "» y reemplazar su contenido por:\n" + texto;
        bool delicado = Delicado.IsMatch(nombre);
        if ((!todo || delicado) && !await Preguntar((delicado ? "Acción delicada: confírmela.\n\n" : "") + que + "\n\n" + dice)) { Anotar("No se hizo el paso."); break; }
        if (parar || sin || !Ventanas.Permitida(v.H)) break;
        await Task.Run(() => { if (accion == "pulsar") Ventanas.Pulsar(m2.E); else Ventanas.Escribir(m2.E, texto); });
        hechos.Add(accion + " «" + nombre + "»" + (accion == "escribir" ? ": " + texto : "")); Anotar("Hecho: " + que.Split('\n')[0]);
        await Task.Delay(1200);
      }
    }
    catch (Exception e) { Anotar("Algo falló: " + e.Message); }
    finally { foco.Cerrar(false, true); if (guiando) WindowState = WindowState.Normal; corriendo = false; empezar.IsEnabled = true; detener.IsEnabled = false; ventanas.IsEnabled = true; pregunta.Visibility = Visibility.Collapsed; if (parar) Anotar("Detenido."); }
  }

  public static void Main()
  {
    bool primero; using (Mutex u = new Mutex(true, @"Local\Calex.ControlPC", out primero))
    {
      if (!primero) return;
      new Application().Run(new ControlPC());
    }
  }
}

// Encargos del agente de la nube a esta PC: pide abrir una aplicación o escribir un texto, y aquí SIEMPRE se le pregunta al usuario.
// Nada se hace solo: cada encargo se muestra con lo que haría y la persona decide. Las aplicaciones y ventanas prohibidas siguen bloqueadas.
static class Encargos
{
  const string Casa = "https://calex.federicoreta773.workers.dev";
  static Thread hilo;
  public static void Iniciar() { if (hilo != null) return; hilo = new Thread(Bucle) { IsBackground = true }; hilo.Start(); }
  static string S(Dictionary<string, object> d, string k) { object v; return d != null && d.TryGetValue(k, out v) && v != null ? v.ToString() : ""; }
  static Dictionary<string, object> Llamar(string ruta, string codigo, object cuerpo, int espera)
  {
    ServicePointManager.SecurityProtocol = (SecurityProtocolType)3072;
    JavaScriptSerializer js = new JavaScriptSerializer();
    HttpWebRequest r = (HttpWebRequest)WebRequest.Create(Casa + ruta); r.Method = "POST"; r.ContentType = "application/json"; r.Headers["Authorization"] = "Bearer " + codigo; r.Timeout = espera; r.AllowAutoRedirect = false;
    byte[] b = Encoding.UTF8.GetBytes(js.Serialize(cuerpo)); using (Stream s = r.GetRequestStream()) s.Write(b, 0, b.Length);
    try { using (var p = r.GetResponse()) using (var l = new StreamReader(p.GetResponseStream(), Encoding.UTF8)) return js.Deserialize<Dictionary<string, object>>(l.ReadToEnd()); }
    catch (WebException e) { var p = e.Response as HttpWebResponse; if (p != null) { using (p) using (var l = new StreamReader(p.GetResponseStream(), Encoding.UTF8)) { try { return js.Deserialize<Dictionary<string, object>>(l.ReadToEnd()); } catch { } } } return null; }
  }
  static void Bucle()
  {
    while (true)
    {
      try
      {
        string codigo = null; try { codigo = ControlPC.Codigo(false); } catch { }
        if (codigo == null) { Thread.Sleep(12000); continue; }
        var j = Llamar("/pc/cmd/pedir", codigo, new { }, 20000);
        string id = S(j, "id");
        if (id.Length == 0) { Thread.Sleep(3500); continue; }
        string tipo = S(j, "tipo"), app = S(j, "app"), texto = S(j, "texto"), res = ""; bool ok = false;
        if (tipo != "abrir" && tipo != "escribir" && tipo != "abrir_escribir") res = "No entiendo ese encargo.";
        else
        {
          string detalle = "Calex (desde la nube) le pide:\n\n"
            + (app.Length > 0 && tipo != "escribir" ? "• Abrir la aplicación «" + app + "» en esta PC.\n" : "")
            + (texto.Length > 0 ? "• Escribir en su ventana, tal cual: «" + texto + "»\n" : "")
            + "\nNo se escribe ninguna contraseña ni se toca dinero, bancos o ajustes del sistema. Si no quiere, elija No.";
          bool si = Confirmar("Calex quiere usar esta PC", detalle);
          if (!si) res = "El usuario no lo permitió.";
          else { try { res = Ejecutar(tipo, app, texto); ok = true; } catch (Exception e) { res = e.Message; } }
        }
        Llamar("/pc/cmd/listo", codigo, new { id = id, ok = ok, resultado = res }, 15000);
      }
      catch { Thread.Sleep(8000); }
    }
  }
  static bool Confirmar(string titulo, string detalle)
  {
    bool? r = null;
    Thread th = new Thread(delegate () { try { var w = new VentanaEncargo(titulo, detalle); r = w.ShowDialog(); } catch { r = false; } });
    th.SetApartmentState(ApartmentState.STA); th.IsBackground = true; th.Start(); th.Join();
    return r == true;
  }
  static string Llano(string s) { return new string((s ?? "").ToLowerInvariant().Normalize(NormalizationForm.FormD).Where(c => char.IsLetterOrDigit(c) || c == ' ').ToArray()).Trim(); }
  static string Ejecutar(string tipo, string app, string texto)
  {
    string res = "";
    Thread th = new Thread(delegate ()
    {
      try
      {
        if (tipo == "abrir" || tipo == "abrir_escribir")
        {
          var encontrada = Ventanas.BuscarApp(app);
          if (encontrada.Value == null) { res = "No encontré una aplicación que pueda abrir llamada «" + app + "»."; return; }
          var antes = Ventanas.Lista();
          Ventanas.AbrirApp(encontrada.Value);
          res = "Se abrió «" + encontrada.Key + "».";
          Thread.Sleep(3800);
          if (texto.Length > 0)
          {
            Destino nueva = Ventanas.Nueva(antes);
            if (nueva == null) { res += " No apareció una ventana nueva donde escribir."; return; }
            EscribirEn(nueva.H, texto); res += " Se escribió el texto en «" + nueva.Titulo + "».";
          }
          return;
        }
        // escribir en una ventana que ya está abierta: la que coincida con la aplicación pedida o, si no, la que está al frente
        IntPtr h = IntPtr.Zero;
        foreach (var d in Ventanas.Lista()) if (app.Length == 0 || Llano(d.Titulo).Contains(Llano(app))) { h = d.H; break; }
        if (h == IntPtr.Zero) h = Ventanas.AlfrenteActual();
        if (h == IntPtr.Zero || !Ventanas.Permitida(h)) { res = "No encontré una ventana permitida donde escribir."; return; }
        EscribirEn(h, texto); res = "Se escribió el texto.";
      }
      catch (Exception e) { res = "Falló: " + e.Message; }
    });
    th.SetApartmentState(ApartmentState.STA); th.IsBackground = true; th.Start(); th.Join();
    return res;
  }
  static void EscribirEn(IntPtr h, string texto)
  {
    Ventanas.AlFrente(h); Thread.Sleep(650);
    if (!Ventanas.EstaAlFrente(h)) throw new Exception("No pude traer la ventana al frente.");
    System.Windows.Forms.Clipboard.SetText(texto);
    System.Windows.Forms.SendKeys.SendWait("^v");
    Thread.Sleep(450);
  }
}

class VentanaEncargo : Window
{
  public VentanaEncargo(string titulo, string detalle)
  {
    Title = titulo; Width = 450; SizeToContent = SizeToContent.Height; WindowStartupLocation = WindowStartupLocation.CenterScreen; Topmost = true; ResizeMode = ResizeMode.NoResize;
    Background = UI.B(255, 14, 17, 28); Foreground = Brushes.White; FontFamily = UI.Letra;
    StackPanel s = new StackPanel { Margin = new Thickness(22) };
    s.Children.Add(UI.T(titulo, 19, Brushes.White, FontWeights.Bold));
    TextBlock d = UI.T(detalle, 13.5, UI.B(230, 255, 255, 255), FontWeights.Normal); d.TextWrapping = TextWrapping.Wrap; d.LineHeight = 20; d.TextTrimming = TextTrimming.None; d.Margin = new Thickness(0, 10, 0, 6); s.Children.Add(d);
    s.Children.Add(UI.T("Si no responde, esta ventana se cierra sola a los 70 segundos y no se hace nada.", 11.5, UI.B(170, 255, 255, 255), FontWeights.Normal));
    StackPanel bs = new StackPanel { Orientation = Orientation.Horizontal, HorizontalAlignment = HorizontalAlignment.Right, Margin = new Thickness(0, 16, 0, 0) };
    Button no = Boton("No", false), si = Boton("Permitir", true); si.Margin = new Thickness(10, 0, 0, 0);
    no.Click += delegate { DialogResult = false; }; si.Click += delegate { DialogResult = true; };
    bs.Children.Add(no); bs.Children.Add(si); s.Children.Add(bs); Content = s;
    System.Windows.Threading.DispatcherTimer t = new System.Windows.Threading.DispatcherTimer { Interval = TimeSpan.FromSeconds(70) };
    t.Tick += delegate { t.Stop(); try { DialogResult = false; } catch { Close(); } }; t.Start();
    Loaded += delegate { Activate(); si.Focus(); };
  }
  static Button Boton(string t, bool fuerte)
  {
    Button b = new Button { Content = t, Foreground = Brushes.White, FontSize = 13.5, Cursor = Cursors.Hand };
    FrameworkElementFactory f = new FrameworkElementFactory(typeof(Border)); f.SetValue(Border.CornerRadiusProperty, new CornerRadius(18)); f.SetValue(Border.BackgroundProperty, fuerte ? UI.B(255, 56, 108, 240) : UI.B(48, 255, 255, 255)); f.SetValue(Border.PaddingProperty, new Thickness(18, 9, 18, 9));
    f.AppendChild(new FrameworkElementFactory(typeof(ContentPresenter))); b.Template = new ControlTemplate(typeof(Button)) { VisualTree = f }; return b;
  }
}
