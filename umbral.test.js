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
