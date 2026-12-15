# Base de datos F1 2027 — WOLFGAMES

Esta carpeta es la fuente de datos estructurada de la temporada 2027. Se mantiene separada de los archivos de producción de 2026: no modifica ni sustituye el calendario histórico ni la página actual.

## Archivos

- `season.json`: metadatos y rutas de los conjuntos de datos.
- `calendar.json`: 24 Grandes Premios, fechas oficiales de fin de semana y fines de semana Sprint.
- `teams.json`: fichas de las 11 escuderías de la parrilla 2027, con datos pendientes identificados y fuentes asociadas.
- `drivers.json`: fichas de los 22 pilotos de la parrilla 2027, con estadísticas y datos biográficos sujetos a su nivel de verificación.
- `circuits.json`: ficha técnica de los 24 trazados. Se han incorporado países y longitudes contrastadas con la lista FIA de circuitos licenciados (04-11-2026), páginas oficiales de F1 y el documento de referencia aportado. Las discrepancias permanecen en `null`; las fichas siguen en verificación parcial. No se estiman curvas, récords ni zonas de adelantamiento.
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

## Verificación inicial de circuitos (15-12-2026)

- Países: 24/24 completados a partir del calendario FIA/F1.
- Longitudes: 23/24 incorporadas; Jeddah permanece en `null` por discrepancias entre las fichas oficiales de F1 y la lista FIA. Portimão y Türkiye conservan la longitud de referencia técnica disponible, pero requieren validación específica de la configuración de regreso. Red Bull Ring se fija en 4.326 km y Lusail en 5.419 km según la guía oficial de F1.
- Vueltas y distancias oficiales de carrera: incorporadas en 24/24 fichas, usando los datos oficiales de F1 para el trazado de competición; la longitud de Jeddah sigue en `null` por discrepancias entre referencias.
- Récords oficiales de vuelta en carrera: incorporados en 23 fichas, incluyendo la referencia temporal del piloto y año; Madring queda sin récord previo por ser un trazado nuevo en F1.
- Curvas totales: incorporadas en 22/24 fichas; Portimão y Türkiye siguen pendientes de corroboración en una fuente oficial que indique expresamente el número de curvas.
- Año del primer Gran Premio de F1 en el circuito: disponible en 24/24 fichas, con Madrid fijado en su debut de 2026.
- Zonas DRS clásicas no se trasladan automáticamente a 2027: el reglamento técnico 2026 introdujo Straight Mode y Overtake Mode en sustitución del DRS. Las zonas y puntos de activación deben documentarse según la información oficial específica de cada evento.
- Sectores, coordenadas, elevación y configuración/dirección exactas siguen pendientes de verificación individual.
- Las estadísticas de carrera y récords reflejan la última guía oficial F1 disponible a diciembre de 2026; no son resultados de 2027. Se deben revisar si F1/FIA publica una actualización o cambia la configuración.
- `verificationStatus: partial` significa que hay datos de la ficha contrastados, pero no que toda la ficha esté completa.
- La lista FIA de circuitos licenciados se utiliza como referencia técnica; la homologación específica de Istanbul Park para 2027 sigue siendo una condición señalada por la FIA.
