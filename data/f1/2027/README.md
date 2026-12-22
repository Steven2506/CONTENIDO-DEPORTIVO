# Base de datos F1 2027 — WOLFGAMES

Esta carpeta es la fuente de datos estructurada de la temporada 2027. Se mantiene separada de los archivos de producción de 2026: no modifica ni sustituye el calendario histórico ni la página actual.

## Archivos

- `season.json`: metadatos y rutas de los conjuntos de datos.
- `calendar.json`: 24 Grandes Premios, fechas oficiales de fin de semana y fines de semana Sprint.
- `teams.json`: fichas de las 11 escuderías de la parrilla 2027, con datos pendientes identificados y fuentes asociadas.
- `drivers.json`: fichas de los 22 pilotos de la parrilla 2027, con estadísticas y datos biográficos sujetos a su nivel de verificación.
- `circuits.json`: ficha técnica de los 24 trazados, con mapas oficiales F1 2027 enlazados, perfil técnico, estadísticas históricas y `analysis` con direcciones, categorías de velocidad y principales zonas de adelantamiento documentadas. Los mapas se referencian desde media.formula1.com y no se copian al repositorio; comprobar los términos de uso antes de alojar copias locales. Las cifras no corroboradas siguen en `null`.
- `standings.json`: clasificación de pilotos y constructores, con espacio para snapshots por ronda.
- `results.json`: resultados por Gran Premio y sesión.

## Convenciones

- Fechas de calendario en formato ISO `YYYY-MM-DD`, interpretadas como fechas locales del evento.
- Horarios de sesiones, cuando se incorporen, se guardarán como ISO 8601 con offset o UTC explícito; nunca como hora local ambigua.
- Las fichas admiten `sources` y `verificationStatus` para poder auditar cada dato.
- Valores desconocidos: `null` o listas vacías. No introducir ceros como sustituto de información pendiente.
- Récord oficial de carrera y récord absoluto de vuelta son campos distintos.
- Direcciones de curva: derivadas de la curvatura local de la línea central y de marcadores de curva MultiViewer/FastF1; Bahréin, Portimão e Istanbul Park se ajustan a especificaciones publicadas por los operadores/FIA. La suma derecha+izquierda debe coincidir con el total oficial de curvas.
- Categorías de velocidad: para los circuitos con telemetría disponible se usa la velocidad mínima en el marcador de cada curva de la vuelta rápida de clasificación de referencia; rápida ≥200 km/h, media 120–199 km/h y lenta <120 km/h. Los umbrales son una convención analítica de WOLFGAMES, no una clasificación oficial FIA. Portimão e Istanbul Park usan una clasificación técnica cualitativa basada en guías oficiales y se identifican como estimación. Cada ficha conserva el año, sesión y enlaces de la fuente de telemetría o de la documentación técnica usada.
- Adelantamientos: `overtaking_points` cuenta oportunidades principales seleccionadas editorialmente; `overtaking_locations` indica las curvas y el motivo. No es un recuento oficial FIA ni equivale al número de zonas DRS/Straight Mode.
- Zonas de adelantamiento y DRS/Straight Mode se separan: no son conceptos equivalentes.

## Imágenes de circuitos

`images.hero` debe apuntar a una fotografía autorizada del circuito y `images.track_map` al plano oficial del trazado. Guardar la procedencia en `track_map_source` y texto alternativo en `alt`. No generar mapas de trazado con IA: deben ser geométricamente fieles al circuito homologado.

## Fuentes de calendario

- Formula 1: https://www.formula1.com/en/racing/2027
- FIA: https://www.fia.com/news/2027-fia-formula-one-world-championship-calendar-announced

La lista de fechas y los fines de semana Sprint se han estructurado a partir de las fuentes oficiales. Los horarios de sesiones se incorporarán únicamente cuando se validen con la programación oficial completa.

## Verificación inicial de circuitos (15-12-2026)

- Países: 24/24 completados a partir del calendario FIA/F1.
- Parrilla: los 22 dorsales, nombres de equipo y fabricantes de unidades de potencia se contrastan con la lista de inscritos FIA 2027 publicada el 18-12-2026; los datos históricos de carrera mantienen su propio estado de verificación.
- Longitudes: 24/24 incorporadas desde las páginas oficiales de F1 2027. Las fichas oficiales fijan Jeddah en 6.175 km, Portimão en 4.653 km e Istanbul Park en 5.338 km; prevalecen para esta base frente a referencias técnicas o históricas previas.
- Vueltas y distancias de carrera: disponibles como referencia de la última edición disputada en 24/24 fichas. Las páginas F1 2027 consultadas aún no muestran el número de vueltas ni la distancia de carrera para 2027; cada ficha identifica el año de referencia (`race_statistics_reference_year`).
- Récords oficiales de vuelta en carrera: incorporados en 23 fichas, incluyendo la referencia temporal del piloto y año; Madring queda sin récord previo por ser un trazado nuevo en F1.
- Curvas totales: incorporadas en 24/24 fichas; los mapas FIA de 2021 confirman 15 curvas en Portimão y 14 en Istanbul Park.
- Año del primer Gran Premio de F1 en el circuito: disponible en 24/24 fichas, con Madrid fijado en su debut de 2026.
- Zonas DRS clásicas no se trasladan automáticamente a 2027: el reglamento técnico 2026 introdujo Straight Mode y Overtake Mode en sustitución del DRS. Las zonas y puntos de activación deben documentarse según la información oficial específica de cada evento.
- Mapas oficiales del trazado: 24/24 enlazados desde las páginas de F1 2027. No se han descargado ni re-alojado en el repositorio.
- Perfil técnico resumido: 24/24 completado mediante paráfrasis de la sección “What’s the circuit like?” de las páginas oficiales de F1 2027.
- Sectores: incorporados con longitudes y referencias S1/S2 en 19/24 circuitos a partir de mapas FIA de evento (referencia 2026 para Melbourne, Suzuka, Shanghái, Miami, Canadá, Madring, São Paulo, Las Vegas, Lusail, Yas Marina, Mónaco, Silverstone, Spa-Francorchamps, Hungaroring, Monza, Singapur, Austin, México y Red Bull Ring). Cada sector conserva fuente y temporada de referencia; no se extrapola automáticamente a 2027. Quedan pendientes Azerbaiyán, Bahréin, Yeda, Portimão e Istanbul Park: los mapas FIA consultados permiten identificar los marcadores S1/S2, pero no publican longitudes individuales de sector. En Spa el mapa consultado muestra los sectores, pero no una distancia relativa a una curva. Coordenadas geográficas: 24/24 con latitud/longitud aproximadas del centro del recinto, con fuente y precisión identificadas. Se combinan el conjunto comunitario bacinger/f1-circuits y referencias GeoNames/registro de circuitos; no son coordenadas oficiales FIA ni puntos de salida/meta. Elevación absoluta y dirección exacta siguen pendientes.
- Las estadísticas de vueltas/distancia son referencias históricas, no datos confirmados de la prueba de 2027. Los récords se extraen de las fichas oficiales F1 2027. Revisar cuando F1 publique los datos definitivos de cada fin de semana.
- `verificationStatus: partial` significa que hay datos de la ficha contrastados, pero no que toda la ficha esté completa.
- La lista FIA de circuitos licenciados se utiliza como referencia técnica; la homologación específica de Istanbul Park para 2027 sigue siendo una condición señalada por la FIA.
