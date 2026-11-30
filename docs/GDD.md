# Brisamisa — Game Design Document

> Taller ISWD823 · Setup, Desarrollo y Despliegue con Phaser 3
> Versión 1.0 · Noviembre 2026

| | |
| --- | --- |
| **Jugar** | https://saraguayasamin.github.io/guayasamin-sara-jueg-gr3/juego/ |
| **Landing page** | https://saraguayasamin.github.io/guayasamin-sara-jueg-gr3/ |
| **Repositorio** | https://github.com/SaraGuayasamin/guayasamin-sara-jueg-gr3 |

---

## 1. Portada y High Concept

| Campo | Detalle |
| --- | --- |
| **Título** | Brisamisa |
| **Integrante y roles** | Sara Lizbeth Guayasamin Nacimba: diseño de juego, programación, arte de píxeles, audio procedural, niveles, QA y despliegue (proyecto individual) |
| **Género** | Plataformas rítmico de avance automático (*auto-runner*) con disparo ligero |
| **Plataforma** | Navegador web (PC con teclado o ratón). En pantallas táctiles aparece un botón de PODER |
| **Público objetivo** | Jugadores de 10 años en adelante que disfrutan retos cortos y repetibles; partidas de 1 a 2 minutos |
| **Estilo visual** | Pixel art generado por código sobre fondos neón synthwave; todo late al compás de la música |
| **Duración** | 3 niveles de 63 s, 72 s y 111 s (sin contar reintentos) |

**Elevator pitch**

> Lumi corre sola a 128 BPM; tú decides cuándo saltar y cuándo gastar una de sus tres notas de alma para romper la Estática.
> Tres barrios, tres corazones y un jefe que dispara notas al compás.
> Si fallas, la canción vuelve al estribillo.

**¿Qué lo diferencia de Geometry Dash?**

| Geometry Dash | Brisamisa |
| --- | --- |
| Solo un botón: saltar | Dos verbos: **saltar** y **disparar**, con un recurso limitado (3 cargas de alma) |
| Los obstáculos son estáticos | Naves que **aparecen de la nada** (avisadas con "!") y un **jefe final** que ataca al ritmo |
| Un golpe = volver al inicio | **3 corazones** y puntos de control por tramo; sin corazones, Game Over |
| Sin historia | Prólogo y final jugables: cada mecánica tiene un significado en la historia |

---

## 2. Pilares de diseño y estéticas MDA

### Pilares

| # | Pilar | Qué significa | Cómo se cumple en el juego |
| --- | --- | --- | --- |
| 1 | **El ritmo es el mapa** | Lo que oyes te dice cuándo actuar | 1 pulso = 4 casillas exactas; pinchos, naves y notas del jefe caen sobre el compás; los obstáculos laten con la música |
| 2 | **Fallar es ensayar** | Equivocarse debe sentirse como práctica, no castigo | Reaparición en menos de 1 s, puntos de control por tramo, frases de ánimo según el % alcanzado, modo práctica con corazones infinitos |
| 3 | **Romper o esquivar** | Cada amenaza es una pequeña decisión | Solo 3 cargas de alma: gastar una en una nave puede dejarte sin carga frente a un muro que sí exige romperse |

### Estéticas MDA

| Estética (prioridad) | Dinámica que la produce | Mecánica que la sostiene |
| --- | --- | --- |
| **Desafío** (principal) | Memorizar tramos y ejecutar con precisión; mejorar el % y el puntaje en cada intento | Física determinista, salto variable, colisiones exactas, 3 corazones |
| **Sensación** | Sentir el golpe de cada salto y cada explosión sincronizados con la música | Música procedural a 128 BPM, estirar y aplastar a Lumi, zoom de cámara al disparar, sacudida y partículas al romper algo |
| **Narrativa** | Entender por qué Lumi no puede parar y qué quiere el Director Mudo | Prólogo, textos en el nivel, muerte = "estribillo", final tras vencer al jefe |

---

## 3. Mecánicas y core loop

### Core loop

