# Viabilidad de acta de voleibol · 31/12/2026
Análisis funcional, no homologación. Referencias:
- FIVB: https://www.fivb.com/wp-content/uploads/2024/02/FIVB_VB_OfficialScoresheet_2013_updated2.pdf
- FVCM: https://fvcm.es/wp-content/uploads/Acta-Oficial-1.pdf
- RFEVB, sobre e-ScoreSheet: https://esvoley.es/comunicacion/noticias/la-rfevb-y-genius-sports-amplian-su-acuerdo-estrategico-para-las-proximas-4-temporadas

| Bloque de acta | Datos de ROTACyL | Pendiente |
|---|---|---|
| Cabecera | meta.competition, matchDate, startTime, venue, locality, identidad del encuentro | Verificar identificador/jornada oficiales; categoría y división inferidas solo si inequívocas |
| Equipos | teams.A/B, roster, captain, liberos, staff, meta.surnames opcionales | Completar nombres según formato, identificaciones/licencias y roles adicionales que exija FVCL; validar autorizaciones |
| Set | completed[].initialServe, initialLeft, A.initial/B.initial, start/end, score/winner | Validar formato específico por normativa; distinguir hora programada y real |
| Turnos de saque | events de punto con equipo, rotación, cambio de lado y servidor; estado inicial | Reconstrucción determinista, incluyendo sanciones y correcciones; prueba sintética ilustrativa en tests/acta-audit.cjs; no inventar turnos si hay corrección no recuperable |
| Sustituciones | eventos sub y exceptional, dorsales, score, motivo excepcional | Ubicar en turno original, no en zona actual; adaptar límites de competición |
| Tiempos | timeout, equipo, marcador, hora | Orientar tanteo al equipo que solicita |
| Sanciones | sanction, equipo, tipo, destinatario, dorsal/persona, tanteo | Mapeo de códigos y distinción de roles exigidos; revisión árbitro |
| Cambio de campo/final | eventos swapFields, point.change, correctScore; set parcial, sets ganados | Especial atención al último set, incomparecencias y casos de cierre manual |
| Observaciones | incident, exceptional, correctScore, correctTeam, incomplete | Revisión y redacción final; no volcar datos personales innecesarios |
| Oficiales | meta.ref1/ref2/scorer | Asistente, jueces de línea/otros cargos y licencias cuando proceda |
| Aprobación | No registrada | Firmas, conformidad, protestas, certificación y circuito oficial |
| Control de líberos | Dorsales declarados al inicio | No se registra el historial de reemplazos de líbero; hoja separada si se exige |

Conclusión: base suficiente para un prototipo de borrador de acta, generable localmente a partir de un partido íntegro. Antes de usar un formato oficial: obtener los impresos vigentes FVCL 6x6 y minivoley (y variantes), validar con Comité Técnico de Árbitros y Competiciones, probar partidos reales anonimizados, fijar reglas de correcciones, firmas, custodia, acceso y envío. No sustituir procedimientos vigentes ni e-ScoreSheet sin autorización. No introducir datos adicionales obligatorios en el flujo actual de control. Primero vista previa y validación de huecos.

## Comprobación con acta real aportada por FVCL
Modelo nacional de papel 6x6, RFEVB, Segunda División Masculina (imagen de un partido finalizado, facilitada por Dirección Técnica). La imagen es suficiente para identificar la distribución y contrastar el flujo; contiene datos personales y firmas: no se incorpora al repositorio, no se transcriben ni reutilizan firmas.
- Cabecera y asignación A/B por sorteo, no confundir con local/visitante. La disposición física alterna por set; set decisivo con panel adicional de cambio de campo.
- Por equipo/set: orden al saque I–VI, titulares, jugadores sustitutos en la columna del titular original y tanteo al cambio; casillas de turnos sucesivos, registro de puntos, tiempos muertos y horas reales de inicio/final.
- En la parte inferior: sanciones W/P/E/D, solicitud improcedente (casilla independiente), observaciones, aprobación arbitral, resultado por sets y duración de cada set, duración acumulada de juego frente a duración total del encuentro, plantilla, líberos, oficiales C/AC1/AC2/T/M y firmas. Distinguir códigos de oficiales y el recuento de sustituciones extraordinarias según normativa.
- La solicitud improcedente debe contar con un evento específico separado de la amonestación por demora; comprobar los datos existentes y exigir confirmación si se desconoce.
- El informe futuro necesita marcar explícitamente campos sin captura o dudosos (correcciones manuales, cierres parciales, incomparecencias, identidad oficial, firmas). No reconstruir firmas ni inventar datos.
- La foto está inclinada, con anotaciones manuscritas y datos personales: sirve para análisis funcional, no es una plantilla de impresión fiable. Para el exportador preciso conviene obtener el PDF original en blanco autorizado de la FVCL. Falta el modelo minivoley, que puede tener otra distribución y reglas.

## 1.99 · Primer borrador local
El segundo modelo aportado confirma que la hoja de minivoley conserva seis columnas y anula V y VI. La proyección mantiene I–VI en ambas modalidades, cruza V/VI en 4x4 y utiliza únicamente las cuatro plazas reales para el cálculo. La solicitud improcedente ya puede registrarse mediante el tipo de incidencia específico existente, se recoge como tal; no se presupone que ausencia de registro sea ausencia real de incidentes.

Borrador original ROTACyL, separado del informe actual. Se visualiza desde el resultado final, exporta PDF local, no transmite ni añade datos a los partidos. Resumen, plantillas, oficiales, firmas en blanco y detalle de cada set. Incluye tiempos, sustituciones ordinarias/excepcionales, sanciones/incidencias, cambios de campo y turnos de servicio por columna de origen. Se conserva la distinción entre equipo A/B y posición física. Los turnos con derecho al saque pero sin jugada registrada llevan asterisco. Si existen correcciones de marcador/formación, equipo incompleto, discrepancias entre tanteos, rotación, servidor o contadores, se omite la reconstrucción de turnos/columnas de ese set y se muestran datos explícitamente registrados y avisos. No se simulan jugadas ni firmas. Documentos no oficiales: para homologar o adaptar al impreso original, pedir PDF limpio y validar con FVCL.
