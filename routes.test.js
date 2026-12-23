import test from "node:test";
import assert from "node:assert/strict";
import { createGame } from "./umbral/patio.js";

// Exercise the same input handlers, geometry, intersections, lighting state and clock as the browser.
// Only pixels, browser chrome and sound output are replaced.
async function session(seed = 1) {
  const nodes = new Map();
  const querySelector = (name) => {
    if (!nodes.has(name))
      nodes.set(name, { style: {}, dataset:{}, value: 1, textContent: "" });
    return nodes.get(name);
  };
  const body = {
    append() {},
    animate() {},
    requestPointerLock() {
      document.pointerLockElement = body;
      document.onpointerlockchange();
    },
  };
  const document = {
    querySelector,
    body,
    exitPointerLock() {
      document.pointerLockElement = null;
      document.onpointerlockchange();
    },
  };
  const win = {
    innerWidth: 960,
    innerHeight: 540,
    location: { search: "?seed=" + seed },
    document,
  };
  let frame;
  const backend = {
    shadowMap: {},
    init() {},
    setSize() {},
    setAnimationLoop(f) {
      frame = f;
    },
    render(world) {
      world.updateMatrixWorld(true);
    },
  };
  const game = createGame(win, backend, { layer() {}, update() {} });
  await game.ready;
  querySelector("button").onclick();
  let now = performance.now(), ticks=0, commands=0;
  function tick(n = 1) {
    ticks+=n;
    for (let i = 0; i < n; i++) frame((now += 33));
  }
  function press(code, n = 1, complete=true) {
    commands++;win.onkeydown({ code });
    if(complete && ["KeyE","KeyG"].includes(code) && (game.state.work||game.state.resting)){
      // Let the actual frame loop finish the task; never mutate its resources.
      for(let i=0;i<160 && (game.state.work||game.state.resting);i++)tick();
    }
    tick(n);
    win.onkeyup({ code });
  }
  function shoot() {
    commands++;win.onmousedown({ button: 0 });
    tick();
  }
  const title = () => querySelector("h1").textContent;
  tick();
  return { ...game, tick, press, shoot, title, win, querySelector, metrics:()=>({simulationSeconds:Math.round(ticks*.033*10)/10,commands}) };
}
// Targeted third-evening fixture for combat and art regressions. Full routes
// below drive all three evenings using public input handlers instead.
async function raid(seed) {
  const g=await session(seed);
  Object.assign(g.state,{day:3,meals:2,grain:1,ate:true,field:1});
  rest(g);
  assert.equal(g.state.phase,"raid");
  g.press("KeyQ");
  return g;
}
function rest(g){
 if(g.state.phase==="raid"){g.press("KeyN");return;}
 if(g.hand.visible)g.press("KeyQ");
 g.pos.set(-.75,1.58,4.12);g.player.yaw=0;g.player.pitch=-.065;
 g.press("KeyE");
}
function walkRest(g){
 if(g.hand.visible)g.press("KeyQ");
 g.player.yaw=0;
 const z=4.12-g.pos.z;
 if(Math.abs(z)>.12)g.press(z>0?"KeyS":"KeyW",Math.round(Math.abs(z)/.15));
 const x=-.75-g.pos.x;
 if(Math.abs(x)>.12)g.press(x>0?"KeyD":"KeyA",Math.round(Math.abs(x)/.15));
 g.press("KeyE");
}
function completeTortilla(g){
  if(!g.state.cooking)return;
  for(let i=0;i<3;i++)g.press("KeyE");
  g.tick(60);g.press("KeyE");g.tick(60);g.press("KeyE");
  // Tests continue the previously selected route; cooking changes the view.
  g.player.yaw=0;g.player.pitch=-.065;
}
function bargain(g){
  g.press("KeyW",34);
  for(let i=0;i<350 && g.state.phase==="raid";i++){
    const a=g.actors.find(a=>!a.dead);
    g.player.yaw=Math.atan2(g.pos.x-a.x,g.pos.z-a.z);
    g.tick();
    if(g.querySelector("aside").textContent.includes("Entregar") || g.querySelector("aside").textContent.includes("Llamar a Luz"))g.press("KeyE");
    else if(g.querySelector("aside").textContent.includes("Dejar que corten"))g.press("KeyG");
  }
}
function nightlyFixture(g){
  completeTortilla(g);
  // Resolve a real encounter by paying one ear added only to the fixture.
  // The test is about the next scene, not the resource economy.
  g.state.grain++;
  rest(g);
  bargain(g);
  assert.equal(g.state.phase,"night");
  assert.equal(g.state.grain>=0,true);
}
test("La acequia permite salir por detrás sin agredir", async () => {
  const g = await raid(5);
  g.press("KeyD", 17);
  g.press("KeyS", 28);
  assert.equal(g.title(), "Por la acequia");
  assert.equal(g.visit.fired, false);
});
test("Esconderse a oscuras salva la última mazorca", async () => {
  const g = await raid(5);
  g.press("KeyF");
  g.press("KeyW", 5);
  g.press("KeyA", 20);
  g.press("ControlLeft", 1080);
  assert.equal(g.title(), "Pasaron de largo");
  assert.equal(g.state.grain, 1);
  assert.equal(g.gun.loaded, 2);
});
test("Sólo se entrega cuando se oye la petición y una sola vez", async () => {
  const g = await raid(1);
  g.press("KeyE");
  assert.equal(g.state.grain, 1);
  g.tick(185);
  assert.equal(g.state.grain,1);
  bargain(g);
  g.press("KeyE");
  assert.equal(g.title(), "El camino");
  assert.equal(g.state.grain, 0);
});
test("Quedarse expuesto permite al visitante completar el ataque", async () => {
  const g = await raid(1);
  g.tick(820);
  assert.equal(g.title(), "La madrugada");
});
for (const seed of [1, 5])
  test("Un impacto sólo derriba al visitante alcanzado · " + seed, async () => {
    const g = await raid(seed);
    g.tick(186);
    const [a, b] = g.actors;
    g.player.yaw = Math.atan2(g.pos.x - a.x, g.pos.z - a.z);
    g.player.pitch = Math.atan2(
      1.16 - g.pos.y,
      Math.hypot(g.pos.x - a.x, g.pos.z - a.z),
    );
    g.shoot();
    g.tick(35);
    assert.equal(a.dead, true);
    assert.equal(a.collapse, 1);
    assert.equal(Math.abs(a.fallSide), 1);
    assert.notEqual(a.limbs[0].knee.rotation.x,a.limbs[1].knee.rotation.x);
    assert.equal(g.gun.loaded, 1);
    assert.equal(g.visit.fired, true);
    if (b && !b.absent) {
      assert.ok(!b.dead);
      assert.equal(g.title(), "");
      g.press("KeyE");
      assert.equal(g.state.grain, 1);
    } else assert.equal(g.title(), "El silencio");
  });
