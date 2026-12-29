# ROTACyL 1.94 · revisión de candidata
Base: 1.91. El bloque 1.92–1.94 se entrega en una sola rama de desarrollo para probar el flujo completo; no implica publicación.

## Alcance
- 1.92: agrupación exclusiva por identidad común reconstruida (no por el código abreviado, marcador o proximidad temporal). La referencia FVCL es facilitada por el usuario, no verificada en línea. El identificador de cada observación permanece intacto.
- 1.93: comparación de dos observaciones finalizadas, alineando el equipo analizado aunque aparezca como A en una y B en otra. No se concatenan eventos ni se corrigen automáticamente discrepancias.
- 1.94: catálogo por nombre completo normalizado, competición, temporada y formato. Incluye rivales. Cada encuentro identificado contribuye con una observación; se elige por sets completos, puntos, cobertura, número de puntos atribuidos y, en empate, registro propio. El usuario puede elegir otra referencia. La selección se guarda localmente.
- Acumulados de tanteos, sets registrados (no clasificación oficial), acciones terminales, fases de saque/recepción, rotación del colocador, cambios, tiempos, dorsal y últimos 12 encuentros. La cobertura se muestra para no interpretar ausencia de anotación como rendimiento real. Los dorsales no identifican una persona a lo largo de la temporada.

## Decisiones de seguridad de datos
- Los registros sin identidad pueden incluirse explícitamente como observaciones independientes; inicialmente quedan excluidos del acumulado. Los conflictos entre referencias oficiales se excluyen y se muestran como pendientes de revisión. No existe fusión manual de conflictos en esta candidata.
- Si ID oficial y participantes coinciden, el aplazamiento puede conservar el encuentro. Una observación sin ID oficial se vincula por identidad canónica únicamente si la correspondencia oficial es unívoca. Participantes distintos con el mismo ID oficial o IDs distintos con una misma identidad canónica no se combinan.
- El análisis no modifica las acciones ni los partidos. Abrir un informe cambia exclusivamente la selección de informe activo, igual que Mis partidos. La preferencia de referencia se mantiene en metadatos de seguimiento. Una copia integral restaura preferencias en ausencia de preferencias locales.
- Ningún servicio externo de medición activado; no se envían estadísticas ni datos personales de deportistas. No se cambian permisos de cámara, códigos QR, marcador ni modo en directo. Cloudflare queda pendiente de cuenta y revisión de privacidad.

## Verificación prevista
- Suite anterior completa (árbitros, entrenadores, modalidades, QR, navegación, almacenamiento y seguridad de importación).
- Nuevas pruebas de referencias oficiales, conflictos, lados invertidos, sin identificación, datos incompatibles, doble registro, cambio de referencia, dorsal, rotación real del colocador, minivóley y copia/restauración.
- Pruebas sintéticas de 500 observaciones: cálculo local de agrupación y acumulados; no es una medición en terminales reales.
- Chromium y WebKit: acceso, análisis, comparación, cambio de referencia, selección de informe, retroceso, recarga, visualización a 320 px y reinicio sin conexión.
- Limitaciones: un encuentro con metadatos erróneos puede quedar sin vincular; no es posible verificar identidades oficiales sin catálogo externo. Los registros de partidos diferentes con los mismos datos canónicos requieren distinguir el número de encuentro del día. Los conteos de acciones no representan eficacia total si el registro es incompleto. No se afirma prueba física en iOS/Android, ni auditoría legal completa.
