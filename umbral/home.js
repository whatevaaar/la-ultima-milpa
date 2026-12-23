export function furnish({ world, shape, wall, tube, wood, iron, visitor }) {
  const box = (...args) => shape(world, ...args);
  // Rear exit with a lintel and a visible trail.
  wall(0xd7a577, -1.1, 1.6, 5.4, 5.8, 3.2, 0.3);
  wall(0xd7a577, 3.65, 1.6, 5.4, 0.7, 3.2, 0.3);
  wall(wood, 2.55, 2.8, 5.4, 1.5, 0.8, 0.35);
  box(0x937051, 2.55, 0.01, 7, 1.5, 0.03, 3.3);
  // An abandoned cot, one folded blanket and a photograph.
  wall(wood, -2.55, 0.32, 4.38, 2.55, 0.64, 1.04);
  box(0xc19d79, -2.55, 0.68, 4.38, 2.54, 0.15, 1.06);
  box(0xe9ce99, -3.4, 0.82, 4.38, 0.6, 0.15, 0.76);
  for (let i = 0; i < 9; i++)
    box(
      i % 3 ? 0x732722 : 0xd6944a,
      -2 + i * 0.076,
      0.8,
      4.38,
      0.076,
      0.08,
      1.1,
    );
  box(wood, -2.5, 1.76, 5.2, 0.89, 0.7, 0.07);
  box(0xd2b378, -2.5, 1.76, 5.15, 0.77, 0.58, 0.04);
  for (const x of [-2.63, -2.37]) {
    box(iron, x, 1.69, 5.12, 0.19, 0.27, 0.025);
    box(wood, x, 1.91, 5.12, 0.13, 0.14, 0.025);
  }
  wall(wood, 1.98, 0.59, 1.85, 1.68, 1.18, 0.8);
  for (let i = 0; i < 3; i++)
    box(iron, 1.35 + i * 0.63, 0.6, 1.85, 0.065, 1.21, 0.83);
  for (const z of [2.34, 2.7])
    box(0xbd6f44, -2.32, 0.95, z, 0.16, 0.055, 0.16, tube);
  for (const side of [-1, 1]) {
    box(wood, side * 1.34, 1.08, 0.28, 0.12, 2.16, 0.12);
    for (let i = 0; i < 3; i++) {
      const x = side * (5 + i * 0.74);
      box(wood, x, 0.57, -8.9, 0.075, 1.14, 0.07);
      box(wood, x, 0.82, -8.9, 0.56, 0.07, 0.08);
    }
  }
  // Empty sacks propped against the wall.
  for (let i = 0; i < 3; i++)
    box(0x936138, 2 + i * 0.47, 0.34, 0.48, 0.45, 0.69, 0.21).rotation.x =
      -0.22;
  for (const d of [-1, 1]) {
    shape(visitor, 0x291c18, 0.075 * d, 1.69, 0.163, 0.052, 0.032, 0.022);
    shape(visitor, 0x281b17, 0.13 * d, 0.08, 0.05, 0.21, 0.16, 0.31);
  }
  shape(visitor, wood, 0, 1.63, 0.17, 0.073, 0.092, 0.06);
  shape(visitor, 0x21171a, 0, 1.59, 0.17, 0.21, 0.04, 0.04);
  shape(visitor, wood, 0, 0.96, 0, 0.57, 0.095, 0.38);
  shape(visitor, 0xad8651, 0, 0.96, 0.2, 0.11, 0.092, 0.04);
}

// Keep original transforms for collision and ray tests. Only render the batches.
export function batchHouse(M, world, cube, changing) {
  const batches = new Map();
  for (const mesh of world.children) {
    if (mesh.geometry !== cube || mesh.isInstancedMesh || changing.has(mesh))
      continue;
    if (!batches.has(mesh.material)) batches.set(mesh.material, []);
    batches.get(mesh.material).push(mesh);
  }
  for (const [material, meshes] of batches) {
    if (meshes.length < 2) continue;
    const batch = new M.InstancedMesh(cube, material, meshes.length);
    meshes.forEach((mesh, i) => {
      mesh.updateMatrix();
      batch.setMatrixAt(i, mesh.matrix);
      mesh.visible = false;
    });
    world.add(batch);
  }
}
