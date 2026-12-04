package com.calex.app;

import android.app.Activity;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInstaller;
import android.widget.Toast;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/** Descarga la versión nueva desde el sitio de Calex y la entrega al instalador de Android (que pide confirmación). */
class Updater {
  static volatile boolean busy = false;

  static void toast(final Activity a, final String t) { a.runOnUiThread(new Runnable() { public void run() { Toast.makeText(a, t, Toast.LENGTH_LONG).show(); } }); }

  static void start(final Activity a, final String url) {
    if (url == null || !url.startsWith(MainActivity.HOST + "/descargas/") || !url.endsWith(".apk") || busy) return; // solo archivos del propio Calex
    busy = true;
    toast(a, "Descargando la actualización de Calex…");
    new Thread(new Runnable() { public void run() {
      PackageInstaller.Session session = null;
      try {
        PackageInstaller pi = a.getPackageManager().getPackageInstaller();
        PackageInstaller.SessionParams p = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        p.setAppPackageName(a.getPackageName()); // solo puede actualizar esta misma aplicación
        int id = pi.createSession(p);
        session = pi.openSession(id);
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(20000); c.setReadTimeout(30000); c.setInstanceFollowRedirects(false);
        if (c.getResponseCode() != 200) throw new Exception("HTTP " + c.getResponseCode());
        InputStream in = c.getInputStream(); OutputStream out = session.openWrite("calex.apk", 0, -1);
        byte[] buf = new byte[16384]; int n;
        while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
        session.fsync(out); out.close(); in.close();
        Intent i = new Intent(a, UpdateReceiver.class);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | (android.os.Build.VERSION.SDK_INT >= 31 ? 0x02000000 : 0); // FLAG_MUTABLE
        session.commit(PendingIntent.getBroadcast((Context) a, id, i, flags).getIntentSender());
      } catch (Exception e) {
        if (session != null) try { session.abandon(); } catch (Exception x) { }
        toast(a, "No se pudo actualizar. Revise la conexión e inténtelo otra vez.");
      } finally { if (session != null) session.close(); busy = false; }
    } }).start();
  }
}