```mermaid
flowchart LR
    A["1. Escuchar el compás<br/>y leer lo que viene"] --> B["2. Actuar<br/>saltar o disparar"]
    B --> C["3. Feedback inmediato<br/>sonido, partículas, puntos"]
    C --> D{"¿Sobreviví?"}
    D -- "Sí" --> E["4. Avanzar al siguiente tramo<br/>(nuevo punto de control)"]
    E --> A
    D -- "No" --> F["5. Perder un corazón<br/>y reintentar el tramo"]
    F --> A
```

Un ciclo dura entre 2 y 4 segundos (medio compás a un compás completo). El loop de sesión envuelve al anterior: **intentar nivel → superar tramos → ganar o quedarse sin corazones → mejorar el puntaje**.

### Tabla de mecánicas

| Mecánica | Input | Regla | Feedback |
| --- | --- | --- | --- |
| Correr | Ninguno (automático) | Lumi avanza a 341 px/s (1,25× tras un portal rojo) | Paralaje del fondo, barra de progreso y % arriba |
| Saltar | `ESPACIO`, `↑`, `W`, clic o toque | Solo desde el suelo (más 0,06 s de margen al caer de un borde). Mantener pulsado da saltos en cadena | Pose de salto, estirón de Lumi, sonido "jump" |
| Salto variable | Soltar antes de la cima | Si sueltas tras 0,16 s mientras sube, la velocidad se reduce al 65 %: salto bajo | La altura cambia de forma visible |
| Disparar nota de alma | `X`, `Z`, `F`, clic derecho o botón PODER | Gasta 1 de 3 cargas; espera mínima de 0,22 s; la onda recorre unos 450 px y destruye lo primero que toca (nave, nota o muro agrietado) | Onda cian, zoom de cámara, sonido "shoot"; al impactar: explosión, fragmentos, sacudida y puntos |
| Recargar alma | Automático | +0,5 carga por segundo y +0,5 por cada cosa destruida (máximo 3) | Las 3 esferas del HUD se encienden |
| Esfera amarilla / verde | Pulsar al tocarla en el aire | Amarilla: salto extra. Verde: salto e inversión de la gravedad | Destello y sonido "orb" |
| Trampolín | Pisarlo | Impulso de 1040 px/s hacia arriba | Sonido "pad" |
| Portales | Atravesarlos | Azul = gravedad hacia el techo, amarillo = normal, rosa = nave, verde = a pie, rojo = rápido, lima = velocidad normal | Destello blanco y sonido "portal" |
| Nave | Mantener pulsado | Mantener sube, soltar baja; chocar de frente con un bloque cuesta un corazón | Sprite de nave inclinado según la velocidad |
| Corazones | — | 3 por nivel. Cada golpe quita uno y te devuelve al último punto de control | Corazón apagado en el HUD y mensaje con los que quedan |
| Puntaje | — | Distancia 5 pts/casilla · muro 100 · nave 150 · estrella 500 · golpe al jefe 250 · jefe derrotado 2000 · 1000 por corazón sobrante | Contador que rebota arriba a la derecha; mejor puntaje por nivel en el menú |

### Condiciones de victoria y derrota

| Situación | Condición | Qué pasa |
| --- | --- | --- |
| **Ganar un nivel** | Cruzar la meta (niveles 1 y 2) o **derrotar al Director Mudo** antes del final de la arena (nivel 3) | Pantalla de resultados con estrellas, intentos, bonus de corazones y puntaje. Se guardan el 100 %, las estrellas y el mejor puntaje |
| **Ganar el juego** | Superar *Tormenta* | Escena final de la historia y regreso al menú |
| **Perder un corazón** | Tocar un pincho o el lado de un bloque, chocar con una nave o nota, caer por un hueco, salir de la pantalla con la nave, o llegar al final de la arena con el jefe vivo | Explosión de Lumi, frase según el %, reaparición en el último punto de control en 0,9 s con la música sincronizada |
| **Game Over ("Silencio")** | Perder los 3 corazones | Pantalla *Silencio* con % alcanzado y puntaje. `ESPACIO` reinicia el nivel desde cero con 3 corazones; `Q` vuelve al menú |

