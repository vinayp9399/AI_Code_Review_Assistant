const prisma = require("../config/prisma");

// Submit pasted code
async function submitCode(req, res) {
  try {
    const { projectName, sourceCode } = req.body;

    if (!projectName || !sourceCode) {
      return res.status(400).json({ message: "Project name and source code are required" });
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

// List projects submitted by the logged-in user
async function listProjects(req, res) {
  try {
    const projects = await prisma.project.findMany({
      where: { userId: req.userId },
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

module.exports = {
  submitCode,
  uploadCode,
  listProjects,
  getProject,
};
