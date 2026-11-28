#!/bin/sh
# Aplica la identidad de Calex OS (nombre, pantalla de login). Se ejecuta tras instalar y tras cada actualización de "filesystem".
set -e
B=/opt/calex-os/boot/branding; [ -d "$B" ] || B=/usr/share/calex
install -Dm644 "$B/os-release" /usr/lib/os-release
ln -sf ../usr/lib/os-release /etc/os-release
printf 'Calex OS 1.1  \\l  (\\n)\n\n' > /etc/issue
printf 'DISTRIB_ID=CalexOS\nDISTRIB_RELEASE=1.1\nDISTRIB_DESCRIPTION="Calex OS 1.1"\n' > /etc/lsb-release
install -Dm644 "$B/logo-512.png" /usr/share/pixmaps/calexos.png 2>/dev/null || true
