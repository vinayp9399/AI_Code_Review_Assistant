const espree = require("espree");
const {
  isNode,
  walk,
  getFunctionName,
  extractFunctionsAndClasses,
  FUNCTION_TYPES,
} = require("./astUtils");

// Counts cyclomatic-complexity decision points across an entire subtree
// (used for whole-file complexity, where nested functions should still
// count towards the file's total).
function countDecisionPoints(root) {
  let count = 0;

  walk(root, null, (node) => {
    switch (node.type) {
      case "IfStatement":
      case "ForStatement":
      case "ForInStatement":
      case "ForOfStatement":
      case "WhileStatement":
      case "DoWhileStatement":
      case "CatchClause":
      case "ConditionalExpression":
        count += 1;
        break;
      case "LogicalExpression":
        if (node.operator === "&&" || node.operator === "||") count += 1;
        break;
      case "SwitchCase":
        if (node.test !== null) count += 1;
        break;
      default:
        break;
    }
  });

  return count;
}

// Counts a single function's own cyclomatic complexity decision points,
// stopping at any nested function so it isn't counted twice.
function countFunctionOwnComplexity(functionNode) {
  let count = 0;

  function visit(node, isRoot) {
    if (!isNode(node)) return;

    if (!isRoot && FUNCTION_TYPES.includes(node.type)) {
      return; // don't descend into nested functions
    }

    switch (node.type) {
      case "IfStatement":
      case "ForStatement":
      case "ForInStatement":
      case "ForOfStatement":
      case "WhileStatement":
      case "DoWhileStatement":
      case "CatchClause":
      case "ConditionalExpression":
        count += 1;
        break;
      case "LogicalExpression":
        if (node.operator === "&&" || node.operator === "||") count += 1;
        break;
      case "SwitchCase":
        if (node.test !== null) count += 1;
        break;
      default:
        break;
    }

    for (const key of Object.keys(node)) {
      if (key === "loc" || key === "range" || key === "parent") continue;
      const value = node[key];

      if (Array.isArray(value)) {
        value.forEach((child) => visit(child, false));
      } else if (isNode(value)) {
        visit(value, false);
      }
    }
  }

  visit(functionNode, true);
  return count;
}

function analyzeComplexity(sourceCode) {
  const ast = espree.parse(sourceCode, {
    ecmaVersion: 2021,
    sourceType: "script",
    loc: true,
  });

  const { classes } = extractFunctionsAndClasses(ast);

  const functions = [];
  walk(ast, null, (node, parent) => {
    if (FUNCTION_TYPES.includes(node.type)) {
      functions.push({
        name: getFunctionName(node, parent),
        line: node.loc.start.line,
        complexity: 1 + countFunctionOwnComplexity(node),
      });
    }
  });

  const linesOfCode = sourceCode
    .split("\n")
    .filter((line) => line.trim().length > 0).length;

  const fileComplexity = 1 + countDecisionPoints(ast);

  return {
    linesOfCode,
    numberOfFunctions: functions.length,
    numberOfClasses: classes.length,
    fileComplexity,
    functions,
  };
}

module.exports = { analyzeComplexity };
