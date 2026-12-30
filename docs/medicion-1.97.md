# Medición agregada · 1.97 (no activa)

- Candidata: ACTIVE=false. La versión publicada queda intacta. No hay petición real de prueba.
- POST /collect: exclusivamente section, metric, value. Sin ruta real, identificador, nombre o dato deportivo. Las pruebas activas usan un endpoint simulado.
- Apertura por documento visible y conectado; visitas por cambio de sección; segundos visibles en bloques de 30, máximo 300 por envío. No hay colas, reintentos, ni medición en segundo plano. Los bloqueadores, cierres y desconexiones pueden reducir los recuentos. No son visitantes únicos ni sesiones precisas.
- Se conserva la negativa previa; se respetan DNT/GPC; opción de desactivar en Copias y privacidad.
- Worker: revisar contrato, finalidad exclusiva, transferencias, registros opcionales desactivados y cron 0 3 * * * para purga de más de 180 días. D1 EU no demuestra que todos los datos se traten exclusivamente allí.
- CORS no autentica clientes. Las cifras públicas pueden ser infladas por terceros; no sirven para decisiones de alto impacto. Mantener acceso a D1 restringido.
- No activar hasta evaluación y autorización documentada de la FVCL. Revisar aviso definitivo, fundamento y garantías de la AEPD.
