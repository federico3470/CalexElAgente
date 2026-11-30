# Calex OS

**Calex OS es un sistema operativo con identidad propia** (nombre, logotipo, escritorio, tienda e instalador propios) **construido sobre Arch Linux**: usa el kernel Linux y el gestor de paquetes `pacman` de Arch por debajo (por eso funcionan Flatpak, AUR y miles de paquetes). No es un Linux «desde cero»: eso exigiría mantener miles de paquetes a mano. En el sistema, `/etc/os-release` dice `Calex OS` (`ID_LIKE=arch`).

## Requisitos y tamaño
| | |
|---|---|
| **ISO (USB de instalación)** | ≈ 1,7 GB (1,59 GiB; híbrido BIOS + UEFI). USB de 4 GB o más. |
| **Instalado en disco** | ≈ 4,7 GB usados tras instalar (incluye controladores de todo tipo de hardware). Recomendado **20 GB o más** para tus apps. |
| **Memoria RAM** | El escritorio en reposo gasta ≈ 600 MB (Chromium 515 MB, servicio 64 MB, sway 18 MB) más el sistema base. **Mínimo 2 GB, recomendado 4 GB** (probado arrancando con 3–4 GB; el instalador exige ≥ 1,5 GB). |
| **CPU** | Cualquier x86-64 de 64 bits (Intel/AMD) de los últimos ~12 años; 2 núcleos recomendados. |
| **Gráficos** | Cualquiera con driver Mesa (Intel, AMD, NVIDIA con *nouveau*, máquinas virtuales). Sin GPU usa render por software (más lento). |
| **Internet** | Necesario para instalar (≈ 2 GB de descarga). |
| **Arranque** | UEFI (sin Secure Boot) o BIOS/Legacy. |

> **Instalar de verdad (Arch Linux):** ISO oficial de Arch → `archinstall` (perfil mínimo) → reiniciar → como root: `CALEX_OS_REPO=https://github.com/TU_USUARIO/Calex-OS.git ./boot/install-arch.sh` → reiniciar. Arranca solo en Calex OS, con **Flatpak (Flathub), AUR y pacman** en la Calex Store y un botón de **buscar actualizaciones**.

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

## Paquetes reales: Flathub, AUR, Arch y actualizaciones
El escritorio habla con **`calex-pkgd`** (`daemon/`, Node sin dependencias, solo `127.0.0.1:8800`), que ejecuta `flatpak`, `pacman`, `paru`/`yay`, `checkupdates` y `sway`.

| Pestaña de la Store | Qué hace |
|---|---|
| Flathub | Busca (API de Flathub) e instala con `flatpak install --user` (sin root). |
| AUR | Busca en el AUR RPC. **Obliga a leer el PKGBUILD** y confirmar; el servicio vuelve a descargarlo y rechaza la instalación si su sha256 cambió. Compila con `paru`. |
| Arch | Busca con `pacman -Ss`, instala con `sudo -n pacman -S --needed`. |
| Instaladas | Lista y quita paquetes de las tres fuentes. |

**Actualizaciones** (app y botón en la Store): busca en Arch (`checkupdates`), Flatpak, AUR y Calex OS (git); insignia con el número en el dock; búsqueda automática cada 6 h (se desactiva en Ajustes); «Actualizar sistema y Flatpak» ejecuta `pacman -Syu` + `flatpak update`. Las del AUR se actualizan una a una tras revisar el PKGBUILD.

**Apps nativas:** las `.desktop` instaladas aparecen en el Launchpad, Spotlight y dock; se lanzan con `gio launch`. Con **sway** (lo que instala `install-arch.sh`) las ventanas externas aparecen en el dock y se enfocan desde él.