test("La mano muestra el cartucho sólo entre tomar y asentar", async () => {
  const g = await raid(1);
  g.press("KeyR", 14);
  assert.ok(g.loading.visible);
  g.press("ArrowRight", 5);
  g.press("ArrowDown", 5);
  assert.ok(g.cartridge.visible);
  assert.match(g.querySelector("#reload").textContent,/↑ · Cargar/);
  assert.equal(g.querySelector("aside").textContent,"");
  g.press("ArrowUp", 10);
  g.press("KeyR", 12);
  assert.equal(g.gun.loaded, 3);
  assert.ok(!g.loading.visible);
});

test("Capturar el ratón descarta el salto inicial y permite apuntar enseguida", async () => {
  const { win, player } = await session();
  const start = player.pitch;
  win.onmousemove({ movementX: 0, movementY: -300 });
  assert.equal(player.pitch, start);
  win.onmousemove({ movementX: 0, movementY: 12 });
  assert.ok(player.pitch < start);
});
test("La escala y las prendas cambian entre visitantes sin duplicar el arma", async () => {
  const g = await session(5);
  const tomas = g.world.getObjectByName("Tomas");
  const luz = g.world.getObjectByName("Luz");
  const jacinta = g.world.getObjectByName("Jacinta");
  assert.ok(jacinta.visible);
  assert.equal(g.actors[0].body.visible, false);
  assert.equal(g.actors[0].weapon.visible, false);
  nightlyFixture(g);
  rest(g);
  assert.ok(tomas.visible && !luz.visible);
  nightlyFixture(g);
  rest(g);
  assert.ok(luz.visible && !tomas.visible);
  assert.equal(jacinta.visible, false);
  assert.equal(g.actors[0].body.visible, false);
  assert.equal(g.actors[1].body.visible, false);
});
test("El mundo refleja cada mazorca y cada surco ocupado", async () => {
  const g = await session();
  g.press("KeyW", 49);
  for (let left = 4; left >= 0; left--) {
    g.press("KeyE");
    assert.equal(g.ears.filter((o) => o.visible).length, left);
  }
  g.press("KeyD", 19);
  g.press("KeyE");
  assert.equal(g.plots.filter((o) => o.visible).length, 1);
  assert.equal(g.state.grain, 4);
});

test("Desde la milpa, mirar a Jacinta comparte sin cosechar otra mazorca", async () => {
  const g = await session();
  g.press("KeyW", 49);
  g.press("KeyE");
  g.player.yaw = Math.PI / 2;
  g.tick();
  assert.match(g.querySelector("aside").textContent, /Compartir con Jacinta/);
  g.press("KeyE");
  assert.equal(g.state.field, 4);
  assert.deepEqual(g.state.gifts, [1]);
  assert.equal(g.state.grain, 0);
});

test("Guardia con Tomás instala las latas a cambio de dos horas del segundo día", async () => {
  const g = await session(5);
  nightlyFixture(g);
  assert.equal(g.state.night, "watch");
  g.press("KeyW", 23);
  assert.match(g.querySelector("aside").textContent, /guardia/);
  g.press("KeyE");
  assert.ok(g.state.alarm);
  rest(g);
  assert.equal(g.state.day, 2);
  assert.ok(g.state.light>3.9 && g.state.light<=6);
});
test("Jacinta puede llevarse agua o irse con el jarro vacío", async () => {
  for (const answer of [true, false]) {
    const g = await session(2);
    nightlyFixture(g);
    assert.equal(g.state.night, "water");
    assert.ok(g.world.getObjectByName("Jacinta").visible);
    assert.equal(g.actors[0].body.visible, false);
    g.press("KeyW", 23);
    const jar = g.world.getObjectByName("Jarro");
    const water = jar.getObjectByName("Agua del jarro");
    assert.ok(jar.visible && !water.visible);
    if (answer) g.press("KeyE");
    assert.equal(water.visible, answer);
    assert.ok(g.world.getObjectByName("Jacinta").visible);
    rest(g);
    assert.equal(g.state.day, 2);
    assert.equal(g.state.water, answer ? 1 : 2);
    assert.deepEqual(answer ? g.state.answered : g.state.ignored, ["water"]);
  }
});
test("La cama conserva una mazorca que se puede recuperar sin duplicarla", async () => {
  const g = await session(2);
  g.press("KeyW", 48);
  g.press("KeyE");
  g.press("KeyS", 48);
  g.press("KeyA", 5);
  g.press("KeyG");
  assert.equal(g.state.cache, 1);
  assert.ok(g.world.getObjectByName("Reserva envuelta").visible);
  assert.equal(g.state.grain, 0);
  nightlyFixture(g);
  rest(g);
  g.press("KeyA", 5);
  g.press("KeyG");
  assert.equal(g.state.cache, 0);
  assert.ok(!g.world.getObjectByName("Reserva envuelta").visible);
  assert.equal(g.state.grain, 1);
});
test("El segundo visitante activa las latas una sola vez mientras te ocultas", async () => {
  const g = await session(5);
  g.press("KeyW", 48);
  g.press("KeyE");
  g.press("KeyS", 37);
  g.press("KeyE");completeTortilla(g);
  nightlyFixture(g);
  g.press("KeyW", 23);
  g.press("KeyE");
  rest(g);
  assert.equal(g.state.alarm, true);
  nightlyFixture(g);
  rest(g);
  g.state.ate=true; // isolate the alarm from hunger-induced movement penalties
  rest(g);
  assert.equal(g.state.phase, "raid");
  g.press("KeyF");
  g.press("KeyW", 5);
  g.press("KeyA", 20);
  g.win.onkeydown({ code: "ControlLeft" });
  let heard = false;
  for (let n = 0; n < 680; n++) {
    g.tick();
    if (g.querySelector("#cue").textContent.includes("Latas")) {
      heard = true;
      break;
    }
  }
  assert.ok(heard);
  assert.equal(g.state.alarm, false);
  assert.ok(g.actors[1].delay > 0);
});

