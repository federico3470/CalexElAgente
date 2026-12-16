#!/usr/bin/env bash
# Instala Calex en CalexOS (Arch Linux). Tres niveles:
#   ligera    ventana de Calex (app web en ventana propia)
#   moderada  + asistente de voz + atajos de teclado (GNOME y Niri)
#   completa  + Agent, tareas y atajos para todo
# Uso: ./instalar.sh [ligera|moderada|completa]
set -eu
DIR="$(cd "$(dirname "$0")" && pwd)"
NIVEL="$(printf '%s' "${1:-ligera}" | tr '[:upper:]' '[:lower:]')"
case "$NIVEL" in ligera|moderada|completa) ;; *) echo "Nivel no válido: use ligera, moderada o completa" >&2; exit 1 ;; esac
BIN="$HOME/.local/bin"; APPS="${XDG_DATA_HOME:-$HOME/.local/share}/applications"; ICONS="${XDG_DATA_HOME:-$HOME/.local/share}/icons/hicolor/scalable/apps"; CFG="${XDG_CONFIG_HOME:-$HOME/.config}/calexos"
mkdir -p "$BIN" "$APPS" "$ICONS" "$CFG"
install -m 755 "$DIR/calex" "$BIN/calex"
install -m 644 "$DIR/calex.svg" "$ICONS/calex.svg"
rm -f "$APPS/calex-asistente.desktop" "$APPS/calex-agente.desktop" "$APPS/calex-tareas.desktop"

escritorio() { # $1=archivo $2=nombre $3=comentario $4=comando $5=clase
  cat > "$APPS/$1" <<EOF
[Desktop Entry]
Type=Application
Version=1.0
Name=$2
Comment=$3
Exec=$4
Icon=calex
Terminal=false
Categories=Utility;Network;
StartupNotify=true
StartupWMClass=$5
EOF
}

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

escritorio calex.desktop "Calex" "Su asistente personal" "calex" "Calex"

if [ "$NIVEL" = "moderada" ] || [ "$NIVEL" = "completa" ]; then
  escritorio calex-asistente.desktop "Calex Asistente" "Hablar con Calex (asistente de voz)" "calex asistente" "CalexAsistente"
  atajo_gnome asistente "Asistente" "calex asistente" "<Super>space"
  cat > "$CFG/niri-calex.kdl" <<'EOF'
// CalexOS · Calex: pegar dentro del bloque binds { } de ~/.config/niri/config.kdl
Mod+Space { spawn "calex" "asistente"; }
Mod+Alt+A { spawn "calex" "agente"; }
Mod+Alt+T { spawn "calex" "tareas"; }
EOF
fi

if [ "$NIVEL" = "completa" ]; then
  escritorio calex-agente.desktop "Calex Agent" "Encargos en la web con la PC en la nube" "calex agente" "CalexAgente"
  escritorio calex-tareas.desktop "Calex Tareas" "Tareas y encargos en curso" "calex tareas" "CalexTareas"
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
