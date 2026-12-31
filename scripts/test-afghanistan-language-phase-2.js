const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const context = { window: {}, console };
vm.runInNewContext(fs.readFileSync("country-online-notes-afghanistan-language-phase-2.js", "utf8"), context, { timeout: 5000 });
const af = context.window.CBE_COUNTRY_NOTES?.["Afghanistan"];
assert.ok(af, "Afghanistan notes registry exists");
const expected = { Dari: 12, Pashto: 12, English: 9 };
let total = 0;
for (const [subject, gradeCount] of Object.entries(expected)) {
  const levels = Object.entries(af.levels).filter(([name, record]) => name.includes("Afghanistan "+subject+" language pathway") && Array.isArray(record[subject]));
  assert.equal(levels.length, gradeCount, subject+" grade pathways");
  for (const [level, record] of levels) {
    assert.equal(record[subject].length, 4, level+" should contain four units");
    for (const unit of record[subject]) {
      assert.ok(unit.id && unit.title && unit.objectives?.length >= 4, level+" unit metadata");
      assert.equal(unit.sections?.length, 4, level+" teaching sections");
      assert.ok(unit.questions?.length >= 5, level+" review questions");
      assert.ok(unit.workedExamples?.length, level+" worked example");
      assert.ok(unit.practicalActivities?.length, level+" practical activity");
    }
    total += record[subject].length;
  }
}
assert.equal(total, 132, "total Phase 2 language units");
assert.equal(af.comprehensiveProgramme.phase2.unitCount, 132);
console.log("Afghanistan Phase 2 runtime test passed: 132 units (Dari 48, Pashto 48, English 36).");