for (const move of [false, true]) {
  test("Disparar a oscuras y " + (move ? "cambiar de lugar" : "quedarse en el sitio"), async () => {
    const g = await raid(5);
    g.press("KeyF");
    g.shoot();
    const [first, second] = g.actors;
    assert.equal(first.mode, "search");
    assert.equal(second.mode, "guard");
    assert.match(g.querySelector("footer").textContent, /salida de atrás/);
    const origin = [g.pos.x, g.pos.z];
    if (move) {
      g.press("KeyW", 5);
      g.press("KeyA", 20);
    }
    assert.deepEqual(first.last, origin);
    g.press("ControlLeft", 370);
    assert.ok(second.watchDoor && second.inspect > 0);
    assert.ok(Math.cos(second.yaw) < -0.95);
    g.press("ControlLeft", 720);
    assert.equal(g.title(), move ? "Pasaron de largo" : "La madrugada");
  });
}

test("Tab consulta las provisiones sin consumir luz y al soltarlo despeja la vista", async () => {
  const g = await session(5);
  const header = g.querySelector("header");
  assert.ok(header.hidden);
  assert.equal(g.querySelector("footer").textContent, "");
  g.tick(110);
  assert.ok(header.hidden);
  let prevented = false;
  g.win.onkeydown({ code: "Tab", preventDefault() { prevented = true; } });
  g.tick();
  assert.ok(prevented);
  assert.equal(header.hidden, false);
  assert.match(header.textContent, /5 h .*min de luz/);
  g.win.onkeyup({ code: "Tab" });
  g.tick();
  assert.ok(header.hidden);
  assert.ok(g.state.light>5 && g.state.light<=6);
  const earth = g.world.getObjectByName("Tierra");
  earth.geometry.computeBoundingBox();
  assert.ok(earth.geometry.boundingBox.max.y > .4);
});

test("La mazorca sólo aparece en las manos después de un regalo válido", async () => {
  const g = await session(2);
  const woman = g.world.getObjectByName("Jacinta");
  const ear = woman.getObjectByName("Mazorca recibida");
  const face = woman.getObjectByName("Rostro");
  const hands = woman.getObjectByName("Manos");
  g.press("KeyW", 49);
  g.player.yaw = Math.PI / 2;
  g.press("KeyE");
  assert.equal(ear.visible, false);
  g.player.yaw = 0;
  g.press("KeyE");
  g.player.yaw = Math.PI / 2;
  g.press("KeyW", 12);
  g.press("KeyE", 18);
  assert.ok(ear.visible && face.rotation.x > .2);
  const reach = hands.rotation.x;
  g.tick(36);
  assert.ok(hands.rotation.x < reach - .4);
  assert.equal(g.state.grain, 0);
  assert.ok(g.state.light>3.9 && g.state.light<=6);
  g.press("KeyW", 22);
  assert.ok(Math.hypot(g.pos.x + 2.8, g.pos.z + 2.5) >= .61);
});

test("Los pasos alternan, la amenaza levanta la pistola y al perder contacto la baja", async () => {
  const g=await raid(1);
  const [a]=g.actors;
  const [right,left]=a.limbs;
  assert.equal(a.weapon.parent,right.elbow);
  g.tick(8);
  const first=right.hip.rotation.x-left.hip.rotation.x;
  g.tick(18);
  assert.ok(first*(right.hip.rotation.x-left.hip.rotation.x)<0);
  for(let i=0;i<600 && !a.cue.active;i++)g.tick();
  assert.ok(a.cue.active);
  g.tick(12);
  assert.ok(a.aim>.9);
  g.press("KeyF");
  g.press("KeyA",10);
  assert.ok(a.cue.active && g.pos.x > -1);
  g.press("KeyW",5);
  g.press("KeyA",16);
  g.press("ControlLeft",20);
  assert.equal(a.cue.active,false);
  assert.ok(a.aim<.15);
});

test("La recarga interrumpida suelta el cartucho sin alterar la reserva",async()=>{
  const g=await raid(5);
  const reserve=g.gun.reserve;
  g.press("KeyR",14);
  g.press("ArrowRight",6);
  g.press("ArrowDown",6);
  assert.ok(g.loading.getObjectByName("Pinza"));
  assert.ok(g.cartridge.visible);
  g.win.onmousedown({button:2});
  g.tick(15);
  assert.ok(!g.cartridge.visible && !g.loading.visible);
  assert.equal(g.gun.reserve,reserve);
  const finger=g.hand.getObjectByName("Índice");
  const before=finger.rotation.y;
  g.shoot();
  assert.ok(finger.rotation.y<before);
  assert.equal(g.gun.loaded,1);
});

test("Tomás y Luz reciben la mazorca en sus manos y se retiran antes de la redada",async()=>{
  const g=await session(5);
  g.press("KeyW",49);
  for(let i=0;i<4;i++)g.press("KeyE");
  g.press("KeyS",38);
  g.press("KeyE");
  for(const name of ["Tomas","Luz"]){
    nightlyFixture(g);
    rest(g);
    const body=g.world.getObjectByName(name);
    const gift=body.getObjectByName("Maíz");
    assert.ok(body.visible && !gift.visible);
    g.press("KeyW",49);
    g.player.yaw=Math.PI/2;
    g.press("KeyE",26);
    assert.ok(gift.visible);
    assert.ok(g.world.getObjectByName("Cartuchos de Tomás").visible);
    assert.equal(gift.parent.name,"Codo");
    g.player.yaw=0;
    g.press("KeyS",49);
  }
  rest(g);
  assert.equal(g.state.phase,"raid");
  for(const name of ["Tomas","Luz","Jacinta","Mano de trabajo","Cartuchos de Tomás"])
    assert.equal(g.world.getObjectByName(name).visible,false);
  assert.ok(g.actors.filter(a=>!a.absent).every(a=>a.body.visible && a.weapon.visible));
});

