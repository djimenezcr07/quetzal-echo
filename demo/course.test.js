import test from "node:test";
import assert from "node:assert/strict";
import { game, jump, recall, tick, available } from "./course.js";
function fly(s, i, t) {
  assert.equal(jump(s, i, t), true);
  return tick(s, t + 1.2);
}
test("range, recharge, single-use echo", () => {
  const s = game();
  assert.equal(jump(s, 4, 0), false);
  assert.equal(fly(s, 1, 0), "gem");
  assert.equal(jump(s, 2, 2), false);
  assert.ok(recall(s, 2));
  tick(s, 3);
  assert.equal(s.current, 0);
  assert.equal(recall(s, 3), false);
  assert.equal(fly(s, 1, 4), "land");
});
test("missed recall restores a playable position", () => {
  const s = game();
  fly(s, 1, 0);
  fly(s, 3, 4);
  assert.equal(jump(s, 1, 10), false);
  assert.equal(recall(s, 16), false);
  assert.equal(tick(s, 16), "timeout");
  assert.deepEqual(s.crystals, [1]);
  assert.equal(s.current, 1);
});
test("gate needs all four gems", () => {
  const s = game();
  fly(s, 1, 0);
  fly(s, 3, 4);
  assert.ok(recall(s, 6));
  tick(s, 7);
  fly(s, 2, 8);
  assert.equal(available(s, 5), false);
  fly(s, 4, 12);
  assert.equal(fly(s, 5, 16), "win");
  assert.equal(recall(s, 18), false);
});
