#!/usr/bin/env bash
# Instala Calex en Auralis OS (Arch Linux). Tres niveles: ligera, moderada y completa.
# Modo por usuario (por defecto):
#   ./instalar.sh [ligera|moderada|completa]
# Modo para todo el sistema (no interactivo, para la imagen de Auralis OS; usar con sudo):
#   ./instalar.sh --system --level <ligera|moderada|completa> --session <gnome|niri|both>
set -eu
DIR="$(cd "$(dirname "$0")" && pwd)"
SYS=0; NIVEL=""; SESION="both"
while [ $# -gt 0 ]; do
  case "$1" in
    --system) SYS=1 ;;
    --level) shift; NIVEL="${1:-}" ;;
    --session) shift; SESION="$(printf '%s' "${1:-}" | tr '[:upper:]' '[:lower:]')" ;;
    -h|--help) sed -n '2,8p' "$0"; exit 0 ;;
    -*) echo "Opción no válida: $1" >&2; exit 1 ;;
    *) [ -z "$NIVEL" ] && NIVEL="$1" ;;
  esac
  shift
done
NIVEL="$(printf '%s' "${NIVEL:-ligera}" | tr '[:upper:]' '[:lower:]')"
case "$NIVEL" in ligera|moderada|completa) ;; *) echo "Nivel no válido: use ligera, moderada o completa" >&2; exit 1 ;; esac
case "$SESION" in gnome|niri|both) ;; *) echo "Sesión no válida: use gnome, niri o both" >&2; exit 1 ;; esac

escritorio() { # $1=dir $2=archivo $3=nombre $4=comentario $5=comando $6=clase
  cat > "$1/$2" <<EOF
[Desktop Entry]
Type=Application
Version=1.0
Name=$3
Comment=$4
Exec=$5
Icon=calex
Terminal=false
Categories=Utility;Network;
StartupNotify=true
StartupWMClass=$6
EOF
}

if [ "$SYS" = "1" ]; then
  [ "$(id -u)" = "0" ] || { echo "El modo --system necesita root: ejecute con sudo" >&2; exit 1; }
  [ "$SESION" = "both" ] || [ -n "$SESION" ] || { echo "Falta --session" >&2; exit 1; }
  BIN="/usr/local/bin"; APPS="/usr/share/applications"; ICONS="/usr/share/icons/hicolor/scalable/apps"
  NIRI="/usr/share/auralis/calex"; DCONF="/etc/dconf/db/local.d/00-auralis-calex"; EXEC="/usr/local/bin/calex"
  mkdir -p "$BIN" "$APPS" "$ICONS" "$NIRI" "/etc/dconf/db/local.d" "/etc/dconf/profile"
  install -m 755 "$DIR/calex" "$BIN/calex"
  install -m 644 "$DIR/calex.svg" "$ICONS/calex.svg"
  rm -f "$APPS/calex-asistente.desktop" "$APPS/calex-agente.desktop" "$APPS/calex-tareas.desktop" "$NIRI/niri-calex.kdl" "$DCONF"
  escritorio "$APPS" calex.desktop "Calex" "Su asistente personal" "$EXEC" "Calex"
  ATAJOS_GNOME=(); ATAJOS_NIRI=()
  if [ "$NIVEL" = "moderada" ] || [ "$NIVEL" = "completa" ]; then
    escritorio "$APPS" calex-asistente.desktop "Calex Asistente" "Hablar con Calex (asistente de voz)" "$EXEC asistente" "CalexAsistente"
    ATAJOS_GNOME+=("asistente|Calex: Asistente|$EXEC asistente|<Super>space")
    ATAJOS_NIRI+=("Mod+Space { spawn \"$EXEC\" \"asistente\"; }")
  fi
  if [ "$NIVEL" = "completa" ]; then
    escritorio "$APPS" calex-agente.desktop "Calex Agent" "Encargos en la web con la PC en la nube" "$EXEC agente" "CalexAgente"
    escritorio "$APPS" calex-tareas.desktop "Calex Tareas" "Tareas y encargos en curso" "$EXEC tareas" "CalexTareas"
    ATAJOS_GNOME+=("agente|Calex: Agent|$EXEC agente|<Super><Alt>a" "tareas|Calex: Tareas|$EXEC tareas|<Super><Alt>t")
    ATAJOS_NIRI+=("Mod+Alt+A { spawn \"$EXEC\" \"agente\"; }" "Mod+Alt+T { spawn \"$EXEC\" \"tareas\"; }")
  fi
  if [ "$SESION" = "gnome" ] || [ "$SESION" = "both" ]; then
    if [ "${#ATAJOS_GNOME[@]}" -gt 0 ]; then
      LISTA=""; for x in "${ATAJOS_GNOME[@]}"; do ID="${x%%|*}"; LISTA="$LISTA'/org/gnome/settings-daemon/plugins/media-keys/custom-keybindings/calex-$ID/', "; done; LISTA="[${LISTA%, }]"
      {
        echo "[org/gnome/settings-daemon/plugins/media-keys]"
        echo "custom-keybindings=$LISTA"
        for x in "${ATAJOS_GNOME[@]}"; do
          IFS='|' read -r ID NOMBRE CMD TECLA <<< "$x"
          echo
          echo "[org/gnome/settings-daemon/plugins/media-keys/custom-keybindings/calex-$ID]"
          echo "name='$NOMBRE'"
          echo "command='$CMD'"
          echo "binding='$TECLA'"
        done
      } > "$DCONF"
    fi
    PERFIL="/etc/dconf/profile/user"
    if [ ! -f "$PERFIL" ]; then printf 'user-db:user\nsystem-db:local\n' > "$PERFIL"; elif ! grep -qx 'system-db:local' "$PERFIL"; then printf 'system-db:local\n' >> "$PERFIL"; fi
    if command -v dconf >/dev/null 2>&1; then dconf update || true; else echo "Aviso: dconf no está instalado; los atajos GNOME se aplicarán al compilar la base con dconf update" >&2; fi
  fi
  if [ "$SESION" = "niri" ] || [ "$SESION" = "both" ]; then
    {
      echo "// Auralis OS · Calex: pegar dentro del bloque binds { } de ~/.config/niri/config.kdl"
      for x in "${ATAJOS_NIRI[@]}"; do echo "$x"; done
    } > "$NIRI/niri-calex.kdl"
  fi
  command -v update-desktop-database >/dev/null 2>&1 && update-desktop-database "$APPS" >/dev/null 2>&1 || true
  if ! command -v chromium >/dev/null 2>&1 && ! command -v chromium-browser >/dev/null 2>&1 && ! command -v google-chrome-stable >/dev/null 2>&1 && ! command -v brave-browser >/dev/null 2>&1; then
    echo "Aviso: Chromium no está instalado (Auralis OS lo incluye; agregue chromium a los paquetes)" >&2
  fi
  echo "Calex instalado para todo el sistema (nivel $NIVEL, sesión $SESION)."
  exit 0
