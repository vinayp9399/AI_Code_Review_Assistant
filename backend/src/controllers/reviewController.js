const fs = require("fs");
const prisma = require("../config/prisma");
const { analyzeCode } = require("../services/staticAnalysisService");
const { generateAIReview } = require("../services/aiReviewService");

// Run static code analysis on a submitted project and store the results
// as a Review with its Review Findings.
async function analyzeProject(req, res) {
  try {
    const { projectId } = req.params;

    const project = await prisma.project.findFirst({
      where: { id: Number(projectId), userId: req.userId },
    });

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    let code = project.sourceCode;

    if (!code && project.filePath) {
      code = fs.readFileSync(project.filePath, "utf-8");
    }

    if (!code) {
      return res.status(400).json({ message: "No source code available to analyze" });
    }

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
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
}

// Get all reviews (with findings) for a given project
async function getProjectReviews(req, res) {
  try {
    const { projectId } = req.params;

    const project = await prisma.project.findFirst({
      where: { id: Number(projectId), userId: req.userId },
    });

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    const reviews = await prisma.review.findMany({
      where: { projectId: project.id },
      orderBy: { createdAt: "desc" },
      include: { findings: true },
    });

    res.status(200).json({ reviews });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
}

// Run an AI-generated code review on a submitted project and store the
// results as a Review with its Review Findings.
async function analyzeProjectWithAI(req, res) {
  try {
    const { projectId } = req.params;

    const project = await prisma.project.findFirst({
      where: { id: Number(projectId), userId: req.userId },
    });

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    let code = project.sourceCode;

    if (!code && project.filePath) {
      code = fs.readFileSync(project.filePath, "utf-8");
    }

    if (!code) {
      return res.status(400).json({ message: "No source code available to analyze" });
    }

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
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
}

module.exports = { analyzeProject, analyzeProjectWithAI, getProjectReviews };
