#!/usr/bin/env bash
# CalexOS: Linux minimo (kernel + BusyBox) que arranca desde un initramfs.
# Uso: ./build.sh        -> construye out/bzImage y out/initramfs.cpio.gz
#      ./run.sh          -> lo arranca en QEMU
set -euo pipefail
cd "$(dirname "$0")"
KERNEL_VER=${KERNEL_VER:-6.12.10}
BUSYBOX_VER=${BUSYBOX_VER:-1.36.1}
JOBS=${JOBS:-$(nproc)}
WORK=$PWD/work OUT=$PWD/out
mkdir -p "$WORK" "$OUT"

# ---- 1. BusyBox estatico (shell, coreutils, init, red...) ----
if [ ! -x "$OUT/busybox" ]; then
  [ -d "$WORK/busybox-$BUSYBOX_VER" ] || {
    curl -fL "https://busybox.net/downloads/busybox-$BUSYBOX_VER.tar.bz2" | tar -xj -C "$WORK"; }
  cd "$WORK/busybox-$BUSYBOX_VER"
  make defconfig >/dev/null
  sed -i 's/^# CONFIG_STATIC is not set/CONFIG_STATIC=y/; s/^CONFIG_TC=y/# CONFIG_TC is not set/' .config
  make -j"$JOBS" >/dev/null 2>&1 || { echo "BusyBox fallo"; exit 1; }
  cp busybox "$OUT/busybox"; cd - >/dev/null
fi

# ---- 2. Sistema de archivos raiz ----
R=$WORK/rootfs; rm -rf "$R"; mkdir -p "$R"/{bin,sbin,etc,proc,sys,dev,tmp,root,home,var/log,run,usr/bin,usr/sbin,mnt}
cp "$OUT/busybox" "$R/bin/busybox"
for a in $("$OUT/busybox" --list-full); do mkdir -p "$R/$(dirname "$a")"; ln -sf /bin/busybox "$R/$a"; done
cp -a rootfs-overlay/. "$R/"
chmod +x "$R"/etc/init.d/* "$R/init" 2>/dev/null || true
( cd "$R" && find . | cpio -o -H newc --quiet | gzip -9 ) > "$OUT/initramfs.cpio.gz"

# ---- 3. Kernel Linux ----
if [ ! -f "$OUT/bzImage" ]; then
  [ -d "$WORK/linux-$KERNEL_VER" ] || {
    curl -fL "https://cdn.kernel.org/pub/linux/kernel/v6.x/linux-$KERNEL_VER.tar.xz" | tar -xJ -C "$WORK"; }
  cd "$WORK/linux-$KERNEL_VER"
  make tinyconfig >/dev/null
  cat >> .config <<CFG
CONFIG_64BIT=y
CONFIG_SMP=y
CONFIG_PRINTK=y
CONFIG_BLK_DEV_INITRD=y
CONFIG_RD_GZIP=y
CONFIG_BINFMT_ELF=y
CONFIG_BINFMT_SCRIPT=y
CONFIG_TTY=y
CONFIG_UNIX98_PTYS=y
CONFIG_SERIAL_8250=y
CONFIG_SERIAL_8250_CONSOLE=y
CONFIG_PROC_FS=y
CONFIG_SYSFS=y
CONFIG_DEVTMPFS=y
CONFIG_DEVTMPFS_MOUNT=y
CONFIG_TMPFS=y
CONFIG_PROC_SYSCTL=y
CONFIG_NET=y
CONFIG_INET=y
CONFIG_UNIX=y
CONFIG_PACKET=y
CONFIG_NETDEVICES=y
CONFIG_ETHERNET=y
CONFIG_PCI=y
CONFIG_NET_VENDOR_INTEL=y
CONFIG_E1000=y
CONFIG_VIRTIO_MENU=y
CONFIG_VIRTIO_PCI=y
CONFIG_VIRTIO_NET=y
CONFIG_POSIX_TIMERS=y
CONFIG_FUTEX=y
CONFIG_EPOLL=y
CONFIG_EVENTFD=y
CONFIG_SIGNALFD=y
CONFIG_TIMERFD=y
CONFIG_FILE_LOCKING=y
CONFIG_MULTIUSER=y
CFG
  make olddefconfig >/dev/null
  make -j"$JOBS" bzImage >/dev/null 2>&1 || { echo "Kernel fallo"; exit 1; }
  cp arch/x86/boot/bzImage "$OUT/bzImage"; cd - >/dev/null
fi
echo "Listo: $OUT/bzImage + $OUT/initramfs.cpio.gz"
