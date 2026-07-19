const test = require("node:test");
const assert = require("node:assert");
const { analyzeCode } = require("../src/services/staticAnalysisService");

test("detects an unused variable", () => {
  const findings = analyzeCode("var x = 1;\n");
  const hasUnusedVar = findings.some((f) => f.issue === "no-unused-vars");
  assert.strictEqual(hasUnusedVar, true);
});

test("detects a reference to an undefined variable", () => {
  const findings = analyzeCode("console.log(undefinedThing);\n");
  const hasUndef = findings.some((f) => f.issue === "no-undef");
  assert.strictEqual(hasUndef, true);
});

test("returns no findings for clean code", () => {
  const findings = analyzeCode("function add(a, b) {\n  return a + b;\n}\nmodule.exports = add;\n");
  assert.strictEqual(findings.length, 0);
});