test("La mano de trabajo se retira al entregar la última mazorca",async()=>{
  const g=await session(2);
  const palm=g.camera.getObjectByName("Mano de trabajo");
  g.press("KeyW",49);
  assert.ok(!palm.visible);
  g.press("KeyE",14);
  assert.ok(palm.visible);
  const depth=palm.position.z;
  g.player.yaw=Math.PI/2;
  g.tick(2);
  assert.ok(palm.position.z<depth);
  g.press("KeyE",14);
  assert.ok(!palm.visible);
  assert.ok(g.world.getObjectByName("Mazorca recibida").visible);
});

test("Misma semilla: la siembra deja huella húmeda y Jacinta recuerda el maíz", async () => {
  const garden = await session(2), favor = await session(2);
  for (const g of [garden, favor]) {
    g.press("KeyW", 49);
    g.press("KeyE");
    g.press("KeyE");
  }
  garden.press("KeyD", 19);
  garden.press("KeyE");
  assert.ok(garden.plots[0].visible);
  assert.ok(garden.plots[0].getObjectByName("Tierra húmeda").visible);
  assert.ok(!garden.plots[0].getObjectByName("Tierra seca").visible);
  garden.press("KeyA", 19);
  favor.player.yaw = Math.PI / 2;
  favor.press("KeyE");
  favor.player.yaw = 0;
  for (const g of [garden, favor]) {
    g.press("KeyS", 38);
    g.press("KeyE");completeTortilla(g);
    assert.ok(g.state.ate);
    assert.ok(g.world.getObjectByName("Restos de tortilla").visible);
    nightlyFixture(g);
  }
  assert.equal(garden.state.night, "water");
  assert.equal(favor.state.night, "quiet");
  assert.ok(!garden.world.getObjectByName("Agua de la casa").visible);
  assert.ok(favor.world.getObjectByName("Agua de la casa").visible);
  assert.ok(garden.world.getObjectByName("Jacinta").visible);
  assert.ok(!favor.world.getObjectByName("Jacinta").visible);
  rest(garden);
  rest(favor);
  assert.ok(garden.plots[0].getObjectByName("Tierra seca").visible);
  assert.ok(!garden.plots[0].getObjectByName("Tierra húmeda").visible);
  assert.ok(!favor.plots[0].visible);
});
test("La retirada del mismo encuentro deja visible el costo en la milpa", async () => {
  const g = await raid(5);
  const field = g.state.field;
  g.press("KeyD", 17);
  g.press("KeyS", 28);
  assert.equal(g.title(), "Por la acequia");
  assert.equal(g.state.field, field - 1);
  assert.equal(g.ears.filter(e => e.visible).length, field - 1);
  assert.match(g.querySelector("p:last-of-type").textContent, /faltaba otra mazorca/);
});

test("Una partida real de tres días no termina pagando el primer encuentro",async()=>{
  const g=await session(5);
  g.press("KeyW",47);
  for(let i=0;i<3;i++)g.press("KeyE");
  g.press("KeyS",36);g.press("KeyE");completeTortilla(g);rest(g);
  assert.equal(g.state.phase,"raid");
  assert.equal(g.actors.filter(a=>!a.dead).length,1);
  rest(g);g.press("KeyE");
  assert.equal(g.state.day,1);
  bargain(g);
  assert.equal(g.state.phase,"night");
  assert.equal(g.state.grain,1);
  rest(g);
  assert.equal(g.state.day,2);
  assert.equal(g.title(),"");
});

test("El revólver se puede sacar desde el primer minuto; disparar precipita un encuentro",async()=>{
 const g=await session(1);
 assert.ok(!g.hand.visible);
 g.shoot();assert.equal(g.gun.loaded,2);
 g.press("KeyQ");assert.ok(g.hand.visible);
 g.player.yaw=Math.PI/2;g.shoot();
 assert.equal(g.state.phase,"raid");
 assert.equal(g.state.raidDaylight,true);assert.equal(g.state.hunger,0);
 assert.equal(g.gun.loaded,1);
 assert.equal(g.visit.fired,true);
 assert.equal(g.marks.length,1);
 g.press("KeyQ");g.shoot();assert.equal(g.gun.loaded,1);
});
test("Apuntar de cerca dispara hostilidad sin gastar un cartucho",async()=>{
 const g=await raid(1);
 g.press("KeyW",34);
 for(let n=0;n<250;n++){
   const a=g.actors[0];
   g.player.yaw=Math.atan2(g.pos.x-a.x,g.pos.z-a.z);
   g.tick();
   if(g.querySelector("aside").textContent.includes("Entregar"))break;
 }
 assert.match(g.querySelector("aside").textContent,/Entregar/);
 g.win.onmousedown({button:2});
 g.tick(22);
 assert.ok(g.visit.threatened);
 assert.equal(g.visit.fired,false);
 assert.equal(g.gun.loaded,2);
 g.win.onmouseup({button:2});
 g.press("KeyE");
 assert.equal(g.state.grain,1);
});

test("Elegir entregar la cosecha en pie conserva el alimento que llevas",async()=>{
  const g=await raid(1);
  g.press("KeyW",34);
  for(let n=0;n<250;n++){
    const a=g.actors[0];g.player.yaw=Math.atan2(g.pos.x-a.x,g.pos.z-a.z);g.tick();
    if(g.querySelector("aside").textContent.includes("Dejar que corten"))break;
  }
  g.press("KeyG");
  assert.equal(g.state.grain,1);
  assert.equal(g.state.field,0);
  assert.equal(g.title(),"El camino");
});

