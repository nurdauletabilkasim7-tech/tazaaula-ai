const test = require("node:test");
const assert = require("node:assert/strict");
const training = require("../data/training.json");
const containers = require("../data/containers.json");
const { train, classify, prioritize } = require("../src/model.js");

const model = train(training);

test("қалыпты сценарий: төмен деңгейдегі контейнер бақылауда қалады", () => {
  const result = classify({ fill: 35, rate: 0.8, hoursSince: 5 }, model);
  assert.equal(result.ok, true);
  assert.equal(result.label, "monitor");
  assert.equal(result.info.title, "Бақылауда ұстау");
});

test("толуға жақын контейнерді шұғыл деп табады", () => {
  const result = classify({ fill: 95, rate: 2.5, hoursSince: 24 }, model);
  assert.equal(result.label, "urgent");
  assert.equal(result.projected6h, 100);
});

test("қате сценарий: 100%-дан артық толуды қабылдамайды", () => {
  const result = classify({ fill: 120, rate: 2, hoursSince: 4 }, model);
  assert.equal(result.ok, false);
  assert.match(result.error, /0–100%/);
});

test("бос көрсеткіштерге түсінікті қате береді", () => {
  const result = classify({ fill: "", rate: 2, hoursSince: 4 }, model);
  assert.equal(result.ok, false);
  assert.match(result.error, /бәрін толтырыңыз/);
});

test("жинау кезегінде шұғыл контейнер бірінші тұрады", () => {
  const ordered = prioritize(containers, model);
  assert.equal(ordered[0].prediction.label, "urgent");
});
