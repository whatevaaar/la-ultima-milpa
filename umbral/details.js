import * as M from "three/webgpu";
import { randomStream } from "./game/raid.js";
export function interior({ world, shape, tube, wood, iron, hand, drum }) {
  const box = (...args) => shape(world, ...args);
  const dark = 0x352321,
    linen = 0xd3b380,
    rust = 0x8f3021;
  // The woven cloth folds over the edge. Leave the plate empty until the player eats.
  for (let j = 0; j < 23; j++) {
    const x = -1.843 + j * 0.038;
    const color = [0, 2, 10, 11].includes(j % 12) ? rust : linen;
    box(color, x, 0.926, 2.5, 0.0385, 0.008, 0.795);
    box(color, x, 0.754, 2.896, 0.0385, 0.35, 0.014);
    box(linen, x, 0.55, 2.895, 0.009, 0.065 + 0.034 * Math.sin(j * 9), 0.008);
  }
  for (const y of [1.04, 1.095, 1.41, 1.47]) {
    box(dark, -1.57, y, 2.28, 0.139, 0.024, 0.139, tube);
  }
  box(iron, -1.57, 1.523, 2.28, 0.08, 0.1, 0.08, tube);
  const ring = new M.TorusGeometry(1, 0.079, 5, 20);
  box(iron, -1.57, 1.55, 2.28, 0.15, 0.16, 0.11, ring);
  for (const side of [-1, 1]) {
    box(
      iron,
      -1.57,
      1.26,
      2.28 + side * 0.087,
      0.013,
      0.366,
      0.013,
    ).rotation.z = 0.51 * side;
    box(wood, side * 1.1, 2.49, 0.27, 0.16, 0.13, 0.15);
    for (let j = 0; j < 6; j++)
      box(dark, side * 1.08, 0.26 + j * 0.4, 0.286, 0.031, 0.031, 0.016);
  }
  // Door handle, nails, scarf and the strip of daylight between the boards.
  box(iron, -1.14, 1.15, 1.84, 0.04, 0.22, 0.14);
  box(iron, -1.095, 1.03, 1.84, 0.1, 0.11, 0.1, ring).rotation.y = Math.PI / 2;
  for (const y of [0.36, 2.2])
    for (let i = 0; i < 6; i++)
      box(iron, -1.1, y, 0.34 + i * 0.31, 0.023, 0.035, 0.035);
  for (let j = 0; j < 10; j++)
    box(j % 3 ? rust : linen, 1.42 + j * 0.04, 1.193, 1.84, 0.041, 0.012, 0.8);
  for (const x of [1.48, 2.45]) box(iron, x, 0.9, 2.265, 0.091, 0.38, 0.044);
  box(iron, 1.96, 1.04, 2.27, 0.23, 0.19, 0.046);
  box(0xbd8443, 1.96, 1.02, 2.302, 0.096, 0.102, 0.032);
  // Barrel ribs, hammer, guard and rolled sleeve.
  shape(hand, iron, 0, 0.012, -0.137, 0.011, 0.133, 0.011, tube).rotation.x =
    Math.PI / 2;
  shape(hand, iron, 0, 0.051, 0.071, 0.018, 0.043, 0.016).rotation.x = 0.55;
  shape(hand, iron, 0, -0.055, -0.019, 0.033, 0.029, 0.039, ring).rotation.y =
    Math.PI / 2;
  shape(
    hand,
    linen,
    0.034,
    -0.162,
    0.173,
    0.065,
    0.14,
    0.063,
    tube,
  ).rotation.x = 2.05;
  shape(
    hand,
    0x8c4529,
    0.024,
    -0.072,
    0.061,
    0.039,
    0.073,
    0.047,
    new M.SphereGeometry(1, 9, 6),
  ).rotation.x = 0.44;
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3;
    shape(
      drum,
      0x282128,
      Math.sin(angle) * 0.047,
      Math.cos(angle) * 0.047,
      0,
      0.005,
      0.005,
      0.067,
    );
  }
}
export function dryLand({ world, shape, wood }) {
  const random = randomStream(374);
  const ink = 0x483328;
  function branch(x, y, z, len, angle, width, depth) {
    const dx = Math.sin(angle) * len,
      dy = Math.cos(angle) * len;
    shape(
      world,
      ink,
      x + dx / 2,
      y + dy / 2,
      z,
      width,
      len + 0.04,
      width,
    ).rotation.z = -angle;
    if (depth > 0)
      for (const sign of [-1, 1])
        branch(
          x + dx,
          y + dy,
          z + random() * 0.09,
          len * (0.61 + 0.2 * random()),
          angle + sign * (0.29 + random() * 0.55),
          width * 0.62,
          depth - 1,
        );
  }
  branch(-3.65, 0, -12, 2.28, -0.1, 0.44, 4);
  branch(7.1, 0, -15, 2.3, 0.08, 0.34, 3);
  for (let i = 0; i < 95; i++) {
    const x = random() * 22 - 11,
      z = -5.6 - random() * 11;
    for (let k = -1; k <= 1; k++) {
      const h = 0.09 + random() * 0.27;
      shape(
        world,
        k === 0 ? wood : 0x9d7544,
        x + 0.07 * k,
        h * 0.38,
        z,
        0.026,
        h,
        0.025,
      ).rotation.z = k * 0.72 + random() * 0.24;
    }
  }
  for (let i = 0; i < 86; i++) {
    const x = random() * 14 - 7,
      z = -random() * 8;
    shape(
      world,
      i % 2 ? ink : 0x9a7556,
      x,
      0.012,
      z,
      0.03 + random() * 0.12,
      0.018,
      0.045,
    ).rotation.y = random() * 5;
  }
}

