const espree = require("espree");
const { extractFunctionsAndClasses } = require("./astUtils");

const SYSTEM_PROMPT = `You are an expert technical writer generating code documentation.
You will be given a list of functions and classes found in a source file, along with the
full source code for context. For each function or class in the list, write a concise
JSDoc-style documentation description (1-3 sentences) explaining what it does, its
parameters (if any), and what it returns (if applicable).
Respond with ONLY valid JSON (no markdown, no code fences, no extra text) matching this
exact shape:
{
  "entries": [
    { "name": "string", "documentation": "string" }
  ]
}
Include exactly one entry per item in the provided list, matched by name.`;

async function generateAIDocumentation(sourceCode, entities) {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    throw new Error("GROQ_API_KEY is not configured in the environment");
  }

  const entityList = entities
    .map((entity) => `${entity.type} "${entity.name}" (line ${entity.line})`)
    .join("\n");

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "openai/gpt-oss-20b",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `Entities to document:\n${entityList}\n\nSource code:\n${sourceCode}`,
        },
      ],
      temperature: 0.2,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`AI provider request failed: ${errorBody}`);
  }

  const data = await response.json();
  const content = data.choices[0].message.content;

  let parsed;
  try {
    const cleaned = content.replace(/```json|```/g, "").trim();
    parsed = JSON.parse(cleaned);
  } catch (error) {
    throw new Error("Failed to parse AI documentation response as JSON");
  }

  return Array.isArray(parsed.entries) ? parsed.entries : [];
}

// Extracts functions/classes from the source (accurate names + line numbers
// via the AST) and asks the AI to write a documentation description for
// each one.
async function generateDocumentation(sourceCode) {
  const ast = espree.parse(sourceCode, {
    ecmaVersion: 2021,
    sourceType: "script",
    loc: true,
  });

  const { functions, classes } = extractFunctionsAndClasses(ast);

  const entities = [
    ...functions.map((fn) => ({ type: "function", name: fn.name, line: fn.line })),
    ...classes.map((cls) => ({ type: "class", name: cls.name, line: cls.line })),
  ];

  if (entities.length === 0) {
    return { entries: [] };
  }

  const aiEntries = await generateAIDocumentation(sourceCode, entities);

  const entries = entities.map((entity) => {
    const match = aiEntries.find((e) => e.name === entity.name);
    return {
      type: entity.type,
      name: entity.name,
      line: entity.line,
      documentation: match ? match.documentation : "No documentation generated.",
    };
  });

  return { entries };
}

module.exports = { generateDocumentation };
