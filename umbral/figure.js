// Shoulder and hip pivots keep the weapon, boots and collision meshes together.
export function rig(M, actor) {
  const body = actor.body,
    parts = [...body.children];
  function pivot(x, y, meshes) {
    const joint = new M.Group();
    joint.position.set(x, y, 0);
    body.add(joint);
    for (const mesh of meshes) {
      mesh.position.sub(joint.position);
      joint.add(mesh);
    }
    return joint;
  }
  actor.legs = [-1, 1].map((d, i) =>
    pivot(d * 0.13, 0.84, [parts[2 * i], parts[11 + 2 * i]]),
  );
  actor.arms = [-1, 1].map((d, i) => pivot(d * 0.32, 1.45, [parts[2 * i + 1]]));
  const arm = actor.arms[1];
  arm.add(actor.weapon);
  actor.weapon.position.set(0, -0.72, 0.04);
  actor.weapon.rotation.x = Math.PI / 2;
  actor.stride = 0;
  actor.aim = 0;
  actor.collapse = 0;
}
export function pose(a, dt, distance) {
  if (a.dead) {
    a.collapse = Math.min(1, a.collapse + dt * 2.5);
    a.body.rotation.x = -1.56 * a.collapse * a.collapse;
    a.body.position.y = 0.15 * a.collapse;
    return;
  }
  a.stride += distance * 4.6;
  a.aim += ((a.cue.active ? 1 : 0) - a.aim) * Math.min(1, dt * 9);
  const swing = distance > 0.0001 ? Math.sin(a.stride) * 0.43 : 0;
  a.legs[0].rotation.x = swing;
  a.legs[1].rotation.x = -swing;
  a.arms[0].rotation.x = -swing * 0.7 - 0.68 * a.aim;
  a.arms[1].rotation.x = swing * 0.5 * (1 - a.aim) - 1.51 * a.aim;
  a.body.position.set(a.x, Math.abs(swing) * 0.083, a.z);
  a.body.rotation.y = a.yaw;
}

// Three neighbours use different silhouettes. Only the raid keeps the dark wide brim.
export function wardrobe(M, body, shape, tube) {
  const [brim, crown] = body.children.slice(7, 9);
  const moustache = body.children[15];
  const coat = body.children[4];
  const oval = new M.SphereGeometry(1, 10, 8);
  const face = body.children[5];
  face.geometry = oval;
  face.scale.set(0.192, 0.225, 0.186);
  coat.geometry = new M.CylinderGeometry(0.34, 0.275, 1, 9);
  coat.scale.set(0.97, 0.85, 0.67);
  const wrap = shape(
    body,
    0x922e26,
    0,
    1.38,
    -0.024,
    0.39,
    0.28,
    0.24,
    new M.CylinderGeometry(0.58, 1, 1, 10),
  );
  const skirt = shape(
    body,
    0x492635,
    0,
    0.56,
    0,
    0.35,
    0.91,
    0.31,
    new M.CylinderGeometry(0.68, 1, 1, 10),
  );
  const braid = shape(
    body,
    0x21171a,
    -0.166,
    1.43,
    0.177,
    0.046,
    0.59,
    0.046,
    tube,
  );
  const knot = shape(
    body,
    0x21171a,
    0,
    1.78,
    -0.104,
    0.212,
    0.164,
    0.184,
    oval,
  );
  const satchel = shape(body, 0xb17b4a, 0.27, 0.96, 0.17, 0.22, 0.27, 0.135);
  const strap = shape(body, 0x936138, 0.052, 1.28, 0.216, 0.074, 0.758, 0.034);
  strap.rotation.z = 0.59;
  const hatband = shape(body, 0x3b2120, 0, 1.88, 0, 0.235, 0.048, 0.235, tube);
  const straw = new M.MeshStandardMaterial({ color: 0xc2985e });
  const felt = brim.material;
  const clothing = [0x982f24, 0x394d53, 0x716837].map(
    (color) => new M.MeshStandardMaterial({ color }),
  );
  const dark = coat.material;
  return (day) => {
    const jacinta = day === 1,
      tomas = day === 2,
      luz = day === 3;
    wrap.visible = skirt.visible = jacinta || luz;
    wrap.material = clothing[luz ? 2 : 0];
    braid.visible = luz;
    knot.visible = jacinta || luz;
    satchel.visible = strap.visible = luz || day === 0;
    brim.visible = crown.visible = hatband.visible = tomas || day === 0;
    brim.material = crown.material = tomas ? straw : felt;
    brim.scale.y = tomas ? 0.031 : 0.056;
    moustache.visible = tomas || day === 0;
    coat.material = day ? clothing[day - 1] : dark;
    body.scale.setScalar(jacinta ? 0.92 : luz ? 0.97 : 1);
  };
}
