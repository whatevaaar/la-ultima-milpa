# La última milpa

Tres días en primera persona. Cinco mazorcas, tres vecinos y tres encuentros. Usa E de cerca para recoger, cocinar, sembrar o compartir. E junto a la cama cierra la jornada; G accede a la reserva bajo ella.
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

La prueba de navegador recorre el inicio y el primer encuentro y guarda day.jpg y raid.jpg. Las rutas completas se ejecutan con el simulador de entradas.
Los tests de simulación comprueban rutas, interrupción de puntería y opciones sin maíz.

## El rastro

Al llegar la redada, escucha los pasos. La petición llega al acercarse el primer visitante. Si disparas se interrumpe el trato. Si te ven buscarán tu última posición conocida. Correr, abrir el tambor o disparar puede revelar el lugar desde donde salió el sonido. Si te pierden el tiempo suficiente, abandonan la búsqueda.

La luz direccional proyecta sombras. El quinqué afecta a la detección dentro de la casa. Una pared corta la línea de visión aun si el visitante ya levantó el arma. El disparo de un visitante ilumina su posición y puede hacer que busque cobertura.

## Regresión de escenas

- `npm test` ejecuta la simulación de las rutas completas con cámara, geometría, eventos de entrada e intersecciones de Three.js. Sustituye el navegador, los píxeles y el audio.
- `browser.cjs` comprueba la compilación publicada localmente, desde la captura del puntero hasta el primer encuentro y un fallo de carga.
- `CHROME=/ruta/a/chrome node visual.cjs` usa Playwright y WebGL2 para dibujar escenas de las semillas 1, 2 y 5. El controlador sólo existe durante las pruebas. Las capturas se guardan en el artefacto capturas de Actions para revisión visual. Los tests validan los estados de juego, sin comparación exacta de píxeles entre máquinas.

## El agua y la noche

Cada mañana tiene seis horas de luz (150 segundos de juego activo), salvo después de hacer guardia. Caminar y esperar también consumen luz; las labores duran segundos, no descuentan horas de golpe. Muévete o desenfunda para interrumpir una labor; descansar junto a la cama acelera el reloj y puede interrumpirse. Los visitantes pueden llegar aunque no hayas trabajado. El hambre reduce progresivamente las fuerzas, la estabilidad del arma y la velocidad. La tortilla cruda sólo devuelve algunas fuerzas y no cuenta como una comida completa. La jarra contiene dos medidas al empezar y admite tres. El pozo, entre los muros al fondo de la milpa, sólo tiene tres medidas para toda la partida. Sembrar y cocinar gastan una cada vez.

En las primeras dos noches puedes ir a la puerta y pulsar E para ayudar, o dejar pasar la noche. La semilla 5 da prioridad a la visita de Tomás y la 2 a la de Jacinta. Según tus preparativos puede que nadie necesite acudir. El ayuno acumulado impide correr cuando la debilidad es grave; una comida cocida ayuda a recuperarse.

## La tierra que se acaba · dirección de escenario

La puerta azul enmarca la última cosecha. Reservar el ámbar saturado para el grano, la arcilla para la casa y el índigo para las siluetas de noche. Usar trama diagonal sobre cal y tierra, veta vertical en la madera y grandes masas de sombra. El campanario sirve de orientación al mirar más allá del pozo. Las plantas altas quedan a los lados para conservar el vacío central.

La geometría decorativa de valley.js comparte instancias por material. El relieve es visual y conserva un piso de colisión plano. La casa, el pozo y los muebles mantienen sus colisiones originales. Los detalles usan una secuencia de azar independiente de los encuentros.

En cualquier encuentro, mantener Tab para consultar las provisiones. El resumen sólo aparece al mantener Tab. Revisar la fachada desde el pozo en la captura fachada.png y comprobar que la puerta siga visible al anochecer.

## Jacinta

El modelo de umbral/jacinta.js agrupa las facetas por articulación y usa color por vértice. Comparar jacinta.png con entrega.png para revisar la silueta, la dirección de la mirada y el agarre del maíz. La entrega descuenta el recurso al aceptar la acción. La animación no bloquea los controles.

Para revisar la visita con el jarro, abrir con ?seed=2 y pasar la primera noche sin haberle dado maíz. Acercarse al umbral y pulsar E. Jacinta debe quedarse con agua en el jarro hasta el amanecer. Al pasar a la redada el personaje y sus objetos quedan fuera de escena.

## Personajes y manos

Los modelos se construyen con secciones y facetas en carving.js. Jacinta, Tomás y Luz tienen su propio cuerpo. Los dos visitantes de la redada comparten las articulaciones de figure.js, con vestuarios y siluetas diferentes. La pose de marcha depende de la distancia recorrida. La jerarquía visible de cada personaje también se usa para detectar los impactos.

La mano de trabajo sostiene una mazorca mientras quede grano durante el día. En la redada, hands.js separa el agarre y el índice de la mano que mueve el cartucho. La lógica de munición sigue en game/reload.js. Revisar las capturas ofrenda, entrega, guardia, luz, noche, paso y tambor al tocar las poses. Los recorridos de routes.test.js verifican el movimiento, la interrupción de la recarga y la pérdida de contacto visual.

## Entrega C · Lo que queda

