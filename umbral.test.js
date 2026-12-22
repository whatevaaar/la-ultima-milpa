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
