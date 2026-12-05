// Tareas en segundo plano, a la vista: Calex crea una página en su carpeta, la prueba en un navegador oculto y sin red,
// corrige lo que encuentre y avisa al terminar. Hay un ícono mientras trabaja, un botón para detener y un registro de cada paso.
// Solo escribe dentro de la carpeta de tareas. No instala, no borra archivos suyos, no publica ni envía nada.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Net;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;
using WinForms = System.Windows.Forms;

public static class Probador
{
  public static string Navegador()
  {
    foreach (var dir in new[] { Environment.SpecialFolder.ProgramFilesX86, Environment.SpecialFolder.ProgramFiles })
      foreach (string c in new[] { @"Microsoft\Edge\Application\msedge.exe", @"Google\Chrome\Application\chrome.exe" }) { string p = Path.Combine(Environment.GetFolderPath(dir), c); if (File.Exists(p)) return p; }
    return null;
  }
  // se ejecuta dentro de la página: anota errores, toca el menú y revisa lo básico
  const string Sonda = @"<script>(function(){var P=[];window.addEventListener('error',function(e){P.push('Error de JavaScript: '+(e.message||'recurso que no carga'))},true);var ce=console.error;console.error=function(){P.push('console.error: '+[].join.call(arguments,' ').slice(0,200));ce.apply(console,arguments)};
function fin(){try{var d=document,nav=d.querySelectorAll('nav a, nav button, header a, header button, [class*=menu] a, [class*=menu] button');if(!nav.length)P.push('No se encontró un menú de navegación');
[].slice.call(nav,0,12).forEach(function(a){var h=a.getAttribute('href');if(h&&h.charAt(0)==='#'&&h.length>1&&!d.getElementById(h.slice(1)))P.push('El enlace del menú «'+a.textContent.trim().slice(0,30)+'» apunta a '+h+', que no existe');try{a.click()}catch(x){P.push('Al tocar «'+a.textContent.trim().slice(0,30)+'»: '+x.message)}});
if((d.body.innerText||'').trim().length<80)P.push('La página casi no tiene texto');if(d.documentElement.scrollWidth>window.innerWidth+4)P.push('La página se sale del ancho de la pantalla');}catch(x){P.push('La prueba falló: '+x.message)}
setTimeout(function(){var r=d.createElement('pre');r.id='calex-informe';r.textContent='INFORME['+encodeURIComponent(JSON.stringify(P.filter(function(v,i){return P.indexOf(v)===i}).slice(0,12)))+']';d.body.appendChild(r)},700)}
if(document.readyState==='complete')setTimeout(fin,600);else window.addEventListener('load',function(){setTimeout(fin,600)})})();</script>";

  static string Correr(string exe, string perfil, string extra, string url, int ancho, int alto)
  {
    // sin acceso a la red: la página generada no puede conectarse a ningún lado mientras se prueba
    ProcessStartInfo p = new ProcessStartInfo(exe, "--headless=new --disable-gpu --no-first-run --no-default-browser-check --disable-extensions --host-resolver-rules=\"MAP * ~NOTFOUND\" --user-data-dir=\"" + perfil + "\" --window-size=" + ancho + "," + alto + " --virtual-time-budget=7000 " + extra + " \"" + url + "\"")
    { UseShellExecute = false, CreateNoWindow = true, RedirectStandardOutput = true, StandardOutputEncoding = Encoding.UTF8 };
    using (Process x = Process.Start(p)) { var salida = x.StandardOutput.ReadToEndAsync(); if (!x.WaitForExit(45000)) { try { x.Kill(); } catch { } throw new Exception("El navegador oculto tardó demasiado."); } return salida.Wait(5000) ? salida.Result : ""; }
  }
  public static List<string> Revisar(string carpeta, string html)
  {
    string exe = Navegador(); if (exe == null) throw new Exception("No encontré Edge ni Chrome.");
    string copia = Path.Combine(carpeta, "_prueba.html"), perfil = Path.Combine(Path.GetTempPath(), "calex-prueba");
    int i = html.IndexOf("<head", StringComparison.OrdinalIgnoreCase); if (i >= 0) i = html.IndexOf('>', i) + 1; if (i <= 0) i = 0;
    File.WriteAllText(copia, html.Insert(i, Sonda), new UTF8Encoding(false));
    List<string> problemas = new List<string>();
    foreach (var t in new[] { new[] { 1280, 860 }, new[] { 500, 860 } })
    {
      string dom = Correr(exe, perfil, "--dump-dom", new Uri(copia).AbsoluteUri, t[0], t[1]);
      var m = Regex.Matches(dom, @"INFORME\[([A-Za-z0-9%_.!~*'()-]*)\]").Cast<Match>().LastOrDefault();
      if (m == null) { problemas.Add("La prueba no terminó: puede haber un bucle o un error grave de JavaScript"); continue; }
      foreach (object o in (object[])new JavaScriptSerializer().DeserializeObject(Uri.UnescapeDataString(m.Groups[1].Value))) { string s = (t[0] < 700 ? "En celular: " : "") + o; if (!problemas.Contains(s) && !problemas.Contains(o.ToString())) problemas.Add(s); }
    }
    File.Delete(copia); return problemas;
  }
  public static void Capturas(string carpeta)
  {
    string exe = Navegador(), perfil = Path.Combine(Path.GetTempPath(), "calex-prueba"), url = new Uri(Path.Combine(carpeta, "index.html")).AbsoluteUri;
    Correr(exe, perfil, "--screenshot=\"" + Path.Combine(carpeta, "captura-computadora.png") + "\"", url, 1280, 860);
    Correr(exe, perfil, "--screenshot=\"" + Path.Combine(carpeta, "captura-celular.png") + "\"", url, 500, 860);
  }
}