En modo práctica los corazones son infinitos y no se guardan récords, para aprender un tramo sin presión.

---

## 4. Narrativa

### Premisa

En **Metrónoma** todo iba a tiempo: los semáforos, los puentes y los trenes seguían el latido del **Corazón de Compás**, un metrónomo gigante en la cima de la Torre Tormenta. Una noche, el director de la orquesta de la ciudad subió a la torre y lo detuvo. Desde entonces lo llaman el **Director Mudo**, y de su batuta brota la **Estática**: pinchos, muros y naves que apagan el neón.

La última canción de la ciudad, **Brisamisa**, quedó atrapada en los audífonos de Lumi, una mensajera que repartía paquetes esa noche. Mientras Lumi corra, la canción sigue sonando. Debe cruzar tres barrios hasta la torre y preguntarle al Director por qué quiso el silencio.

### Personaje principal

| | Lumi, la mensajera |
| --- | --- |
| **Rol** | Protagonista y única personaje controlable |
| **Aspecto** | Pixel art de 16×16: cabello rosa, chaqueta cian, botas amarillas; en la nave lleva un casco de reparto |
| **Motivación** | Mantener viva la canción y devolverle el pulso a la ciudad |
| **Habilidades** | Saltar, usar esferas y portales, pilotar la nave, lanzar notas de alma |
| **Por qué no se detiene** | Si deja de correr, Brisamisa se apaga: por eso el juego avanza solo |

### Enemigos y obstáculos

| Enemigo | Aparece en | Comportamiento | Patrón | Cómo se supera |
| --- | --- | --- | --- | --- |
| Pinchos y huecos | Todos | Estáticos | En grupos de 1 a 3, alineados al pulso | Saltar en el momento justo |
| Muro agrietado | Todos (11 en total) | Muro de suelo a techo, imposible de saltar | Aislado, después de un texto o de una nave | **Obligatorio** disparar; el bot lo verifica |
| Nave baja | Todos | Aparece 900 px por delante tras una alerta "!", avanza hacia Lumi a 240 px/s a la altura del suelo | Sola o como primera de una emboscada | Saltar o disparar |
| Nave alta | Todos | Igual, pero a la altura de la cabeza | Sola o alternada con la baja | **No** saltar, o disparar |
| Nave ondulante | Niveles 1 a 3 | Sube y baja 60 px cada 2 pulsos | Sola | Disparar o esperar el hueco |
| Escuadrón | Niveles 2 y 3 | 3 naves baja-alta-baja separadas por 4 casillas | Seguido de pinchos | Combinar salto y disparo con 3 cargas justas |
| **Director Mudo** (jefe) | Final de *Tormenta* | Flota 420 px delante de Lumi y sube y baja 60 px cada 8 pulsos. 8 puntos de vida | Lanza una nota por compás (cada 4 pulsos) en el orden baja, alta, baja, ondulante. Con la mitad de vida, una nota cada 3 pulsos y la barra se vuelve amarilla | Disparar cuando baja la batuta (o saltando) y esquivar o romper las notas |
| Nota muda | Arena del jefe | Avanza lento (60 px/s) a la altura del suelo o de la cabeza | La dicta el patrón del jefe | Saltar la baja, no saltar la alta o romperla (+150 pts) |

**NPC:** el Director Mudo es también el único NPC con diálogo. En el final confiesa que tocó tanto la misma canción que dejó de escucharla y pensó que el silencio se la devolvería. Lumi le ofrece sus audífonos.

---

## 5. Niveles y progresión

### Estructura

