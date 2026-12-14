# Calex 3.13

Calex estrena el modo **Agent**: una PC en la nube con su propio navegador que hace tareas en la web por usted, y que además puede pedirle ayuda o pasar el encargo a su PC de Windows con su permiso.

## Novedades

**Agent · PC en la nube**
- Botón nuevo **Agent** en la barra (en la app) y en la fila de accesos de Calex Web. Tiene ventana propia, separada de Code.
- Al pedir una tarea, Calex abre un navegador Chromium en la nube y trabaja en la web: buscar, entrar a un sitio, leer, completar formularios, hacer clic, escribir, desplazarse, esperar a que cargue y volver atrás.
- La pantalla de la PC en la nube se ve en vivo dentro de la ventana y al costado aparece cada paso («Abriendo…», «Clic en…», «Escribiendo en…») para que usted sepa qué está haciendo.
- Al terminar devuelve la respuesta en español. Hasta 10 pasos por tarea y hasta 12 tareas por hora.

**Le pregunta a usted cuando hace falta**
- Si el sitio pide un código, un QR, un CAPTCHA o iniciar sesión, el agente no inventa: le hace la pregunta en la misma ventana con un campo para responder (por ejemplo, «escanee este QR y dígame cuando esté» o «¿qué código le llegó?»).
- Calex nunca pide ni guarda contraseñas, y pide confirmación antes de comprar, enviar mensajes, borrar o publicar algo.

**Encargos a su PC de Windows**
- Si la tarea necesita algo en su computadora (por ejemplo abrir WhatsApp y pegar un código), el agente envía un encargo a **Calex en su PC** (requiere Windows con la computadora autorizada desde la app).
- En su PC aparece una ventana de confirmación de Calex con el pedido exacto («Abrir la aplicación «WhatsApp»» / «Escribir en su ventana: «…»») y los botones **No** y **Permitir**. Si usted no permite, no se hace nada.
- Se mantienen los bloqueos de seguridad de siempre: aplicaciones prohibidas y automatización de contraseñas quedan vedadas.

**Composio · miles de apps**
- Los conectores ahora se amplían con **Composio**: en Configuración → Conectores aparece una sección nueva para buscar y vincular miles de aplicaciones (Notion, Slack, Google Sheets, Jira, Stripe, HubSpot, Trello, Gmail y muchas más).
- Se busca por nombre, se elige la app, se completa la vinculación en la página segura de Composio y Calex la usa en el chat: por ejemplo «buscá en Notion las notas de la reunión» o «creá una tarea en Jira».
- Calex consulta primero qué herramientas ofrece cada app y después las ejecuta. Las de lectura corren solas; las que envían, crean, borran o modifican algo le muestran el detalle y le piden confirmación antes.
- Las apps se pueden desvincular en cualquier momento y cada cuenta de Calex ve solo sus propias apps vinculadas.
- Se activa con la clave **COMPOSIO_API_KEY** configurada como secreto del Worker (`npx wrangler secret put COMPOSIO_API_KEY`); la clave queda en el servidor y nunca llega al navegador. Si no está configurada, el panel lo avisa sin romper nada.

**GitHub habilitado**
- Conectores → GitHub ya se puede vincular aunque el servidor no tenga claves OAuth de GitHub: se pega un token personal de GitHub (fine-grained o clásico con permiso `repo`) y queda funcionando al instante. Si el servidor sí tiene claves OAuth de GitHub, el botón abre el permiso normal de GitHub.
- Con GitHub vinculado, Calex puede mirar sus repositorios e incidencias y crear incidencias (siempre pidiendo confirmación antes de crearlas).

**Límites honestos**
- La PC en la nube es un navegador Chromium en la infraestructura de Cloudflare, no una máquina Windows completa.
- El cupo gratuito del navegador en la nube es acotado; si se agota, el agente lo avisa y se puede reintentar más tarde.
- El agente lee las páginas como texto (controles numerados y texto visible) y decide un paso por vez; en sitios muy dinámicos puede necesitar más pasos o pedirle ayuda.
- Los conectores de Composio dependen del plan y del cupo de su cuenta de Composio; si se agota, Calex lo avisa. Algunas apps piden un plan pago del servicio original para ciertas acciones.
- No es una copia interna de ChatGPT: replica la idea de un agente que opera la web y de conectores amplios, con modelos gratuitos y las reglas de seguridad de Calex.

**Instalación**
- Windows: Calex-3.13.exe
- Android y Calex Auto: Calex-3.13.apk y Calex-Auto-3.13.apk
- Google TV y Android TV: Calex-3.13v-GTV.apk
- Linux: calex_3.13_all.deb (Debian y Ubuntu), calex-3.13-1-any.pkg.tar.zst (Arch) y Calex-3.13-linux.tar.gz
- iPhone: Calex-iPhone.mobileconfig (abre la web como aplicación)
- Web completa: Calex-3.13-web.zip (el sitio listo para servir en cualquier hosting)
