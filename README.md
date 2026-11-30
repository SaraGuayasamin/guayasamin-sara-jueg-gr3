# Brisamisa

Juego de ritmo y reflejos al estilo *Geometry Dash*, hecho con **Phaser 3** para el taller
"Setup, Desarrollo y Despliegue con Phaser 3" (ISWD823).

**Autora:** Sara Lizbeth Guayasamin Nacimba

**Landing page:** https://saraguayasamin.github.io/guayasamin-sara-jueg-gr3/

**Jugar directo:** https://saraguayasamin.github.io/guayasamin-sara-jueg-gr3/juego/

**itch.io:** https://saraguayasamin.itch.io/brisamisa

**Game Design Document:** [docs/GDD.md](docs/GDD.md)

## La historia

El Director Mudo detuvo el Corazón de Compás de Metrónoma. *Brisamisa*, la última canción de la ciudad,
quedó atrapada en los audífonos de Lumi, una mensajera que ya no puede dejar de correr. El juego
cuenta el prólogo antes del primer nivel y el final después de vencer al Director Mudo (tecla `H` en el
menú para volver a ver la historia).

## Cómo se juega

Lumi corre sola al ritmo de la música. Tú decides cuándo saltar y cuándo lanzar su poder.

- **Salto variable:** un toque corto da un salto bajo; mantener pulsado da el salto completo.
- **Poder:** una onda que destruye muros agrietados, naves enemigas y notas del jefe. Gasta una de las
  3 cargas de alma, que se recuperan con el tiempo y al destruir algo.
- **Corazones:** tienes 3 por nivel. Cada golpe te quita uno y te devuelve al último punto de control
  (el inicio del tramo). Sin corazones aparece la pantalla de *Silencio* (Game Over) y el nivel empieza de nuevo.
- **Puntaje:** distancia recorrida, muros y naves destruidos, estrellas, golpes al jefe y un bonus de
  1000 puntos por cada corazón que te sobre. El mejor puntaje de cada nivel se guarda en el navegador.
- **Jefe final:** el Director Mudo aparece al final de *Tormenta* y lanza notas mudas al compás.
  Hay que acertarle 8 veces antes de que se acabe la arena.

| Acción | Control |
| --- | --- |
| Saltar / subir con la nave | `ESPACIO`, `↑`, `W`, clic o toque |
| Lanzar el poder | `X`, `Z`, `F`, clic derecho o botón PODER en pantalla táctil |
| Elegir nivel | `←` `→` |
| Modo práctica (corazones infinitos) | `P` en el menú |
| Ver la historia | `H` en el menú |
| Pausa | `ESC` o `P` |
| Sonido | `M` |

## Niveles

| Nivel | Dificultad | Qué añade |
| --- | --- | --- |
| Primer Pulso | Fácil | Pinchos, bloques, huecos, trampolines, esferas, muros y naves |
| Gravedad Cero | Media | Portales y esferas que invierten la gravedad |
| Tormenta | Difícil | Nave, túneles, portales de velocidad y el jefe final |

Cada nivel esconde 3 estrellas opcionales.

## Música

Cada nivel tiene la melodía de una obra clásica en **dominio público**, transcrita nota por nota y
sintetizada en chiptune con Web Audio a 128 BPM (no se usa ninguna grabación ni arreglo ajeno):

| Nivel | Obra | Compositor |
| --- | --- | --- |
| Primer Pulso | *Rondo alla turca* (Sonata K. 331) | W. A. Mozart (1756-1791) |
| Gravedad Cero | *Tocata y fuga en Re menor* BWV 565 | J. S. Bach (1685-1750) |
| Tormenta | *Verano*, III. Presto, de *Las cuatro estaciones* | A. Vivaldi (1678-1741) |
| Jefe: Director Mudo | *En la gruta del rey de la montaña* (Peer Gynt) | E. Grieg (1843-1907) |

## Estructura

| Archivo | Contenido |
| --- | --- |
| `index.html` | Landing page (historia, clasificación y créditos) |
| `juego/index.html` | Página del juego e importación de Phaser por CDN |
| `juego/game.js` | Escenas (Boot, Menú, Historia, Juego), cámara, HUD, entrada y gráficos |
| `juego/sim.js` | Física determinista a paso fijo, poder, enemigos y jefe, sin dependencias |
| `juego/levels.js` | Diseño de los niveles |
| `juego/musica.js` | Melodías clásicas transcritas (dominio público) |
| `juego/audio.js` | Música y efectos generados con Web Audio |
| `tests/verificar-niveles.js` | Bot que comprueba que cada nivel (y el jefe) se puede completar |
| `docs/GDD.md` | Game Design Document |
| `.github/workflows/desplegar-pages.yml` | CI/CD: verifica los niveles y publica en GitHub Pages e itch.io (Butler) |

## Ejecutar en local

Abre la carpeta en VS Code y usa **Open with Live Server** sobre `index.html` (landing) o `juego/index.html` (juego).

Para comprobar los niveles (requiere Node.js):

```bash
node --stack-size=60000 tests/verificar-niveles.js
```

## Publicación automática (CI/CD)

Cada push a `main` ejecuta `.github/workflows/desplegar-pages.yml`:

1. **verificar:** el bot comprueba que todos los niveles se pueden completar. Si falla, no se publica nada.
2. **desplegar:** sube la landing y el juego a la rama `gh-pages` (GitHub Pages).
3. **itchio:** descarga Butler y sube la carpeta `juego/` al canal `html5` de itch.io.

Para el paso 3 hay que guardar la API key de itch.io como secreto `BUTLER_API_KEY` en
*Settings → Secrets and variables → Actions*. Si el usuario o la página de itch.io no son
`saraguayasamin/brisamisa`, se definen las variables `ITCH_USER` e `ITCH_GAME` en la misma pantalla.
