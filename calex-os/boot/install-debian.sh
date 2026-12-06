#!/usr/bin/env bash
# Convierte un Debian/Ubuntu minimo (sin escritorio) en Calex OS: arranca directo al escritorio Calex.
# Ejecutar como root en la maquina destino:  sudo ./install-debian.sh
# Compatibilidad de apps: Flatpak (miles de apps Linux) + apps web (PWA) + Wine opcional para Windows.
set -euo pipefail
[ "$(id -u)" = 0 ] || { echo "Ejecuta como root"; exit 1; }
SRC="$(cd "$(dirname "$0")/.." && pwd)"
apt-get update
apt-get install -y --no-install-recommends cage chromium seatd dbus-user-session pipewire pipewire-pulse wireplumber \
  network-manager fonts-noto-color-emoji fonts-inter flatpak xdg-desktop-portal mesa-vulkan-drivers libgl1-mesa-dri
install -d /opt/calex-os && cp -a "$SRC/shell/." /opt/calex-os/
id calex >/dev/null 2>&1 || useradd -m -s /bin/bash -G video,audio,render,input,netdev calex
flatpak remote-add --if-not-exists flathub https://flathub.org/repo/flathub.flatpakrepo || true
cat > /usr/local/bin/calex-session <<'S'
#!/bin/sh
# Compositor Wayland de pantalla completa (cage) + Chromium en modo kiosco con aceleracion GPU
exec cage -s -- chromium --kiosk --noerrdialogs --disable-infobars --ozone-platform=wayland \
  --enable-features=VaapiVideoDecoder,CanvasOopRasterization --ignore-gpu-blocklist --enable-gpu-rasterization \
  --autoplay-policy=no-user-gesture-required --app=file:///opt/calex-os/index.html
S
chmod +x /usr/local/bin/calex-session
# Inicio de sesion automatico en tty1 -> Calex OS
install -d /etc/systemd/system/getty@tty1.service.d
cat > /etc/systemd/system/getty@tty1.service.d/autologin.conf <<'S'
[Service]
ExecStart=
ExecStart=-/sbin/agetty --autologin calex --noclear %I $TERM
S
echo 'if [ "$(tty)" = /dev/tty1 ]; then exec calex-session; fi' > /home/calex/.bash_profile
chown calex:calex /home/calex/.bash_profile
systemctl enable NetworkManager seatd
echo "Listo. Reinicia: arrancara directo en Calex OS."
