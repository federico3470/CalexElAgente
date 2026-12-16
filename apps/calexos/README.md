# Calex en Auralis OS

Integración de Calex dentro de **Auralis OS 1.0 «Aurora»** (Arch Linux; sesiones **Glass** con GNOME y **Flow** con Niri; ediciones **Brisa** —Intel/AMD/VM— y **Forja** —NVIDIA—) en tres niveles. Usa la app web oficial `https://calex.federicoreta773.workers.dev` y abre cada modo en su propia ventana, sin pestañas ni barra del navegador (modo `--app` de Chromium; si no hay Chromium, abre en el navegador predeterminado).

## Niveles

| Nivel | Qué agrega |
| --- | --- |
| **Ligera** | Ventana de Calex (`/`) y entrada «Calex» en aplicaciones. Abre la conversación con navegación integrada. Recomendada para VM con pocos recursos. |
| **Moderada** | Lo anterior + **Calex Asistente** (`/?assist=1&style=siri`), atajo `Super+Espacio` en GNOME y línea lista para `binds` de Niri. |
| **Completa** | Lo anterior + **Calex Agent** (`/agente`), **Calex Tareas** (`/tareas`) y atajos `Super+Alt+A` / `Super+Alt+T` en GNOME (en Niri, las líneas del archivo KDL). |

Valores por defecto que sugiere Auralis Setup: Brisa → Moderada, Forja → Completa, VM con pocos recursos → Ligera.

## IDs de escritorio (finales)

- `calex.desktop` — Calex (siempre)
- `calex-asistente.desktop` — Calex Asistente (Moderada y Completa)
- `calex-agente.desktop` — Calex Agent (Completa)
- `calex-tareas.desktop` — Calex Tareas (Completa)

## Instalar por usuario (sin sudo)

```bash
cd apps/calexos
./instalar.sh ligera      # o: moderada | completa
```

- Instala todo por usuario en `~/.local/bin/calex`, `~/.local/share/applications/` y el icono en `~/.local/share/icons/`. No usa `sudo`.
- Requiere un navegador Chromium (`sudo pacman -S --needed chromium`); Auralis OS lo incluye en ambas ediciones.
- La sesión de Calex queda en un perfil propio del navegador: `~/.local/share/calexos/perfil-web`.
- **Niri:** el instalador deja `~/.config/calexos/niri-calex.kdl`; copie esas líneas dentro del bloque `binds { }` de `~/.config/niri/config.kdl` (los atajos de GNOME no aplican en Niri).
- Desinstalar: borrar `~/.local/bin/calex`, `~/.local/share/applications/calex*.desktop` y `~/.local/share/icons/hicolor/scalable/apps/calex.svg`.

## Instalar para todo el sistema (imagen de Auralis OS)

No interactivo; ejecutar con `sudo`:

```bash
./instalar.sh --system --level <ligera|moderada|completa> --session <gnome|niri|both>
```

- `/usr/local/bin/calex` (755) y `/usr/share/icons/hicolor/scalable/apps/calex.svg`.
- `/usr/share/applications/calex.desktop` (+ `calex-asistente.desktop`, `calex-agente.desktop`, `calex-tareas.desktop` según el nivel); las entradas usan `/usr/local/bin/calex`.
- **Sesión GNOME (Glass):** escribe `/etc/dconf/db/local.d/00-auralis-calex` con los atajos (`custom-keybindings` de `org.gnome.settings-daemon.plugins.media-keys`), sin `gsettings` de usuario; asegura `system-db:local` en `/etc/dconf/profile/user` y ejecuta `dconf update` si está disponible. Si otro paquete define `custom-keybindings` de sistema, hay que fusionar las listas en ese mismo archivo.
- **Sesión Niri (Flow):** escribe `/usr/share/auralis/calex/niri-calex.kdl` con los `binds` del nivel (en Niri los atajos son `Mod+Space`, `Mod+Alt+A` y `Mod+Alt+T`).
- El nivel controla escritorios y atajos: Ligera no agrega ninguno; Moderada agrega Asistente; Completa agrega Agent y Tareas. Reejecutar con un nivel menor limpia los `.desktop` y atajos que sobran.

## Asistente (`style=siri`) y ventana

- `?assist=1&style=siri` oculta todo el chrome de la página (solo queda la interfaz de voz) y escala con el tamaño de la ventana: sirve tanto en ventana chica como en pantalla completa. En ventana chica (por ejemplo 460×760, que es lo que usa el lanzador para `calex asistente`) queda tipo isla a pantalla casi completa; en pantalla grande el orbe y los textos quedan centrados con tamaños máximos fijos.
- No hay un parámetro de URL separado para «compacto/isla»: el tamaño lo da la ventana (`--window-size` de Chromium `--app`); el lanzador acepta `CALEX_ASIST_W` / `CALEX_ASIST_H` (por defecto 460×760).
- `?assist=1&style=pc` es el estilo de asistente de escritorio (usado por la app de Windows/Linux).
- El chrome del navegador se oculta con `--app` (ventana sin pestañas ni barra) o con pantalla completa.

## Notas de integración

- **Auth:** cookie de sesión `dot_session` de Calex; el perfil propio la conserva entre reinicios. El invitado se crea con «Entrar como invitado» en la propia app.
- **Sin CORS:** Auralis OS no debe llamar a `/chat` desde otro origen; use siempre la ventana de Calex (mismo origen) o un proxy local.
- **URLs usadas:** `/` (conversación con navegación integrada), `/?assist=1&style=siri` (asistente de voz), `/agente` (misma conversación, acceso compatible) y `/tareas` (panel de tareas). Las dos últimas son páginas reales (responden HTML al navegador) además de la API. Base configurable con `CALEX_URL=...`.
- **Límites de Calex:** chat 40 mensajes/min por usuario; Agent 12 tareas/hora y 10 pasos; conectores Composio 90 catálogo/min y 60 acciones/min.
- Los atajos de GNOME por usuario se cargan con `gsettings` solo si el esquema `org.gnome.settings-daemon.plugins.media-keys` existe; si no, se omiten sin error.
