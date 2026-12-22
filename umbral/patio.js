import * as M from "three/webgpu";
import { positionWorld, sin, float, color as rgb } from "three/tsl";
import {
  createGun,
  fireRound,
  startReload,
  cancelReload,
  updateReload,
  reloadInput,
  isWeaponReady,
  RELOAD_BINDINGS,
} from "./game/reload.js";
import { applyLookDelta, movementSpeed } from "./game/controls.js";
import {
  breathingSway,
  createAttackCue,
  advanceAttackCue,
} from "./game/feel.js";
import { T } from "./config/constants.js";
const $ = (s) => document.querySelector(s),
  button = $("button"),
  menu = $("main"),
  notice = $("aside"),
  voice = $("footer");
const fallback = location.hash === "#webgl";
const renderer = new M.WebGPURenderer({ forceWebGL: fallback }),
  world = new M.Scene(),
  camera = new M.PerspectiveCamera(65, 1, 0.012, 100);
document.body.append(renderer.domElement);
world.add(camera);
world.background = new M.Color(0x233455);
world.fog = new M.FogExp2(0x243554, 0.038);
function resize() {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(
    Math.min(innerWidth, 1280),
    Math.min(innerWidth, 1280) / camera.aspect,
    false,
  );
}
onresize = resize;
resize();
const ink = sin(
  positionWorld.x
    .mul(94)
    .add(positionWorld.y.mul(112))
    .add(positionWorld.z.mul(88))
    .add(sin(positionWorld.y.mul(26))),
).smoothstep(0.52, 0.7);
const materials = new Map(),
  cube = new M.BoxGeometry(),
  tube = new M.CylinderGeometry(1, 1, 1, 12);
