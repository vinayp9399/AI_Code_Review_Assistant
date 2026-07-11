const { Linter } = require("eslint");
const js = require("@eslint/js");
const globals = require("globals");

const linter = new Linter();

const config = [
  js.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: 2021,
      sourceType: "script",
      globals: { ...globals.node, ...globals.browser },
    },
  },
];

// Runs static code analysis on a JavaScript source string and returns
// findings in a shape that maps directly to the Review Findings table.
function analyzeCode(sourceCode) {
  const messages = linter.verify(sourceCode, config, "submitted-code.js");

  return messages.map((message) => ({
    severity: message.severity === 2 ? "high" : "medium",
    issue: message.ruleId || "syntax-error",
    explanation: message.message,
    lineNumber: message.line || null,
  }));
}

module.exports = { analyzeCode };
