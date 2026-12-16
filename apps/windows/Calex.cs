// Calex para Windows: abre https://calex.federicoreta773.workers.dev como una aplicación (sin barra del navegador) con el Microsoft Edge (o Chrome) que ya tiene.
// Queda en el área de notificación (junto al reloj) y el atajo Ctrl+Alt+C abre el asistente de voz en una ventana propia.
// Guarda su perfil en %LOCALAPPDATA%\Calex, así la sesión y el permiso del micrófono se mantienen.
//   Calex.exe            abre Calex        Calex.exe --voz      abre el asistente        Calex.exe --bandeja   solo queda junto al reloj
using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Net;
using System.Security.Cryptography;
using System.Text.RegularExpressions;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Win32;
[assembly: AssemblyTitle("Calex")]
[assembly: AssemblyProduct("Calex")]
[assembly: AssemblyVersion("3.15.0.0")]
[assembly: AssemblyFileVersion("3.15.0.0")]

class Bandeja : Form
{
  [DllImport("user32.dll")] static extern bool RegisterHotKey(IntPtr h, int id, uint mod, uint vk);
  [DllImport("user32.dll")] static extern bool UnregisterHotKey(IntPtr h, int id);
  const int WM_HOTKEY = 0x0312, MOD_ALT = 1, MOD_CONTROL = 2, MOD_NOREPEAT = 0x4000;
  readonly NotifyIcon icono = new NotifyIcon();
  bool atajo;

  public Bandeja()
  {
    ShowInTaskbar = false; FormBorderStyle = FormBorderStyle.FixedToolWindow;
    CreateHandle(); // la ventana nunca se muestra: solo recibe el atajo
    atajo = RegisterHotKey(Handle, 1, MOD_ALT | MOD_CONTROL | MOD_NOREPEAT, (uint)Keys.C);
    RegisterHotKey(Handle, 2, MOD_ALT | MOD_CONTROL | MOD_NOREPEAT, (uint)Keys.P);
    try { icono.Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch { icono.Icon = SystemIcons.Application; }
    icono.Text = atajo ? "Calex · Ctrl+Alt+C abre el asistente" : "Calex";
    ContextMenuStrip m = new ContextMenuStrip();
    ToolStripItem voz = m.Items.Add(atajo ? "Asistente de voz\tCtrl+Alt+C" : "Asistente de voz", null, delegate { Calex.Abrir(true); });
    voz.Font = new Font(voz.Font, FontStyle.Bold);
    m.Items.Add("Abrir Calex", null, delegate { Calex.Abrir(false); });
    m.Items.Add("Calex, mirá mi pantalla\tCtrl+Alt+P", null, delegate { Calex.Mirar(); });
    m.Items.Add(new ToolStripSeparator());
    m.Items.Add("Tareas en segundo plano…", null, delegate { try { Process.Start(Application.ExecutablePath, "--tareas"); } catch { } });
    m.Items.Add("Guíame en cualquier programa…", null, delegate { try { Process.Start(Application.ExecutablePath, "--pc"); } catch { } });
    m.Items.Add("Calex ve y usa una ventana…", null, delegate { try { Process.Start(Application.ExecutablePath, "--pc"); } catch { } });
    m.Items.Add("Ver notificaciones\tCtrl+Espacio", null, delegate { Calex.Avisos(true); Calex.Orden("Local\\Calex.Avisos.Abrir"); });
    ToolStripMenuItem avisos = new ToolStripMenuItem("Notificaciones de Calex"); avisos.Checked = Calex.QuiereAvisos();
    avisos.Click += delegate { avisos.Checked = !avisos.Checked; Calex.Avisos(avisos.Checked); };
    m.Items.Add(avisos);
    ToolStripMenuItem diseno = new ToolStripMenuItem("Diseño de las notificaciones");
    for (int n = 0; n < Estilo.Claves.Length; n++)
    {
      string clave = Estilo.Claves[n]; ToolStripMenuItem o = new ToolStripMenuItem(Estilo.Nombres[n]) { Tag = clave, Checked = Estilo.Actual == clave };
      o.Click += delegate { Estilo.Actual = clave; foreach (ToolStripMenuItem x in diseno.DropDownItems) x.Checked = (string)x.Tag == clave; Calex.ReiniciarAvisos(); };
      diseno.DropDownItems.Add(o);
    }
    m.Items.Add(diseno);
    m.Items.Add(new ToolStripSeparator());
    ToolStripMenuItem inicio = new ToolStripMenuItem("Iniciar con Windows"); inicio.Checked = Calex.IniciaConWindows();
    inicio.Click += delegate { Calex.IniciarConWindows(!inicio.Checked); inicio.Checked = Calex.IniciaConWindows(); };
    m.Items.Add(inicio);
    m.Items.Add("Buscar actualizaciones", null, delegate { Calex.Actualizar(true); });
    m.Items.Add("Salir", null, delegate { Calex.Orden("Local\\Calex.Avisos.Salir"); icono.Visible = false; Application.Exit(); });
    icono.ContextMenuStrip = m;
    icono.MouseClick += delegate(object s, MouseEventArgs e) { if (e.Button == MouseButtons.Left) Calex.Abrir(true); };
    icono.Visible = true;
    icono.ShowBalloonTip(4000, "Calex está listo", atajo ? "Pulse Ctrl+Alt+C para hablar con Calex." : "Otro programa usa Ctrl+Alt+C. Haga clic en este ícono para hablar con Calex.", ToolTipIcon.Info);
  }
  protected override void SetVisibleCore(bool value) { base.SetVisibleCore(false); }
  protected override void WndProc(ref Message m) { if (m.Msg == WM_HOTKEY) { if (m.WParam.ToInt32() == 2) Calex.Mirar(); else Calex.Abrir(true); } base.WndProc(ref m); }
  protected override void Dispose(bool disposing) { if (atajo) { UnregisterHotKey(Handle, 1); UnregisterHotKey(Handle, 2); atajo = false; } if (disposing) icono.Dispose(); base.Dispose(disposing); }
}

static class Calex
{
  const string Home = "https://calex.federicoreta773.workers.dev";
  const string Run = @"Software\Microsoft\Windows\CurrentVersion\Run";

