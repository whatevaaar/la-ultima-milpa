import { pressureTick } from "./game/pressure.js";
import { advanceTortilla, finishTortilla, stepTortilla, tortillaPrompt, tortillaResult, COOK_MIN } from "./game/tortilla.js";
import { routineGoal, advanceRoutine } from "./game/routines.js";
import { cropHeading, cropPrompt } from "./game/crops.js";
import { daylightHUD, earlyHint } from "./game/ui.js";
import { breakDoor, registerMark } from "./game/property-state.js";
import { dayCharacter, needsKinAnswer, kinOutcome, harmCharacter, kinRevisit, kinRevisitLine, threatenCharacter, shareTestimony } from "./game/characters.js";
import { daylightLabel, clockLabel, advanceClock, startWork, tickWork } from "./game/clock.js";
import { consumeDaylight, weakness, bodyCue } from "./game/survival.js";
import { createEncounter, conversation, intervene, encounterLine } from "./game/encounter.js";
import { neighborSpeech, nightSpeech, visitorSpeech } from "./game/dialogue.js";
import { makeJacinta } from "./jacinta.js";
import { valley, firmament } from "./valley.js";
import { makeHands, carryMaize } from "./hands.js";
import { figure, pose, greet } from "./figure.js";
import {
  investigate,
  sees,
  remember,
  chooseCover,
  bearing,
  path,
  passage,
} from "./game/search.js";
import { buildWell } from "./well.js";
import { buildProperty } from "./property.js";
import {
  reason,
  nightOffer,
  record,
  season,
  neighbors,
  act,
  settle,
  abandonProperty,
  resolveEncounter,
  beginDayEncounter,
  tributeOptions,
  remaining,
  jacintaWarned,
} from "./game/harvest.js";
import * as M from "three/webgpu";
import { materialFactory } from "./print.js";
import { corn, interior, dryLand } from "./details.js";
import {
  createGun,
  fireRound,
  reloadPose,
  startReload,
  cancelReload,
  updateReload,
  reloadInput,
  isWeaponReady,
  RELOAD_BINDINGS,
} from "./game/reload.js";
import { applyLookDelta, movementSpeed } from "./game/controls.js";
import { breathingSway } from "./game/feel.js";
import { blocked, patrol, advance, offer, randomStream, encounterPlan } from "./game/raid.js";
import { landscape } from "./audio.js";
import { furnish, batchHouse } from "./home.js";
import { T } from "./config/constants.js";
export function createGame(window, backend, effects) {
  const { document, location } = window;
  const $ = (s) => document.querySelector(s),
    button = $("button"),
    menu = $("main"),
    notice = $("aside"),
    voice = $("footer"),
    cue = $("#cue"), reloadPrompt=$("#reload");
  function speak(speaker="",line=""){voice.dataset.speaker=speaker;voice.textContent=line;}
  const fallback = location.hash === "#webgl";
  const renderer = backend ?? new M.WebGPURenderer({ forceWebGL: fallback }),
    world = new M.Scene(),
    camera = new M.PerspectiveCamera(65, 1, 0.012, 100);
  document.body.append(renderer.domElement);
  world.add(camera);
  world.background = new M.Color(0x233455);
  world.fog = new M.FogExp2(0x243554, 0.038);
  const sky = firmament(world);
  const seed =
    Number(
      new URLSearchParams(location.search).get("seed") ??
        crypto.getRandomValues(new Uint32Array(1))[0],
    ) >>> 0;
  const roll = randomStream(seed ^ 317);
  const flash = new M.PointLight(0xffa559, 0, 6);
  camera.add(flash);
  let fx = effects,
    callUntil = -1,
    focus = false,
    foot = 0;
  function resize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(
      Math.min(window.innerWidth, Number($("#quality").value)),
      Math.min(window.innerWidth, Number($("#quality").value)) / camera.aspect,
      false,
    );
  }
  window.onresize = resize;
  resize();
  const material = materialFactory();
  const materials = new Map(),
    cube = new M.BoxGeometry(),
    tube = new M.CylinderGeometry(1, 1, 1, 12);
  function shape(parent, color, x, y, z, w, h, d, geo = cube) {
    if (!materials.has(color)) {
      materials.set(color, material(color));
    }
    const obj = new M.Mesh(geo, materials.get(color));
    obj.position.set(x, y, z);
    obj.scale.set(w, h, d);
    parent.add(obj);
    return obj;
  }
  function group(parent, x, y, z) {
    const o = new M.Group();
    parent.add(o);
    o.position.set(x, y, z);
    return o;
  }
  const wood = 0x80432a,
    adobe = 0xd7a577,
    iron = 0x514747,
    gold = 0xffb736,
    solid = [];
  function wall(...args) {
    const obj = shape(world, ...args);
    solid.push(obj);
    return obj;
  }
  valley({world,shape,wood,tube,material});
  for (const side of [-1, 1]) {
    wall(adobe, side * 2.5, 1.6, 0, 2.8, 3.2, 0.42);
    wall(adobe, side * 4, 1.6, 2.6, 0.25, 3.2, 5.6);
    wall(wood, side * 1.1, 1.4, 0, 0.18, 2.8, 0.55);
    wall(adobe, side * 4.6, 0.65, -5, 5, 1.3, 0.5);
    for (let j = 0; j < 6; j++)
      shape(world, wood, side * 2, 3, j, 4, 0.28, 0.24);
  }

  wall(wood, 0, 2.85, 0, 8, 0.6, 0.55);
  shape(world, wood, 0, 3.2, 2.6, 8, 0.15, 5.5);
  for (let j = 0; j < 6; j++)
    wall(
      j % 2 ? 0x246964 : 0x387975,
      -1.24,
      1.3,
      0.32 + j * 0.32,
      0.12,
      2.6,
      0.31,
    );
  for (const y of [0.36, 2.2]) wall(wood, -1.15, y, 1.12, 0.08, 0.14, 1.85);
  wall(wood, -1.88, 0.46, 2.47, 1.84, 0.92, 0.83);
  const plate = shape(
    world,
    0x87482e,
    -1.15,
    0.95,
    2.47,
    0.18,
    0.018,
    0.18,
    tube,
  );
  // Low clay rim: reads as an empty vessel under both daylight and the quinqué.
  shape(world, 0x9a5839, -1.15, .963, 2.47, .168, .168, .168,
    new M.TorusGeometry(1, .09, 5, 12)).rotation.x = Math.PI / 2;
  const comal=group(world,-1.15,.95,2.47);
  comal.name="Comal";
  shape(comal,0x41352b,0,.025,0,.27,.045,.27,tube);
  const dough=shape(comal,0xe1bc82,0,.06,0,.18,.015,.18,tube);
  dough.name="Masa";
  dough.material=dough.material.clone();dough.visible=false;
  const specks=group(comal,0,.069,0);
  for(let i=0;i<6;i++)shape(specks,0x754522,Math.sin(i*2.4)*.068,0,Math.cos(i*2.4)*.068,.013,.004,.018,tube);
  specks.visible=false;
  const lamp = new M.PointLight(0xff963e, 12, 7);
  lamp.position.set(-1.57, 1.29, 2.28);
  world.add(lamp);
  const flame = shape(world, gold, -1.57, 1.26, 2.28, 0.065, 0.29, 0.065, tube);
  flame.material = new M.MeshBasicMaterial({ color: 0xffeb99 });
  for (const y of [1.08, 1.45])
    shape(world, iron, -1.57, y, 2.28, 0.13, 0.08, 0.13, tube);
  world.add(new M.HemisphereLight(0xffedd7, 0x705377, 0.65));
  const light = new M.DirectionalLight(0xb9dfff, 2);
  light.position.set(5, 6, -8);
  world.add(light);
  renderer.shadowMap.enabled = true;
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  Object.assign(light.shadow.camera, {
    left: -10,
    right: 10,
    bottom: -10,
    top: 10,
    near: 0.15,
    far: 36,
  });
  light.shadow.camera.updateProjectionMatrix();
  light.shadow.normalBias = 0.035;
  light.shadow.bias = -0.0003;

  const moon = shape(
    world,
    0xffffff,
    5,
    6,
    -24,
    1,
    1,
    1,
    new M.SphereGeometry(),
  );
  moon.material = new M.MeshBasicMaterial({ color: 0xfff5d1, fog: false });
  // Broken ridgelines at two depths, shared by day and night.
  for (let j = 0; j < 2; j++) {
    const ridge = new M.Shape();
    ridge.moveTo(-55, -4);
    for (let i = -110; i <= 110; i++) {
      const x = i * 0.5;
      const y =
        3.7 +
        j * 2 +
        Math.sin(x * 0.56 + j) * 1.43 +
        Math.sin(x * 1.27) * 0.59 +
        Math.sin(i * 8.3) * 0.22;
      ridge.lineTo(x, y);
    }
    ridge.lineTo(55, -4);
    ridge.closePath();
    const mountains = new M.Mesh(
      new M.ShapeGeometry(ridge),
      new M.MeshBasicMaterial({
        color: j ? 0x786161 : 0x463c48,
        side: M.DoubleSide,
      }),
    );
    mountains.position.z = -20 - j * 8;
    world.add(mountains);
    for (const quarter of [1, 2, 3]) {
      const range = mountains.clone();
      range.rotation.y = quarter * Math.PI / 2;
      range.position.applyAxisAngle(new M.Vector3(0, 1, 0), range.rotation.y);
      world.add(range);
    }
  }
  moon.position.y = 7.4;
  for (const x of [-1.68, -1.46])
    shape(world, iron, x, 1.22, 2.28, 0.016, 0.48, 0.02);
  shape(world, iron, -1.57, 0.99, 2.28, 0.12, 0.14, 0.12, tube);
  const ears = [];
  // Broken stalks never yield grain. Only the five amber ears can be picked.
  const stalks = new M.InstancedMesh(cube, materials.get(adobe), 105);
  const stem = new M.Object3D();
  world.add(stalks);
  for (let row = -10; row <= 10; row++) {
    const x = row * 1.22;
    for (let k = 0; k < 5; k++) {
      const z = -7 - k * 2.7 + Math.sin(row + k);
      const h = 0.1 + 0.29 * Math.abs(Math.sin(row * 17 + k));
      stem.position.set(x, h / 2, z);
      stem.scale.set(0.045, h, 0.04);
      stem.rotation.z = Math.sin(k + row) * 0.67;
      stem.updateMatrix();
      stalks.setMatrixAt((row + 10) * 5 + k, stem.matrix);
    }
  }
  for (let j = 0; j < 5; j++) {
    ears.push(corn(world, shape, group, j));
  }
  // Empty irrigation channel and weathered fence
  for (let i = -5; i <= 5; i++) {
    const x = i * 2.6;
    shape(world, wood, x, 0.59, -10, 0.1, 1.18, 0.11).rotation.z =
      0.14 * Math.sin(i);
    if (i !== 0)
      shape(world, wood, x + 1.25, 0.73, -10, 2.65, 0.1, 0.07).rotation.z =
        0.07 * Math.sin(i);
  }
  for (let j = 0; j < 3; j++)
    shape(world, 0x4d3023, 3, 0.025, -2 + j * -0.45, 2.4, 0.048, 0.18);
  const hoe = group(world, 3, 0.02, -3);
  shape(hoe, wood, 0, 0.82, 0, 0.06, 1.64, 0.06).rotation.z = 0.18;
  shape(hoe, iron, 0.15, 0.12, 0, 0.35, 0.18, 0.12);
  const gun = createGun(),
    hand = group(camera, 0.16, -0.14, -0.34),
    drum = group(hand, 0, 0, 0);
  gun.chambers.fill(false, 2);
  gun.loaded = 2;
  gun.reserve = 2;
  shape(hand, wood, 0, -0.083, 0.045, 0.055, 0.16, 0.068).rotation.x = -0.28;
  shape(hand, iron, 0, 0.038, -0.125, 0.024, 0.19, 0.024, tube).rotation.x =
    Math.PI / 2;
  shape(hand, iron, 0, 0.063, -0.198, 0.008, 0.016, 0.014);
  shape(hand, iron, 0, 0.01, 0.059, 0.046, 0.084, 0.021);
  shape(drum, iron, 0, 0, 0, 0.049, 0.09, 0.049, tube).rotation.x = Math.PI / 2;
  const rounds = gun.chambers.map((_, i) =>
    shape(
      drum,
      gold,
      0.03 * Math.sin((i * Math.PI) / 3),
      0.03 * Math.cos((i * Math.PI) / 3),
      0.047,
      0.011,
      0.006,
      0.011,
      tube,
    ),
  );
  rounds.forEach((o) => (o.rotation.x = Math.PI / 2));
  const photo=furnish({ world, shape, wall, tube, wood, iron, group });
  const barricade=group(world,0,0,.03);
  barricade.name="Tablas de la puerta";
  const shield=shape(barricade,0x825539,0,1.03,0,2.05,1.94,.13);
  for(let j=0;j<5;j++)shape(barricade,j%2?0x996244:0x70462c,0,.22+j*.39,.08,2.09,.36,.07);
  for(const sign of [-1,1])shape(barricade,wood,0,1.03,.14,.13,2.6,.06).rotation.z=.69*sign;
  barricade.visible=false;
  const debris=group(world,0,0,.47);debris.name="Astillas de la puerta";
  for(let i=0;i<5;i++){const piece=shape(debris,i%2?0x825539:0x70462c,(i-2)*.31,.045+i*.013,.04*i, .14,.085,.44+i*.09);piece.rotation.y=.63+i*.41;}
  debris.visible=false;

  interior({ world, shape, tube, wood, iron, hand, drum });
  dryLand({ world, shape, wood });
  const showWell = buildWell({ world, shape, wall, tube, wood, iron });
  const property = buildProperty({ world, group, shape, tube, wood, iron, gold });
  const plots = property.plots;
  const jacinta = makeJacinta(world);
  const memorial=group(world,-4.7,0,-3.4);memorial.name="Tierra removida y cruz";
  shape(memorial,0x5b4631,0,.035,0,.56,.08,.86,tube);
  shape(memorial,wood,0,.45,-.27,.065,.86,.065);
  shape(memorial,wood,0,.65,-.27,.4,.065,.065);
  memorial.visible=false;
  let sceneKey="",socialLineUntil=-1;
  const carry = carryMaize(camera);
  const actors = patrol(seed,2);
  const neighbors3D = [null, null, figure(world,"Tomas"), figure(world,"Luz")];
  let guest;
  const cast=[["Hermano","Vigía"],["Cobrador","Vigía"],["Camino","Acequia"]]
    .map(names=>names.map(name=>{const model=figure(world,name);model.body.visible=false;return model;}));
  for(const [i,a] of actors.entries())Object.assign(a,cast[0][i]);
  const keys = new Set(),
    player = { yaw: 0, pitch: -0.065 },
    pos = camera.position,
    ray = new M.Raycaster();
  pos.set(0, 1.58, 4.1);
  batchHouse(
    M,
    world,
    cube,
    new Set([...ears, ...plots, ...showWell.cans, plate, flame, moon]),
  );
  world.traverse((o) => {
    if (!o.isMesh || o === moon || o === flame) return;
    o.receiveShadow = true;
    o.castShadow = o.position.y > 0 || o.isInstancedMesh;
  });
  camera.traverse((o) => {
    o.castShadow = false;
    o.receiveShadow = false;
  });
  world.updateMatrixWorld(true);
  const boxes = solid.map((o) =>
    new M.Box3().setFromObject(o).expandByScalar(0.23),
  );
  const shieldBox=new M.Box3().setFromObject(shield).expandByScalar(.23);
  function updateBarricade(){
    barricade.visible=state.barricade;
    debris.visible=state.propertyState.doorDamaged;
    const i=solid.indexOf(shield);
    if(state.barricade && i<0){solid.push(shield);boxes.push(shieldBox);}
    if(!state.barricade && i>=0){solid.splice(i,1);boxes.splice(boxes.indexOf(shieldBox),1);}
  }
  let active = false,
    ended = false,
    time = 0,
    kick = 0,
    side = 0,
    hp = 2,
    audio,
    phase = 0,
    effort = 0,
    drawn = false,
    aimThreat = 0;
  const state = season(seed);
  let alarmUntil = -1, doorUntil=-1;
  for (const a of actors) {
    a.glow = new M.PointLight(0xffa65b, 0, 5);
    world.add(a.glow);
  }
  const visit = createEncounter();
  let call = "",
    finalDelay = 0,
    contact = false;
  let encounterDay = 0;
  function beginEncounter() {
    encounterDay = state.day;
    Object.assign(visit,createEncounter());
    finalDelay=0; contact=false; callUntil=-1; aimThreat=0;
    const plan=encounterPlan(state,seed);visit.maxGrace=plan.grace;
    const route=patrol(plan.routeSeed,2);
    for(const [i,a] of actors.entries()){
      a.body.visible=false;
      Object.assign(a,route[i],cast[state.day-1][i],{collapse:0,aim:0,seen:null,watchDoor:false,fallSide:1,stagger:0,wounded:false});
      a.dead = i>=plan.count;
      a.absent = a.dead;
    }
  }
  function rustle(kind) {
    if (state.phase !== "raid") return;
    const listeners = investigate(actors, boxes, [pos.x, pos.z], kind);
    const speaker = listeners.find(a => !a.seen);
    if (!speaker || time < callUntil) return;
    const place = speaker.z < 0 ? "Patio" : speaker.z > 5 ? "Atrás" : "Casa";
    const line = listeners.some(a => a.mode === "guard")
      ? pos.z > 5.5 ? "Cuida el frente." : "Tápale la salida de atrás."
      : kind === "drum" ? "Oí el fierro." : kind === "shot" ? "De allá vino." : "Ahí va.";
    call = "HOMBRE · " + place + " — " + line;
    callUntil = time + 1.9;
  }
  let ammoUntil = 0, mealUntil=-1, priorCookingView=null, lastSizzle=-1, lampManual=null;
  function cookFeedback(result){
    if(!result)return;
    if(["cooked","raw","burnt","abandoned"].includes(result)){
      mealUntil=time+4;property.update(state);dough.visible=false;specks.visible=false;
      if(priorCookingView){Object.assign(player,priorCookingView);priorCookingView=null;}
      fx.layer(result==="burnt"?1800:560,0,.2,.35);
    }else fx.layer(result==="flip"?1100:750,-.2,.17,.13);
  }
  function cookingFrame(dt){
    if(state.cooking){
      if(advanceTortilla(state,dt))cookFeedback("burnt");
      else {
        const c=state.cooking;
        if(c.stage!=="press"&&time-lastSizzle>.65){lastSizzle=time;fx.layer(2800,-.2,.045,.38);}
        dough.visible=true;
        const scale=c.stage==="press"?.10+c.presses*.032:.196;
        dough.scale.set(scale,c.stage==="press"?.04-c.presses*.009:.012,scale);
        dough.material.color.set(c.elapsed>3.2?0x9a5b2f:c.elapsed>=COOK_MIN?0xc89252:0xe9d0a1);
        specks.visible=c.stage!=="press"&&c.elapsed>=COOK_MIN;
        notice.textContent=tortillaPrompt(c);
        notice.dataset.mode="cooking";
      }
    }
    if(!state.cooking&&time<mealUntil)cue.textContent=tortillaResult(state.tortillas.at(-1)?.result);
  }
  const status = $("header");
  const neighbor = () => neighbors[state.day - 1];
  const gave = () => state.gifts.includes(state.day);
  function syncScene() {
    const day = state.phase === "day",
      socialDay=day&&!state.cropChapter,
      raid = state.phase === "raid", litDay=day||state.raidDaylight;
    if (raid && encounterDay !== state.day) beginEncounter();
    sky(litDay,state.light);
    world.background.set(litDay ? 0xf4be79 : 0x233455);
    world.fog.color.set(litDay ? 0xe59962 : 0x243554);
    light.color.set(litDay ? 0xffdc9c : 0xb9dfff);
    light.intensity = litDay ? 3 : 2;
    light.position.set(litDay ? -6 : 4, litDay ? 5 : 7, litDay ? -9 : -10);
    moon.visible = !litDay;
    lamp.visible = flame.visible = lampManual??!litDay;
    hand.visible = drawn;
    if(!day) carry(state,1,0,0,0);
    const grieving=socialDay&&state.day===2&&state.people.jacinta.alive&&["dead","wounded"].includes(state.kinOutcome);
    const key=state.day+":"+state.phase+":"+state.cropChapter;
    const sameScene=key===sceneKey;
    sceneKey=key;
    if(!sameScene){socialLineUntil=-1;mealUntil=-1;}
    const oldJacinta=jacinta.root.visible?jacinta.root.position.clone():null;
    memorial.visible=state.kinOutcome==="dead"&&(state.people.jacinta.belief==="dead"||state.day>=3);
    const caller =
      state.phase === "night" && state.night !== "quiet" && !state.reply;
    jacinta.show(
      socialDay && (state.day === 1 || grieving) && state.people.jacinta.alive,
      state.phase === "night" && state.night === "water" && state.people.jacinta.alive,
      Boolean(state.reply),
      time,
    );
    if(socialDay && kinRevisit(state)){jacinta.show(true,false,false,time);jacinta.root.position.set(-2.8,0,1.9);}
    if(grieving)jacinta.root.position.set(-4.5,0,-3.4);
    if(sameScene&&oldJacinta&&jacinta.root.visible)jacinta.root.position.copy(oldJacinta);
    guest = socialDay && state.people[dayCharacter(state.day)].alive ? neighbors3D[state.day] :
      caller && state.night === "watch" && state.people.tomas.alive ? neighbors3D[2] : null;
    for(const person of neighbors3D.slice(2)){
      person.body.visible=person===guest;
      if(!person.body.visible) continue;
      if(!sameScene)person.body.position.set(day?-2.8:.32,0,day?-2.5:-1.35);
      if(!person.initialized || person.day!==day){
        person.body.rotation.y=day?1.1:0;
        person.initialized=true;
        person.day=day;
      }
    }
    showWell.update(state);
    property.update(state);
    photo.visible=!state.photoTaken;
    updateBarricade();
    for (const a of actors) {
      a.body.visible = a.weapon.visible = raid && !a.absent;
      if (raid) {
        a.body.position.set(a.x, 0, a.z);
        a.body.rotation.y=a.yaw;
      }
    }
    ears.forEach((ear, i) => (ear.visible = i < state.field));
    ammoUntil = time + 2;
    cue.textContent="";
    status.textContent = [
      day
        ? "Día " + state.day + " · " + daylightLabel(state.light) + " · " + clockLabel(state.light) + " de luz"
        : "Noche " + state.day,
      "Maíz " + state.grain,
      "Agua " + state.water,
      "Siembra " + state.seeds,
      state.nourished ? "Ya comiste" : "Ayunos " + state.hunger,
      "Fuerzas " + Math.round(state.energy*100) + "%",
    ].join("\n");
  }
  function lookingAt(x, z) {
    const dx = x - pos.x,
      dz = z - pos.z;
    const distance = Math.hypot(dx, dz);
    return (
      distance < 3.1 &&
      -Math.sin(player.yaw) * dx - Math.cos(player.yaw) * dz > distance * 0.9
    );
  }
  function atBed(){return Math.hypot(pos.x+1.85,pos.z-4.12)<1.45;}
  function station() {
    if (state.phase === "night") {
      if(needsKinAnswer(state) && Math.hypot(pos.x-.32,pos.z+1.35)<2.8)return ["kin","H · Decir la verdad\nV · Mentir\nG · Callar"];
      if (nightOffer(state) && Math.hypot(pos.x - 0.32, pos.z + 1.35) < 2.8) {
        if (state.night === "water" && !state.water)
          return ["", "No queda agua"];
        return ["answer", "E · " + nightOffer(state)];
      }
      return atBed() ? ["wake","E · Dormir hasta el alba"] : ["",""];
    }
    if(!state.cropChapter && kinRevisit(state) && lookingAt(jacinta.root.position.x,jacinta.root.position.z))return ["revisit",state.people.jacinta.memories.some(m=>m.event==="apology")?"":"H · Pedir perdón"];
    if (pos.z > 0) {
      if((Math.hypot(pos.x,pos.z-.6)<1.3 || state.barricade && pos.z<2.9) && lookingAt(0,0))
        return state.barricade?["unbar","E · Quitar las tablas"]:state.propertyState.doorDamaged?["repair","E · Recuperar tablas y reparar"]:["bar","E · Atrancar la puerta"];
      if(!state.photoTaken && lookingAt(-2.5,5.15))return ["photo","E · Guardar la fotografía"];
      if(state.ammoGift && Math.hypot(pos.x-1.45,pos.z-1.76)<1.6)return ["claim","E · Recoger los dos cartuchos"];
      if (Math.hypot(pos.x - 2.55, pos.z - 5.35) < 1.68)
        return ["alarm", "E · Colgar latas en la salida trasera"];
      if(atBed()){
        const cacheAction=state.cache?"recover":"hide";
        const cacheLabel=state.cache?"Recuperar maíz oculto":"Ocultar mazorca bajo la cama";
        const available=reason(state,cacheAction);
        return ["sleep",(state.cropChapter===1?"E · Dejar pasar la temporada":state.cropChapter===2?"E · Terminar la cosecha":"E · Acostarse")+(available?"":"\nG · "+cacheLabel)];
      }
      if (Math.hypot(pos.x + 1.15, pos.z - 2.47) < 1.65)
        return [
          "eat",
          state.nourished
            ? "Ya comiste hoy"
            : "E · Preparar tortilla · −1 maíz y agua",
        ];
      return ["",""];
    }
    if (Math.hypot(pos.x, pos.z + 6.94) < 1.67)
      return [
        "draw",
        "E · Sacar " +
          Math.min(2, state.well, 3 - state.water) +
          " de agua · En el pozo " +
          state.well,
      ];
    const neighborPos=state.day===1?jacinta.root.position:guest?.body.position??{x:-2.8,z:-2.5};
    if (!state.cropChapter && neighborPos && state.people[dayCharacter(state.day)].alive && (
      lookingAt(neighborPos.x,neighborPos.z) ||
      (pos.x < -1.45 && Math.hypot(pos.x-neighborPos.x,pos.z-neighborPos.z)<1.8)
    ))
      return [
        "give",
        gave()
          ? neighbor() + " ya recibió su parte"
          : "E · Compartir con " + neighbor() + "  −1",
      ];
    if (
      lookingAt(3, -2.5) ||
      (pos.x > 1.45 && Math.hypot(pos.x - 3, pos.z + 2.5) < 1.85)
    )
      return cropPrompt(state);
    if (Math.hypot(pos.x, pos.z + 3.4) < 2.05)
      return [
        "pick",
        state.field
          ? "E · Cortar una mazorca  ·  Quedan " + state.field
          : "Sólo queda rastrojo",
      ];
    return ["",""];
  }
  function dayFrame(dt) {
    const [action,label]=station();
    notice.dataset.mode="";
    carry(state,dt,effort,time,Number(action==="give"));
    notice.textContent=reason(state,action)||label;
    speak();
    if(state.phase==="night"){
      const speech=nightSpeech(state);
      if(speech)speak(speech.speaker,speech.line);
    }else if(action==="revisit"){speak("Jacinta",kinRevisitLine(state));}else if(action==="give"){
      const speech=neighborSpeech(state);
      speak(speech.speaker,speech.line);
      if(!gave()&&!state.declined.includes(state.day))notice.textContent+="\nV · No tengo";
    }
    cue.textContent=state.phase==="day" && state.light===0?"Sin luz para labores · descansa en la cama":(state.cropChapter&&time<10?(state.cropChapter===1?"Riega los brotes antes de dejar pasar la temporada":"Cosecha lo que sobrevivió"):earlyHint(state,time,action)||bodyCue(state));
  }
  function interact(code) {
    const action =
      station()[0]==="revisit" && code==="KeyH" ? "apology" :
      station()[0]==="kin" && ["KeyH","KeyV","KeyG"].includes(code) ? ({KeyH:"truth",KeyV:"lie",KeyG:"silence"})[code] :
      code === "KeyG" && state.phase==="day" && atBed() ? (state.cache?"recover":"hide") : code === "KeyE"
          ? station()[0]
          : code==="KeyV" && state.phase==="day" && station()[0]==="give" ? "decline" : "";
    if(action==="sleep"){state.resting=true;return;}
    if(state.phase==="day" && !reason(state,action) && startWork(state,action))return;
    commitAction(action);
  }
  function commitAction(action) {
    const wasResting=state.resting;
    if (!act(state, action)) return;
    if(action==="eat"){lastSizzle=time;priorCookingView={...player};player.yaw=Math.atan2(pos.x+1.15,pos.z-2.47);player.pitch=-.6;dough.visible=true;}
    if (action === "draw") fx.layer(1650, 0, 0.24, 0.78);
    else if (action === "sleep" && state.night && state.night !== "quiet")
      fx.layer(275, -0.28, 0.66, 0.37);
    else sound(action === "pick" ? 265 : 150);
    if (action === "give" && state.day === 1) jacinta.give(time);
    if (action === "claim") gun.reserve += 2;
    if(state.phase==="finished")return finishAfterDays("La última milpa","Al alba quedó lo que pudiste salvar.");
    if (state.phase === "lost")
      return finish("El hambre", "Al tercer día ya no pudiste levantarte.");
    if (action === "sleep" || action === "wake") {
      callUntil = -1;alarmUntil=doorUntil=-1;
      if(action==="wake"||wasResting){pos.set(0, 1.58, 4.1);player.pitch=-.065;player.yaw=0;}
      time = 0;
    }
    syncScene();
  }
  syncScene();
  ammoUntil = -1;
  function sound(hz, duration = 0.12, power = 0.07) {
    if (!audio) return;
    const osc = audio.createOscillator(),
      gain = audio.createGain(),
      now = audio.currentTime;
    osc.type = "sawtooth";
    osc.frequency.value = hz;
    osc.frequency.exponentialRampToValueAtTime(32, now + duration);
    gain.gain.value = power;
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain).connect(fx.out);
    osc.start();
    osc.stop(now + duration);
  }
  function eventSound(e) {
    if (e === "opened" || e === "closing" || e === "roundLoaded")
      fx.layer(e === "closing" ? 1250 : 3400, -0.25, 0.19, 0.17);
    else if (e === "fired") sound(180, 0.22, 0.18);
    else sound(e === "stepRejected" ? 90 : 480, 0.085);
  }
  function finish(title, line) {
    ended = true;
    active = false;
    document.exitPointerLock();
    menu.hidden = false;
    $("#settings").hidden = true;
    $("#controls").hidden = true;
    $("h1").textContent = title;
    $("p").textContent = line;
    $("small").textContent = "LA ÚLTIMA MILPA　 /　 DÍA " + state.day;
    $("p:last-of-type").textContent = record(state);
    ears.forEach((ear, i) => (ear.visible = i < state.field));
    property.update(state);
    button.textContent = "VOLVER AL PRIMER DÍA";
    speak();
    notice.textContent = "";
    cue.textContent="";
  }
  function enter() {
    if (ended) return location.reload();
    if (!fx) {
      audio = new window.AudioContext();
      fx = landscape(audio);
    }
    audio?.resume();
    resize();
    document.body.requestPointerLock();
  }
  let firstMotion = false;
  document.onpointerlockchange = () => {
    firstMotion = true;
    active = !!document.pointerLockElement;
    keys.clear();
    focus = false;
    if (!active) audio?.suspend();
    menu.hidden = active;
    $("#settings").hidden = ended;
    if (!active && !ended) button.textContent = "VOLVER";
  };
  document.onpointerlockerror = () =>
    (button.textContent = "INTENTA DE NUEVO EN PANTALLA COMPLETA");
  window.onmousemove = (e) => {
    if (!active) return;
    // Some browsers send the jump from the play button to the locked cursor.
    if (firstMotion) {
      firstMotion = false;
      if (Math.hypot(e.movementX, e.movementY) > 90) return;
    }
    if (active && !state.cooking)
      applyLookDelta(
        player,
        gun,
        e.movementX,
        e.movementY,
        Number($("#sense").value) * (focus ? 0.55 : 1),
      );
  };
  window.onkeyup = (e) => keys.delete(e.code);
  window.onkeydown = (e) => {
    if (active && e.code === "Tab") e.preventDefault?.();
    if (!active || e.repeat) return;
    keys.add(e.code);
    if(state.work || state.resting){
      if(["KeyQ","KeyW","KeyA","KeyS","KeyD"].includes(e.code)){state.work=null;state.resting=false;}
      else return;
    }
    if(state.cooking){
      if(e.code==="KeyE"){cookFeedback(stepTortilla(state));return;}
      if(e.code==="KeyQ"){finishTortilla(state,"abandoned");cookFeedback("abandoned");}
      else return;
    }
    if(e.code==="KeyF"){
      if(Math.hypot(pos.x-lamp.position.x,pos.z-lamp.position.z)<3 && pos.z>0){
        lampManual=lamp.visible=flame.visible=!lamp.visible;
        fx.layer(lamp.visible?2800:520,-.38,.12,.36);
      }
      return;
    }
    if (e.code === "KeyQ" && isWeaponReady(gun)) {
      drawn=!drawn;focus=false;hand.visible=drawn;ammoUntil=time+2;
      if(state.phase==="raid" && !drawn) encounterAction("lower");
      fx.layer(drawn?470:680,0,.13,.18);
      return;
    }
    if ((e.code==="KeyR" || RELOAD_BINDINGS.mobile[e.code]) && !drawn) return;
    if (state.phase !== "raid" && !(drawn && (e.code==="KeyR" || RELOAD_BINDINGS.mobile[e.code]))) {
      if(drawn && ["KeyE","KeyH","KeyV","KeyG"].includes(e.code))return;
      return interact(e.code);
    }
    if(e.code==="KeyH"){encounterAction(visit.fired?"mercy":"ask");return;}
    if (["KeyE","KeyG","KeyV"].includes(e.code) && canBargain()) {
      if(e.code==="KeyV"){visit.threatened=true;return;}
      const choice=e.code==="KeyG"?"field":tributeOptions(state).find(c=>c!=="field");
      const line = choice ? settle(state,choice) : "";
      if (line) endEncounter("trade", "El camino", line);
      return;
    }
    if (e.code === "KeyR") {
      const handle = isWeaponReady(gun) ? startReload : cancelReload;
      if (handle(gun, eventSound)) rustle("drum");
    }
    const direction = RELOAD_BINDINGS.mobile[e.code];
    if (direction) reloadInput(gun, direction, eventSound);
  };
  function aim() {
    camera.rotation.set(player.pitch + kick, player.yaw + side, 0, "YXZ");
    camera.updateMatrixWorld();
    const b = breathingSway(phase, Math.min(1,effort+weakness(state)*.55), 1 - hp / 2),
      f = camera.projectionMatrix.elements[5];
    const x = (Math.tan(b.yaw) * f) / camera.aspect,
      y = Math.tan(b.pitch) * f;
    $("i").style.transform =
      "translate(" +
      (x * window.innerWidth) / 2 +
      "px," +
      (-y * window.innerHeight) / 2 +
      "px)";
    ray.setFromCamera({ x, y }, camera);
  }
  window.onmouseup = (e) => {
    if (e.button === 2) focus = false;
  };
  window.oncontextmenu = (e) => e.preventDefault();
  window.onmousedown = (e) => {
    if (!active || !drawn || !["day","raid","night"].includes(state.phase)) return;
    if (finalDelay > 0) return;
    if (e.button === 2) {
      if (!isWeaponReady(gun)) cancelReload(gun, eventSound);
      else focus = true;
      return;
    }
    if (e.button !== 0 || fireRound(gun, eventSound) !== "fired") return;
    if(state.phase!=="raid" && shootCivilian())return;
    if(state.phase==="night"){state.shots++;blast(0);return;}
    if(state.phase==="day"){
      if(state.encounters.length>=state.day){state.shots++;blast(0);aim();const hit=ray.intersectObjects(solid)[0];if(hit)markImpact(hit);return;}
      if(!beginDayEncounter(state))return;
      time=0;syncScene();
    }
    if(state.phase!=="raid")return;
    state.shots++;
    aim();
    visit.fired = true;
    ammoUntil=time+2;

    blast(0);
    const live = actors.filter((a) => !a.dead);
    const hit = ray
      .intersectObjects([...solid, ...live.map((a) => a.body)])
      .find(({ object }) => solid.includes(object) || object.visible);
    kick += T.RECOIL_PITCH;
    side += (roll() * 2 - 1) * T.RECOIL_YAW;
    const target = live.find(
      (a) =>
        hit &&
        a.body.getObjectById(hit.object.id),
    );
    if (target) {
      const localHit = target.body.worldToLocal(hit.point.clone());
      target.fallSide = localHit.x < 0 ? 1 : -1;
      if(localHit.y<.67 && !target.wounded){
        target.wounded=true;target.stagger=.8;target.cue.active=false;
      }else target.dead = true;
      if(target.dead && state.day===1 && target===actors[0]){state.killedKin=true;kinOutcome(state,"dead");}
      if (target.dead && live.length === 1) finalDelay = 0.65;
      else
        for (const a of live)
          if (!a.dead) {
            a.delay = 0;
            a.alert = 4;
          }
    }
    if(hit && !target) markImpact(hit);
    rustle("shot");
  };
  function civilians(){return [{id:"jacinta",body:jacinta.root},...(guest?[{id:state.phase==="night"?"tomas":dayCharacter(state.day),body:guest.body}]:[])].filter(p=>p.body.visible&&state.people[p.id].alive);}
  let civilThreat=0,civilThreatId="";
  function civilianThreat(dt){
    const target=focus&&drawn&&civilians().find(p=>lookingAt(p.body.position.x,p.body.position.z)&&passage(boxes,[pos.x,pos.z],[p.body.position.x,p.body.position.z]));
    if(target?.id!==civilThreatId){civilThreat=0;civilThreatId=target?.id??"";}
    civilThreat=target?civilThreat+dt:0;
    if(target && civilThreat>.6)threatenCharacter(state,target.id);
  }
  function shootCivilian(){
    aim();const people=civilians();
    const hit=ray.intersectObjects([...solid,...people.map(p=>p.body)]).find(h=>solid.includes(h.object)||h.object.visible);
    const target=people.find(p=>hit&&p.body.getObjectById(hit.object.id));
    if(!target)return false;
    harmCharacter(state,target.id);state.shots++;state.violence++;blast(0);
    target.body.rotation.x=-Math.PI/2;target.body.position.y=.1;
    if(state.phase==="night"){state.reply="";state.night="quiet";}
    return true;
  }
  const marks=[];
  const chipMaterial=new M.MeshBasicMaterial({color:0x3c3025});
  function markImpact(hit){
    const mark=new M.Mesh(new M.CircleGeometry(.045,7),chipMaterial);
    const normal=hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
    mark.position.copy(hit.point).addScaledVector(normal,.012);
    mark.quaternion.setFromUnitVectors(new M.Vector3(0,0,1),normal);
    world.add(mark);marks.push(mark);registerMark(state);
    if(marks.length>32){const old=marks.shift();world.remove(old);old.geometry.dispose();}
    fx.layer(2200,0,.22,.1);
  }
  function walk(dt) {
    const delta = new M.Vector3(
      +keys.has("KeyD") - keys.has("KeyA"),
      0,
      +keys.has("KeyS") - keys.has("KeyW"),
    );
    const sprint = keys.has("ShiftLeft") && !focus && weakness(state)<.7 && !keys.has("ControlLeft");
    effort += (delta.lengthSq() ? 1 - effort : -effort) * dt * 4;
    delta
      .normalize()
      .applyAxisAngle(new M.Vector3(0, 1, 0), player.yaw)
      .multiplyScalar(
        dt *
          movementSpeed(
            gun,
            "mobile",
            sprint,
          ) *
          (keys.has("ControlLeft") ? 0.45 : focus ? 0.62 : 1) * (hp===1?.76:1)*(1-.22*Math.max(0,(weakness(state)-.25)/.75)),
      );
    for (const axis of ["x", "z"]) {
      const old = pos[axis];
      pos[axis] += delta[axis];
      if (
        Math.abs(pos.x) > 6 ||
        pos.z < -8 ||
        pos.z > (state.phase === "raid" ? 8 : 5) ||
        (guest && Math.hypot(pos.x-guest.body.position.x,pos.z-guest.body.position.z)<.61) ||
        (jacinta.root.visible && Math.hypot(pos.x-jacinta.root.position.x,pos.z-jacinta.root.position.z)<.61) ||
        (state.phase==="raid" && actors.some(a=>!a.dead && Math.hypot(a.x-pos.x,a.z-pos.z)<(visit.fired||visit.threatened||visit.called&&visit.grace<=0?.8:1.5))) ||
        boxes.some((box) => blocked(box, pos))
      )
        pos[axis] = old;
      foot += Math.abs(pos[axis] - old);
      if (foot > 1.55) {
        foot = 0;
        fx.layer(pos.z > 0 ? 370 : 750, 0, 0.16, 0.17);
        if (sprint) rustle("run");
      }
    }
  }
  function nearbyVisitors(){return actors.filter(a=>!a.dead && Math.hypot(a.x-pos.x,a.z-pos.z)<3.5 && lookingAt(a.x,a.z) && passage(boxes,[pos.x,pos.z],[a.x,a.z]));}
  function encounterAction(action){
    const live=actors.filter(a=>!a.dead), near=nearbyVisitors();
    const result=intervene(visit,action,{near:near.length>0,drawn,wounded:near.some(a=>a.wounded),alone:live.length===1});
    if(result==="mercy"){if(state.day===1)kinOutcome(state,"wounded");endEncounter("mercy","Se fue vivo","Se sujetó la herida y se perdió por la cuesta.");}
  }
  function canBargain(){
    if(!visit.called || visit.fired || visit.threatened || visit.grace<=0 || focus || !isWeaponReady(gun))return false;
    return actors.some(a=>!a.dead && Math.hypot(a.x-pos.x,a.z-pos.z)<3.5 &&
      lookingAt(a.x,a.z) && passage(boxes,[pos.x,pos.z],[a.x,a.z]));
  }
  function finishAfterDays(title,line){
    if(state.cropChapter===2&&state.harvested)return finish("La nueva cosecha","Volviste a cortar maíz. La tierra todavía da algo.");
    if(state.cropChapter===2&&!remaining(state))return finish("La tierra seca","La sequía no dejó nada para mañana.");
    if(state.meals<2)finish("Sin fuerzas","Sobreviviste a los hombres, pero ya no puedes sostener la casa.");
    else if(!remaining(state))finish("La tierra vacía","Comiste y sobreviviste. No queda nada para mañana.");
    else finish(title,line);
  }
  function endEncounter(outcome,title,line){
    if (!resolveEncounter(state,outcome)) return;
    if(state.phase==="finished"){
      finishAfterDays(title,line);
      return;
    }
    if(state.phase==="day"){focus=false;if(state.cropChapter){time=0;pos.set(0,1.58,4.1);player.yaw=0;player.pitch=-.065;}syncScene();return;}
    pos.set(0,1.58,4.1);player.yaw=0;player.pitch=-.065;
    focus=false;time=0;finalDelay=0;
    syncScene();
  }
  function threat(dt) {
    if (finalDelay > 0) {
      for (const a of actors) pose(a, dt, 0);
      finalDelay -= dt;
      if (finalDelay <= 0)
        endEncounter("fight",
          "El silencio",
          state.killedKin
            ? "Jacinta no volvió a pedirte nada."
            : "Al alba nadie se atrevió a venir.",
        );
      return;
    }
    if (pos.z > 7.4) {
      abandonProperty(state);
      state.abandoned=true;
      return finish(
        "Por la acequia",
        visit.fired
          ? "Dejaste la casa entre los disparos."
          : "Te fuiste sin encender otra luz. La casa quedó sola.",
      );
    }
    const threatening=focus && actors.some(a=>!a.dead && lookingAt(a.x,a.z));
    aimThreat=threatening?aimThreat+dt:0;
    if(aimThreat>.6)visit.threatened=true;
    const { hostile, hidden } = conversation(
      visit,
      actors,
      dt,
      jacintaWarned(state),
      contact,
      pos,
    );
    let detected = false;
    let aiming = false,
      behind = false;
    for (const a of actors) {
      a.glow.intensity *= Math.exp(-dt * 22);
      if (a.dead) {
        if(!a.absent)pose(a, dt, 0);
        continue;
      }
      if(state.barricade && Math.abs(a.x)<1.4 && a.z<-.3 && a.z> -1.5){
        breakDoor(state);updateBarricade();
        a.delay=2.5;doorUntil=time+2.5;
        fx.layer(450,0,.75,.45);
      }
      const before = [a.x, a.z];
      const origin = new M.Vector3(a.x, 1.55, a.z);
      const dir = pos.clone().sub(origin),
        distance = dir.length();
      ray.set(origin, dir.normalize());
      const clear =
        (ray.intersectObjects(solid)[0]?.distance ?? Infinity) > distance;
      const lit =
        state.raidDaylight || lamp.visible && pos.z > 0 && pos.z < 5.5 && Math.abs(pos.x) < 4;
      const visible = sees(a, pos, clear, lit);
      detected ||= visible || a.alert > 0;
      if (a.mode !== "cover") {
        if (visible) {
          a.seen = [pos.x, pos.z];
          a.inspect = 0;
        } else if (a.seen) {
          remember(a, a.seen, boxes, "search");
          a.seen = null;
        }
      }
      const wasFollowing = a.trail.length;
      const hold=clear && distance < (hostile ? .9 : 2.15);
      const action = advance(a, dt, { visible, hostile, lit, hold });
      if (wasFollowing && !a.trail.length) {
        const resume = path(boxes, [a.x, a.z], a.route[a.index]);
        if (resume.length > 1) {
          a.trail = resume.slice(0, -1);
          a.mode = "return";
        }
      }
      if (action === "fire") {
        const cover = chooseCover(a, boxes, ([x, z]) => {
          const eye = new M.Vector3(x, 1.5, z);
          const line = pos.clone().sub(eye);
          ray.set(eye, line.clone().normalize());
          return (
            (ray.intersectObjects(solid)[0]?.distance ?? Infinity) >
            line.length()
          );
        });
        if (cover) remember(a, cover, boxes, "cover");
      }
      if (
        state.alarm &&
        Math.abs(a.x - 2.55) < 0.8 &&
        Math.abs(a.z - 5.35) < 0.35
      ) {
        state.alarm = false;
        showWell.update(state);
        alarmUntil = time + 2.3;
        a.delay = 1.6;
        a.cue.active = false;
        sound(1450, 0.38, 0.15);
        fx.layer(3200, 0.65, 0.3, 0.53);
      }
      const pan = -dir.x * Math.cos(player.yaw) + dir.z * Math.sin(player.yaw);
      if (action === "foot")
        fx.layer(clear ? 820 : 295, pan, 0.65 / (distance + 1), 0.24);
      if (action === "windup") fx.layer(3100, pan, 0.12, 0.23);
      if (action === "fire") {
        a.glow.position.set(0,-.205,.048);
        a.weapon.localToWorld(a.glow.position);
        blast(pan, a.glow);
        hp--;
        state.wounded=true;
        document.body.animate(
          [{ background: "#83291caa" }, { background: "transparent" }],
          350,
        );
        if (!hp)
          return finish(
            "La madrugada",
            "Oíste caer el quinqué. Después, nada.",
          );
      }
      if (a.cue.active) {
        aiming = true;
        behind = a.z > pos.z;
      }
      const [x, z] =
        visible && a.mode !== "cover"
          ? [pos.x, pos.z]
          : (a.trail[0] ?? a.route[a.index]);
      if (action !== "listen") bearing(a, x, z, dt);
      pose(a, dt, Math.hypot(a.x - before[0], a.z - before[1]));
    }
    contact = detected;
    if (hidden && !detected) {
      abandonProperty(state);
      return endEncounter("hide",
        "Pasaron de largo",
        visit.fired
          ? "Se fueron llamando a los suyos. Nadie respondió."
          : "El último paso se perdió en la acequia. No te encontraron.",
      );
    }
    cue.textContent=doorUntil>time?"Las tablas cedieron":alarmUntil>time?"Latas en la puerta trasera":"";
    if(aiming)speak(behind?"Detrás de la casa":"Hombre del patio",behind?"¡Al suelo!":"¡Quieto!");
    else if(time<callUntil){
      const [speaker,line]=call.split(" — ");
      speak(speaker,line);
    }else if(time<3 && jacintaWarned(state))speak("Jacinta",state.day===1?"Viene mi hermano.":"Vi gente por la cuesta.");
    else if(hostile && visit.quiet>10)speak("Camino","Aquí no hay nadie.");
    else if(!hostile && visit.called)speak("Hombre del patio",encounterLine(visit,state.day)||visitorSpeech(state));
    else speak();
  }
  function blast(pan, source = flash) {
    fx.layer(4800, pan, 0.86, 0.21);
    fx.layer(310, pan, 0.8, 0.88);
    fx.layer(130, pan*.4, .26, 1.15);
    source.intensity = 9;
  }
  const loading = group(hand, 0, 0, 0),
    cartridge = group(loading, 0, 0, 0);
  shape(cartridge, gold, 0, 0, 0, 0.009, 0.054, 0.009, tube).rotation.x =
    Math.PI / 2;
  shape(
    cartridge,
    0xb87d33,
    0,
    0,
    0.027,
    0.011,
    0.004,
    0.011,
    tube,
  ).rotation.x = Math.PI / 2;
  const moveHands = makeHands(hand,loading);
  const gesture = {};
  let raised = 0;
  function animateGun(dt) {
    raised = M.MathUtils.damp(raised,focus?1:0,25,dt);
    const idle = (1-raised)*(1-gun.cylOpen);
    reloadPose(gun, gesture);
    moveHands(kick,gesture);
    loading.visible = gesture.open > 0.2;
    cartridge.visible = gesture.roundVisible;
    const seat = gun.rlPhase === "seat"
      ? M.MathUtils.smoothstep(gun.rlPhaseT,0,T.RL_SEAT_TIME) : 0;
    const angle = gun.rlIndex * Math.PI / 3 - gun.cylAngle;
    loading.position.set(
      -.094 + .03*Math.sin(angle)*seat - gesture.handX - .2*(1-gesture.open),
      -.015*(1-seat) + .03*Math.cos(angle)*seat - gesture.handY + gesture.stumble,
      .118 - seat*.071,
    );

    const open = gun.cylOpen;
    hand.position.set(
      .154*(1-raised) - .126*open + idle*effort*.009*Math.sin(phase*3),
      -.113+.032*raised+.061*open + idle*.004*Math.sin(phase),
      -.406 + kick*.21,
    );
    hand.rotation.set(kick, .24*(1-raised)-.56*open, open * 0.16);
    drum.position.x = -open * 0.094;
    drum.rotation.z = gun.cylAngle;
    rounds.forEach(
      (o, i) => (o.material = materials.get(gun.chambers[i] ? gold : iron)),
    );
    reloadPrompt.textContent=isWeaponReady(gun)?"":gun.rlPhase==="operate"
      ? ["→ · Alinear","↓ · Tomar","↑ · Cargar"][gun.rlStep]+"\nR · Cerrar"
      : "R · Cerrar";
    $("span").textContent =
      "● ".repeat(gun.loaded) +
      "○ ".repeat(6 - gun.loaded) +
      " / " +
      gun.reserve;
    $("i").hidden = !isWeaponReady(gun);
  }
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (active) {
      time += dt;
      fx.update(time, Number($("#volume").value), state.phase !== "day" && !state.raidDaylight);
      flash.intensity *= Math.exp(-dt * 24);
      pos.y += ((keys.has("ControlLeft") ? 0.88 : 1.58) - pos.y) * dt * 12;
      focus = focus && isWeaponReady(gun);
      camera.fov += ((focus ? 46 : 65) - camera.fov) * dt * 12;
      camera.updateProjectionMatrix();

      phase += dt * 3;
      if(!state.cooking&&!state.work&&!state.resting)walk(dt);
      consumeDaylight(state,advanceClock(state,dt,state.resting));
      if(state.phase==="day"){
        const action=tickWork(state,dt);
        if(action)commitAction(action);
        if(state.light<=0){
          if(state.cooking){finishTortilla(state,"abandoned");cookFeedback("abandoned");}
          commitAction("sleep");
        }
      }
      updateReload(gun, dt, eventSound);
      kick *= Math.exp(-dt * T.RECOIL_RECOVER);
      side *= Math.exp(-dt * T.RECOIL_RECOVER);
      if(state.phase==="day"&&!state.resting&&!state.cropChapter){
        const pressure=pressureTick(state,dt,seed,pos.z<-2.5);
        if(pressure==="warning"){fx.layer(420,-.8,.4,.65);fx.layer(1600,-.8,.16,.3);}
        if(pressure==="arrive"){
          if(state.cooking){finishTortilla(state,"abandoned");cookFeedback("abandoned");}
          if(beginDayEncounter(state)){state.work=null;time=0;syncScene();}
        }
      }
      if (state.phase === "raid") threat(dt);
    }
    lamp.intensity =
      9 + Math.sin(time * 13) * 0.62 + Math.sin(time * 6.3) * 0.48;
    flame.scale.y = 0.27 + Math.sin(time * 16) * 0.038;
    if (state.phase === "day") {
      const dusk = 1 - state.light / 6;
      light.position.y = 5 - 2.6 * dusk;
      light.intensity = 3 - 1.1 * dusk;
      world.background.setRGB(0.91, 0.51 - 0.25 * dusk, 0.19 - 0.12 * dusk);
    }
    aim();
    if (!ended && active) {
      if (state.phase === "raid") {
        notice.textContent="";
        if(drawn)animateGun(dt);
        else if(!visit.called) notice.textContent="Q · Desenfundar";
        if (canBargain()) notice.textContent = offer(state).split("    ").join("\n")+(visit.questioned?"":"\nH · Preguntar por qué vino");
        else if(!drawn && visit.fired && actors.filter(a=>!a.dead).length===1 && nearbyVisitors().some(a=>a.wounded))notice.textContent="H · Dejarlo ir";
      } else {
        civilianThreat(dt);
        if(state.phase==="day" && !state.cropChapter && !kinRevisit(state)){
          for(const person of civilians()){
            const grieving=person.id==="jacinta"&&state.day===2&&["dead","wounded"].includes(state.kinOutcome);
            const talked=state.people.jacinta.memories.some(m=>m.event==="testimony"||m.event==="truth");
            const goal=routineGoal(state.people[person.id],state.day,[-2.8,-2.5],{
              grieving,talked,light:state.light,time,gifted:state.people[person.id].memories.some(m=>m.day===state.day&&m.event==="help")
            });
            advanceRoutine(person.body.position,goal,dt,(a,b)=>passage(boxes,a,b));
            if(grieving&&guest&&Math.hypot(person.body.position.x-guest.body.position.x,person.body.position.z-guest.body.position.z)<1.35&&time>1&&shareTestimony(state)){
              socialLineUntil=time+5;memorial.visible=state.kinOutcome==="dead";
            }
          }
        }
        if(state.people.jacinta.alive)jacinta.update(time,dt,pos);
        if(guest && state.people[state.phase==="night"?"tomas":dayCharacter(state.day)].alive) greet(guest,dt,pos,state.phase==="day" && gave());
        dayFrame(dt);
        cookingFrame(dt);
        if(state.work){speak();notice.textContent=({pick:"Cortando la mazorca",plant:"Preparando el surco",waterCrop:"Regando los brotes",harvestCrop:"Cortando las mazorcas maduras",draw:"Sacando agua",bar:"Atrancando la puerta",repair:"Reparando la puerta",hide:"Ocultando el maíz",alarm:"Colgando las latas",give:"Entregando maíz"}[state.work.action]||"Trabajando")+"… · Muévete para interrumpir";}
        if(state.resting){speak();notice.textContent="Descansando hasta el oscurecer… · Muévete para levantarte";}
        if(time<socialLineUntil&&jacinta.root.visible&&Math.hypot(pos.x-jacinta.root.position.x,pos.z-jacinta.root.position.z)<4){
          speak("Jacinta",state.kinOutcome==="dead"?"¿Dónde lo dejaste, Tomás? Llévame.":"¿En qué casa está? Tengo que ir.");
        }
        if(state.phase==="day"&&state.pressure.warned&&state.encounters.length<state.day&&time>=mealUntil)cue.textContent="Un disparo por la cuesta";
        if(drawn){
          animateGun(dt);
          notice.textContent=isWeaponReady(gun)?"Q · Guardar el arma":"";
          if(civilThreatId && civilThreat>.6)speak(civilThreatId==="jacinta"?"Jacinta":civilThreatId==="tomas"?"Tomás":"Luz","Baja eso. No te acerques.");
          const maize=world.getObjectByName("Mano de trabajo");
          maize.visible=false;
        }
      }
    }
    $("#daylight").textContent=active?daylightHUD(state):"";
    status.hidden = !active || !keys.has("Tab");
    if(!status.hidden)status.textContent=[state.phase==="day"?(cropHeading(state.cropChapter)||"Día "+state.day)+" · "+daylightLabel(state.light)+" · "+clockLabel(state.light)+" de luz":"Noche "+state.day,"Maíz "+state.grain,"Agua "+state.water,"Siembra "+state.seeds,"Fuerzas "+Math.round(state.energy*100)+"%",state.nourished?"Ya comiste":"Ayunos "+state.hunger].join("\n");
    $("span").hidden = !active || !drawn || !(time<ammoUntil || focus || !isWeaponReady(gun) || keys.has("Tab"));
    $("i").hidden = !active || !drawn;
    if (active && drawn) $("i").hidden = !isWeaponReady(gun);
    if(!drawn || !active)reloadPrompt.textContent="";
    if (!active) {speak();notice.textContent=cue.textContent="";}

    renderer.render(world, camera);
  }
  function recover() {
    if (!fallback) {
      const url = new URL(location.href);
      url.hash = "webgl";
      location.replace(url);
      location.reload();
    } else {
      menu.hidden = false;
      $("#settings").hidden = true;
    $("#controls").hidden = true;
      button.disabled = true;
      window.failed();
    }
  }
  renderer.onDeviceLost = recover;
  async function init() {
    await renderer.init();
    frame(performance.now());
    button.onclick = enter;
    button.disabled = false;
    button.textContent = "ENTRAR";
    renderer.setAnimationLoop(frame);
  }
  const ready = init().catch((e) => {
    recover();
    console.error(e);
  });

  return {
    ready,
    state,
    actors,
    player,
    pos,
    gun,
    world,
    camera,
    visit,
    ears,
    plots,
    hand,
    drum,
    loading,
    cartridge,
    marks,
    barricade,
    photo,
  };
}
