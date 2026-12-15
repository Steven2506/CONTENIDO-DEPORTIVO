# Base de datos F1 2027 — WOLFGAMES

Esta carpeta es la fuente de datos estructurada de la temporada 2027. Se mantiene separada de los archivos de producción de 2026: no modifica ni sustituye el calendario histórico ni la página actual.

## Archivos

- `season.json`: metadatos y rutas de los conjuntos de datos.
- `calendar.json`: 24 Grandes Premios, fechas oficiales de fin de semana y fines de semana Sprint.
- `teams.json`: fichas de las 11 escuderías de la parrilla 2027, con datos pendientes identificados y fuentes asociadas.
- `drivers.json`: fichas de los 22 pilotos de la parrilla 2027, con estadísticas y datos biográficos sujetos a su nivel de verificación.
- `circuits.json`: ficha técnica prevista para cada trazado. Los datos no confirmados son `null`; no se estiman curvas, récords ni zonas de adelantamiento.
- `standings.json`: clasificación de pilotos y constructores, con espacio para snapshots por ronda.
- `results.json`: resultados por Gran Premio y sesión.

## Convenciones

- Fechas de calendario en formato ISO `YYYY-MM-DD`, interpretadas como fechas locales del evento.
- Horarios de sesiones, cuando se incorporen, se guardarán como ISO 8601 con offset o UTC explícito; nunca como hora local ambigua.
- Las fichas admiten `sources` y `verificationStatus` para poder auditar cada dato.
- Valores desconocidos: `null` o listas vacías. No introducir ceros como sustituto de información pendiente.
- Récord oficial de carrera y récord absoluto de vuelta son campos distintos.
- Curvas a derecha e izquierda se cuentan según la configuración exacta de trazado utilizada por F1 en 2027.
- Zonas de adelantamiento y DRS se separan: no son conceptos equivalentes.

## Imágenes de circuitos

`images.hero` debe apuntar a una fotografía autorizada del circuito y `images.track_map` al plano oficial del trazado. Guardar la procedencia en `track_map_source` y texto alternativo en `alt`. No generar mapas de trazado con IA: deben ser geométricamente fieles al circuito homologado.

## Fuentes de calendario

- Formula 1: https://www.formula1.com/en/racing/2027
- FIA: https://www.fia.com/news/2027-fia-formula-one-world-championship-calendar-announced

La lista de fechas y los fines de semana Sprint se han estructurado a partir de las fuentes oficiales. Los horarios de sesiones se incorporarán únicamente cuando se validen con la programación oficial completa.