// Individual kernels share an instanced draw call per ear. Picking an ear also removes its kernels.
export function corn(world, shape, group, j) {
  const x = (j - 2) * 0.51,
    z = -3.4 - Math.abs(x) * 0.42 + 0.12 * Math.sin(j * 14),
    h = 1.3 + 0.18 * Math.cos(j * 2.67);
  const lean = Math.sin(j * 5 + 1) * 0.14;
  shape(world, 0x957042, x, h / 2, z, 0.031, h, 0.031).rotation.z = lean;
  const ear = group(world, x - lean * 0.3 + 0.05, h * 0.8, z + 0.055);
  ear.rotation.z = -0.25 + 0.15 * Math.sin(j * 7);
  const seed = new M.InstancedMesh(
    new M.SphereGeometry(1, 6, 4),
    new M.MeshStandardMaterial({ color: 0xffb52f, emissive: 0x582700 }),
    144,
  );
  const part = new M.Object3D();
  for (let k = 0; k < 144; k++) {
    const row = Math.floor(k / 12),
      theta = (k * Math.PI) / 6;
    const r = 0.045 * (1 - 0.43 * (row / 11) ** 4);
    part.position.set(
      Math.sin(theta) * r,
      row * 0.024 - 0.135,
      Math.cos(theta) * r,
    );
    part.scale.set(0.015, 0.014, 0.015);
    part.updateMatrix();
    seed.setMatrixAt(k, part.matrix);
    seed.setColorAt(k, new M.Color(k % 13 ? 0xffe9a1 : 0xcd7830));
  }
  ear.add(seed);
  for (let k = 0; k < 6; k++) {
    const theta = k * 2.4 + j;
    const base = new M.Vector3(x, h * (0.24 + k * 0.1), z);
    for (let i = 0; i < 4; i++) {
      const radius = 0.095,
        dy = 0.117 - i * 0.073;
      const end = base
        .clone()
        .add(
          new M.Vector3(Math.cos(theta) * radius, dy, Math.sin(theta) * radius),
        );
      const axis = end.clone().sub(base);
      const center = base.clone().lerp(end, 0.5);
      const leaf = shape(
        world,
        k % 2 ? 0xb68341 : 0x947039,
        center.x,
        center.y,
        center.z,
        0.089 - i * 0.018,
        axis.length() + 0.012,
        0.012,
      );
      leaf.quaternion.setFromUnitVectors(
        new M.Vector3(0, 1, 0),
        axis.normalize(),
      );
      base.copy(end);
    }
  }
  for (const d of [-1, 1])
    shape(
      world,
      0xc09556,
      x - lean * 0.5 + 0.045 * d,
      h + 0.069,
      z,
      0.012,
      0.19,
      0.012,
    ).rotation.z = d * 0.52;
  return ear;
}
