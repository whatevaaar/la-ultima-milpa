# La última milpa

Tres días en primera persona. Cinco mazorcas, tres vecinos y una redada. Usa E de cerca para recoger, cocinar, sembrar o compartir. N cierra el día en casa.
Los controles proceden de SEIS (bb87878).

Con Node 22 ejecuta `npm ci` y `npm run dev`. Abre http://127.0.0.1:5173/.
Vercel publica únicamente dist/ tras `npm run build`. Three.js se empaqueta localmente.
`npm test` cubre la recarga y la cobertura. CI también prueba el directorio publicado
con Chromium, sin solicitudes a terceros y con un fallo de carga simulado.

## La casa y la acequia

Usa `/?seed=5` para repetir una redada con dos visitantes o `/?seed=1` para uno.
El recorrido inicial depende de la semilla. La luz, el ruido y la cobertura cambian el encuentro.
Ctrl agacha, Shift corre, el botón derecho apunta o cierra el tambor abierto.
Durante la redada puedes huir por la salida trasera hasta la acequia. Esc permite ajustar sonido, sensibilidad y resolución.

La prueba de navegador recorre los tres días con la semilla 5 y guarda day.jpg y raid.jpg para inspección.
Los tests de simulación comprueban rutas, interrupción de puntería y opciones sin maíz.

## El rastro

Al llegar la redada, escucha los pasos. La petición llega al acercarse el primer visitante. Si disparas se interrumpe el trato. Si te ven buscarán tu última posición conocida. Correr, abrir el tambor o disparar puede revelar el lugar desde donde salió el sonido. Si te pierden el tiempo suficiente, abandonan la búsqueda.

La luz direccional proyecta sombras. El quinqué afecta a la detección dentro de la casa. Una pared corta la línea de visión aun si el visitante ya levantó el arma. El disparo de un visitante ilumina su posición y puede hacer que busque cobertura.

## Regresión de escenas

- `npm test` ejecuta la simulación de las rutas completas con cámara, geometría, eventos de entrada e intersecciones de Three.js. Sustituye el navegador, los píxeles y el audio.
- `browser.cjs` comprueba la compilación publicada localmente, desde la captura del puntero hasta el desenlace y un fallo de carga.
- `CHROME=/ruta/a/chrome node visual.cjs` usa Playwright y WebGL2 para dibujar seis momentos con semilla 5. El controlador sólo existe durante las pruebas. Las capturas se guardan en el artefacto capturas de Actions para revisión visual. Los tests validan los estados de juego, sin comparación exacta de píxeles entre máquinas.

## El agua y la noche

Cada mañana hay seis horas de luz, salvo después de hacer guardia. Caminar no gasta luz. Cortar una mazorca, sembrarla o compartirla cuesta una hora. Cocinar, ocultar maíz bajo la cama, preparar las latas o ir a sacar agua cuesta dos. La jarra contiene dos medidas al empezar y admite tres. El pozo, entre los muros al fondo de la milpa, sólo tiene tres medidas para toda la partida. Sembrar y cocinar gastan una cada vez.

En las primeras dos noches puedes ir a la puerta y pulsar E para ayudar, o dejar pasar la noche. La semilla 5 da prioridad a la visita de Tomás y la 2 a la de Jacinta. Según tus preparativos puede que nadie necesite acudir. Dos ayunos impiden correr y dejan un solo punto de salud para la redada.