function shape(parent, color, x, y, z, w, h, d, geo = cube) {
  if (!materials.has(color)) {
    const mat = new M.MeshStandardNodeMaterial({ color });
    mat.colorNode = M.ColorManagement.enabled
      ? float(1).sub(ink.mul(0.38)).mul(rgb(color))
      : null;
    materials.set(color, mat);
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
shape(world, 0x67524a, 0, -0.06, -4, 60, 0.12, 60);
for (const side of [-1, 1]) {
  wall(adobe, side * 2.5, 1.6, 0, 2.8, 3.2, 0.42);
  wall(adobe, side * 4, 1.6, 2.6, 0.25, 3.2, 5.6);
  wall(wood, side * 1.1, 1.4, 0, 0.18, 2.8, 0.55);
  wall(adobe, side * 4.6, 0.65, -5, 5, 1.3, 0.5);
  for (let j = 0; j < 6; j++) shape(world, wood, side * 2, 3, j, 4, 0.28, 0.24);
}
wall(adobe, 0, 1.6, 5.4, 8, 3.2, 0.3);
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
for (let j = 0; j < 5; j++)
  shape(
    world,
    0xffd584,
    -1.15,
    0.94 + j * 0.019,
    2.47,
    0.18,
    0.018,
    0.18,
    tube,
  );
const lamp = new M.PointLight(0xff963e, 12, 7);
lamp.position.set(-1.57, 1.29, 2.28);
world.add(lamp);
const flame = shape(world, gold, -1.57, 1.26, 2.28, 0.065, 0.29, 0.065, tube);
flame.material = new M.MeshBasicMaterial({ color: 0xffeb99 });
for (const y of [1.08, 1.45])
  shape(world, iron, -1.57, y, 2.28, 0.13, 0.08, 0.13, tube);
world.add(new M.HemisphereLight(0xbad8ff, 0x63527c, 0.84));
const light = new M.DirectionalLight(0xb9dfff, 2);
light.position.set(5, 6, -8);
world.add(light);
const moon = shape(world, 0xffffff, 5, 6, -24, 1, 1, 1, new M.SphereGeometry());
moon.material = new M.MeshBasicMaterial({ color: 0xfff5d1, fog: false });
for (let i = -7; i <= 7; i++)
  shape(
    world,
    0x292640,
    i * 5,
    0,
    -26,
    7,
    6 + Math.sin(i * 4) * 3,
    6,
    new M.ConeGeometry(1, 1, 6),
  );
const corn = new M.InstancedMesh(cube, materials.get(adobe), 1200),
  stem = new M.Object3D();
for (let i = 0; i < 400; i++) {
  const x = Math.random() * 32 - 16,
    z = -10 - Math.random() * 9;
  for (let k = -1; k <= 1; k++) {
    stem.position.set(x + k * 0.18, 0.97, z);
    stem.scale.set(k ? 0.11 : 0.04, k ? 0.85 : 2 + Math.random() * 0.5, 0.06);
    stem.rotation.z = k * 0.68;
    stem.rotation.y = i;
    stem.updateMatrix();
    corn.setMatrixAt(3 * i + k + 1, stem.matrix);
  }
}
world.add(corn);
const visitor = group(world, 0.25, 0, -8);
for (const side of [-1, 1]) {
  shape(visitor, iron, side * 0.13, 0.42, 0, 0.2, 0.84, 0.24);
  shape(visitor, wood, side * 0.32, 1.14, 0, 0.14, 0.7, 0.21);
}
shape(visitor, 0x302639, 0, 1.12, 0, 0.53, 0.85, 0.35);
shape(visitor, 0xcb774c, 0, 1.68, 0, 0.32, 0.38, 0.31);
shape(visitor, 0xb22b13, 0, 1.47, 0, 0.42, 0.1, 0.42);
shape(visitor, iron, 0, 1.83, 0, 0.48, 0.052, 0.48, tube);
shape(visitor, iron, 0, 1.93, 0, 0.23, 0.21, 0.23, tube);
const pistol = shape(visitor, iron, 0.31, 1.37, 0.28, 0.1, 0.12, 0.5);
const gun = createGun(),
  hand = group(camera, 0.16, -0.14, -0.34),
  drum = group(hand, 0, 0, 0);
gun.chambers.fill(false, 2);
gun.loaded = 2;
shape(hand, wood, 0, -0.083, 0.045, 0.055, 0.16, 0.068).rotation.x = -0.28;
shape(hand, 0xbc7047, 0.025, -0.15, 0.14, 0.084, 0.095, 0.25).rotation.x = 0.47;
for (let i = 0; i < 4; i++)
  shape(hand, 0xd78a55, 0, -0.055 - i * 0.021, 0.02, 0.076, 0.02, 0.054);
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
const keys = new Set(),
  player = { yaw: 0, pitch: -0.065 },
  pos = camera.position,
  ray = new M.Raycaster(),
  cue = createAttackCue();
pos.set(0, 1.58, 4.1);
world.updateMatrixWorld(true);
const boxes = solid.map((o) =>
  new M.Box3().setFromObject(o).expandByScalar(0.23),
);
let active = false,
  ended = false,
  time = 0,
  kick = 0,
  side = 0,
  hp = 2,
  audio,
  phase = 0,
  angry = false,
  effort = 0;
function sound(hz, duration = 0.12, power = 0.07) {
  const osc = audio.createOscillator(),
    gain = audio.createGain(),
    now = audio.currentTime;
  osc.type = "sawtooth";
  osc.frequency.value = hz;
  osc.frequency.exponentialRampToValueAtTime(32, now + duration);
  gain.gain.value = power;
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain).connect(audio.destination);
  osc.start();
  osc.stop(now + duration);
}
function eventSound(e) {
  if (e === "fired") sound(780, 0.48, 0.4);
  else sound(e === "stepRejected" ? 90 : 480, 0.085);
}
function finish(title, line) {
  ended = true;
  active = false;
  document.exitPointerLock();
  menu.hidden = false;
  $("h1").textContent = title;
  $("p").textContent = line;
  button.textContent = "VOLVER A LA PUERTA";
  voice.textContent = "";
  notice.textContent = "";
}
function enter() {
  if (ended) return location.reload();
  audio ??= new AudioContext();
  audio.resume();
  document.body.requestPointerLock();
};
document.onpointerlockchange = () => {
  active = !!document.pointerLockElement;
  keys.clear();
  menu.hidden = active;
  if (!active && !ended) button.textContent = "VOLVER";
};
document.onpointerlockerror = () =>
  (button.textContent = "INTENTA DE NUEVO EN PANTALLA COMPLETA");
onmousemove = (e) => {
  if (active) applyLookDelta(player, gun, e.movementX, e.movementY, 1);
};
onkeyup = (e) => keys.delete(e.code);
onkeydown = (e) => {
  if (!active || e.repeat) return;
  keys.add(e.code);
  if (e.code === "KeyE" && !angry)
    return finish(
      "El costal",
      "Se llevaron la semilla. Jacinta se quedó contigo hasta el alba.",
    );
  if (e.code === "KeyF") flame.visible = lamp.visible = !lamp.visible;
  if (e.code === "KeyR")
    (isWeaponReady(gun) ? startReload : cancelReload)(gun, eventSound);
  const direction = RELOAD_BINDINGS.mobile[e.code];
  if (direction) reloadInput(gun, direction, eventSound);
};
function aim() {
  camera.rotation.set(player.pitch + kick, player.yaw + side, 0, "YXZ");
  camera.updateMatrixWorld();
  const b = breathingSway(phase, effort, 1 - hp / 2),
    f = camera.projectionMatrix.elements[5];
  const x = (Math.tan(b.yaw) * f) / camera.aspect,
    y = Math.tan(b.pitch) * f;
  $("i").style.transform =
    "translate(" +
    (x * innerWidth) / 2 +
    "px," +
    (-y * innerHeight) / 2 +
    "px)";
  ray.setFromCamera({ x, y }, camera);
}
oncontextmenu = (e) => e.preventDefault();
onmousedown = (e) => {
  if (!active) return;
  if (e.button === 2) return cancelReload(gun, eventSound);
  if (e.button !== 0 || fireRound(gun, eventSound) !== "fired") return;
  aim();
  angry = true;
  const hit = ray.intersectObjects([...solid, visitor])[0];
  kick += T.RECOIL_PITCH;
  side += (Math.random() * 2 - 1) * T.RECOIL_YAW;
  if (hit?.object.parent === visitor) {
    visitor.rotation.z = 1.54;
    finish("El silencio", "Jacinta reconoció el sombrero. Era su hermano.");
  }
};
function walk(dt) {
  const delta = new M.Vector3(
    +keys.has("KeyD") - keys.has("KeyA"),
    0,
    +keys.has("KeyS") - keys.has("KeyW"),
  );
  effort += (delta.lengthSq() ? 1 - effort : -effort) * dt * 4;
  delta
    .normalize()
    .applyAxisAngle(new M.Vector3(0, 1, 0), player.yaw)
    .multiplyScalar(dt * movementSpeed(gun, "mobile", false));
  for (const axis of ["x", "z"]) {
    const old = pos[axis];
    pos[axis] += delta[axis];
    if (
      Math.abs(pos.x) > 6 ||
      pos.z < -8 ||
      pos.z > 5 ||
      boxes.some((box) => box.containsPoint(pos))
    )
      pos[axis] = old;
  }
}
function threat(dt) {
  const v = visitor.position,
    dir = pos.clone().sub(v);
  dir.y = 0;
  visitor.rotation.y = Math.atan2(dir.x, dir.z);
  const danger = angry || time > 7;
  const origin = v.clone();
  origin.y = 1.55;
  ray.set(origin, dir.clone().normalize());
  const clear =
    (ray.intersectObjects(solid)[0]?.distance ?? Infinity) > dir.length();
  if (danger && dir.length() > 2 && clear)
    v.addScaledVector(dir.normalize(), dt * 0.56);
  if (danger && !clear && v.z < -1 && Math.abs(v.x) < 1.6) {
    v.x *= 1 - dt * 2;
    v.z += dt * 0.8;
  }
  const action = advanceAttackCue(
    cue,
    dt,
    danger && clear,
    lamp.visible ? 1.8 : 2.8,
  );
  pistol.rotation.x = cue.active ? 0 : 1.4;
  if (action === "windup") sound(320);
  if (action === "fire") {
    sound(640, 0.4, 0.35);
    hp--;
    document.body.animate(
      [{ boxShadow: "inset 0 0 12vw #ae2815" }, { boxShadow: "none" }],
      450,
    );
    if (!hp)
      return finish("La madrugada", "Oíste caer el quinqué. Después, nada.");
  }
  voice.textContent = danger
    ? cue.active
      ? "HOMBRE DEL PATIO  —  ¡Última vez!"
      : ""
    : time < 3
      ? "JACINTA · Por la ventana  —  Viene por el maíz."
      : "HOMBRE DEL PATIO  —  Déjeme el costal y me voy.";
}
function animateGun() {
  const open = gun.cylOpen;
  hand.position.set(
    0.146 - 0.118 * open,
    -0.137 + 0.063 * open,
    -0.34 + kick * 0.2,
  );
  hand.rotation.set(kick, 0.24 - 0.56 * open, open * 0.16);
  drum.position.x = -open * 0.094;
  drum.rotation.z = gun.cylAngle;
  rounds.forEach(
    (o, i) => (o.material = materials.get(gun.chambers[i] ? gold : iron)),
  );
  notice.textContent = isWeaponReady(gun)
    ? ""
    : "→  ↓  ↑"
        .split("  ")
        .map((a, i) => (gun.rlStep === i ? "【" + a + "】" : a))
        .join("　") + "　 ·　 R cerrar";
  $("span").textContent =
    "● ".repeat(gun.loaded) + "○ ".repeat(6 - gun.loaded) + " / " + gun.reserve;
  $("i").hidden = !isWeaponReady(gun);
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (active) {
    time += dt;
    phase += dt * 3;
    walk(dt);
    updateReload(gun, dt, eventSound);
    kick *= Math.exp(-dt * T.RECOIL_RECOVER);
    side *= Math.exp(-dt * T.RECOIL_RECOVER);
    threat(dt);
  }
  lamp.intensity = 11 + Math.sin(time * 13) * 0.62;
  aim();
  animateGun();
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
    button.disabled = true; window.failed();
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
init().catch((e) => {
  recover();
  console.error(e);
});
