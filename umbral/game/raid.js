import { tribute, tributeOptions } from "./harvest.js";
import { advanceAttackCue, createAttackCue } from "./feel.js";
export function randomStream(seed) {
  let value = seed >>> 0;
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return value / 4294967296;
  };
}
export function offer(s){
  const choices=tributeOptions(s), cost=tribute(s);
  const labels=[];
  if(choices.includes("luz"))labels.push("E · Llamar a Luz");
  if(choices.includes("grain") && !choices.includes("luz"))labels.push("E · Entregar maíz ("+cost+")");
  if(choices.includes("field"))labels.push("G · Dejar que corten "+(cost===1?"una mazorca":"dos mazorcas"));
  labels.push("V · Negarse");
  return labels.join("    ");
}
export function patrol(seed) {
  const random = randomStream(seed);
  const side = random() < 0.5 ? -1 : 1;
  const routes = [
    [
      [side * 4, -8],
      [side * 1.45, -6],
      [side * 1.35, -3],
      [0, -1],
      [0, 2],
      [0, 4],
      [2.55, 4],
      [2.55, 7],
    ],
    [
      [-side * 5, -3],
      [-side * 5, 6.5],
      [2.55, 6.5],
      [2.55, 4],
      [0, 4],
      [0, 1],
      [0, -2],
    ],
  ];
  return routes.slice(0, random() < 0.5 ? 1 : 2).map((route, i) => ({
    route,
    index: 1,
    trail: [],
    mode: "patrol",
    inspect: 0,
    yaw: Math.atan2(route[1][0] - route[0][0], route[1][1] - route[0][1]),
    x: route[0][0],
    z: route[0][1],
    direction: 1,
    step: 0,
    delay: i * 2.5,
    cue: createAttackCue(),
    cooldown: 0,
    dead: false,
    alert: 0,
  }));
}
// Only a visible target can be fired on. A sound keeps the search active.
export function advance(a, dt, { visible, heard, hostile, lit, hold }) {
  if (a.dead) return "down";
  if(a.stagger>0){a.stagger-=dt;return "listen";}
  a.delay -= dt;
  if (a.delay > 0) return "wait";
  a.alert = heard || visible ? 4 : Math.max(0, a.alert - dt);
  a.cooldown = Math.max(0, a.cooldown - dt);
  const signal = advanceAttackCue(
    a.cue,
    dt,
    visible && hostile && !a.cooldown && a.mode !== "cover",
    lit ? 1.65 : 2.45,
  );
  if (signal === "fire") {
    a.cooldown = 2;
    return signal;
  }
  if (a.cue.active) return signal;
  if(hold)return "wait";
  if (a.inspect > 0) {
    a.inspect -= dt;
    if (a.watchDoor) {
      const goal = a.z > 5 ? Math.PI : 0;
      const delta = Math.atan2(Math.sin(goal - a.yaw), Math.cos(goal - a.yaw));
      a.yaw += Math.max(-dt * 4, Math.min(dt * 4, delta));
    } else a.yaw += dt * 2.2;
    return "listen";
  }
  const [x, z] = a.trail[0] ?? a.route[a.index],
    distance = Math.hypot(x - a.x, z - a.z);
  const stride = Math.min(distance, dt * (a.alert ? 1.65 : 1.02) * (a.wounded ? .55 : 1));
  if (distance > 0.03) {
    a.x += ((x - a.x) * stride) / distance;
    a.z += ((z - a.z) * stride) / distance;
    a.step += stride;
  } else {
    if (a.trail.length) {
      a.trail.shift();
      if (!a.trail.length) {
        a.watchDoor = a.mode === "guard";
        a.inspect = a.watchDoor ? 5 : a.mode === "cover" ? 0.65 : 1.7;
        a.mode = "patrol";
      }
      return "listen";
    }
    if (a.index === a.route.length - 1 || a.index === 0) a.direction *= -1;
    a.index += a.direction;
  }
  if (a.step > 0.72) {
    a.step = 0;
    return "foot";
  }
  return "walk";
}

// Bounds already include the player's horizontal radius.
export function blocked(box, pos) {
  return (
    box.min.y < 1.8 &&
    pos.x >= box.min.x &&
    pos.x <= box.max.x &&
    pos.z >= box.min.z &&
    pos.z <= box.max.z
  );
}
