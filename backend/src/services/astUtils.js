const FUNCTION_TYPES = ["FunctionDeclaration", "FunctionExpression", "ArrowFunctionExpression"];
const CLASS_TYPES = ["ClassDeclaration", "ClassExpression"];

function isNode(value) {
  return value && typeof value === "object" && typeof value.type === "string";
}

// Generic AST walker that tracks each node's parent so function/class names
// can be inferred (e.g. `const foo = () => {}` -> name "foo").
function walk(node, parent, visit) {
  if (!isNode(node)) return;

  visit(node, parent);

  for (const key of Object.keys(node)) {
    if (key === "loc" || key === "range" || key === "parent") continue;
    const value = node[key];

    if (Array.isArray(value)) {
      value.forEach((child) => walk(child, node, visit));
    } else if (isNode(value)) {
      walk(value, node, visit);
    }
  }
}

function getFunctionName(node, parent) {
  if (node.id && node.id.name) return node.id.name;

  if (parent) {
    if (parent.type === "VariableDeclarator" && parent.id.type === "Identifier") {
      return parent.id.name;
    }
    if (parent.type === "Property" && parent.key) {
      return parent.key.name || parent.key.value || "anonymous";
    }
    if (parent.type === "MethodDefinition" && parent.key) {
      return parent.key.name || parent.key.value || "anonymous";
    }
    if (parent.type === "AssignmentExpression" && parent.left.type === "Identifier") {
      return parent.left.name;
    }
  }

  return "anonymous";
}

// Walks the given AST and returns the functions and classes it declares,
// with their name and starting line number.
function extractFunctionsAndClasses(ast) {
  const functions = [];
  const classes = [];

  walk(ast, null, (node, parent) => {
    if (FUNCTION_TYPES.includes(node.type)) {
      functions.push({
        name: getFunctionName(node, parent),
        line: node.loc.start.line,
        params: (node.params || [])
          .map((param) => (param.name ? param.name : null))
          .filter(Boolean),
      });
    } else if (CLASS_TYPES.includes(node.type)) {
      classes.push({
        name: node.id ? node.id.name : "anonymous",
        line: node.loc.start.line,
      });
    }
  });

  return { functions, classes };
}

module.exports = {
  FUNCTION_TYPES,
  CLASS_TYPES,
  isNode,
  walk,
  getFunctionName,
  extractFunctionsAndClasses,
};
