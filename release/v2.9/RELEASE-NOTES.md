# Calex 2.9

Calex ahora entrega archivos de todo tipo y siempre responde con información de hoy.

## Descargas

| Para | Archivo |
|---|---|
| Celular y tableta (Android 6 o superior) | `Calex-2.9.apk` |
| Google TV | `Calex-2.9v-GTV.apk` |
| Android TV | `Calex-2.9v-ATV.apk` (la misma aplicación que la de Google TV) |
| Windows 10 y 11 | `Calex-2.9.exe` (`Calex.exe --voz` abre el panel de voz) |
| Calex Auto (Android) | `Calex-Auto-2.9.apk` |
| Linux (Debian, Ubuntu, Mint) | `calex_2.9_all.deb` |
| Arch Linux, Manjaro, EndeavourOS | `calex-2.9-1-any.pkg.tar.zst` (`sudo pacman -U calex-2.9-1-any.pkg.tar.zst`) |
| Linux (otras distribuciones) | `Calex-2.9-linux.tar.gz` (descomprima y ejecute `./install.sh`) |
| iPhone | `Calex-iPhone.mobileconfig` (guía en `calex.federicoreta773.workers.dev/iphone`) |

## Linux

- Calex se abre como una aplicación de escritorio con Chrome, Chromium, Edge, Brave, Vivaldi o Firefox.
- El menú del ícono incluye «Asistente de voz» (`calex --voz`). El instalador `install.sh` agrega además el atajo Ctrl+Alt+C en GNOME.
- Instalación del paquete: `sudo apt install ./calex_2.9_all.deb`

## Novedades

**Archivos de todo tipo**
- Pídale a Calex un documento y aparece un botón para descargarlo: PDF, Word (.docx), Excel (.xlsx), PowerPoint (.pptx), TXT, CSV, HTML, JSON, Markdown, SVG, calendario (.ics), XML y ZIP con varios archivos (por ejemplo, un proyecto web completo).
- Se crean en su propio dispositivo, sin internet y sin enviar su contenido a ningún servicio de conversión.
- PDF de tamaño A4 con tablas, encabezados repetidos y numeración de páginas; Word con estilos, listas y tablas reales; Excel con hojas, encabezados con filtro, números detectados y fórmulas simples; PowerPoint 16:9 con portada y viñetas.
- Si pide un instalador (APK o EXE), Calex ofrece el código fuente, un ZIP con el proyecto y las instrucciones, o una aplicación web instalable.

**Siempre al día**
- Calex conoce la fecha y la hora actuales de Argentina en cada respuesta.
- Para lo que pudo haber cambiado (noticias, cargos, precios, resultados, versiones) consulta internet: noticias de Google y Bing, resultados de Bing y Wikipedia, y lee el contenido de las páginas principales.
- Las fuentes se ordenan primero por reconocimiento (Infobae, Clarín, La Nación, BBC, CNN, Reuters, El País, Wikipedia y sitios oficiales, entre otros) y, a igual fama, por fecha, con las más recientes de hoy primero.
- Arriba de la respuesta aparece cuántas páginas consultó; al tocar se ve cada una, con su sitio y su fecha.

**Para todos los dispositivos**
- Presentaciones iOS, Material You Expressive, Atelier y Clásica, cada dispositivo con la suya por defecto.
- Calex instalado con barra de pestañas, llaves de acceso con Face ID o huella, asistente digital con el logo de gelatina, más de 130 funciones, conectores y Calex Studio.

Verifique las descargas con `SHA256SUMS.txt`.