fi

# ---------- modo por usuario (sin sudo) ----------
BIN="$HOME/.local/bin"; APPS="${XDG_DATA_HOME:-$HOME/.local/share}/applications"; ICONS="${XDG_DATA_HOME:-$HOME/.local/share}/icons/hicolor/scalable/apps"; CFG="${XDG_CONFIG_HOME:-$HOME/.config}/calexos"
mkdir -p "$BIN" "$APPS" "$ICONS" "$CFG"
install -m 755 "$DIR/calex" "$BIN/calex"
install -m 644 "$DIR/calex.svg" "$ICONS/calex.svg"
rm -f "$APPS/calex-asistente.desktop" "$APPS/calex-agente.desktop" "$APPS/calex-tareas.desktop"

atajo_gnome() { # $1=id $2=nombre $3=comando $4=tecla
  command -v gsettings >/dev/null 2>&1 || return 0
  gsettings list-schemas 2>/dev/null | grep -qx org.gnome.settings-daemon.plugins.media-keys || return 0
  local ruta="/org/gnome/settings-daemon/plugins/media-keys/custom-keybindings/calex-$1/" lista
  lista="$(gsettings get org.gnome.settings-daemon.plugins.media-keys custom-keybindings 2>/dev/null || true)"
  case "$lista" in
    *"$ruta"*) ;;
    *)
      if [ -z "$lista" ] || [ "$lista" = "[]" ] || [ "$lista" = "@as []" ]; then lista="['$ruta']"; else lista="${lista%]}, '$ruta']"; fi
      gsettings set org.gnome.settings-daemon.plugins.media-keys custom-keybindings "$lista" ;;
  esac
  gsettings set org.gnome.settings-daemon.plugins.media-keys.custom-keybinding:"$ruta" name "Calex: $2"
  gsettings set org.gnome.settings-daemon.plugins.media-keys.custom-keybinding:"$ruta" command "$3"
  gsettings set org.gnome.settings-daemon.plugins.media-keys.custom-keybinding:"$ruta" binding "$4"
}

escritorio "$APPS" calex.desktop "Calex" "Su asistente personal" "calex" "Calex"

if [ "$NIVEL" = "moderada" ] || [ "$NIVEL" = "completa" ]; then
  escritorio "$APPS" calex-asistente.desktop "Calex Asistente" "Hablar con Calex (asistente de voz)" "calex asistente" "CalexAsistente"
  atajo_gnome asistente "Asistente" "calex asistente" "<Super>space"
  cat > "$CFG/niri-calex.kdl" <<'EOF'
// Auralis OS · Calex: pegar dentro del bloque binds { } de ~/.config/niri/config.kdl
Mod+Space { spawn "calex" "asistente"; }
Mod+Alt+A { spawn "calex" "agente"; }
Mod+Alt+T { spawn "calex" "tareas"; }
EOF
fi

if [ "$NIVEL" = "completa" ]; then
  escritorio "$APPS" calex-agente.desktop "Calex Agent" "Encargos en la web con la PC en la nube" "calex agente" "CalexAgente"
  escritorio "$APPS" calex-tareas.desktop "Calex Tareas" "Tareas y encargos en curso" "calex tareas" "CalexTareas"
  atajo_gnome agente "Agent" "calex agente" "<Super><Alt>a"
  atajo_gnome tareas "Tareas" "calex tareas" "<Super><Alt>t"
fi

command -v update-desktop-database >/dev/null 2>&1 && update-desktop-database "$APPS" >/dev/null 2>&1 || true
if ! printf '%s' ":$PATH:" | grep -q ":$BIN:"; then
  echo "Aviso: $BIN no está en PATH. Agregue en ~/.profile:  export PATH=\"\$HOME/.local/bin:\$PATH\""
fi
if ! command -v chromium >/dev/null 2>&1 && ! command -v chromium-browser >/dev/null 2>&1 && ! command -v google-chrome-stable >/dev/null 2>&1 && ! command -v brave-browser >/dev/null 2>&1; then
  echo "Aviso: para la ventana propia de Calex instale Chromium:  sudo pacman -S --needed chromium"
fi
echo "Calex instalado (nivel $NIVEL). Busque «Calex» en las aplicaciones."
[ "$NIVEL" = "moderada" ] || [ "$NIVEL" = "completa" ] && echo "Atajos: Super+Espacio asistente (GNOME) · en Niri copie las líneas de $CFG/niri-calex.kdl dentro de binds { }"
exit 0
