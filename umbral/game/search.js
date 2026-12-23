// Routes around the house. Door thresholds are separate nodes on each side.
export const waypoints = [
  [0, -6],
  [0, -2],
  [0, -0.7],
  [0, 0.8],
  [0, 3.6],
  [2.55, 3.6],
  [2.55, 4.8],
  [2.55, 6.2],
  [-5, 6.3],
  [5, 6.3],
  [-5, -1],
  [5, -1],
  [-1.55, -5.7],
  [1.55, -5.7],
  [-1.55, -4.2],
  [1.55, -4.2],
  [-2, 3.4],
  [3.35, 3.4],
  [3.35, 0.75],
];
const length = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
// Slab test on expanded collision bounds, ignoring lintels.
export function passage(boxes, p, q) {
  return !boxes.some((box) => {
    if (box.min.y >= 1.8) return false;
    let lo = 0,
      hi = 1;
    for (const [i, axis] of ["x", "z"].entries()) {
      const d = q[i] - p[i];
      if (Math.abs(d) < 1e-8) {
        if (p[i] < box.min[axis] || p[i] > box.max[axis]) return false;
        continue;
      }
      const a = (box.min[axis] - p[i]) / d,
        b = (box.max[axis] - p[i]) / d;
      lo = Math.max(lo, Math.min(a, b));
      hi = Math.min(hi, Math.max(a, b));
      if (lo > hi) return false;
    }
    return true;
  });
}
export function path(boxes, start, goal, nodes = waypoints) {
  if (passage(boxes, start, goal)) return [goal];
  const points = [start, ...nodes, goal],
    last = points.length - 1;
  const costs = points.map(() => Infinity),
    prev = [],
    done = new Set();
  costs[0] = 0;
  while (done.size < points.length) {
    let u = -1;
    for (let i = 0; i < points.length; i++)
      if (!done.has(i) && costs[i] < (costs[u] ?? Infinity)) u = i;
    if (u < 0) return [];
    if (u === last) break;
    done.add(u);
    for (let j = 1; j < points.length; j++) {
      const cost = costs[u] + length(points[u], points[j]);
      if (
        !done.has(j) &&
        cost < costs[j] &&
        passage(boxes, points[u], points[j])
      ) {
        costs[j] = cost;
        prev[j] = u;
      }
    }
  }
  const route = [];
  for (let k = last; k > 0; k = prev[k]) route.unshift(points[k]);
  return route;
}
export function sees(a, player, clear, lit) {
  if (!clear) return false;
  const dx = player.x - a.x,
    dz = player.z - a.z,
    d = Math.hypot(dx, dz);
  if (d < 1.7) return true;
  const facing = (Math.sin(a.yaw) * dx + Math.cos(a.yaw) * dz) / d;
  return facing > 0.22 && (lit || d < (player.y < 1.1 ? 2.6 : 4.6));
}
export function remember(a, point, boxes, kind) {
  if (a.mode === kind && a.last && length(a.last, point) < 0.8) return;
  const route = path(boxes, [a.x, a.z], point);
  if (!route.length) return;
  a.last = [...point];
  a.trail = route;
  a.mode = kind;
  a.inspect = 0;
}
export function chooseCover(a, boxes, exposed) {
  const here = [a.x, a.z];
  return waypoints
    .filter(
      (p) => length(here, p) > 0.6 && passage(boxes, here, p) && !exposed(p),
    )
    .sort((p, q) => length(here, p) - length(here, q))[0];
}
export function bearing(a, x, z, dt) {
  const goal = Math.atan2(x - a.x, z - a.z);
  const delta = Math.atan2(Math.sin(goal - a.yaw), Math.cos(goal - a.yaw));
  a.yaw += Math.max(-dt * 4, Math.min(dt * 4, delta));
}

// A visitor must get within speaking distance before a bargain is possible.
export function conversation(raid, actors, dt, warned, detected, player) {
  if (
    !raid.called &&
    actors.some((a) => !a.dead && ((a.z >= -3.9 && a.z < 0 && Math.abs(a.x) < 2) || (player && Math.hypot(a.x-player.x,a.z-player.z)<2.5)))
  ) {
    raid.called = true;
    raid.grace = warned ? 12 : raid.maxGrace ?? 7;
  }
  if (raid.called) raid.grace = Math.max(0, raid.grace - dt);
  const hostile = raid.fired || raid.threatened || (raid.called && raid.grace === 0);
  raid.quiet = detected || !hostile ? 0 : raid.quiet + dt;
  return {
    hostile,
    canTrade: raid.called && !raid.fired && !raid.threatened && raid.grace>0,
    hidden: raid.quiet > 17,
  };
}

// A sound fixes a location once. Moving quietly afterwards leaves it behind.
const ranges = { shot: 24, run: 9, drum: 5 };
export function investigate(actors, boxes, point, kind) {
  const listeners = actors.filter(a => {
    if (a.dead || a.mode === "cover") return false;
    const here = [a.x, a.z];
    const radius = ranges[kind] * (kind === "shot" || passage(boxes, here, point) ? 1 : 0.6);
    return length(here, point) <= radius;
  });
  for (const a of listeners) {
    a.alert = 4;
    if (a.seen) continue;
    const guard = kind === "shot" && listeners.length > 1 && a === actors[1];
    const goal = guard ? (point[1] > 5.5 ? [0, -0.7] : [2.55, 6.2]) : point;
    remember(a, goal, boxes, guard ? "guard" : "search");
  }
  return listeners;
}
