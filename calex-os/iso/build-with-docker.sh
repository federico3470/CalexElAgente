#!/usr/bin/env bash
# Construye el ISO en un contenedor Arch (Linux/macOS con Docker, o WSL2). El ISO queda en ./out
set -euo pipefail
cd "$(dirname "$0")/.."
docker run --rm --privileged -v "$PWD":/src -w /src archlinux:latest bash -c \
  'pacman -Syu --noconfirm archiso git tar && OUT=/src/out ./iso/build-iso.sh'