test("Mentir con maíz en la mano cambia lo que exige el hermano de Jacinta",async()=>{
 const g=await session(5);
 g.press("KeyW",49);g.press("KeyE");g.player.yaw=Math.PI/2;
 g.press("KeyV");
 assert.deepEqual(g.state.lies,[1]);
 assert.match(g.querySelector("footer").textContent,/Te vi cortar/);
 g.player.yaw=0;g.press("KeyS",49);rest(g);
 g.tick(185);
 assert.match(g.querySelector("footer").textContent,/Dame dos/);
});
test("Los tiros de Tomás se recogen físicamente y sólo una vez",async()=>{
 const g=await session(5);
 Object.assign(g.state,{day:2,grain:1});
 g.press("KeyW",49);g.player.yaw=Math.PI/2;g.press("KeyE");
 assert.equal(g.gun.reserve,2);
 assert.ok(g.world.getObjectByName("Cartuchos de Tomás").visible);
 g.pos.set(1.2,1.58,1.8);g.press("KeyE");
 assert.equal(g.gun.reserve,4);
 assert.ok(!g.world.getObjectByName("Cartuchos de Tomás").visible);
 g.press("KeyE");assert.equal(g.gun.reserve,4);
});
test("Si matas al hermano la visita de Jacinta ya no es un intercambio",async()=>{
 const g=await session(5);
 rest(g);g.press("KeyQ");g.tick(186);
 const a=g.actors[0];g.player.yaw=Math.atan2(g.pos.x-a.x,g.pos.z-a.z);
 g.player.pitch=Math.atan2(1.16-g.pos.y,Math.hypot(g.pos.x-a.x,g.pos.z-a.z));
 g.shoot();g.tick(35);
 assert.ok(g.state.killedKin);
 assert.equal(g.state.phase,"night");
 assert.match(g.querySelector("footer").textContent,/Dónde quedó mi hermano/);
 assert.equal(g.state.night,"water");
});

test("El visitante no atraviesa la cámara mientras habla",async()=>{
 const g=await raid(1);
 g.press("KeyW",34);
 let nearest=Infinity;
 for(let n=0;n<170;n++){
  const a=g.actors[0];g.player.yaw=Math.atan2(g.pos.x-a.x,g.pos.z-a.z);g.tick();
  nearest=Math.min(nearest,Math.hypot(a.x-g.pos.x,a.z-g.pos.z));
 }
 assert.ok(nearest>1.5);
});
test("Diálogo, indicios y acciones no comparten la misma jerarquía",async()=>{
  const g=await session(2);
  assert.equal(g.querySelector("footer").textContent,"");
  assert.ok(g.querySelector("header").hidden);
  g.press("KeyW",49);g.player.yaw=Math.PI/2;g.tick();
  const dialogue=g.querySelector("footer");
  assert.equal(dialogue.dataset.speaker,"Jacinta");
  assert.match(dialogue.textContent,/niño/);
  assert.doesNotMatch(dialogue.textContent,/E ·|V ·|h de luz/);
  assert.match(g.querySelector("aside").textContent,/V · No tengo/);
});

test("Atrancar la puerta cuesta luz, bloquea el paso y las tablas se rompen",async()=>{
  const g=await session(1);
  g.pos.set(0,1.58,1.2);
  g.press("KeyE");
  assert.ok(g.state.light>5 && g.state.light<6);
  assert.ok(g.barricade.visible);
  g.press("KeyW",20);
  assert.ok(g.pos.z>.2);
  rest(g);
  for(let n=0;n<330 && g.state.barricade;n++)g.tick();
  assert.ok(g.state.barricadeBroken);
  assert.ok(!g.barricade.visible);
  assert.equal(g.state.boards,0);
});
test("La fotografía se guarda una sola vez sin alterar el inventario de comida",async()=>{
  const g=await session(1);
  g.player.yaw=Math.atan2(g.pos.x+2.5,g.pos.z-5.15);g.tick();
  assert.match(g.querySelector("aside").textContent,/fotografía/);
  g.press("KeyE");g.press("KeyE");
  assert.ok(g.state.photoTaken);
  assert.ok(!g.photo.visible);
  assert.equal(g.state.grain,0);
  assert.ok(g.state.light>5 && g.state.light<=6);
});

