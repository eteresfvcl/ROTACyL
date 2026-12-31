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
