const fs = require("fs");
const prisma = require("../config/prisma");
const { analyzeCode } = require("../services/staticAnalysisService");
const { generateAIReview } = require("../services/aiReviewService");
const { analyzeComplexity } = require("../services/complexityService");
const { generateDocumentation } = require("../services/documentationService");

const COMPLEXITY_SMELL_THRESHOLD = 10;

// Finds a project owned by the given user, or throws a 404 error.
async function findOwnedProject(userId, projectId) {
  const project = await prisma.project.findFirst({
    where: { id: Number(projectId), userId },
  });

  if (!project) {
    const error = new Error("Project not found");
    error.statusCode = 404;
    throw error;
  }

  return project;
}

// Finds a project owned by the given user and returns its source code
// (pasted code, or read from the uploaded file on disk). Throws a 404 if
// the project doesn't exist, or a 400 if it has no code to analyze.
async function getProjectWithCode(userId, projectId) {
  const project = await findOwnedProject(userId, projectId);

  let code = project.sourceCode;

  if (!code && project.filePath) {
    code = fs.readFileSync(project.filePath, "utf-8");
  }

  if (!code) {
    const error = new Error("No source code available to analyze");
    error.statusCode = 400;
    throw error;
  }

  return { project, code };
}

function respondWithError(res, error) {
  const statusCode = error.statusCode || 500;
  res.status(statusCode).json({ message: error.message || "Something went wrong" });
}

// Run static code analysis on a submitted project and store the results
// as a Review with its Review Findings.
async function analyzeProject(req, res) {
  try {
    const { project, code } = await getProjectWithCode(req.userId, req.params.projectId);

    const findings = analyzeCode(code);
    const overallScore = Math.max(0, 100 - findings.length * 5);

    const review = await prisma.review.create({
      data: {
        projectId: project.id,
        reviewType: "static",
        overallScore,
        summary: `${findings.length} issue(s) found`,
        findings: {
          create: findings.map((finding) => ({
            severity: finding.severity,
            issue: finding.issue,
            explanation: finding.explanation,
            fileName: project.fileName || project.projectName,
            lineNumber: finding.lineNumber,
          })),
        },
      },
      include: { findings: true },
    });

    res.status(201).json({ message: "Static analysis complete", review });
  } catch (error) {
    respondWithError(res, error);
  }
}

// Run an AI-generated code review on a submitted project and store the
// results as a Review with its Review Findings.
async function analyzeProjectWithAI(req, res) {
  try {
    const { project, code } = await getProjectWithCode(req.userId, req.params.projectId);

    const aiResult = await generateAIReview(code);

    const review = await prisma.review.create({
      data: {
        projectId: project.id,
        reviewType: "ai",
        overallScore: aiResult.overallScore,
        summary: aiResult.summary,
        findings: {
          create: aiResult.findings.map((finding) => ({
            severity: finding.severity,
            issue: finding.issue,
            explanation: finding.explanation,
            suggestedFix: finding.suggestedFix,
            fileName: project.fileName || project.projectName,
            lineNumber: finding.lineNumber,
          })),
        },
      },
      include: { findings: true },
    });

    res.status(201).json({ message: "AI code review complete", review });
  } catch (error) {
    respondWithError(res, error);
  }
}

// Run complexity analysis on a submitted project. Metrics are stored in the
// Review's summary, and any function whose cyclomatic complexity is high
// enough to be considered a code smell is stored as a Review Finding.
async function analyzeProjectComplexity(req, res) {
  try {
    const { project, code } = await getProjectWithCode(req.userId, req.params.projectId);

    const metrics = analyzeComplexity(code);

    const codeSmells = metrics.functions.filter(
      (fn) => fn.complexity >= COMPLEXITY_SMELL_THRESHOLD
    );

    const overallScore = Math.max(0, 100 - metrics.fileComplexity * 3);

    const summary =
      `Lines of Code: ${metrics.linesOfCode}, ` +
      `Functions: ${metrics.numberOfFunctions}, ` +
      `Classes: ${metrics.numberOfClasses}, ` +
      `File Complexity: ${metrics.fileComplexity}`;

    const review = await prisma.review.create({
      data: {
        projectId: project.id,
        reviewType: "complexity",
        overallScore,
        summary,
        findings: {
          create: codeSmells.map((fn) => ({
            severity: fn.complexity >= 20 ? "high" : "medium",
            issue: "High complexity function",
            explanation: `Function '${fn.name}' has a cyclomatic complexity of ${fn.complexity}. Consider refactoring it into smaller functions.`,
            fileName: project.fileName || project.projectName,
            lineNumber: fn.line,
          })),
        },
      },
      include: { findings: true },
    });

    res.status(201).json({ message: "Complexity analysis complete", review });
  } catch (error) {
    respondWithError(res, error);
  }
}

// Generates documentation for the functions and classes in a submitted
// project, storing each documented entity as a Review Finding.
async function generateProjectDocumentation(req, res) {
  try {
    const { project, code } = await getProjectWithCode(req.userId, req.params.projectId);

    const { entries } = await generateDocumentation(code);

    const review = await prisma.review.create({
      data: {
        projectId: project.id,
        reviewType: "documentation",
        overallScore: null,
        summary: `Documentation generated for ${entries.length} function(s)/class(es)`,
        findings: {
          create: entries.map((entry) => ({
            severity: "info",
            issue: `${entry.type}: ${entry.name}`,
            explanation: entry.documentation,
            fileName: project.fileName || project.projectName,
            lineNumber: entry.line,
          })),
        },
      },
      include: { findings: true },
    });

    res.status(201).json({ message: "Documentation generated", review });
  } catch (error) {
    respondWithError(res, error);
  }
}

// Get all reviews (with findings) for a given project
async function getProjectReviews(req, res) {
  try {
    const project = await findOwnedProject(req.userId, req.params.projectId);

    const reviews = await prisma.review.findMany({
      where: { projectId: project.id },
      orderBy: { createdAt: "desc" },
      include: { findings: true },
    });

    res.status(200).json({ reviews });
  } catch (error) {
    respondWithError(res, error);
  }
}

module.exports = {
  analyzeProject,
  analyzeProjectWithAI,
  analyzeProjectComplexity,
  generateProjectDocumentation,
  getProjectReviews,
};
