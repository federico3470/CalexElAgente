# Windows (PowerShell) con Docker Desktop (backend WSL2): construye el ISO en ./out
Set-Location (Join-Path $PSScriptRoot "..")
docker run --rm --privileged -v "${PWD}:/src" -w /src archlinux:latest bash -c "pacman -Syu --noconfirm archiso git tar && OUT=/src/out ./iso/build-iso.sh"
Get-ChildItem out\*.iso
