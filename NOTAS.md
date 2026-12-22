# ROTACyL · Piloto 1.0

Aplicación web estática de la Dirección Técnica de la Federación de Voleibol de Castilla y León. Sin registro, servidor de datos ni cuentas. El logotipo original facilitado se conserva en logo.js.

## Puesta en marcha
Activar GitHub Pages desde Settings → Pages → Deploy from a branch → main / (root). La cámara requiere HTTPS o localhost. La instalación PWA y el uso desconectado requieren haber cargado y cacheado antes la aplicación. Abrir la consola para revisar errores en caso de incidencia.

## Uso
- Entrenador/a: crear equipo, guardar dorsales y colores, preparar convocatoria, identificar capitán y líberos, introducir rotación inicial, presentar QR. En cada set actualizar la alineación.
- Árbitro/a: indicar competición, equipo arbitral y sorteo, leer QR de A y B (también admite imagen o código pegado); iniciar set. Registrar puntos, cambios y tiempos, y designar capitán en juego. Confirmar cada final de set. Los cuatro primeros sets van a 25, el quinto a 15, siempre con diferencia de dos puntos. El quinto set requiere sorteo y cambia de campo al primer equipo que llega a 8.
- Al final: PDF completo, imagen resumen, compartir PDF y correo con asunto/cuerpo preparado. Por limitación de mailto, el PDF descargado se adjunta manualmente.

## Límites
Herramienta auxiliar, no acta oficial. No registra entradas/salidas del líbero, sanciones ni sustituciones excepcionales. El control de capitán en juego de líbero depende del árbitro. El límite de 8 sustituciones por set se aplica manteniendo los límites individuales anteriores. El entrenador y árbitro utilizan almacenamiento independiente y local; eliminar datos del navegador elimina los registros. No se autentican los QR, por lo que corresponde al árbitro verificar su procedencia y la convocatoria oficial. Los informes pueden contener nombres arbitrales. El usuario decide a quién compartirlos.

Normativa de referencia: reglas FIVB 2025–2028 (secciones 6, 7, 15, 18), actualización autonómica española 2026–2027 (8 sustituciones sin cambios libres). Validación definitiva con el Comité Técnico de Árbitros FVCL antes de usarlo oficialmente.

## Pruebas
`node tests.js` comprueba la lógica. 
## Bibliotecas
QRCode for JavaScript, copyright (c) 2009 Kazuhiko Arase, MIT (versión empaquetada a partir de qrcode-terminal).
jsQR (Apache-2.0): https://github.com/cozmo/jsQR. Licencia en vendor/jsQR.LICENSE.
