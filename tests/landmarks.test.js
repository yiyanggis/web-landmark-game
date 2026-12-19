import { test } from "vitest";
import assert from "node:assert/strict";
import { levels } from "../src/constants/gameData.js";
import { landmarkSvg } from "../src/constants/landmarkArt.js";
import { recordScore, scores } from "../src/scores.js";

for (const level of levels) {
  test(level.name + " has unique cards, matching targets, art and hints", () => {
    assert.equal(new Set(level.landmarks.map(a => a.id)).size, level.landmarks.length);
    for (const card of level.landmarks) {
      const zone = level.zones[card.zoneId];
      const member = zone.members.find(m => m.id === card.id);
      assert.ok(member.radius > 0);
      assert.doesNotMatch(landmarkSvg(card.id), /undefined/);
      assert.ok(card.hint.clue);
      for (const [sw, ne] of [level.bounds, card.hint.bounds]) {
        member.center.forEach((value, i) => assert.ok(value >= sw[i] && value <= ne[i]));
      }
      if (level.bonus) assert.equal(zone.members.length, 2);
    }
  });
}

test("scores keep the fastest ten for each round separately", () => {
  const data = new Map();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true, value: { getItem: k => data.get(k), setItem: (k, v) => data.set(k, v) }
  });
  for (let i = 12; i > 0; i--) recordScore(levels[0], {name:"Test", misses:0, timeMs:i*1000});
  assert.equal(scores(levels[0]).length, 10);
  assert.equal(scores(levels[0])[0].timeMs, 1000);
  assert.deepEqual(scores(levels[1]), []);
});
