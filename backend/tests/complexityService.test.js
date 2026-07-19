const test = require("node:test");
const assert = require("node:assert");
const { analyzeComplexity } = require("../src/services/complexityService");

test("counts lines of code, functions, and classes", () => {
  const code = [
    "function foo() {",
    "  return 1;",
    "}",
    "",
    "class Bar {",
    "  baz() {",
    "    return 2;",
    "  }",
    "}",
  ].join("\n");

  const result = analyzeComplexity(code);

  assert.strictEqual(result.numberOfFunctions, 2);
  assert.strictEqual(result.numberOfClasses, 1);
  assert.strictEqual(result.linesOfCode, 8);
});

test("computes higher cyclomatic complexity for branching functions", () => {
  const simple = "function a() { return 1; }";
  const branching =
    "function b(x) { if (x > 0) { if (x > 10) { return 2; } return 1; } return 0; }";

  const simpleResult = analyzeComplexity(simple);
  const branchingResult = analyzeComplexity(branching);

  assert.ok(branchingResult.functions[0].complexity > simpleResult.functions[0].complexity);
});