| # | Nivel (barrio) | Dificultad | Duración | Tramos | Qué introduce | Amenazas |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | **Primer Pulso** (el Mercado) | Fácil | 63 s | 4 | Saltar, bloques, primer muro, naves baja y alta, trampolines, esferas | 71 pinchos, 3 muros, 4 naves |
| 2 | **Gravedad Cero** (los Observatorios) | Media | 72 s | 4 | Portales de gravedad, esfera verde, naves en el techo, escuadrón | 96 pinchos, 3 muros, 8 naves |
| 3 | **Tormenta** (la Torre) | Difícil | 111 s | 6 | Nave y túneles, portales de velocidad, muros en vuelo, **jefe final** | 72 pinchos, 5 muros, 11 naves, Director Mudo |

Cada nivel enseña una mecánica en un tramo seguro, con un texto en pantalla, antes de combinarla con otras. Cada tramo empieza con un cambio de color y es un punto de control.

### Curva de dificultad

![Curva de dificultad](img/curva-dificultad.svg)

La curva se calcula a partir de los datos reales de `levels.js`: obstáculos por cada 10 segundos en cada tramo. Tiene forma de **dientes de sierra**:

- Cada nivel termina en un pico de dificultad. El siguiente empieza por debajo de ese pico para dar un respiro.
- En *Tormenta* los tramos de nave (T2 y T4) bajan la densidad porque la dificultad pasa a la precisión de vuelo.
- El último punto es la arena del jefe. Tiene pocos obstáculos, pero exige gestionar las cargas de alma durante unos 18 s.

### Greybox del nivel 1

![Greybox de Primer Pulso](img/mapa-primer-pulso.svg)

El mapa se genera con `node docs/generar-figuras.js` desde el mismo archivo de niveles que usa el juego, así que siempre coincide con lo que se juega. Marca el **inicio**, los **pinchos**, los **bloques**, los **muros agrietados**, las **naves**, las **estrellas** (coleccionables), las **esferas**, los **trampolines**, los **puntos de control** (CP) y la **meta**.

Lectura del primer tramo (CP0): solo pinchos sueltos y dobles separados por 8 casillas (2 pulsos), para aprender el tiempo del salto. El primer muro aparece en el tramo 2 justo después del texto "¡Muro agrietado! Rómpelo con X", sin otra amenaza cerca.

### Verificación automática

`tests/verificar-niveles.js` es un bot que juega cada nivel decidiendo solo 12 veces por segundo, con 4 desfases distintos. En cada push comprueba que:

1. Cada nivel se puede ganar, incluido el jefe. El bot lo vence en unos 9 s de los 19 s disponibles.
2. Es posible recoger las 3 estrellas.
3. **Sin disparar no se puede ganar**, así que el poder es obligatorio y no decorativo.

Si alguna comprobación falla, GitHub Actions no despliega.

---

## 6. Arte, audio e interfaz

### Estilo visual

Pixel art dibujado con código (`Graphics.generateTexture`): no hay imágenes descargadas. Siluetas simples con contorno blanco sobre fondos oscuros, para que cada peligro se lea a 341 px/s. Cada tramo cambia el color de fondo y el de acento. Pinchos, esferas y montañas laten con cada pulso.

### Paleta

![Paleta de color](img/paleta.svg)

| Color | Hex | Uso |
| --- | --- | --- |
| Noche de Metrónoma | `#0D0B2B` | Fondo de menú e historia |
| Rosa Lumi | `#F472B6` | Protagonista, corazones, título |
| Cian alma | `#22D3EE` | Poder, cargas, barra de progreso |
| Rojo Estática | `#FF4D6D` | Pinchos, naves, jefe |
| Oro estrella | `#FACC15` | Estrellas, puntaje, trampolines |

Regla: **rojo = peligro, cian = tuyo, oro = recompensa**.

### Referencias (moodboard)

| Referencia | Qué se toma | Qué se cambia |
| --- | --- | --- |
| *Geometry Dash* (RobTop Games, 2013) | Avance automático, obstáculos sincronizados con la música, portales de gravedad y de nave, contador de intentos | Personaje con historia en lugar de un cubo, corazones y puntos de control |
| *Hollow Knight* (Team Cherry, 2017) | El "alma" que se gasta en un hechizo y se recupera golpeando enemigos | La onda también rompe muros, y el recurso se recarga con el tiempo |
| *Celeste* (Maddy Thorson y Noel Berry, 2018) | Salto variable, reaparición inmediata y "fallar es parte del juego" como tema | Modo práctica en lugar del modo asistencia |

