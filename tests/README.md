# ROTACyL · pruebas de regresión v1.61
Ejecutar con Node.js desde el directorio raíz:
```sh
node tests/engine.cjs && node tests/profiles.cjs && node tests/workflow.cjs && node tests/report.cjs && node tests/release.cjs && node tests/navigation.cjs && node tests/season.cjs && node tests/compact.cjs
```
Las pruebas de flujo usan el JavaScript real con un DOM, almacenamiento y cámara simulados. No sustituyen pruebas en móviles reales, cámara, service worker ni instalación sin conexión.
Perfiles: las competiciones CRE FVCL de iniciación conservan los tres sets obligatorios a 25 y un tiempo muerto; la Copa Valladolid aplica mejor de tres, segundo set alternado, tercer set con sorteo y cambio de campo a 8. Puntos 25/15 inicialmente, editables en Datos del partido antes de iniciar (la información general 2026 confirma mejor de tres, pero no especifica el tanteo exacto). Reglamento nacional de minivoley 21/07/2026: dos tiempos muertos, máximo 12 en acta y cambios por parejas.
Fuentes: https://esvoley.es/media/qewpjsik/normativa-copa-de-espa%C3%B1a-de-voleibol-2026-valladolid_v1.pdf y https://esvoley.es/media/cwpehdcq/reglas-de-juego_categor%C3%ADa-alev%C3%ADn-y-benjam%C3%ADn.pdf. Catálogo basado en calendario consultado el 22/12/2026.