  public const string Version = "3.15";
  public static Mutex Unico;

  // Descarga la versión nueva del sitio de Calex, comprueba su huella y reemplaza este programa. Siempre pregunta antes.
  public static void Actualizar(bool avisar)
  {
    string exe = Application.ExecutablePath, nuevo = exe + ".nuevo";
    try
    {
      ServicePointManager.SecurityProtocol = (SecurityProtocolType)3072; // TLS 1.2
      using (WebClient w = new WebClient())
      {
        string j = w.DownloadString(Home + "/descargas/version.json?t=" + DateTime.Now.Ticks);
        Match v = Regex.Match(j, "\"version\"\\s*:\\s*\"([0-9.]+)\""), f = Regex.Match(j, "\"exe\"\\s*:\\s*\"([A-Za-z0-9._-]+)\""), h = Regex.Match(j, "\"exeSha256\"\\s*:\\s*\"([0-9a-f]{64})\"");
        if (!v.Success || !f.Success || !h.Success || new Version(v.Groups[1].Value) <= new Version(Version))
        {
          if (avisar) MessageBox.Show("Tiene la última versión de Calex (" + Version + ").", "Calex");
          return;
        }
        if (MessageBox.Show("Hay una versión nueva de Calex (" + v.Groups[1].Value + "). ¿Actualizar ahora?", "Calex", MessageBoxButtons.YesNo, MessageBoxIcon.Question) != DialogResult.Yes) return;
        w.DownloadFile(Home + "/descargas/" + f.Groups[1].Value, nuevo);
        string suma;
        using (SHA256 s = SHA256.Create()) using (FileStream fs = File.OpenRead(nuevo)) suma = BitConverter.ToString(s.ComputeHash(fs)).Replace("-", "").ToLowerInvariant();
        if (suma != h.Groups[1].Value) { File.Delete(nuevo); throw new Exception("la descarga llegó incompleta"); }
        File.Delete(exe + ".viejo"); File.Move(exe, exe + ".viejo");
        try { File.Move(nuevo, exe); } catch { File.Move(exe + ".viejo", exe); throw; }
        Orden("Local\\Calex.Avisos.Salir"); Thread.Sleep(900);
        if (Unico != null) Unico.Close();
        Process.Start(exe, "--bandeja"); Application.Exit();
      }
    }
    catch (Exception e) { if (avisar) MessageBox.Show("No se pudo actualizar: " + e.Message, "Calex"); }
  }

  // las notificaciones corren en su propio proceso (este mismo programa con --avisos)
  const string Ajustes = @"Software\Calex";
  public static bool QuiereAvisos() { using (RegistryKey k = Registry.CurrentUser.OpenSubKey(Ajustes)) return k == null || !"0".Equals(k.GetValue("Avisos")); }
  public static void Avisos(bool si)
  {
    using (RegistryKey k = Registry.CurrentUser.CreateSubKey(Ajustes)) k.SetValue("Avisos", si ? "1" : "0");
    if (si) try { Process.Start(Application.ExecutablePath, "--avisos"); } catch { }
    else Orden("Local\\Calex.Avisos.Salir");
  }
  // vuelve a abrir las notificaciones con el diseño nuevo y muestra el centro
  public static void ReiniciarAvisos()
  {
    if (!QuiereAvisos()) return; Orden("Local\\Calex.Avisos.Salir");
    System.Windows.Forms.Timer t = new System.Windows.Forms.Timer(); t.Interval = 1400;
    t.Tick += delegate { t.Stop(); t.Dispose(); Avisos(true); System.Windows.Forms.Timer u = new System.Windows.Forms.Timer(); u.Interval = 1200; u.Tick += delegate { u.Stop(); u.Dispose(); Orden("Local\\Calex.Avisos.Abrir"); }; u.Start(); }; t.Start();
  }
  public static void Orden(string nombre)
  {
    // si el proceso recién arranca, se le da un momento
    new Thread(delegate() { for (int n = 0; n < 20; n++) { EventWaitHandle e; if (EventWaitHandle.TryOpenExisting(nombre, out e)) { using (e) e.Set(); return; } Thread.Sleep(150); } }) { IsBackground = true }.Start();
  }