### Audio

**Música (BGM):** cada nivel usa la melodía de una obra clásica en **dominio público** (sus autores murieron hace más de 70 años). Las melodías están transcritas nota por nota en `juego/musica.js` y se sintetizan en estilo chiptune con Web Audio API a 128 BPM; no se usa ninguna grabación ni arreglo de terceros. Debajo suena una base original: bombo y hi-hat desde el inicio, caja desde el compás 4, hi-hat rápido desde el 8, bajo en sierra y un arpegio suave sobre el acorde de cada compás.

| Nivel | Obra | Compositor | Tono | Por qué encaja |
| --- | --- | --- | --- | --- |
| Primer Pulso | *Rondo alla turca* | Mozart (†1791) | La menor | Alegre y rápida, para aprender a saltar |
| Gravedad Cero | *Tocata y fuga en Re menor* | Bach (†1750) | Re menor | Misteriosa, como el cielo roto de los Observatorios |
| Tormenta | *Verano*, III. Presto "La tormenta" | Vivaldi (†1741) | Sol menor | La obra describe literalmente una tormenta |
| Jefe | *En la gruta del rey de la montaña* | Grieg (†1907) | Si menor | Tema clásico de amenaza que crece; cambia en el compás siguiente a la aparición del jefe y sube una octava en cada vuelta |

**Relación con la historia:** el villano es un director de orquesta que silenció la ciudad, así que Lumi le devuelve a Metrónoma justamente la música de orquesta que él calló.

Al reaparecer, la música salta al compás exacto donde está Lumi, para que el ritmo siga coincidiendo con los obstáculos.

**Efectos de sonido (SFX):**

| SFX | Cuándo suena | Síntesis |
| --- | --- | --- |
| `jump` | Saltar | Onda cuadrada 330 → 620 Hz |
| `orb` / `pad` | Esfera / trampolín | Barrido ascendente |
| `portal` | Atravesar un portal | Barrido descendente 440 → 110 Hz |
| `coin` | Recoger una estrella | Dos notas agudas |
| `shoot` | Lanzar nota de alma | Sierra 900 → 180 Hz + ruido |
| `boom` | Destruir algo | Cuadrada grave + ruido filtrado |
| `note` | El jefe dispara | Triángulo apagado + ruido |
| `boss` | Aparece el jefe | Acorde disonante en sierra |
| `bossdown` | Jefe derrotado | Arpegio mayor ascendente |
| `die` | Perder un corazón | Ruido + sierra descendente |
| `gameover` | Silencio | Cuatro notas descendentes |
| `win` / `ui` | Victoria / menús | Arpegio mayor / clic |

### HUD

![Boceto del HUD](img/hud.svg)

| # | Elemento | Posición |
| --- | --- | --- |
| ① | Barra y % de progreso | Arriba, centro |
| ② | 3 cargas de alma | Arriba a la izquierda |
| ③ | 3 corazones (ocultos en práctica) | Debajo de las cargas |
| ④ | Estrellas del nivel y puntaje | Arriba a la derecha |
| ⑤ | Vida del Director Mudo (solo en la arena) | Debajo de la barra de progreso |
| — | Mensajes: puntos de control, ánimo, jefe | Centro de la pantalla, se desvanecen |
| — | Botón pausa (II) y botón PODER táctil | Esquinas |

### Flujo de menús

```mermaid
flowchart LR
    L["Landing page"] --> M["Menú<br/>elegir nivel · práctica · sonido"]
    M -- "H" --> H["Historia<br/>(prólogo)"]
    H --> M
    M -- "primer inicio del nivel 1" --> H2["Prólogo"] --> J
    M -- "ESPACIO" --> J["Juego"]
    J -- "ESC / P" --> P["Pausa"]
    P -- "ESPACIO" --> J
    P -- "Q" --> M
    J -- "pierde un corazón" --> J
    J -- "0 corazones" --> G["Game Over<br/>Silencio"]
    G -- "ESPACIO" --> J
    G -- "Q" --> M
    J -- "meta / jefe vencido" --> R["Resultados<br/>estrellas · puntaje"]
    R -- "niveles 1-2" --> J
    R -- "nivel 3" --> F["Final de la historia"] --> M
```

