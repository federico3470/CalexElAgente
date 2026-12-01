// Calex para Windows: abre https://calex.federicoreta773.workers.dev como una aplicación (sin barra del navegador) con el Microsoft Edge (o Chrome) que ya tiene.
// Queda en el área de notificación (junto al reloj) y el atajo Ctrl+Alt+C abre el asistente de voz en una ventana propia.
// Guarda su perfil en %LOCALAPPDATA%\Calex, así la sesión y el permiso del micrófono se mantienen.
//   Calex.exe            abre Calex        Calex.exe --voz      abre el asistente        Calex.exe --bandeja   solo queda junto al reloj
using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Win32;
[assembly: AssemblyTitle("Calex")]
[assembly: AssemblyProduct("Calex")]
[assembly: AssemblyVersion("3.0.0.0")]
[assembly: AssemblyFileVersion("3.0.0.0")]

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
    try { icono.Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch { icono.Icon = SystemIcons.Application; }
    icono.Text = atajo ? "Calex · Ctrl+Alt+C abre el asistente" : "Calex";
    ContextMenuStrip m = new ContextMenuStrip();
    ToolStripItem voz = m.Items.Add(atajo ? "Asistente de voz\tCtrl+Alt+C" : "Asistente de voz", null, delegate { Calex.Abrir(true); });
    voz.Font = new Font(voz.Font, FontStyle.Bold);
    m.Items.Add("Abrir Calex", null, delegate { Calex.Abrir(false); });
    m.Items.Add(new ToolStripSeparator());
    ToolStripMenuItem inicio = new ToolStripMenuItem("Iniciar con Windows"); inicio.Checked = Calex.IniciaConWindows();
    inicio.Click += delegate { Calex.IniciarConWindows(!inicio.Checked); inicio.Checked = Calex.IniciaConWindows(); };
    m.Items.Add(inicio);
    m.Items.Add("Salir", null, delegate { icono.Visible = false; Application.Exit(); });
    icono.ContextMenuStrip = m;
    icono.MouseClick += delegate(object s, MouseEventArgs e) { if (e.Button == MouseButtons.Left) Calex.Abrir(true); };
    icono.Visible = true;
    icono.ShowBalloonTip(4000, "Calex está listo", atajo ? "Pulse Ctrl+Alt+C para hablar con Calex." : "Otro programa usa Ctrl+Alt+C. Haga clic en este ícono para hablar con Calex.", ToolTipIcon.Info);
  }
  protected override void SetVisibleCore(bool value) { base.SetVisibleCore(false); }
  protected override void WndProc(ref Message m) { if (m.Msg == WM_HOTKEY) Calex.Abrir(true); base.WndProc(ref m); }
  protected override void Dispose(bool disposing) { if (atajo) { UnregisterHotKey(Handle, 1); atajo = false; } if (disposing) icono.Dispose(); base.Dispose(disposing); }
}

static class Calex
{
  const string Home = "https://calex.federicoreta773.workers.dev";
  const string Run = @"Software\Microsoft\Windows\CurrentVersion\Run";

  static string Navegador()
  {
    string pf86 = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), pf = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
    string[] candidatos = {
      Path.Combine(pf86, @"Microsoft\Edge\Application\msedge.exe"), Path.Combine(pf, @"Microsoft\Edge\Application\msedge.exe"),
      Path.Combine(pf, @"Google\Chrome\Application\chrome.exe"), Path.Combine(pf86, @"Google\Chrome\Application\chrome.exe"), Path.Combine(local, @"Google\Chrome\Application\chrome.exe") };
    foreach (string c in candidatos) if (File.Exists(c)) return c;
    return null;
  }

  public static void Abrir(bool voz)
  {
    string url = voz ? Home + "/?assist=1&style=pc" : Home;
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
    bool voz = Array.IndexOf(args, "--voz") >= 0, soloBandeja = Array.IndexOf(args, "--bandeja") >= 0, primero;
    using (Mutex unico = new Mutex(true, @"Local\Calex.Bandeja", out primero))
    {
      if (!soloBandeja) Abrir(voz);
      if (!primero) return; // ya hay un Calex junto al reloj
      Application.EnableVisualStyles();
      using (Bandeja b = new Bandeja()) Application.Run();
    }
  }
}
