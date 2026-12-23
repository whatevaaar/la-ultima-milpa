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