La casa y el terreno cuentan el estado de la partida sin añadir indicadores:
la jarra muestra el agua real, el plato conserva restos de la comida, la cama
oculta una reserva envuelta y los cartuchos de Tomás aparecen sobre el baúl.
La tierra recién sembrada se oscurece por la humedad y se seca al día siguiente;
las semillas no producen otra cosecha en los tres días iniciales. Si sobreviviste y sembraste, dos capítulos breves muestran los brotes a las dos semanas y la cosecha a los tres meses: cada brote regado produce dos mazorcas, el que no recibe agua se marchita. El pozo recibe hasta dos medidas de lluvia. Los intervalos no simulan todas las comidas ni redadas; representan momentos agrícolas separados.

Jacinta avisa por haber recibido maíz o agua. Si el jugador abandona la
propiedad durante la redada o permanece oculto hasta que se marchen, los
visitantes toman como máximo una mazorca expuesta; la reserva, el grano
transportado y las semillas no se eliminan automáticamente. El desenlace deja
constancia de esa pérdida: sobrevivir no equivale a salvar la cosecha.

Las regresiones comparan dos decisiones con semilla 2: sembrar y comer
consume el agua y provoca una visita de Jacinta que no se puede atender;
compartir y comer deja agua y una noche silenciosa. En semilla 5, huir
conserva la vida pero modifica el terreno. El controlador visual captura
también la siembra húmeda, la jarra vacía, la visita y el surco seco.

## Reconstrucción · siete fases

Cada jornada tiene un encuentro jugable, desde el primer día. E junto a la cama
inicia el siguiente encuentro o, si ya se resolvió, el amanecer. El reloj avanza mientras juegas y se detiene en pausa.

- Q saca o guarda el arma. Encañonar a un visitante durante un instante lo vuelve
  hostil, disparar antes del anochecer precipita la confrontación. Dos cartuchos
  cargados y dos de reserva; Tomás puede dejar otros dos para recoger en el baúl.
- Al acercarte y mirar a un visitante, E ofrece tu maíz, G el de pie, V rechaza
  la petición. No hay pago gratuito con semillas enterradas. Una muerte en
  encuentros anteriores encarece el tributo del tercero; Luz puede mediar.
- V también permite decir que no tienes maíz a un vecino. Mentir cuando llevas
  grano modifica sus decisiones. Matar al hermano de Jacinta altera su visita.
- Las tablas de la puerta bloquean el paso y cuestan dos horas; pueden romperse.
  La fotografía familiar se puede guardar. Los impactos dejan marcas.
- El texto de conversación, las acciones y los indicios sonoros son elementos
  independientes. El inventario y los cartuchos permanecen ocultos salvo consulta,
  manipulación del arma o unos segundos tras usarla.

La regresión de rutas reproduce una partida con tres pagos, una con dos pagos y
ocultación, otra con combate y mediación, y la diferencia de presión tras matar
al primer visitante. Las rutas sin disparar son posibles, pero el estado final
varía. Se conserva la semilla y la escasez. No se añaden esperas para alargar
artificialmente la partida.

## El hermano · relaciones y consecuencias

El día tiene seis horas de trabajo y no termina por un contador de segundos.
El jugador decide cuándo volver a casa y descansar en la cama. El encuentro conserva su
propio tiempo de reacción. H pregunta por el motivo de una visita; guardar el
arma durante el trato sólo prolonga la conversación una vez. Si queda un único
visitante herido, guarda el arma y H permite dejarlo ir.

Después de dañar al hermano de Jacinta, acércate a la puerta. H confiesa,
V miente, G guarda silencio. La verdad y lo que Jacinta cree son estados
distintos. Al tercer día puede volver, según lo que hayas dicho y quién haya
sobrevivido. Una disculpa no transforma el resentimiento en una recompensa.
Apuntar o disparar a civiles altera sus recuerdos y disponibilidad.

Las tablas rotas dejan restos físicos; repararlas cuesta dos horas y recupera
una sola tabla. El reloj compacto se oculta durante los enfrentamientos; el
inventario completo conserva Tab. Las opciones están debajo del diálogo.


## La jornada interrumpida · acciones situadas

- Q desenfunda y enfunda en cualquier fase; los encuentros no lo hacen por ti. R
  no abre el tambor si guardaste el arma.
- E ante el comal paga una mazorca, agua y dos horas. Aplana tres veces, deja
  dorar cada cara, voltea y retira a tiempo. Si se quema, pierdes lo invertido.
  Una tortilla cruda queda registrada, sin un debuff adicional por ahora.
  Q abandona la masa para defenderte; la pausa congela el proceso.
- La cama permite acostarse con E y guardar o recuperar la reserva con G.
  N no tiene efecto. F acciona el quinqué cerca de la mesa, no a distancia.
- A partir de tres horas restantes, un disparo lejano puede anticipar una
  confrontación diurna. Resolverla devuelve el control de la jornada y no
  crea una segunda redada esa noche.
- Jacinta puede buscar a Tomás después de lo ocurrido con su hermano. Su
  conversación cambia la creencia si mentiste; una cruz marca el duelo.
  Las rutinas tienen objetivos y respetan obstáculos, pero aún no son una
  simulación social general.
