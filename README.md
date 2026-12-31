# ROTACyL · FVCL

Versión 1.94 (candidata): análisis de equipos por temporada, competición y modalidad, comparación de observaciones del mismo encuentro y referencia única en acumulados. Los conflictos quedan excluidos y los registros sin identificar solo se incluyen mediante selección explícita. Sin modificar el arbitraje ni el seguimiento. Se conserva la 1.91: intercambio voluntario de seguimientos de entrenador finalizados, con archivo individual de datos deportivos, importación confirmada y protección frente a sobrescritura de registros. Sin servidor ni registro. Se conserva la identificación de la 1.90: identificación común de encuentros por fecha, competición, jornada y local/visitante; referencia oficial FVCL opcional introducida manualmente; registros individuales independientes. Se conservan las mejoras de la 1.89: sin designación de líberos en Benjamín, Alevín e Infantil en FVCL y Copa, tanto en alineación como en seguimiento y arbitraje. Rombo para el colocador, borde amarillo reservado al saque. Pista del seguimiento Sencillo ampliada con el diseño corporativo compartido. Cuenta atrás de 30 segundos y rotaciones tácticas por posición del colocador, con giros diferenciados cuando no está definido. Seguimiento Sencillo o Avanzado en 6×6 y minivóley, con selección de dorsales en pista y resto de convocados desplegable. Experto permanece en desarrollo.

Almacenamiento local ampliado opcional: se mantiene el sistema anterior mientras no se active la migración.
El almacenamiento ampliado requiere IndexedDB, Web Locks y Web Crypto. Activar únicamente desde Inicio → Copias y privacidad, con una copia externa previa y las demás pestañas cerradas.
 
Las copias de seguridad siguen siendo personales y no se envían automáticamente. La capacidad depende del dispositivo y el navegador. El borrado de los datos del sitio sigue pudiendo borrar los datos.
 
Pruebas: `for f in tests/*.cjs; do case "$f" in *browser-storage.cjs) continue;; esac; node "$f" || exit 1; done`. Las pruebas nativas utilizan el servidor local de CI y datos de prueba aislados.

## 1.95 · Espacio arbitral (candidata)
Biblioteca de enlaces oficiales con búsqueda por conceptos, 72 situaciones didácticas originales, práctica por normativa y temática, reto diario, pruebas de medalla, reconocimientos y progreso local. La consulta rápida del reglamento desde Más no cambia el partido. El historial de formación se incluye en copias integrales y almacenamiento ampliado, con compatibilidad de marcadores anteriores. Ver `docs/espacio-arbitral-1.95.md`.

## 1.96 · Medición voluntaria (candidata)
Estadísticas Umami con consentimiento previo y revocable; solo rutas genéricas, eventos de función y segundos visibles aproximados. No se envían datos deportivos ni se carga código externo. No se altera el motor ni la persistencia de partidos. La guía 1.95 se conserva sin cambios y se complementa con la página de privacidad. Antes de publicar, la FVCL debe confirmar región, contrato de encargado (DPA) y contactos de privacidad.

## 1.98 · Posiciones tácticas (candidata)
Asignación opcional por dorsal (colocación, opuesto/a, central, receptor/a, universal o sin definir), varias personas colocadoras y una referencia para R1–R6/R1–R4. Conservación por set, cambios y archivos compartidos. QR arbitral sin cambios. La analítica nueva 1.97 sigue en otra rama, sin activación. Estudio de acta en docs/acta-viabilidad.md.

## 1.99 · Borrador de acta (candidata)
Exportador local de un documento de apoyo no oficial desde el informe arbitral: resumen, revisión, equipos/oficiales, turnos al saque, sustituciones, tiempos, sanciones, incidencias y cambios de campo. 4×4 conserva seis columnas y tacha V/VI. Las secuencias dudosas por corrección o discordancia se señalan, sin inventar turnos. El archivo no se envía, firma ni registra oficialmente. Analítica agregada 1.97 sigue desactivada en su rama separada.

## 2.00 · Apellidos por dorsal (candidata)

Campos opcionales en plantillas y convocatorias; en el árbitro, antes del primer set, en Más y desde el borrador de acta. El QR habitual sigue sin nombres. El entrenador puede añadir únicamente los apellidos de los convocados al QR mediante una selección explícita y reversible; se desactiva al generar un nuevo QR. Se evita sobrescribir apellidos ya editados por el árbitro. El código puede leerse sin contraseña, por lo que debe mostrarse solo a personal autorizado. No incluye nombres en analítica ni en archivos compartidos de estadísticas; la copia de seguridad local puede contenerlos. Revisión federativa antes de publicación.

## 2.01 · Acta en una hoja y revisión previa (candidata)

PDF A3 horizontal con los cinco bloques de set, 8 rondas, Puntos, tiempos, sanciones, cambio de campo del set decisivo, plantillas, oficiales y firmas en blanco. La separación del cambio usa orden de eventos, no hora ni tanteo solamente. En Copa el bloque auxiliar puede corresponder al tercer set. Si una cuadrícula no puede contener o interpretar todos los registros se marca REVISAR y se conserva la exportación detallada aparte. No se inventan turnos ni se firma. Revisión previa accesible sin aumentar los pasos obligatorios antes de iniciar. Los datos opcionales tienen estado informativo. Analítica nueva sin activar.

## 2.02 · Escritura en mayúsculas
Los textos libres introducidos manualmente se convierten en mayúsculas antes de guardarse. Se conservan las denominaciones oficiales seleccionadas, correos, contraseñas, referencias de partidos, códigos QR y registros anteriores.
