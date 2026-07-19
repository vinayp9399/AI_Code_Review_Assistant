const prisma = require("../config/prisma");

const MAX_PROJECT_NAME_LENGTH = 200;

// Submit pasted code
async function submitCode(req, res) {
  try {
    const { projectName, sourceCode } = req.body;

    if (!projectName || !sourceCode) {
      return res.status(400).json({ message: "Project name and source code are required" });
    }

    if (projectName.length > MAX_PROJECT_NAME_LENGTH) {
      return res
        .status(400)
        .json({ message: `Project name must be under ${MAX_PROJECT_NAME_LENGTH} characters` });
    }

    const project = await prisma.project.create({
      data: {
        userId: req.userId,
        projectName,
        sourceCode,
      },
    });

    res.status(201).json({ message: "Code submitted successfully", project });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
}

// Upload a source code file
async function uploadCode(req, res) {
  try {
    const { projectName } = req.body;

    if (!projectName) {
      return res.status(400).json({ message: "Project name is required" });
    }

    if (projectName.length > MAX_PROJECT_NAME_LENGTH) {
      return res
        .status(400)
        .json({ message: `Project name must be under ${MAX_PROJECT_NAME_LENGTH} characters` });
    }

    if (!req.file) {
      return res.status(400).json({ message: "A file is required" });
    }

    const project = await prisma.project.create({
      data: {
        userId: req.userId,
        projectName,
        fileName: req.file.originalname,
        filePath: req.file.path,
      },
    });

    res.status(201).json({ message: "File uploaded successfully", project });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
}

// List projects submitted by the logged-in user, with optional search
// (by project name) and severity filter (by any finding in any review)
async function listProjects(req, res) {
  try {
    const { search, severity } = req.query;

    const where = { userId: req.userId };

    if (search) {
      where.projectName = { contains: search, mode: "insensitive" };
    }

    if (severity && severity !== "all") {
      where.reviews = { some: { findings: { some: { severity } } } };
    }

    const projects = await prisma.project.findMany({
      where,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        projectName: true,
        fileName: true,
        createdAt: true,
        reviews: {
          orderBy: { createdAt: "desc" },
          take: 1,
          select: { overallScore: true, reviewType: true, createdAt: true },
        },
      },
    });

    res.status(200).json({ projects });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
}

// Get a single project
async function getProject(req, res) {
  try {
    const { id } = req.params;

    const project = await prisma.project.findFirst({
      where: { id: Number(id), userId: req.userId },
    });

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.status(200).json({ project });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
}

// Delete a project (and its reviews/findings, via cascading delete)
async function deleteProject(req, res) {
  try {
    const { id } = req.params;

    const project = await prisma.project.findFirst({
      where: { id: Number(id), userId: req.userId },
    });

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    await prisma.project.delete({ where: { id: project.id } });

    res.status(200).json({ message: "Project deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
}

module.exports = {
  submitCode,
  uploadCode,
  listProjects,
  getProject,
  deleteProject,
};
