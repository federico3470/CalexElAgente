// Guíame en tiempo real SOBRE cualquier programa de Windows: se desenfoca todo, se ilumina lo que hay que tocar
// y avanza cuando usted lo toca. No pulsa nada por usted. Funciona aunque Calex esté cerrado, porque es su propio proceso.
using System;
using System.Runtime.InteropServices;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Interop;
using System.Windows.Media;
using System.Windows.Media.Animation;
using System.Windows.Threading;

public class Foco
{
  [StructLayout(LayoutKind.Sequential)] struct P { public int X, Y; }
  [DllImport("user32.dll")] static extern short GetAsyncKeyState(int k);
  [DllImport("user32.dll")] static extern bool GetCursorPos(out P p);
  [DllImport("user32.dll")] static extern int GetWindowLong(IntPtr h, int i);
  [DllImport("user32.dll")] static extern int SetWindowLong(IntPtr h, int i, int v);
  [DllImport("user32.dll")] static extern bool SetWindowDisplayAffinity(IntPtr h, uint a);

  Window velo, ficha; TaskCompletionSource<bool> fin; DispatcherTimer reloj; Rect hueco; Func<Rect> seguir; bool abajo; int vueltas;
  System.Windows.Shapes.Path foto, sombra; Border aro; double escala = 1;

  static Window Nueva()
  {
    return new Window { WindowStyle = WindowStyle.None, ResizeMode = ResizeMode.NoResize, AllowsTransparency = true, Background = Brushes.Transparent, ShowInTaskbar = false, Topmost = true, ShowActivated = false, WindowStartupLocation = WindowStartupLocation.Manual };
  }
  static Button Boton(string t, bool fuerte)
  {
    Button b = new Button { Content = t, Foreground = Brushes.White, FontSize = 14, Cursor = System.Windows.Input.Cursors.Hand, Margin = new Thickness(0, 0, 8, 0) };
    FrameworkElementFactory f = new FrameworkElementFactory(typeof(Border)); f.SetValue(Border.CornerRadiusProperty, new CornerRadius(18)); f.SetValue(Border.PaddingProperty, new Thickness(18, 9, 18, 9));
    f.SetValue(Border.BackgroundProperty, new SolidColorBrush(fuerte ? Color.FromRgb(56, 108, 240) : Color.FromArgb(60, 255, 255, 255)));
    f.AppendChild(new FrameworkElementFactory(typeof(ContentPresenter))); b.Template = new ControlTemplate(typeof(Button)) { VisualTree = f }; return b;
  }
  static TextBlock T(string t, double s, byte alfa, FontWeight p) { return new TextBlock { Text = t, FontSize = s, FontWeight = p, TextWrapping = TextWrapping.Wrap, Foreground = new SolidColorBrush(Color.FromArgb(alfa, 255, 255, 255)), FontFamily = new FontFamily("Segoe UI Variable Text, Segoe UI") }; }

