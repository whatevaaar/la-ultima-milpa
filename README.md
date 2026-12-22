# La última milpa · v0.3 — La deuda

Encuentro lateral en tiempo real para navegador. Abre el sitio desde la raíz o ejecuta npm run dev con Python 3. Node 22+ para npm test y node build.js (HTML autónomo).

Camina con A/D, corre con Shift y usa E para hablar de cerca o entrar por la puerta turquesa. Puedes retirarte por el borde izquierdo. El tiempo sigue mientras conversas. Escape pausa.

El rifle empieza cerrado y vacío. R abre y cierra, F coloca un cartucho cuando está abierto. Clic derecho alterna la postura, el mouse orienta el cañón, espacio contiene el aire por un tiempo limitado y clic izquierdo intenta disparar. La posición del cañón determina el resultado. En pantalla táctil arrastra en la escena para apuntar y mantén los controles de movimiento. El sonido arranca al interactuar.

Para probar en navegador con el servidor local activo instala Playwright 1.56.1 y Chromium y ejecuta node browser.cjs. El flujo comprueba mouse y táctil. El módulo duel.js contiene la simulación. La versión de tres días queda en el historial de v0.2 (c69ca22). Este prototipo se centra en un encuentro y se reinicia sin memoria entre partidas.

## v0.3.1 · Móvil

El encuentro arranca al tocar Entrar al patio. Desliza el mando izquierdo para caminar y amplía el gesto para correr. El derecho se toca para encarar o bajar, y se arrastra verticalmente para orientar el rifle. La carga manual avanza con Abrir, Cargar y Cerrar. Con el rifle levantado puedes mantener Contener aire y pulsar Disparar. En vertical la cámara sigue el encuentro. En horizontal los mandos flanquean la escena.