---

## 7. Viabilidad técnica

### Motor, herramientas y repositorio

| Área | Elección | Motivo |
| --- | --- | --- |
| Motor | **Phaser 3.90** por CDN (jsDelivr) | Escenas, cámara, tweens, partículas y Arcade Physics sin instalar nada |
| Física del jugador | Simulación propia a paso fijo (1/120 s) en `sim.js` | Determinista: el mismo input siempre da el mismo resultado, así el bot puede verificar los niveles |
| Física decorativa | Arcade Physics | Fragmentos que rebotan al romper muros, naves o al jefe |
| Arte | `Phaser.Graphics` → texturas | Sin archivos de imagen; todo se genera al cargar |
| Música | Obras clásicas de dominio público transcritas en `musica.js` | Melodías reconocibles sin problemas de derechos de autor |
| Audio | Web Audio API | Música y SFX procedurales, sin archivos de audio |
| Editor | VS Code + Live Server | Recarga inmediata en el navegador |
| Asistencia | Claude Code (asistente de IA) | Apoyo en programación, en el bot verificador y en la revisión de los textos |
| Control de versiones | Git + GitHub | https://github.com/SaraGuayasamin/guayasamin-sara-jueg-gr3 |
| CI/CD | GitHub Actions → rama `gh-pages` → GitHub Pages | Cada push a `main` ejecuta el bot y, si pasa, publica landing y juego |
| Pruebas | `node tests/verificar-niveles.js` | 3 niveles × 4 desfases + estrellas + "sin poder no se gana" |

**Arquitectura de escenas:** `Boot` (texturas y guardado) → `Menu` → `Story` (prólogo y final) → `Play` (simulación, HUD, cámara, efectos).

### Matriz MoSCoW

| Prioridad | Funcionalidad | Estado |
| --- | --- | --- |
| **Must** | Correr y saltar con colisiones exactas | ✅ |
| **Must** | 3 niveles completables, verificados por el bot | ✅ |
| **Must** | Poder de alma con 3 cargas y muros que lo exigen | ✅ |
| **Must** | Condiciones de victoria y derrota claras (corazones, Game Over) | ✅ |
| **Must** | HUD, pausa y menú | ✅ |
| **Must** | Despliegue público en GitHub Pages | ✅ |
| **Should** | Jefe final: Director Mudo | ✅ |
| **Should** | Historia dentro del juego (prólogo y final) | ✅ |
| **Should** | Puntaje y mejor puntaje guardado | ✅ |
| **Should** | Música y efectos sincronizados | ✅ |
| **Could** | Modo práctica, estrellas opcionales | ✅ |
| **Could** | Controles táctiles | ✅ (botón PODER; sin probar en un dispositivo real) |
| **Could** | Tabla de puntajes en línea | ⏳ futuro |
| **Could** | Cuarto nivel y segundo jefe | ⏳ futuro |
| **Won't** (esta versión) | Editor de niveles para jugadores | ❌ fuera de alcance |
| **Won't** (esta versión) | Multijugador | ❌ fuera de alcance |
| **Won't** (esta versión) | Publicación en tiendas móviles | ❌ fuera de alcance |

### Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Un cambio en un nivel lo vuelve imposible | El bot bloquea el despliegue si algún nivel no se puede ganar |
| El jefe es demasiado difícil | Arena de 19 s cuando el bot lo vence en 9 s; modo práctica con corazones infinitos |
| El navegador bloquea el audio hasta la primera interacción | El audio se desbloquea con la primera tecla o clic del menú |
| Sin `localStorage` (modo privado) | El guardado está en `try/catch`; el juego funciona sin récords |
