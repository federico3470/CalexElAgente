# Calex en CalexOS

Integración de Calex dentro de CalexOS (Arch Linux, GNOME o Niri) en tres niveles. Usa la app web oficial `https://calex.federicoreta773.workers.dev` y abre cada modo en su propia ventana, sin pestañas ni barra del navegador (modo `--app` de Chromium; si no hay Chromium, abre en el navegador predeterminado).

## Niveles

| Nivel | Qué agrega |
| --- | --- |
| **Ligera** | Ventana de Calex (`/`) y entrada «Calex» en aplicaciones. |
| **Moderada** | Lo anterior + **Calex Asistente** (`/?assist=1&style=siri`), atajo `Super+Espacio` en GNOME y líneas listas para `binds` de Niri. |
| **Completa** | Lo anterior + **Calex Agent** (`/agente`), **Calex Tareas** (`/tareas`) y atajos `Super+Alt+A` / `Super+Alt+T` en GNOME (en Niri, las líneas del archivo KDL). |

## Instalar

```bash
cd apps/calexos
./instalar.sh ligera      # o: moderada | completa
```

- Instala todo por usuario en `~/.local/bin/calex`, `~/.local/share/applications/` y el icono en `~/.local/share/icons/`. No usa `sudo`.
- Requiere un navegador Chromium (`sudo pacman -S --needed chromium`).
- La sesión de Calex queda en un perfil propio del navegador: `~/.local/share/calexos/perfil-web`.
- **Niri:** el instalador deja `~/.config/calexos/niri-calex.kdl`; copie esas líneas dentro del bloque `binds { }` de `~/.config/niri/config.kdl` (los atajos de GNOME no aplican en Niri).
- Desinstalar: borrar `~/.local/bin/calex`, `~/.local/share/applications/calex*.desktop` y `~/.local/share/icons/hicolor/scalable/apps/calex.svg`.

## Notas de integración

- **Auth:** cookie de sesión `dot_session` de Calex; el perfil propio la conserva entre reinicios. El invitado se crea con «Entrar como invitado» en la propia app.
- **Sin CORS:** CalexOS no debe llamar a `/chat` desde otro origen; use siempre la ventana de Calex (mismo origen) o un proxy local.
- **URLs usadas:** `/` (chat), `/?assist=1&style=siri` (asistente de voz), `/agente` (Agent), `/tareas` (tareas). Base configurable con `CALEX_URL=...`.
- **Límites de Calex:** chat 40 mensajes/min por usuario; Agent 12 tareas/hora y 10 pasos; conectores Composio 90 catálogo/min y 60 acciones/min.
- Los atajos de GNOME se cargan con `gsettings` solo si el esquema `org.gnome.settings-daemon.plugins.media-keys` existe; si no, se omiten sin error.
