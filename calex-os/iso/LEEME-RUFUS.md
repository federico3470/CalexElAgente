# Instalar Calex OS desde un USB (Rufus)

1. **Consigue el ISO** `calexos-AAAA.MM.DD-x86_64.iso` (de la release/Actions de GitHub, o constrúyelo: `iso/build-with-docker.ps1` en Windows con Docker Desktop, o `sudo iso/build-iso.sh` en Arch). Comprueba el hash con `SHA256SUMS`.
2. **Rufus** (https://rufus.ie) → *Dispositivo*: tu USB (se borrará) → *Seleccionar*: el ISO.
3. *Esquema de partición*: **GPT** si tu PC arranca en UEFI (lo normal desde 2015), **MBR** si es BIOS/Legacy.
4. Pulsa **EMPEZAR** y, cuando pregunte, elige **«Modo imagen DD»** (no «Modo imagen ISO»). Es una imagen híbrida de Arch.
5. **Arranca desde el USB** (F12/F10/Esc según el equipo). **Desactiva Secure Boot** en la BIOS: el ISO no está firmado.
6. Verás el **asistente de instalación** de Calex OS (también puedes «Seguir probando» sin instalar). Es un asistente de 4 pasos: disco → cuenta → confirmar → instalar. Si lo cierras, abre el icono 💿 del dock. (Alternativa en terminal: `sudo calex-install`.)
   Verás el escritorio de Calex OS en modo *live* (se puede probar sin instalar). Para instalar: icono **Instalar Calex OS** del dock (o `sudo calex-install` en una terminal). Necesita **internet** (≈2 GB) y **borra el disco entero** que elijas.
7. Al terminar: quita el USB y reinicia. Usuario `calex` + la contraseña que elegiste.

Notas: Wi-Fi con `nmtui` o el icono de red; teclado Alt+Mayús cambia es/us; GPU NVIDIA propietaria no incluida (usa nouveau).
