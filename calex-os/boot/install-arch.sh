#!/usr/bin/env bash
# Convierte una instalación mínima de Arch Linux en Calex OS (escritorio + Flatpak + pacman + AUR + Calex Store).
# Camino recomendado: ISO oficial de Arch -> `archinstall` (perfil mínimo, con red) -> reiniciar -> en root:
#   CALEX_OS_REPO=https://github.com/TU_USUARIO/Calex-OS.git  ./install-arch.sh     (con actualización automática desde git)
#   ./install-arch.sh                                                              (copia local, sin auto-actualización de Calex OS)
set -euo pipefail
[ "$(id -u)" = 0 ] || { echo "Ejecuta como root"; exit 1; }
command -v pacman >/dev/null || { echo "Este instalador es para Arch Linux (usa pacman)"; exit 1; }
SRC="$(cd "$(dirname "$0")/.." && pwd)"
REPO="${CALEX_OS_REPO:-}"
U=calex

echo "==> Paquetes base"
pacman -Syu --noconfirm --needed \
  sway foot chromium seatd polkit sudo networkmanager pipewire pipewire-pulse wireplumber brightnessctl \
  flatpak xdg-desktop-portal xdg-desktop-portal-gtk xdg-desktop-portal-wlr \
  base-devel git nodejs glib2 pacman-contrib mesa vulkan-icd-loader noto-fonts noto-fonts-emoji inter-font

echo "==> Usuario $U"
id $U >/dev/null 2>&1 || useradd -m -s /bin/bash -G seat,video,audio,input,render $U
usermod -aG seat,video,audio,input,render $U 2>/dev/null || true
passwd -S $U | grep -q ' L ' && echo "   (el usuario $U no tiene contraseña: pon una con: passwd $U)"

echo "==> Calex OS en /opt/calex-os"
if [ -n "$REPO" ]; then
  [ -d /opt/calex-os/.git ] || { rm -rf /opt/calex-os; git clone "$REPO" /opt/calex-os; }
else
  if [ "$SRC" != /opt/calex-os ]; then mkdir -p /opt/calex-os && cp -a "$SRC/." /opt/calex-os/; fi
fi
chown -R $U:$U /opt/calex-os

echo "==> Ayudante de AUR (paru-bin), compilado como $U (makepkg no corre como root)"
if ! command -v paru >/dev/null; then
  sudo -u $U bash -c 'cd /tmp && rm -rf paru-bin && git clone https://aur.archlinux.org/paru-bin.git && cd paru-bin && makepkg --noconfirm'
  pacman -U --noconfirm /tmp/paru-bin/paru-bin-*.pkg.tar.zst
fi

echo "==> Permisos de sudo para el servicio de paquetes"
cat > /etc/sudoers.d/10-calex-pkgd <<'S'
# Calex OS: el usuario calex puede ejecutar pacman como root SIN contraseña (lo necesitan la Store y paru).
# OJO: esto equivale a dar root a quien controle el usuario calex. Bórralo si no quieres instalar desde la Store.
calex ALL=(root) NOPASSWD: /usr/bin/pacman *
S
chmod 440 /etc/sudoers.d/10-calex-pkgd && visudo -cf /etc/sudoers.d/10-calex-pkgd

echo "==> Identidad de Calex OS"
sh /opt/calex-os/boot/branding/apply-branding.sh
install -Dm644 /opt/calex-os/boot/branding/90-calexos-release.hook /usr/share/libalpm/hooks/90-calexos-release.hook

install -Dm644 /opt/calex-os/boot/branding/chromium-policy.json /etc/chromium/policies/managed/calex.json

echo "==> Flathub (instalación de usuario)"
sudo -u $U flatpak remote-add --user --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo || true

echo "==> Servicios y sesión"
cp /opt/calex-os/boot/calex-pkgd.service /etc/systemd/system/
cat > /usr/local/bin/calex-session <<'S'
#!/bin/sh
export XDG_SESSION_TYPE=wayland XDG_CURRENT_DESKTOP=sway XDG_SESSION_DESKTOP=sway MOZ_ENABLE_WAYLAND=1
exec sway --config /opt/calex-os/boot/sway.conf
S
chmod +x /usr/local/bin/calex-session
install -d /etc/systemd/system/getty@tty1.service.d
cat > /etc/systemd/system/getty@tty1.service.d/autologin.conf <<'S'
[Service]
ExecStart=
ExecStart=-/sbin/agetty --autologin calex --noclear %I $TERM
S
echo 'if [ "$(tty)" = /dev/tty1 ]; then exec calex-session; fi' > /home/$U/.bash_profile
chown $U:$U /home/$U/.bash_profile
systemctl daemon-reload || true
systemctl enable seatd NetworkManager calex-pkgd

echo
echo "Listo. Reinicia: Calex OS arrancará solo."
echo "Atajos: Super+Espacio = Calex, Super+Intro = terminal, Super+Q = cerrar ventana."
