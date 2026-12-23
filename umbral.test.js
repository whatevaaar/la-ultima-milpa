import test from "node:test";
import assert from "node:assert/strict";
import {
  createGun,
  fireRound,
  startReload,
  updateReload,
  cancelReload,
  reloadInput,
} from "./umbral/game/reload.js";
import { applyLookDelta } from "./umbral/game/controls.js";
import { createAttackCue, advanceAttackCue } from "./umbral/game/feel.js";
test("Una bala asentada sobrevive al cierre y la mirada se libera al final", () => {
  const g = createGun(),
    p = { yaw: 0, pitch: 0 };
  for (let i = 0; i < 2; i++) {
    fireRound(g);
    updateReload(g, 1);
  }
  startReload(g);
  updateReload(g, 1);
  assert.equal(reloadInput(g, "up"), "rejected");
  updateReload(g, 1);
  for (const d of ["right", "down", "up"]) {
    assert.equal(reloadInput(g, d), "accepted");
    updateReload(g, 1);
  }
  cancelReload(g);
  assert.equal(applyLookDelta(p, g, 15, 15, 1), false);
  updateReload(g, 1);
  assert.equal(g.loaded, 5);
  assert.ok(applyLookDelta(p, g, 15, 15, 1));
  assert.equal(fireRound(g), "fired");
});
test("El muro cancela la amenaza y obliga a apuntar otra vez", () => {
  const c = createAttackCue();
  for (const visible of [true, true, false, true, true])
    assert.notEqual(advanceAttackCue(c, 0.8, visible, 1), "fire");
  assert.equal(advanceAttackCue(c, 0.3, true, 1), "fire");
});
import { season, act, settle } from "./umbral/game/harvest.js";
test("Cinco mazorcas, tres días y una sola redada", () => {
  const s = season();
  for (let i = 0; i < 5; i++) assert.ok(act(s, "pick"));
  assert.equal(act(s, "pick"), false);
  for (let d = 1; d <= 3; d++) {
    assert.ok(act(s, "eat"));
    assert.equal(act(s, "eat"), false);
    if (d === 1) assert.ok(act(s, "plant"));
    if (d === 3) assert.ok(act(s, "give"));
    assert.ok(act(s, "sleep"));
    if (d < 3) assert.ok(act(s, "wake"));
  }
  assert.equal(s.phase, "raid");
  assert.equal(s.grain, 0);
  assert.match(settle(s), /Luz/);
  assert.equal(s.seeds, 1);
});
test("Sin comer se pierde y no hay cosecha instantánea", () => {
  const s = season();
  for (const a of ["pick", "plant", "sleep", "wake", "sleep", "wake", "sleep"])
    act(s, a);
  assert.equal(s.phase, "lost");
  assert.equal(s.field, 4);
});
import { patrol, advance, offer } from "./umbral/game/raid.js";
test("El mismo camino se reproduce y hay entradas por ambas puertas", () => {
  const counts = new Set();
  for (let i = 0; i < 40; i++) {
    const list = patrol(i * 7101);
    assert.deepEqual(list, patrol(i * 7101));
    counts.add(list.length);
    for (const a of list) {
      let entered = false;
      for (let tick = 0; tick < 1000; tick++) {
        advance(a, 0.05, { visible: false });
        if (a.z > 0 && a.z < 5.4 && Math.abs(a.x) < 4) entered = true;
        if (Math.abs(a.z) < 0.2)
          assert.ok(Math.abs(a.x) < 0.9 || Math.abs(a.x) > 4.2);
        if (Math.abs(a.z - 5.4) < 0.2)
          assert.ok(Math.abs(a.x) > 4.2 || Math.abs(a.x - 2.55) < 0.5);
      }
      assert.ok(entered);
    }
  }
  assert.equal(counts.size, 2);
});
test("En la oscuridad el ruido despierta la búsqueda pero no autoriza un tiro a ciegas", () => {
  const a = patrol(1)[0];
  const seen = { visible: true, hostile: true, lit: true };
  assert.equal(advance(a, 0.05, seen), "windup");
  for (let i = 0; i < 45; i++)
    assert.notEqual(
      advance(a, 0.05, { ...seen, visible: false, heard: true }),
      "fire",
    );
  assert.ok(a.alert);
  assert.equal(advance(a, 0.05, seen), "windup");
});
test("Las manos vacías nunca ofrecen maíz y la semilla tiene un coste explícito", () => {
  const s = { ...season(), phase: "raid", field: 0 };
  assert.equal(offer(s), "Mostrar las manos vacías");
  s.seeds = 1;
  assert.match(offer(s), /semilla/);
  assert.match(settle(s), /semilla/);
  assert.equal(s.seeds, 0);
});
import { blocked } from "./umbral/game/raid.js";
test("El dintel deja pasar, el baúl detiene incluso de pie", () => {
  const door = {
    min: { x: -1, y: 2.2, z: -0.35 },
    max: { x: 1, y: 3, z: 0.35 },
  };
  for (const y of [0.88, 1.58]) {
    const pos = { x: 0, y, z: 0 };
    assert.equal(blocked(door, pos), false);
    assert.equal(
      blocked(
        { min: { ...door.min, y: 0 }, max: { ...door.max, y: 1.2 } },
        pos,
      ),
      true,
    );
  }
});