function aimedFight(g){
  if(!g.hand.visible)g.press("KeyQ");
  let rounds=0;
  for(let n=0;n<900 && g.state.phase==="raid" && !g.title();n++){
    g.tick();
    const a=g.actors.find(a=>!a.dead && a.z<0 && a.z>-4);
    if(!a)continue;
    if(g.gun.fireTimer>0)continue;
    if(!g.gun.loaded){
      g.press("KeyR",14);
      for(const key of ["ArrowRight","ArrowDown","ArrowUp"])g.press(key,7);
      g.press("KeyR",12);
      continue;
    }
    g.player.yaw=Math.atan2(g.pos.x-a.x,g.pos.z-a.z);
    g.player.pitch=Math.atan2(1.16-g.pos.y,Math.hypot(g.pos.x-a.x,g.pos.z-a.z));
    g.shoot();rounds++;
    // After first target, the second approaches rear; avoid spending on a wall.
    if(rounds>4)break;
  }
  if(g.hand.visible && g.state.phase==="night")g.press("KeyQ");
}
test("Tres jornadas pacíficas: comer dos veces, pagar tres veces, perder la cosecha",async()=>{
  const g=await session(1);
  g.press("KeyW",48);for(let i=0;i<4;i++)g.press("KeyE");
  g.press("KeyS",37);g.press("KeyE");completeTortilla(g);
  for(let day=1;day<=3;day++){
    walkRest(g);bargain(g);
    if(day===3)break;
    assert.equal(g.state.phase,"night");
    walkRest(g);
    if(day===1){g.press("KeyW",10);g.press("KeyE");completeTortilla(g);}
  }
  assert.deepEqual(g.state.encounters,["trade","trade","trade"]);
  assert.equal(g.state.meals,2);
  assert.equal(g.state.shots,0);
  assert.equal(g.title(),"La tierra vacía");
  assert.equal(g.state.field+g.state.grain+g.state.cache+g.state.seeds,0);
  console.log("PLAYTEST trade-only",g.metrics(),g.title());
});
test("Mismo mundo: matar al primer visitante cambia el segundo encuentro",async()=>{
 const peaceful=await session(1),violent=await session(1);
 for(const g of [peaceful,violent]){
   g.press("KeyW",48);for(let i=0;i<3;i++)g.press("KeyE");
   g.press("KeyS",37);g.press("KeyE");completeTortilla(g);walkRest(g);
 }
 bargain(peaceful);
 aimedFight(violent);
 assert.equal(violent.state.phase,"night");
 assert.ok(violent.state.killedKin);
 for(const g of [peaceful,violent]){walkRest(g);walkRest(g);}
 assert.equal(peaceful.actors.filter(a=>!a.dead).length,1);
 assert.equal(violent.actors.filter(a=>!a.dead).length,2);
 assert.equal(violent.actors[0].body.name,"Cobrador");
 assert.equal(peaceful.state.grain,1);
 assert.equal(violent.state.grain,2);
 assert.equal(violent.gun.loaded,1);
});
test("Una ruta sin disparos conserva la semilla de mañana ocultando una reserva",async()=>{
 const g=await session(1);
 g.press("KeyW",48);for(let i=0;i<4;i++)g.press("KeyE");
 g.press("KeyS",37);g.press("KeyE");completeTortilla(g);walkRest(g);bargain(g);
 walkRest(g);
 g.press("KeyW",48);g.press("KeyE");
 g.press("KeyS",37);g.press("KeyE");completeTortilla(g);walkRest(g);bargain(g);
 walkRest(g);
 g.press("KeyA",5);g.press("KeyG"); // bed
 assert.equal(g.state.cache,1);
 walkRest(g);g.press("KeyF");g.press("KeyW",6);g.press("KeyA",23);
 g.press("ControlLeft",1300);
 assert.equal(g.title(),"Pasaron de largo");
 assert.equal(g.state.shots,0);
 assert.equal(g.state.cache,1);
 assert.deepEqual(g.state.encounters,["trade","trade","hide"]);
 console.log("PLAYTEST stealth",g.metrics(),g.title());
});
test("Una ruta mixta puede salvar la casa por la mediación de Luz",async()=>{
 const g=await session(1);
 g.press("KeyW",48);for(let i=0;i<4;i++)g.press("KeyE");
 g.press("KeyS",37);g.press("KeyE");completeTortilla(g);walkRest(g);aimedFight(g);
 assert.equal(g.state.phase,"night");
 walkRest(g);g.press("KeyW",10);g.press("KeyE");completeTortilla(g);
 walkRest(g);bargain(g);
 assert.equal(g.state.phase,"night");
 walkRest(g);
 g.press("KeyW",49);g.player.yaw=Math.PI/2;g.press("KeyE");
 assert.ok(g.state.gifts.includes(3));
 g.player.yaw=0;g.press("KeyS",49);walkRest(g);bargain(g);
 assert.equal(g.title(),"El camino");
 assert.deepEqual(g.state.encounters,["fight","trade","trade"]);
 assert.equal(g.state.shots,1);
 assert.equal(g.state.field,1);
 console.log("PLAYTEST mixed",g.metrics(),g.title());
});

test("Preguntar y guardar el arma cambia la conversación sin gastar maíz ni cartuchos",async()=>{
 const g=await raid(1);
 g.press("KeyW",34);
 for(let n=0;n<250;n++){
   const a=g.actors[0];g.player.yaw=Math.atan2(g.pos.x-a.x,g.pos.z-a.z);g.tick();
   if(g.querySelector("aside").textContent.includes("Preguntar"))break;
 }
 const before=g.visit.grace;
 g.press("KeyH");assert.ok(g.visit.questioned);assert.ok(g.visit.grace>before);
 assert.match(g.querySelector("footer").textContent,/pon[e]? la cuenta|mandaron|hermana/i);
 const grace=g.visit.grace;g.press("KeyQ");assert.ok(g.visit.lowered);assert.ok(g.visit.grace>grace);
 g.press("KeyE");assert.equal(g.state.grain,0);assert.equal(g.gun.loaded,2);
 assert.equal(g.title(),"El camino");
});

test("Explorar consume luz de forma gradual y la pausa detiene el reloj",async()=>{
 const g=await session(2);const initial=g.state.light;g.tick(300);
 assert.equal(g.state.phase,"day");assert.ok(g.state.light<initial&&g.state.light>5);
 g.win.document.exitPointerLock();const before=g.state.light;g.tick(300);
 assert.equal(g.state.light,before);g.querySelector("button").onclick();
 g.press("KeyW",48);const prior=g.state.light;g.press("KeyE",1,false);
 assert.equal(g.state.field,5);assert.ok(prior-g.state.light<.01);
 g.tick(50);assert.equal(g.state.field,4);assert.ok(prior-g.state.light<.1);
});

