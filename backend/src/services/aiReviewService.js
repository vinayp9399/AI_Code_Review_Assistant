const SYSTEM_PROMPT = `You are an expert code reviewer. Analyze the given source code and
respond with ONLY valid JSON (no markdown, no code fences, no extra text) matching this
exact shape:
{
  "summary": "short overall summary of the code quality",
  "overallScore": 0,
  "findings": [
    {
      "severity": "high" | "medium" | "low",
      "issue": "short title of the issue",
      "explanation": "clear explanation of the problem",
      "suggestedFix": "how to fix or improve it",
      "lineNumber": 0
    }
  ]
}
Cover the following where relevant: bugs, optimization suggestions, code smells,
performance improvements, security recommendations, and best practice recommendations.
"overallScore" must be an integer from 0 to 100. "lineNumber" should be null if not
applicable. If there are no issues, return an empty "findings" array.`;

// Calls the LLM provider (Groq) to generate an AI code review for the given source code.
async function generateAIReview(sourceCode) {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    throw new Error("GROQ_API_KEY is not configured in the environment");
  }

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
        { role: "user", content: `Review this code:\n\n${sourceCode}` },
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
    throw new Error("Failed to parse AI review response as JSON");
  }

  return {
    summary: parsed.summary || "",
    overallScore:
      typeof parsed.overallScore === "number" ? Math.max(0, Math.min(100, parsed.overallScore)) : null,
    findings: Array.isArray(parsed.findings)
      ? parsed.findings.map((finding) => ({
          severity: finding.severity || "medium",
          issue: finding.issue || "",
          explanation: finding.explanation || "",
          suggestedFix: finding.suggestedFix || null,
          lineNumber: typeof finding.lineNumber === "number" ? finding.lineNumber : null,
        }))
      : [],
  };
}

module.exports = { generateAIReview };
