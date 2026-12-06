#!/usr/bin/env bash
# Construye el ISO de Calex OS (híbrido BIOS+UEFI, listo para Rufus/dd). Requiere ser root en Arch Linux con archiso:
#     pacman -S archiso      y luego:      sudo ./iso/build-iso.sh
# En Windows/otros sistemas usa iso/build-with-docker.sh (o el workflow de GitHub Actions).
set -euo pipefail
[ "$(id -u)" = 0 ] || { echo "Ejecuta como root (mkarchiso lo necesita)"; exit 1; }
command -v mkarchiso >/dev/null || { echo "Falta archiso: pacman -S archiso"; exit 1; }
HERE="$(cd "$(dirname "$0")" && pwd)"; REPO="$(cd "$HERE/.." && pwd)"
OUT="${OUT:-$PWD/out}"; WORK="${WORK:-/var/tmp/calexiso-work}"; P="$WORK/profile"
rm -rf "$WORK"; mkdir -p "$P" "$OUT"
cp -r /usr/share/archiso/configs/releng/. "$P/"

echo "==> Identidad del ISO"
sed -i 's/^iso_name=.*/iso_name="calexos"/; s/^iso_label=.*/iso_label="CALEXOS_$(date --date="@${SOURCE_DATE_EPOCH:-$(date +%s)}" +%Y%m)"/; s/^iso_publisher=.*/iso_publisher="Calex OS"/; s/^iso_application=.*/iso_application="Calex OS Live\/Install"/' "$P/profiledef.sh"
sed -i 's/Arch Linux install medium/Calex OS (live e instalador)/g; s/Arch Linux/Calex OS/g' "$P"/syslinux/*.cfg "$P"/efiboot/loader/entries/*.conf "$P"/grub/*.cfg 2>/dev/null || true

sed -i 's/^#\?ParallelDownloads.*/ParallelDownloads = 3/' "$P/pacman.conf"
grep -q "^ParallelDownloads" "$P/pacman.conf" || sed -i '/^\[options\]/a ParallelDownloads = 3' "$P/pacman.conf"
echo "==> Paquetes"
# Se quitan herramientas de rescate pesadas que Calex OS no usa; se añade el escritorio.
for pkg in clonezilla partimage partclone ddrescue testdisk cloud-init hyperv open-vm-tools virtualbox-guest-utils-nox vpnc openconnect openvpn pptpclient ppp wvdial xl2tpd b43-fwcutter bcachefs-tools; do
  sed -i "/^${pkg}\$/d" "$P/packages.x86_64"
done
# Firmware de los fabricantes habituales (sin Qualcomm/Mellanox/Marvell/QLogic...): ~436 MiB menos
sed -i '/^linux-firmware$/d;/^linux-firmware-marvell$/d' "$P/packages.x86_64"
for f in linux-firmware-amd linux-firmware-amdgpu linux-firmware-radeon linux-firmware-intel linux-firmware-nvidia linux-firmware-realtek linux-firmware-atheros linux-firmware-broadcom linux-firmware-mediatek linux-firmware-cirrus linux-firmware-ti linux-firmware-other linux-firmware-whence; do echo "$f" >> "$P/packages.x86_64"; done
cat >> "$P/packages.x86_64" <<'PK'
hyprland
xdg-desktop-portal-hyprland
nvidia-open
nvidia-utils
egl-wayland
libva-nvidia-driver
sway
foot
chromium
polkit
networkmanager
network-manager-applet
pipewire
pipewire-pulse
wireplumber
brightnessctl
flatpak
xdg-desktop-portal
xdg-desktop-portal-gtk
xdg-desktop-portal-wlr
nodejs
git
glib2
pacman-contrib
mesa
vulkan-icd-loader
vulkan-swrast
noto-fonts
noto-fonts-emoji
inter-font
gptfdisk
grub
PK
sort -u "$P/packages.x86_64" -o "$P/packages.x86_64"

echo "==> Archivos del sistema (overlay + Calex OS en /opt/calex-os)"
cp -a "$HERE/overlay/." "$P/airootfs/"
mkdir -p "$P/airootfs/opt/calex-os"
tar -C "$REPO" --exclude=.git --exclude=videos --exclude=screenshots --exclude=iso --exclude=base --exclude=node_modules -cf - . | tar -C "$P/airootfs/opt/calex-os" -xf -
echo "==> Calex (paquete v2.9) en el sistema live"
( cd "$P/airootfs/opt/calex-os/boot/pkg" && sha256sum -c SHA256SUMS.txt ) && tar --zstd -xf "$P/airootfs/opt/calex-os/boot/pkg/calex-2.9-1-any.pkg.tar.zst" -C "$P/airootfs" --exclude='.PKGINFO' --exclude='.MTREE' --exclude='.BUILDINFO'
cp "$P/airootfs/opt/calex-os/boot/calex-pkgd.service" "$P/airootfs/etc/systemd/system/calex-pkgd.service"
sed -i 's/^User=.*/User=calex/' "$P/airootfs/etc/systemd/system/calex-pkgd.service"
W="$P/airootfs/etc/systemd/system"
# Red: NetworkManager en lugar de systemd-networkd + iwd
rm -f "$W"/multi-user.target.wants/{systemd-networkd.service,iwd.service} "$W"/sockets.target.wants/systemd-networkd.socket "$W"/dbus-org.freedesktop.network1.service
rm -f "$W"/systemd-networkd-wait-online.service.d/* 2>/dev/null || true
ln -sf /usr/lib/systemd/system/NetworkManager.service "$W/multi-user.target.wants/NetworkManager.service"
ln -sf /etc/systemd/system/calex-pkgd.service "$W/multi-user.target.wants/calex-pkgd.service"
rm -f "$P/airootfs/etc/systemd/network/"*.network 2>/dev/null || true

echo "==> Identidad (logo, nombre, arranque). os-release e issue los aplica el hook de pacman tras instalar \"filesystem\""
BR="$REPO/boot/branding"
install -Dm644 "$BR/splash.png" "$P/syslinux/splash.png"
install -Dm644 "$BR/90-calexos-release.hook" "$P/airootfs/usr/share/libalpm/hooks/90-calexos-release.hook"
install -Dm644 "$BR/logo-512.png" "$P/airootfs/usr/share/pixmaps/calexos.png"
install -Dm644 "$BR/chromium-policy.json" "$P/airootfs/etc/chromium/policies/managed/calex.json"
echo "==> Permisos"
sed -i '/^file_permissions=(/a\
  ["/etc/sudoers.d/10-calex-live"]="0:0:440"\
  ["/usr/local/bin/calex-install"]="0:0:755"\
  ["/usr/local/bin/calex-session"]="0:0:755"' "$P/profiledef.sh"

echo "==> Construyendo el ISO (descarga paquetes y comprime; puede tardar 15-40 min)"
mkarchiso -v -w "$WORK/w" -o "$OUT" "$P"
ls -lh "$OUT"/*.iso
( cd "$OUT" && sha256sum *.iso > SHA256SUMS && cat SHA256SUMS )