async function jacintaAfterBrother(){
 const g=await session(5);
 rest(g);g.press("KeyQ");g.tick(186);
 const a=g.actors[0];g.player.yaw=Math.atan2(g.pos.x-a.x,g.pos.z-a.z);
 g.player.pitch=Math.atan2(1.16-g.pos.y,Math.hypot(g.pos.x-a.x,g.pos.z-a.z));
 g.shoot();g.tick(35);g.press("KeyQ");
 assert.equal(g.state.kinOutcome,"dead");
 g.pos.set(.32,1.58,.8);g.player.yaw=0;g.tick();
 assert.match(g.querySelector("aside").textContent,/Decir la verdad/);
 return g;
}
test("Jacinta distingue confesión, mentira y silencio y responde en la puerta",async()=>{
 for(const [key,answer,belief] of [["KeyH","truth","dead"],["KeyV","lie","left"],["KeyG","silence","suspects"]]){
  const g=await jacintaAfterBrother();g.press(key);
  assert.equal(g.state.kinAnswer,answer);assert.equal(g.state.people.jacinta.belief,belief);
  assert.ok(g.state.reply);const count=g.state.events.length;
  g.press(key);assert.equal(g.state.events.length,count);
 }
});
test("Jacinta puede recibir un disparo real, no reaparece ni vuelve a pedir favores",async()=>{
 const g=await session(1);g.press("KeyW",49);g.press("KeyQ");
 const root=g.world.getObjectByName("Jacinta");
 g.player.yaw=Math.atan2(g.pos.x-root.position.x,g.pos.z-root.position.z);
 g.player.pitch=Math.atan2(1.12-g.pos.y,Math.hypot(g.pos.x-root.position.x,g.pos.z-root.position.z));
 g.shoot();
 assert.equal(g.state.people.jacinta.alive,false);
 assert.equal(g.state.shots,1);assert.equal(g.gun.loaded,1);
 assert.ok(g.state.people.tomas.fear>=2);
 g.pos.set(0,1.58,4.1);rest(g);assert.equal(root.visible,false);
});

test("Mentirle a Jacinta no borra el hecho y su regreso permite pedir perdón sin comprar su afecto",async()=>{
 const g=await jacintaAfterBrother();g.press("KeyV");
 rest(g);rest(g);bargain(g);
 assert.equal(g.state.phase,"night");
 rest(g);assert.equal(g.state.day,3);
 const root=g.world.getObjectByName("Jacinta");assert.ok(root.visible);
 g.pos.set(-1,1.58,1.9);g.player.yaw=Math.PI/2;g.tick();
 assert.match(g.querySelector("footer").textContent,/Tomás vio/);
 const resentment=g.state.people.jacinta.resentment;g.press("KeyH");
 assert.match(g.querySelector("footer").textContent,/Déjame sola/);
 assert.equal(g.state.people.jacinta.resentment,resentment);
});

test("Las astillas persisten al día siguiente y reparar cambia el mundo y el saldo",async()=>{
 const g=await session(1);g.pos.set(0,1.58,.8);g.press("KeyE");
 assert.ok(g.state.barricade);
 rest(g);for(let n=0;n<330&&g.state.barricade;n++)g.tick();
 assert.ok(g.state.propertyState.doorDamaged);
 assert.ok(g.world.getObjectByName("Astillas de la puerta").visible);
 // Resolve without duplicating a board, then look at the damaged doorway.
 if(g.state.phase==="raid")bargain(g);
 assert.equal(g.state.phase,"night");rest(g);
 g.pos.set(0,1.58,.8);g.player.yaw=0;g.tick();
 assert.match(g.querySelector("aside").textContent,/reparar/);
 g.press("KeyE");assert.equal(g.state.boards,1);
 assert.ok(!g.world.getObjectByName("Astillas de la puerta").visible);
});

test("El reloj diurno sigue visible sin Tab y desaparece al entrar en conflicto",async()=>{
 const g=await session(1);assert.match(g.querySelector("#daylight").textContent,/Mañana/);
 assert.ok(g.querySelector("header").hidden);
 rest(g);assert.equal(g.querySelector("#daylight").textContent,"");
});

test("Apuntar a Jacinta provoca miedo real y no consume munición",async()=>{
 const g=await session(1);g.press("KeyW",49);g.press("KeyQ");g.player.yaw=Math.PI/2;
 g.win.onmousedown({button:2});g.tick(24);
 assert.ok(g.state.people.jacinta.fear>=2);assert.equal(g.gun.loaded,2);
 g.win.onmouseup({button:2});g.press("KeyQ");g.press("KeyE");
 assert.equal(g.state.gifts.length,0);
});
test("Perdonar a un hermano herido deja una persona viva que puede dar su versión",async()=>{
 const g=await session(1);rest(g);g.press("KeyQ");g.press("KeyW",34);
 for(let n=0;n<250;n++){
  const a=g.actors[0];g.player.yaw=Math.atan2(g.pos.x-a.x,g.pos.z-a.z);g.tick();
  if(g.querySelector("aside").textContent.includes("Preguntar"))break;
 }
 const a=g.actors[0];a.wounded=true;g.visit.fired=true;
 g.press("KeyQ");g.press("KeyH");
 assert.equal(g.state.phase,"night");assert.equal(g.state.kinOutcome,"wounded");
 assert.ok(g.state.people.hermano.alive);
});

test("El arma permanece enfundada al empezar una redada y R no la saca",async()=>{
 const g=await session(1);
 rest(g);assert.equal(g.state.phase,"raid");assert.equal(g.hand.visible,false);
 g.press("KeyR");assert.equal(g.gun.rlPhase,"idle");
 g.shoot();assert.equal(g.gun.loaded,2);
 g.press("KeyQ");assert.ok(g.hand.visible);
 g.press("KeyQ");assert.ok(!g.hand.visible);
});

test("Preparar tortilla en el comal requiere acciones manuales y no admite movimiento durante la masa",async()=>{
 const g=await session(1);g.press("KeyW",48);g.press("KeyE");g.press("KeyS",37);g.press("KeyE");
 assert.equal(g.state.cooking.stage,"press");assert.ok(g.world.getObjectByName("Masa").visible);assert.equal(g.state.ate,false);
 const before=g.pos.clone();g.press("KeyW",30);assert.equal(g.pos.z,before.z);
 completeTortilla(g);assert.equal(g.state.tortillas[0].result,"cooked");assert.ok(g.state.ate);
 assert.ok(!g.world.getObjectByName("Masa").visible);
});

