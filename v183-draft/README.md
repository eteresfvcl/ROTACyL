# ROTACyL 1.83 — almacenamiento (rama de desarrollo)
 
**No está enlazado desde la app publicada.** 1.82 sigue siendo la versión operativa.
 
## Objetivo
Aumentar la capacidad de almacenamiento en el propio navegador, sin cuentas, servidores ni cambios en la pantalla de partido. Mantener el guardado inmediato, las copias integrales y la recuperación de partidos.
 
### Implementado en este prototipo
- `storage.js`: separación reversible del histórico, copia inicial y verificación SHA-256.
- `history-db.js`: IndexedDB normalizado, un registro por equipo/partido/sesión; transacciones y revisiones para impedir sobreescritura. La ruta específica de actualización del partido activo escribe ese registro y los metadatos, sin releer el histórico en la transacción nativa. Las operaciones generales siguen leyendo/comparando el conjunto completo.
- `journal.js`: diario local síncrono de operaciones pendientes; reproducción tras interrupciones; bloquea conflictos y conserva los datos pendientes. Las operaciones grandes pueden utilizar una transacción asíncrona en vez de ocupar todo el diario.
- `migration.js`: copia, verificación, activación por marcador y limpieza posterior recuperable. Detección de cambios en la fuente anterior. Si la base activada no existe, se informa en vez de abrir una aplicación vacía.
- `browser-smoke.html`: prueba aislada con 500 partidos ficticios, base de datos de nombre único, sin acceso a los datos del usuario. A ejecutar con servidor local o HTTPS en Chromium, Safari/iOS, Firefox y Android.
 
### Ejecutar pruebas unitarias
Desde la raíz del repositorio:
 
```sh
node v183-draft/tests/storage.cjs
node v183-draft/tests/history-db.cjs
node v183-draft/tests/journal.cjs
node v183-draft/tests/migration.cjs
```
 
Las pruebas de Node emplean un destino simulado, no un motor IndexedDB real. La prueba nativa de navegador queda pendiente.
 
### Antes de publicar
1. Integrar un arranque asíncrono que nunca cargue un espacio vacío si falta una base activada.
2. Mantener la versión actual como alternativa **solo** si no hay marcador de activación. En caso de fallo tras activación, ofrecer recuperación explícita desde una copia integral.
3. Activar la migración fuera del partido, con copia de seguridad previa, y comprobar que las demás pestañas han sido cerradas. Usar exclusión de escritura con Web Locks; si no está disponible, mantener la modalidad anterior antes de migrar. La exclusión no puede controlar pestañas todavía abiertas de la 1.82.
4. Integrar el diario con las operaciones habituales, la ruta específica de actualización de la sesión activa y el aviso de guardado pendiente; impedir navegar/ejecutar acciones si el diario falla. En recuperación/importación, borrado masivo y cambios múltiples, usar una única transacción `replaceSnapshot`, no una cadena de escrituras independientes.
5. Conservar importación/exportación 1.82; antes de elevar la capacidad, revisar el límite actual de 20 MB de copia completa y preparar copias por bloques o un límite configurable seguro.
6. Incluir pruebas reales de IndexedDB, Web Locks, cuota, modo avión, recarga/cierre forzado y notificación de errores. Medir tiempos de arranque y registro de puntos con cientos de partidos; optimizar la lectura completa antes de activar si es necesario.
7. Actualizar guía, versión y caché PWA. No publicar ni cambiar `main` hasta superar las pruebas de árbitros y entrenadores.
 
La capacidad de IndexedDB depende del navegador y del dispositivo; limpiar los datos del sitio sigue eliminando el almacenamiento local. Las copias externas continúan siendo necesarias.
