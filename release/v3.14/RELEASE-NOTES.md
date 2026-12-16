# Calex 3.14

Versión de rendimiento: la web pesa menos y se abre más rápido, sobre todo al volver a entrar.

## Novedades

**Web más liviana**
- Se quitó del paquete web un video que ya no se usaba (`calex-agujero.mp4`, 1,8 MB). El sitio publicado y el ZIP completo de la web pesan alrededor de 1,8 MB menos.

**Apertura más rápida y sin conexión completa**
- El service worker ahora guarda de una vez todos los recursos de la interfaz (los 20 archivos de JavaScript, los estilos, los iconos y el manifiesto), no solo dos. Las visitas siguientes abren la interfaz al instante y sin conexión, sin descargar de nuevo cada archivo.
- La precarga se renueva sola en cada versión y tolera fallos parciales: si un archivo no se puede guardar, el resto se guarda igual.
- Se subió la versión de caché del service worker a `calex-v15`, así los navegadores renuevan la copia guardada automáticamente.

**Caché del navegador y del servidor**
- El Worker ahora envía `Cache-Control: public, max-age=3600, stale-while-revalidate=86400` para JavaScript, CSS, iconos y descargas: el navegador los reutiliza durante una hora y los refresca en segundo plano sin esperar.
- El HTML, el service worker, el manifiesto y `version.json` se siguen revalidando siempre, para que las actualizaciones lleguen de inmediato.
- Se mantiene la compresión Brotli del servidor (verificada en vivo).

**Misma app, más eficiente**
- No cambia la interfaz ni los datos: solo la caché y el peso de la descarga.

## Instalación
- Windows: Calex-3.14.exe
- Android y Calex Auto: Calex-3.14.apk y Calex-Auto-3.14.apk
- Google TV y Android TV: Calex-3.14v-GTV.apk
- Linux: calex_3.14_all.deb (Debian y Ubuntu), calex-3.14-1-any.pkg.tar.zst (Arch) y Calex-3.14-linux.tar.gz
- iPhone: Calex-iPhone.mobileconfig (abre la web como aplicación)
- Web completa: Calex-3.14-web.zip (el sitio listo para servir en cualquier hosting)