class Tareas : Window
{
  const string Casa = "https://calex.federicoreta773.workers.dev";
  readonly TextBox pedido = new TextBox { Height = 70, TextWrapping = TextWrapping.Wrap, MaxLength = 2000, Padding = new Thickness(10), Background = UI.B(255, 32, 36, 52), Foreground = Brushes.White, CaretBrush = Brushes.White, BorderBrush = UI.B(60, 255, 255, 255), Margin = new Thickness(0, 6, 0, 10) };
  readonly StackPanel diario = new StackPanel(); readonly Button empezar = Boton("Empezar", true), detener = Boton("Detener", false), ver = Boton("Ver el resultado", false);
  readonly WinForms.NotifyIcon icono = new WinForms.NotifyIcon(); volatile bool parar; bool corriendo, salir; string carpeta;

  Tareas()
  {
    Title = "Tareas de Calex"; Width = 470; Height = 620; Background = UI.B(255, 14, 17, 28); FontFamily = UI.Letra; WindowStartupLocation = WindowStartupLocation.CenterScreen;
    DockPanel d = new DockPanel { Margin = new Thickness(18) }; Content = d; StackPanel a = new StackPanel(); DockPanel.SetDock(a, Dock.Top); d.Children.Add(a);
    a.Children.Add(UI.T("Tareas en segundo plano", 21, Brushes.White, FontWeights.Bold));
    TextBlock av = UI.T("Pida una página. Calex la crea, la prueba sin molestarlo y le avisa. Puede cerrar esta ventana: sigue trabajando junto al reloj.", 12.5, UI.B(180, 255, 255, 255), FontWeights.Normal); av.TextWrapping = TextWrapping.Wrap; av.Margin = new Thickness(0, 4, 0, 12); a.Children.Add(av);
    Button aut = Boton("Autorizar esta computadora", false); aut.Margin = new Thickness(0, 0, 0, 10); aut.Click += delegate { Autorizar(); }; if (ControlPC.Codigo(false) == null) a.Children.Add(aut);
    a.Children.Add(pedido); pedido.Text = "Una página para una panadería con menú: inicio, productos y contacto";
    WrapPanel b = new WrapPanel(); empezar.Margin = detener.Margin = ver.Margin = new Thickness(0, 0, 10, 8); detener.IsEnabled = false; ver.IsEnabled = false; b.Children.Add(empezar); b.Children.Add(detener); b.Children.Add(ver); a.Children.Add(b);
    d.Children.Add(new ScrollViewer { Content = diario, Margin = new Thickness(0, 10, 0, 0), VerticalScrollBarVisibility = ScrollBarVisibility.Auto });
    empezar.Click += delegate { Hacer(); }; detener.Click += delegate { parar = true; Anotar("Deteniendo al terminar el paso actual…"); };
    ver.Click += delegate { if (carpeta != null) Process.Start("explorer.exe", "\"" + carpeta + "\""); };
    try { icono.Icon = System.Drawing.Icon.ExtractAssociatedIcon(System.Reflection.Assembly.GetExecutingAssembly().Location); } catch { icono.Icon = System.Drawing.SystemIcons.Information; }
    var m = new WinForms.ContextMenuStrip(); m.Items.Add("Ver tareas", null, delegate { Mostrar(); }); m.Items.Add("Detener", null, delegate { parar = true; }); m.Items.Add("Salir", null, delegate { parar = true; salir = true; Close(); });
    icono.ContextMenuStrip = m; icono.MouseDoubleClick += delegate { Mostrar(); }; icono.BalloonTipClicked += delegate { Mostrar(); };
    Closing += delegate(object s, System.ComponentModel.CancelEventArgs e) { if (corriendo && !salir) { e.Cancel = true; Hide(); icono.ShowBalloonTip(3000, "Calex sigue trabajando", "Le aviso al terminar.", WinForms.ToolTipIcon.Info); } };
    Closed += delegate { icono.Visible = false; icono.Dispose(); Application.Current.Shutdown(); };
  }
  static Button Boton(string t, bool fuerte)
  {
    Button b = new Button { Content = t, Foreground = Brushes.White, FontSize = 13.5, HorizontalAlignment = HorizontalAlignment.Left };
    FrameworkElementFactory f = new FrameworkElementFactory(typeof(Border)); f.SetValue(Border.CornerRadiusProperty, new CornerRadius(18)); f.SetValue(Border.BackgroundProperty, fuerte ? UI.B(255, 56, 108, 240) : UI.B(48, 255, 255, 255)); f.SetValue(Border.PaddingProperty, new Thickness(18, 9, 18, 9));
    f.AppendChild(new FrameworkElementFactory(typeof(ContentPresenter))); b.Template = new ControlTemplate(typeof(Button)) { VisualTree = f }; b.IsEnabledChanged += delegate { b.Opacity = b.IsEnabled ? 1 : .4; }; return b;
  }
  void Mostrar() { Show(); WindowState = WindowState.Normal; Activate(); }
  void Anotar(string t)
  {
    string l = DateTime.Now.ToString("HH:mm:ss") + "  " + t; TextBlock x = UI.T(l, 12.5, UI.B(215, 255, 255, 255), FontWeights.Normal); x.TextWrapping = TextWrapping.Wrap; x.Margin = new Thickness(0, 0, 0, 6); diario.Children.Add(x);
    ((ScrollViewer)diario.Parent).ScrollToEnd(); if (carpeta != null) try { File.AppendAllText(Path.Combine(carpeta, "registro.txt"), l + Environment.NewLine); } catch { }
  }
  void Autorizar()
  {
    try { string url = Casa + "/?pc=" + ControlPC.Codigo(true), exe = Probador.Navegador(); if (exe == null) Process.Start(new ProcessStartInfo(url) { UseShellExecute = true }); else Process.Start(new ProcessStartInfo(exe, "--app=" + url + " --user-data-dir=\"" + Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Calex", "perfil") + "\" --window-size=520,640") { UseShellExecute = false }); Anotar("En la ventana que se abrió, toque Autorizar y vuelva aquí."); }
    catch (Exception e) { Anotar("No se pudo abrir el navegador: " + e.Message); }
  }
  static string Pedir(string codigo, object cuerpo)
  {
    ServicePointManager.SecurityProtocol = (SecurityProtocolType)3072; var js = new JavaScriptSerializer { MaxJsonLength = 8000000 };
    HttpWebRequest r = (HttpWebRequest)WebRequest.Create(Casa + "/pc/pagina"); r.Method = "POST"; r.ContentType = "application/json"; r.Headers["Authorization"] = "Bearer " + codigo; r.Timeout = r.ReadWriteTimeout = 180000; r.AllowAutoRedirect = false;
    byte[] b = Encoding.UTF8.GetBytes(js.Serialize(cuerpo)); using (Stream s = r.GetRequestStream()) s.Write(b, 0, b.Length);
    try { using (var p = r.GetResponse()) using (var l = new StreamReader(p.GetResponseStream(), Encoding.UTF8)) return (string)js.Deserialize<Dictionary<string, object>>(l.ReadToEnd())["html"]; }
    catch (WebException e) { var p = e.Response as HttpWebResponse; if (p != null) using (var l = new StreamReader(p.GetResponseStream(), Encoding.UTF8)) { string t = l.ReadToEnd(); var m = Regex.Match(t, "\"error\"\\s*:\\s*\"([^\"]+)\""); if (m.Success) throw new Exception(m.Groups[1].Value); } throw; }
  }
  async void Hacer()
  {
    if (corriendo) return; string q = pedido.Text.Trim(), codigo = ControlPC.Codigo(false);
    if (codigo == null) { Anotar("Primero autorice esta computadora."); return; } if (q.Length == 0) return;
    corriendo = true; parar = false; empezar.IsEnabled = false; detener.IsEnabled = true; ver.IsEnabled = false; diario.Children.Clear(); icono.Visible = true; icono.Text = "Calex está trabajando";
    string resultado = "La tarea se detuvo.";
    try
    {
      string raiz = Directory.Exists(@"D:\") ? @"D:\Calex-Tareas" : Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments), "Calex-Tareas");
      string nombre = Regex.Replace(q.ToLowerInvariant(), @"[^a-z0-9]+", "-").Trim('-'); if (nombre.Length > 30) nombre = nombre.Substring(0, 30).Trim('-');
      carpeta = Path.Combine(raiz, DateTime.Now.ToString("yyyy-MM-dd-HHmmss") + "-" + nombre); Directory.CreateDirectory(carpeta);
      Anotar("Carpeta: " + carpeta); Anotar("Escribiendo la página…");
      string html = await Task.Run(() => Pedir(codigo, new { pedido = q }));
      List<string> problemas = new List<string>();
      for (int vuelta = 0; vuelta <= 2 && !parar; vuelta++)
      {
        File.WriteAllText(Path.Combine(carpeta, "index.html"), html, new UTF8Encoding(false));
        Anotar("Probando en un navegador oculto (computadora y celular)…"); problemas = await Task.Run(() => Probador.Revisar(carpeta, html));
        if (problemas.Count == 0) { Anotar("La prueba no encontró problemas."); break; }
        foreach (string p in problemas) Anotar("Encontré: " + p);
        if (vuelta == 2 || parar) break;
        Anotar("Corrigiendo…"); var actual = html; var lista = problemas.ToArray(); html = await Task.Run(() => Pedir(codigo, new { pedido = q, html = actual, problemas = lista }));
      }
      if (!parar) { Anotar("Sacando capturas…"); await Task.Run(() => Probador.Capturas(carpeta)); resultado = problemas.Count == 0 ? "Su página está lista y pasó la prueba." : "Su página está lista, con " + problemas.Count + " observaciones sin resolver."; }
    }
    catch (Exception e) { resultado = "No se pudo terminar: " + e.Message; }
    Anotar(resultado); corriendo = false; empezar.IsEnabled = true; detener.IsEnabled = false; ver.IsEnabled = carpeta != null; icono.Text = "Calex terminó"; icono.ShowBalloonTip(8000, "Calex", resultado, WinForms.ToolTipIcon.Info);
  }
  public static void Main()
  {
    bool primero; using (Mutex u = new Mutex(true, @"Local\Calex.Tareas", out primero))
    {
      if (!primero) return;
      Application app = new Application { ShutdownMode = ShutdownMode.OnExplicitShutdown }; Tareas t = new Tareas(); t.Show(); app.Run();
    }
  }
}
