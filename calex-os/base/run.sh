#!/usr/bin/env bash
cd "$(dirname "$0")"
exec qemu-system-x86_64 -m 256 -nographic -kernel out/bzImage -initrd out/initramfs.cpio.gz \
  -append "console=ttyS0 quiet" -nic user,model=e1000 ${QEMU_EXTRA:-}
