#!/bin/sh
# Instala Calex para el usuario actual (sin permisos de administrador).
#   ./install.sh             instalar
#   ./install.sh --quitar    desinstalar
set -e
DIR="$(cd "$(dirname "$0")" && pwd)"
BIN="$HOME/.local/bin"; DATA="${XDG_DATA_HOME:-$HOME/.local/share}"
APPS="$DATA/applications"; ICONS="$DATA/icons/hicolor/256x256/apps"
SCHEMA=org.gnome.settings-daemon.plugins.media-keys
KEY=/org/gnome/settings-daemon/plugins/media-keys/custom-keybindings/calex/

if [ "$1" = "--quitar" ]; then
  rm -f "$BIN/calex" "$APPS/calex.desktop" "$ICONS/calex.png"
  echo "Calex se quito. Su sesion sigue en $DATA/calex (puede borrarla si lo desea)."
  exit 0
fi

mkdir -p "$BIN" "$APPS" "$ICONS"
cp "$DIR/calex" "$BIN/calex"; chmod 755 "$BIN/calex"
cp "$DIR/calex.png" "$ICONS/calex.png"
sed "s|^Exec=calex|Exec=$BIN/calex|" "$DIR/calex.desktop" > "$APPS/calex.desktop"
command -v update-desktop-database >/dev/null 2>&1 && update-desktop-database "$APPS" >/dev/null 2>&1 || true

# Atajo Ctrl+Alt+C para el asistente de voz (solo GNOME y derivados; en otros escritorios se agrega a mano)
if command -v gsettings >/dev/null 2>&1 && gsettings list-schemas 2>/dev/null | grep -qx "$SCHEMA"; then
  LIST="$(gsettings get $SCHEMA custom-keybindings)"
  case "$LIST" in
    *"$KEY"*) ;;
    "@as []"|"[]") gsettings set $SCHEMA custom-keybindings "['$KEY']" ;;
    *) gsettings set $SCHEMA custom-keybindings "${LIST%]}, '$KEY']" ;;
  esac
  gsettings set "$SCHEMA.custom-keybinding:$KEY" name "Calex asistente de voz"
  gsettings set "$SCHEMA.custom-keybinding:$KEY" command "$BIN/calex --voz"
  gsettings set "$SCHEMA.custom-keybinding:$KEY" binding "<Control><Alt>c"
  echo "Atajo configurado: Ctrl+Alt+C abre el asistente de voz."
else
  echo "Para tener un atajo, asigne en su escritorio la orden: $BIN/calex --voz"
fi
echo "Calex quedo instalado. Busquelo en el menu de aplicaciones."