test("Dormir exige acercarse físicamente a la cama y N ya no adelanta la noche",async()=>{
 const g=await session(1);
 g.press("KeyN");assert.equal(g.state.phase,"day");
 g.press("KeyE");assert.equal(g.state.phase,"day");
 g.press("KeyA",5);assert.match(g.querySelector("aside").textContent,/Acostarse/);
 g.press("KeyE");assert.equal(g.state.phase,"raid");
 assert.equal(g.hand.visible,false);
});
test("Tras trabajar, se oye una advertencia y llegan visitantes todavía con luz",async()=>{
 const g=await session(1);
 g.press("KeyW",48);for(let i=0;i<3;i++)g.press("KeyE");
 g.press("KeyS",48);g.state.light=3;g.tick(330);
 assert.match(g.querySelector("#cue").textContent,/disparo/);
 g.tick(270);assert.equal(g.state.phase,"raid");assert.ok(g.state.raidDaylight);
 assert.equal(g.state.hunger,0);assert.ok(g.state.light>2 && g.state.light<3);assert.equal(g.hand.visible,false);
 bargain(g);assert.equal(g.state.phase,"day");assert.equal(g.state.encounters.length,1);
 rest(g);assert.equal(g.state.phase,"night");
});
test("Jacinta busca a Tomás al día siguiente y la mentira puede descubrirse antes del tercer día",async()=>{
 const g=await jacintaAfterBrother();g.press("KeyV");rest(g);
 const j=g.world.getObjectByName("Jacinta"),t=g.world.getObjectByName("Tomas");
 assert.ok(j.visible&&t.visible);const initial=j.position.clone();
 g.tick(40);
 assert.ok(j.position.distanceTo(initial)>.3);g.tick(120);
 assert.ok(g.state.people.jacinta.memories.some(m=>m.event==="testimony"));
 assert.ok(g.world.getObjectByName("Tierra removida y cruz").visible);
 assert.equal(g.state.people.jacinta.belief,"dead");
});
test("El quinqué se acciona cerca de la mesa; fuera de la casa F no lo enciende",async()=>{
 const g=await session(1);
 const lamp=g.world.children.find(o=>o.isPointLight&&o.position.x===-1.57);
 assert.ok(lamp);assert.equal(lamp.visible,false);
 g.press("KeyW",48);g.press("KeyF");assert.equal(lamp.visible,false);
 g.press("KeyS",37);g.press("KeyF");assert.equal(lamp.visible,true);
 g.press("KeyF");assert.equal(lamp.visible,false);
});
test("Una pausa mantiene la masa sin cocinar y desenfundar la abandona una sola vez",async()=>{
 const g=await session(1);g.press("KeyW",48);g.press("KeyE");g.press("KeyS",37);g.press("KeyE");
 for(let i=0;i<3;i++)g.press("KeyE");g.tick(30);
 const elapsed=g.state.cooking.elapsed;
 g.win.document.exitPointerLock();g.tick(200);assert.equal(g.state.cooking.elapsed,elapsed);
 g.querySelector("button").onclick();g.press("KeyQ");assert.ok(g.hand.visible);
 assert.equal(g.state.tortillas.at(-1).result,"abandoned");assert.equal(g.state.cooking,null);
 assert.equal(g.state.grain,0);assert.equal(g.state.meals,0);
});

test("La confirmación de la tortilla no reaparece al amanecer",async()=>{
 const g=await session(1);g.press("KeyW",48);g.press("KeyE");g.press("KeyS",37);g.press("KeyE");completeTortilla(g);
 assert.match(g.querySelector("#cue").textContent,/Tortilla cocida/);
 rest(g);bargain(g);rest(g);
 assert.equal(g.state.day,2);
 assert.doesNotMatch(g.querySelector("#cue").textContent,/Tortilla cocida/);
});


test("Una labor interrumpida no crea maíz; el tiempo transcurrido no se devuelve",async()=>{
 const g=await session(1);g.press("KeyW",48);g.press("KeyE",1,false);
 const before=g.state.light;g.tick(15);g.press("KeyS",2);g.tick(65);
 assert.equal(g.state.work,null);assert.equal(g.state.field,5);assert.equal(g.state.grain,0);
 assert.ok(g.state.light<before);
});
test("El visitante llega aunque el jugador no trabaje ni se acueste",async()=>{
 const g=await session(1);g.tick(3000);
 assert.equal(g.state.phase,"raid");assert.equal(g.state.raidDaylight,true);
 assert.equal(g.state.field,5);assert.ok(g.state.energy<.8);
});

// A complete season through the actual interaction handlers. Station positions
// are set for precision; combat and bargaining use the same route helpers.
test("Sembrar durante la crisis permite volver semanas después y cosechar sólo después de regar",async()=>{
 const g=await session(1);
 const use=(x,z,yaw=0)=>{g.pos.set(x,1.58,z);g.player.yaw=yaw;g.tick();g.press("KeyE");};
 use(0,-3.4);for(let i=0;i<4;i++)g.press("KeyE");
 assert.equal(g.state.grain,5);
 use(3,-2.5);assert.equal(g.state.cropPlots[0].stage,"seed");
 use(0,-6.94);assert.equal(g.state.water,3);
 use(0,2.7);completeTortilla(g);rest(g);aimedFight(g);
 rest(g);use(0,2.7);completeTortilla(g);rest(g);bargain(g);
 rest(g);use(-1,-2.5,Math.PI/2);assert.ok(g.state.gifts.includes(3));
 rest(g);bargain(g);
 assert.equal(g.state.cropChapter,1);assert.equal(g.state.phase,"day");
 assert.equal(g.state.cropPlots[0].stage,"sprout");
 assert.ok(g.plots[0].getObjectByName("Brote de maíz").visible);
 assert.match(g.querySelector("#daylight").textContent,/Dos semanas después/);
 const water=g.state.water;use(3,-2.5);assert.equal(g.state.water,water-1);
 assert.ok(g.state.cropPlots[0].watered);g.press("KeyE");assert.equal(g.state.water,water-1);
 rest(g);assert.equal(g.state.cropChapter,2);
 assert.ok(g.plots[0].getObjectByName("Maíz maduro").visible);
 const grain=g.state.grain;use(3,-2.5);assert.equal(g.state.grain,grain+2);
 g.press("KeyE");assert.equal(g.state.grain,grain+2);
 assert.ok(!g.plots[0].getObjectByName("Maíz maduro").visible);
 rest(g);assert.ok(g.title());assert.equal(g.state.harvested,2);
 console.log("PLAYTEST cultivation",g.metrics(),g.title());
});
