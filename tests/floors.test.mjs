import test from "node:test";
import assert from "node:assert/strict";
import { PLACES } from "../game/story.ts";
import { FLOOR_PLANS, STEP_SOUNDS, floorAt } from "../game/floors.ts";

test("Schritte: jeder Ort hat einen Boden, Teppiche und Matten klingen anders als die Dielen", () => {
  for (const place of Object.keys(PLACES)) assert.ok(FLOOR_PLANS[place], `${place} hat einen Boden`);
  // Felices Zimmer: Dielen am Bett, der türkise Teppich in der Mitte.
  assert.equal(floorAt("bedroom", .70, .40), "wood");
  assert.equal(floorAt("bedroom", .50, .60), "rug");
  assert.equal(floorAt("bedroom", .43, .62), "rug", "links auf dem Teppich");
  assert.equal(floorAt("home", .30, .40), "rug", "Teppich vor dem Sofa");
  assert.equal(floorAt("home", .60, .75), "wood");
  assert.equal(floorAt("kitchen", .52, .31), "rug", "Matte vor der Spüle");
  assert.equal(floorAt("garden", .5, .5), "grass");
  assert.equal(floorAt("goelzau", .5, .5), "gravel");
  assert.equal(floorAt("gym", .5, .5), "hall");
  assert.equal(floorAt("veyra-archive", .5, .5), "stone");
});

test("Schritte: draußen im Winter knirscht Schnee, drinnen bleibt der Boden", () => {
  assert.equal(floorAt("garden", .5, .5, true), "snow");
  assert.equal(floorAt("zoerbig", .5, .5, true), "snow");
  assert.equal(floorAt("bedroom", .5, .6, true), "rug");
  assert.equal(floorAt("home", .6, .75, true), "wood");
});

test("Schritte: jeder Boden hat einen eigenen Klang", () => {
  const recipes = Object.entries(STEP_SOUNDS);
  assert.equal(new Set(recipes.map(([, recipe]) => JSON.stringify(recipe))).size, recipes.length, "keine zwei Böden klingen gleich");
  for (const plan of Object.values(FLOOR_PLANS)) {
    assert.ok(STEP_SOUNDS[plan.base], plan.base);
    for (const area of plan.zones ?? []) assert.ok(STEP_SOUNDS[area.floor] && area.left < area.right && area.top < area.bottom, JSON.stringify(area));
  }
  assert.ok(STEP_SOUNDS.rug.gain < STEP_SOUNDS.wood.gain && STEP_SOUNDS.rug.frequency < STEP_SOUNDS.wood.frequency, "Teppich dämpft");
  assert.ok(STEP_SOUNDS.wood.knock && !STEP_SOUNDS.rug.knock, "Dielen klopfen hohl");
  assert.ok(STEP_SOUNDS.gravel.grains && STEP_SOUNDS.snow.grains, "Kies und Schnee knirschen");
});