### Seguridad
- Solo `127.0.0.1`; exige un token que solo recibe la propia página (mismo origen) y valida `Host`/`Origin` (anti DNS-rebinding/CSRF).
- Programas con argumentos en array (nunca shell); nombres validados con listas estrictas; `--` antes del nombre.
- `install-arch.sh` da a `calex` **sudo sin contraseña para `pacman`** (lo necesitan la Store y `paru`). Es equivalente a root para ese usuario: bórralo (`/etc/sudoers.d/10-calex-pkgd`) si no quieres instalar desde la Store. Los paquetes AUR los sube cualquiera: leer el PKGBUILD no te protege de todo.
- Actualizar Calex OS desde git ejecuta el código de ese repositorio: solo configura uno en el que confíes.

### Pruebas
- `node daemon/test.mjs`: 35 pruebas con programas simulados (argumentos exactos, validaciones de seguridad, flujo de PKGBUILD, ventanas, lanzamiento).
- `node daemon/demo-mock.mjs`: modo demostración (programas simulados, no instala nada) para ver la Store sin Arch.
- Comprobado con binarios reales: `flatpak` 1.14 (búsqueda en la API de Flathub, `remote-add` y `remote-ls` con la URL oficial) y la configuración de `sway` (`sway --validate`).
- **No probado**: `pacman`, `paru`, `checkupdates`, el instalador `install-arch.sh` y el arranque completo en un Arch real (no hay Arch aquí). Instalar un paquete Flatpak real de principio a fin tampoco (descarga cientos de MB).
- `boot/install-debian.sh` es la versión anterior (solo Flatpak, sin AUR).

## ISO, instalador e identidad
- `iso/build-iso.sh` construye el ISO (Arch + archiso; ver `iso/LEEME-RUFUS.md` para flashearlo). Alternativas: `iso/build-with-docker.ps1` (Windows + Docker Desktop) o el workflow `.github/workflows/build-iso.yml`.
- **Instalador gráfico** (`shell/installer.js`): se abre solo en el modo live; 4 pasos (disco → cuenta → confirmar → instalar) con progreso en la isla dinámica. Debajo está `calex-install` (terminal, también usable a mano).
- **Identidad**: `boot/branding/` (logotipo SVG/PNG, splash de arranque, `os-release`, `/etc/issue`, política de Chromium). Un hook de pacman reaplica el nombre «Calex OS» si se actualiza el paquete `filesystem`.
- Probado en QEMU: ISO en BIOS y UEFI (arranca solo al asistente) y una instalación completa sobre un disco virtual (BIOS) que luego arranca hasta el escritorio. **No probado:** hardware real, Secure Boot, instalación UEFI sobre disco, Wi-Fi real.

## Hyprland, widgets y sistema ligero
- **Hyprland** es el compositor por defecto (`boot/hyprland.lua`, configuración Lua de Hyprland ≥ 0.55, validada con `Hyprland --verify-config`): esquinas «squircle» de 22 px, blur, sombras, animaciones con rebote, `monitor = highrr` (la frecuencia más alta de la pantalla) y `vrr`. `calex-session` lo intenta primero y, si no arranca en 15 s (sin GPU 3D, máquinas virtuales), cae a **sway**, que funciona sin GPU.
- El servicio `calex-pkgd` controla las ventanas nativas tanto en Hyprland (`hyprctl`) como en sway (`swaymsg`), localizando solo el socket de la sesión.
- **Widgets** (`shell/widgets.js`): cuadrícula con reloj, tiempo, calendario, música, Calex AI, sistema, notas y batería; 5 estilos (iOS, One UI, Material You/Pixel, Nothing con reloj de matriz de puntos, HyperOS); editar = mover, cambiar tamaño, quitar y añadir (clic derecho en el escritorio o mantener pulsado en el móvil). Esquinas ajustables: Normal / Alto / Máximo. Ajustes → Widgets y estilo.
- **Más ligero**: ISO con firmware solo de los fabricantes habituales (≈ 436 MiB menos instalados), sin herramientas de rescate pesadas; Hyprland `vfr` y el modo de energía de Calex OS reducen el trabajo cuando no hay actividad.
