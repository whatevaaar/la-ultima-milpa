export function furnish({ world, shape, wall, tube, wood, iron, group }) {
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
  box(wood,-2.5,1.76,5.2,.89,.7,.07);
  const photo=group(world,-2.5,1.76,5.15);
  photo.name="Fotografía familiar";
  shape(photo,0xc7a979,0,0,0,.77,.58,.04);
  for(const [x,y,scale] of [[-.20,-.03,1],[.10,-.035,.91],[.28,-.115,.54]]){
    shape(photo,0x514139,x,y-.06,-.027,.19*scale,.26*scale,.019);
    shape(photo,0x735b43,x,y+.12*scale,-.031,.12*scale,.13*scale,.023);
    shape(photo,0x3d312a,x,y+.18*scale,-.035,.17*scale,.041,.025);
  }
  shape(photo,0x896f53,0,-.22,-.026,.61,.015,.015);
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
  return photo;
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
