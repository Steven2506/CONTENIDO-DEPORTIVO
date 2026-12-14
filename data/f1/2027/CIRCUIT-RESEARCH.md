# F1 2027 — investigación técnica de circuitos

Este documento es el registro de investigación previo a completar `circuits.json`. No sustituye las fichas de datos ni autoriza a presentar como definitivos valores que dependan de homologación o de la configuración FIA de 2027.

## Criterios

- Prioridad de fuentes: FIA y documentación de evento; web oficial del circuito/promotor; Formula1.com; federaciones y documentación técnica de equipos.
- Distinguir longitud/configuración del trazado, datos de carrera de un año concreto y récords históricos.
- El número de vueltas y la distancia de carrera se recalculan si cambia la longitud homologada, respetando la distancia reglamentaria.
- DRS, puntos de detección/activación, sectores y mapas deben proceder del event note/mapa FIA del Gran Premio correspondiente. No se trasladan automáticamente desde temporadas anteriores.
- Récord oficial de carrera y vuelta absoluta son campos diferentes. No confundirlos con la vuelta rápida de una edición.
- Curvas derecha/izquierda solo se rellenan si una fuente fiable da el desglose o puede verificarse sobre un plano técnico fiable.
- Los valores de 2027 aún no publicados permanecen pendientes; no se inventan.

## Hallazgos iniciales verificados

### MADRING — Gran Premio de España
- Formula1.com publicó una guía del circuito con 5,414 km y 22 curvas.
- La tienda oficial de F1 para 2027 publica 5,47 km y describe La Monumental como una curva peraltada de 550 m y 24% de inclinación.
- El sitio oficial de MADRING publica información curva por curva, incluidas las rectas y cotas de elevación. Su descripción técnica menciona una recta principal de 589 m y otra de 837 m.
- Hay una discrepancia pública de longitud entre materiales oficiales (5,414 km frente a 5,47 km). No fijar longitud, vueltas ni distancia 2027 hasta contrastar el plano/configuración homologada y la documentación FIA de evento.
- Número de curvas: 22 según la guía de Formula1.com; volver a validar contra el plano final.
- Récord F1: no aplicable antes de la primera carrera en el trazado; no presentar simulaciones como récord.
- Fuentes:
  - https://www.formula1.com/en/latest/article/circuit-guide-everything-you-need-to-know-about-the-madring.NF7Mh3iag3w9GUPlihwJA
  - https://ticketing.formula1.com/madrid-spain/
  - https://www.madring.com/en/circuit

### Istanbul Park — Gran Premio de Türkiye
- La web oficial de TOSFED indica 5,338 km y 14 curvas, con 6 a derechas y 8 a izquierdas.
- La misma fuente indica sentido antihorario, recta más larga de 720 m y pendiente máxima de 8,145%.
- La vuelta al calendario 2027 está sujeta a homologación FIA; conservar una nota de estado y no asumir que la configuración histórica queda automáticamente certificada para 2027.
- Vueltas, distancia, récords, DRS y sectores de la carrera 2027: pendientes de documentación oficial de evento.
- Fuentes:
  - https://tosfedistanbulpark.com/en/the-circuit/
  - https://www.fia.com/news/formula-1-returns-turkiyes-istanbul-park-2027-part-new-five-year-agreement

## Plan de verificación para las 24 rondas

| Ronda | Circuito | Estado de investigación |
|---:|---|---|
| 1 | Bahrain International Circuit | Pendiente de ficha técnica y documentación FIA 2027 |
| 2 | Jeddah Corniche Circuit | Pendiente |
| 3 | Albert Park Grand Prix Circuit | Pendiente |
| 4 | Suzuka International Racing Course | Pendiente |
| 5 | Shanghai International Circuit | Pendiente |
| 6 | Miami International Autodrome | Pendiente |
| 7 | Circuit Gilles-Villeneuve | Pendiente |
| 8 | Circuit de Monaco | Pendiente |
| 9 | Autódromo Internacional do Algarve (Portimão) | Pendiente |
| 10 | Silverstone Circuit | Pendiente |
| 11 | Red Bull Ring | Pendiente |
| 12 | Circuit de Spa-Francorchamps | Pendiente |
| 13 | Hungaroring | Pendiente |
| 14 | Autodromo Nazionale Monza | Pendiente |
| 15 | MADRING | Parcial; discrepancia de longitud por resolver |
| 16 | Baku City Circuit | Pendiente |
| 17 | Istanbul Park | Parcial; sujeto a homologación FIA |
| 18 | Marina Bay Street Circuit | Pendiente |
| 19 | Circuit of The Americas | Pendiente |
| 20 | Autódromo Hermanos Rodríguez | Pendiente |
| 21 | Autódromo José Carlos Pace (Interlagos) | Pendiente |
| 22 | Las Vegas Strip Circuit | Pendiente |
| 23 | Lusail International Circuit | Pendiente |
| 24 | Yas Marina Circuit | Pendiente |

## Próxima fase

Investigar y contrastar el resto de circuitos con fuentes primarias; después completar por lotes los datos estáticos y mantener separados los datos dinámicos del evento 2027 (DRS, sectores, vueltas, mapas FIA y horarios). Las fichas solo pasan a `verified` cuando todos los campos publicados tienen fuente trazable.