  static string Navegador()
  {
    string pf86 = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), pf = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
    string[] candidatos = {
      Path.Combine(pf86, @"Microsoft\Edge\Application\msedge.exe"), Path.Combine(pf, @"Microsoft\Edge\Application\msedge.exe"),
      Path.Combine(pf, @"Google\Chrome\Application\chrome.exe"), Path.Combine(pf86, @"Google\Chrome\Application\chrome.exe"), Path.Combine(local, @"Google\Chrome\Application\chrome.exe") };
    foreach (string c in candidatos) if (File.Exists(c)) return c;
    return null;
  }

  // la barra de pantalla corre aparte; si ya está abierta, vuelve a escuchar
  public static void Mirar() { EventWaitHandle e; if (EventWaitHandle.TryOpenExisting(Pantalla.Evento, out e)) { using (e) e.Set(); return; } try { Process.Start(Application.ExecutablePath, "--pantalla"); } catch { } }

  public static void Abrir(bool voz)
  {
    string url = Home + (voz ? "/?assist=1&style=pc&v=" : "/?v=") + Version;
    try
    {
      string exe = Navegador();
      if (exe == null) { Process.Start(new ProcessStartInfo(url) { UseShellExecute = true }); return; } // sin Edge ni Chrome: navegador predeterminado
      string perfil = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Calex", "perfil"); Directory.CreateDirectory(perfil);
      string tam = "--window-size=1180,820";
      if (voz) { Rectangle a = Screen.PrimaryScreen.WorkingArea; int w = 470, h = Math.Min(790, a.Height - 24); tam = "--window-size=" + w + "," + h + " --window-position=" + (a.Right - w - 12) + "," + (a.Bottom - h - 12); }
      ProcessStartInfo psi = new ProcessStartInfo(exe, "--app=" + url + " --user-data-dir=\"" + perfil + "\" " + tam + " --no-first-run --no-default-browser-check");
      psi.UseShellExecute = false; Process.Start(psi);
    }
    catch (Exception e) { MessageBox.Show("No se pudo abrir Calex: " + e.Message + "\nAbra " + Home + " en su navegador.", "Calex"); }
  }

  public static bool IniciaConWindows() { using (RegistryKey k = Registry.CurrentUser.OpenSubKey(Run)) return k != null && k.GetValue("Calex") != null; }
  public static void IniciarConWindows(bool si)
  {
    using (RegistryKey k = Registry.CurrentUser.OpenSubKey(Run, true))
    {
      if (k == null) return;
      if (si) k.SetValue("Calex", "\"" + Application.ExecutablePath + "\" --bandeja"); else k.DeleteValue("Calex", false);
    }
  }

  [STAThread]
  static void Main(string[] args)
  {
    if (Array.IndexOf(args, "--tareas") >= 0) { Tareas.Main(); return; }
    if (Array.IndexOf(args, "--pc") >= 0) { ControlPC.Main(); return; }
    if (Array.IndexOf(args, "--pantalla") >= 0) { Pantalla.Main(args); return; }
    if (Array.IndexOf(args, "--avisos") >= 0) { Programa.Main(args); return; }
    bool voz = Array.IndexOf(args, "--voz") >= 0, soloBandeja = Array.IndexOf(args, "--bandeja") >= 0, primero;
    try { File.Delete(Application.ExecutablePath + ".viejo"); } catch { }
    using (Mutex unico = new Mutex(true, @"Local\Calex.Bandeja", out primero))
    {
      if (!soloBandeja) Abrir(voz);
      if (!primero) return; // ya hay un Calex junto al reloj
      Application.EnableVisualStyles();
      Calex.Unico = unico;
      Encargos.Iniciar(); // si esta PC está autorizada, atiende los encargos del agente (siempre con confirmación en pantalla)
      using (Bandeja b = new Bandeja())
      {
        System.Windows.Forms.Timer t = new System.Windows.Forms.Timer(); t.Interval = 8000;
        t.Tick += delegate { t.Stop(); Calex.Actualizar(false); }; t.Start();
        if (QuiereAvisos()) Avisos(true);
        Application.Run();
      }
    }
  }
}
