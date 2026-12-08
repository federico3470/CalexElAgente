# Calex 3.10

La televisión muestra la versión correcta, toda la aplicación deja la versión a la vista, gana un diseño pensado para verse de lejos en la TV y funciona más liviana.

## Novedades

**Versión correcta en la TV**
- El APK de TV ahora informa su versión real al sitio: la aplicación deja de mostrar 3.6 y pasa a mostrar 3.10.
- El mismo arreglo se aplicó al APK de Android y de Android Auto, así que el aviso de actualización siempre compara contra la versión instalada de verdad.

**Diseño para TV**
- Tipografía y controles más grandes, pensados para mirar a dos o tres metros.
- El foco se nota al instante: anillo visible y una leve ampliación del elemento elegido, sin animaciones que distraigan.
- Tarjetas de historial y sugerencias más amplias, chat con mejor lectura y barra de escritura cómoda con el control remoto.
- El reloj y la navegación espacial con flechas se mantienen.

**Rendimiento**
- Sin filtros ni desenfoques costosos en la TV.
- Las tarjetas y los mensajes se aíslan en su propia capa de dibujo y fuera de pantalla no se procesan.
- La pantalla solo se vuelve a dibujar cuando cambia algo: si nada cambió no se reconstruyen las filas.
- El reloj se actualiza una vez por minuto, no en cada segundo.
- En toda la aplicación los mensajes quedan aislados del resto del dibujo, el historial solo se procesa cuando se ve y se quitó el rebote del desplazamiento.

**La versión siempre a la vista**
- En la cabecera aparece la versión instalada (por ejemplo «v3.10») en Android, Android Auto, Google TV, Windows y Linux.
- Configuración muestra «Tiene Calex 3.10 (Google TV)» antes de buscar actualizaciones, sin depender de internet.

**Lo que ya traía**
- Portada con **Calex Web** como invitado y **Descargas**.
- Todo se llama **Zyra**, con respaldo gratuito opcional de Gemini y Groq.
- Chat y Code como dos modos arriba; menús a pantalla completa.

**Instalación**
- Windows: Calex-3.10.exe
- Android y Calex Auto: Calex-3.10.apk y Calex-Auto-3.10.apk
- Google TV y Android TV: Calex-3.10v-GTV.apk (instale este para que la TV muestre 3.10)
- Linux: calex_3.10_all.deb (Debian y Ubuntu), calex-3.10-1-any.pkg.tar.zst (Arch) y Calex-3.10-linux.tar.gz
- iPhone: Calex-iPhone.mobileconfig (abre la web como aplicación)
- Web completa: Calex-3.10-web.zip (el sitio listo para servir en cualquier hosting)