  // muestra un paso. objetivo vacío = solo la indicación. Devuelve true para seguir y false si se sale de la guía.
  public Task<bool> Mostrar(string paso, string titulo, string detalle, Func<Rect> objetivo, bool avanzaAlTocar)
  {
    Cerrar(false); fin = new TaskCompletionSource<bool>(); seguir = objetivo; escala = Fondo.Escala();
    double W = SystemParameters.PrimaryScreenWidth, H = SystemParameters.PrimaryScreenHeight; hueco = Leer();
    if (!hueco.IsEmpty)
    {
      Fondo fondo = Fondo.Tomar(new Rect(0, 0, W, H));
      velo = Nueva(); velo.Left = 0; velo.Top = 0; velo.Width = W; velo.Height = H;
      Canvas c = new Canvas(); foto = new System.Windows.Shapes.Path(); sombra = new System.Windows.Shapes.Path { Fill = new SolidColorBrush(Color.FromArgb(120, 3, 6, 16)) };
      if (fondo.Imagen != null) foto.Fill = new ImageBrush(fondo.Imagen) { Stretch = Stretch.Fill, ViewportUnits = BrushMappingMode.Absolute, Viewport = new Rect(0, 0, W, H) };
      aro = new Border { BorderThickness = new Thickness(3), CornerRadius = new CornerRadius(14), BorderBrush = new SolidColorBrush(Color.FromRgb(120, 170, 255)), Effect = new System.Windows.Media.Effects.DropShadowEffect { Color = Color.FromRgb(90, 150, 255), ShadowDepth = 0, BlurRadius = 34, Opacity = 1 } };
      aro.BeginAnimation(UIElement.OpacityProperty, new DoubleAnimation(1, .45, TimeSpan.FromMilliseconds(750)) { AutoReverse = true, RepeatBehavior = RepeatBehavior.Forever });
      c.Children.Add(foto); c.Children.Add(sombra); c.Children.Add(aro); velo.Content = c;
      // el velo deja pasar todos los clics: usted toca el programa de verdad
      velo.SourceInitialized += delegate { IntPtr h = new WindowInteropHelper(velo).Handle; SetWindowLong(h, -20, GetWindowLong(h, -20) | 0x20 | 0x80 | 0x08000000); SetWindowDisplayAffinity(h, 0x11); };
      Colocar(); velo.Show();
    }
    ficha = Nueva(); ficha.Width = 390; ficha.SizeToContent = SizeToContent.Height;
    StackPanel s = new StackPanel(); s.Children.Add(T(paso, 12, 150, FontWeights.SemiBold)); TextBlock a = T(titulo, 17, 255, FontWeights.Bold); a.Margin = new Thickness(0, 4, 0, 4); s.Children.Add(a); s.Children.Add(T(detalle, 13.5, 205, FontWeights.Normal));
    StackPanel bs = new StackPanel { Orientation = Orientation.Horizontal, Margin = new Thickness(0, 14, 0, 0) }; Button si = Boton("Listo, siguiente", true), no = Boton("Salir de la guía", false); bs.Children.Add(si); bs.Children.Add(no); s.Children.Add(bs);
    si.Click += delegate { Cerrar(true); }; no.Click += delegate { Cerrar(false, true); };
    ficha.Content = new Border { Margin = new Thickness(18), Padding = new Thickness(20), CornerRadius = new CornerRadius(26), Background = new SolidColorBrush(Color.FromArgb(244, 20, 23, 38)), BorderThickness = new Thickness(1), BorderBrush = new SolidColorBrush(Color.FromArgb(80, 255, 255, 255)), Child = s, Effect = new System.Windows.Media.Effects.DropShadowEffect { ShadowDepth = 8, BlurRadius = 28, Opacity = .5, Color = Colors.Black } };
    ficha.SourceInitialized += delegate { IntPtr h = new WindowInteropHelper(ficha).Handle; SetWindowLong(h, -20, GetWindowLong(h, -20) | 0x80 | 0x08000000); SetWindowDisplayAffinity(h, 0x11); };
    ficha.Show(); ficha.UpdateLayout(); Ubicar();
    abajo = (GetAsyncKeyState(1) & 0x8000) != 0; vueltas = 0;
    reloj = new DispatcherTimer { Interval = TimeSpan.FromMilliseconds(30) };
    reloj.Tick += delegate
    {
      if ((GetAsyncKeyState(0x1B) & 0x8000) != 0) { Cerrar(false, true); return; }
      if (++vueltas % 15 == 0 && !hueco.IsEmpty) { Rect n = Leer(); if (!n.IsEmpty && n != hueco) { hueco = n; Colocar(); Ubicar(); } }
      bool ahora = (GetAsyncKeyState(1) & 0x8000) != 0;
      if (abajo && !ahora && avanzaAlTocar && !hueco.IsEmpty) { P p; if (GetCursorPos(out p) && hueco.Contains(new Point(p.X / escala, p.Y / escala))) Cerrar(true); }
      abajo = ahora;
    };
    reloj.Start(); return fin.Task;
  }
  Rect Leer()
  {
    if (seguir == null) return Rect.Empty;
    try { Rect r = seguir(); if (r.IsEmpty || r.Width < 2 || r.Height < 2) return Rect.Empty; Rect d = new Rect(r.X / escala, r.Y / escala, r.Width / escala, r.Height / escala); d.Inflate(7, 7); return new Rect(0, 0, SystemParameters.PrimaryScreenWidth, SystemParameters.PrimaryScreenHeight).IntersectsWith(d) ? d : Rect.Empty; }
    catch { return Rect.Empty; }
  }
  void Colocar()
  {
    Geometry g = new CombinedGeometry(GeometryCombineMode.Exclude, new RectangleGeometry(new Rect(0, 0, SystemParameters.PrimaryScreenWidth, SystemParameters.PrimaryScreenHeight)), new RectangleGeometry(hueco, 14, 14));
    foto.Data = g; sombra.Data = g; Canvas.SetLeft(aro, hueco.X); Canvas.SetTop(aro, hueco.Y); aro.Width = hueco.Width; aro.Height = hueco.Height;
  }
  void Ubicar()
  {
    Rect a = SystemParameters.WorkArea; double w = ficha.ActualWidth, h = ficha.ActualHeight;
    if (hueco.IsEmpty) { ficha.Left = a.Right - w; ficha.Top = a.Bottom - h; return; }
    double y = hueco.Bottom + 4; if (y + h > a.Bottom) y = hueco.Top - h - 4; if (y < a.Top) y = a.Bottom - h;
    ficha.Left = Math.Max(a.Left, Math.Min(a.Right - w, hueco.X + hueco.Width / 2 - w / 2)); ficha.Top = y;
  }
  public void Cerrar(bool seguirGuia, bool salir = false)
  {
    if (reloj != null) { reloj.Stop(); reloj = null; }
    if (velo != null) { velo.Close(); velo = null; } if (ficha != null) { ficha.Close(); ficha = null; }
    var f = fin; fin = null; if (f != null) f.TrySetResult(seguirGuia && !salir);
  }
}
