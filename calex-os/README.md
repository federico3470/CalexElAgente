# Calex OS

Sistema Linux con escritorio propio integrado con **Calex** (el asistente de este repositorio).

| Parte | Qué es |
|---|---|
| `shell/` | El escritorio: blur optimizado, barra de tareas flotante con magnificación, **isla dinámica**, ventanas con animaciones de muelle, Launchpad, **Calex Store** y apps. HTML/CSS/JS puro, sin dependencias. |
| `boot/install-debian.sh` | Convierte un Debian/Ubuntu mínimo en Calex OS: arranca directo al escritorio (cage + Chromium en modo kiosco, aceleración GPU, Flatpak). |
| `base/` | Linux mínimo desde cero (kernel + BusyBox) para QEMU: `./build.sh && ./run.sh`. |
| `videos/` `screenshots/` | Demostraciones grabadas. |
| `serve.mjs` | Servidor local: `node calex-os/serve.mjs` → http://localhost:8800 |

## Vídeos y capturas
`videos/01-recorrido.mp4` (recorrido completo) y `videos/02-isla-dinamica.mp4`; `screenshots/` con 14 capturas. Grabados en Chromium sin GPU, así que en un equipo real irá más fluido (la cámara de las pruebas es simulada).

## Rendimiento
- Fondo animado con degradados + `transform` (sin `filter:blur` sobre capas grandes); se pausa si la pestaña está oculta.
- Arrastre de ventanas y magnificación del dock solo con `transform`, medidas una vez y pintadas en `requestAnimationFrame`; durante el arrastre la ventana no calcula blur.
- Rendimiento adaptable: si los fotogramas bajan de ~38 fps baja el blur y después lo apaga (Ajustes lo permite desactivar).
- Service Worker (funciona sin conexión), `contain` en dock, isla y escritorio.

## Probarlo ya
```
npm run preview          # Calex en :8787
node calex-os/serve.mjs  # Calex OS en :8800
```
Alt+Espacio o la isla → pregunta a Calex. Si Calex vive en Cloudflare, pon su URL en Ajustes → Dirección de Calex.

## Integración con Calex
- Calex es la primera app del dock. El servidor de Calex prohíbe ser incrustado (`frame-ancestors 'none'`), así que por defecto se abre en su **propia ventana**; si permites incrustarlo en tu servidor, activa «Incrustado» en Ajustes → Calex.
- La isla dinámica y el botón **✨ Calex** de la barra de tareas envían la pregunta a Calex (`?q=` + `postMessage`).
- El comando `calex <pregunta>` de la Terminal hace lo mismo.

## Instalar como sistema real
Instala Debian 12/13 "netinst" sin escritorio, copia esta carpeta y ejecuta `sudo calex-os/boot/install-debian.sh`.

## Compatibilidad (sin promesas falsas)
Ningún sistema es "100 %" compatible. Calex OS cubre: **apps web/PWA** (cualquier sitio, desde la Store), **Linux** (Flatpak/Flathub y apt) y, opcionalmente, **Windows** (Wine/Proton). Apps de iOS/macOS no se pueden ejecutar.

## Estado
- ✅ Escritorio probado en Chromium (sin errores de consola): ventanas, dock, isla (música y temporizador), Store con instalación, archivos persistentes, terminal, ajustes.
- ⚠️ `boot/install-debian.sh` y `base/` están escritos pero **no probados de extremo a extremo** en este entorno (sin hardware/ISO; el kernel de `base/` no se llegó a compilar).
- La Store instala apps incluidas en el propio escritorio y apps web; instalar paquetes Linux reales desde la Store (Flatpak) es el siguiente paso.

## Novedades
Pantalla de bloqueo con código opcional (cortesía, no seguridad), Centro de control, Centro de notificaciones con calendario y widgets, Spotlight (Ctrl+K), selector de ventanas, ajuste a bordes, menú contextual, dock oculto automático, animación de lanzamiento desde el icono, y apps: Calendario, Tiempo, Cámara, Fotos, Videos, Monitor del sistema, Cronómetro.
