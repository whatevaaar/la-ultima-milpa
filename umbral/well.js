// The well leaves room along both edges of the passage between the low walls.
export function buildWell({ world, shape, wall, tube, wood, iron }) {
  const part = (...args) => shape(world, ...args);
  const z = -6.94;
  wall(0x705343, 0, 0.18, z, 0.98, 0.36, 0.98);

  for (let row = 0; row < 3; row++)
    for (let j = 0; j < 12; j++) {
      const a = ((j + row * 0.5) * Math.PI) / 6;
      const stone = part(
        [0x98765c, 0xae8661, 0x745745][(row + j) % 3],
        0.54 * Math.sin(a),
        0.14 + row * 0.255,
        z + 0.54 * Math.cos(a),
        0.282,
        0.248,
        0.18,
      );
      stone.rotation.y = a;
    }
  for (const x of [-0.6, 0.6]) part(wood, x, 1.39, z, 0.095, 1.51, 0.12);
  part(wood, 0, 2.12, z, 1.52, 0.13, 0.18);
  part(iron, 0, 1.93, z, 0.13, 0.13, 0.1, tube).rotation.x = Math.PI / 2;
  part(0xa87a47, 0.09, 1.5, z, 0.023, 0.89, 0.023);
  part(wood, 0.09, 1, z, 0.16, 0.29, 0.16, tube);
  const water = part(0x447070, 0, 0.7, z, 0.46, 0.025, 0.46, tube);
  const stash = part(0xd09235, -1.76, 0.09, 3.81, 0.22, 0.095, 0.16, tube);
  const cans = [-0.25, 0, 0.25].flatMap((x) => [
    part(iron, 2.55 + x, 1.85, 5.35, 0.07, 0.18, 0.07, tube),
    part(wood, 2.55 + x, 2.1, 5.35, 0.009, 0.44, 0.009, tube),
  ]);
  return {
    cans,
    update(s) {
      water.visible = s.well > 0;
      stash.visible = !!s.cache;
      for (const obj of cans) obj.visible = s.alarm;
    },
  };
}
