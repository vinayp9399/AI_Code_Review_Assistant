const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../config/multer");
const {
  submitCode,
  uploadCode,
  listProjects,
  getProject,
  deleteProject,
} = require("../controllers/projectController");

router.post("/", authMiddleware, submitCode);
router.post("/upload", authMiddleware, upload.single("file"), uploadCode);
router.get("/", authMiddleware, listProjects);
router.get("/:id", authMiddleware, getProject);
router.delete("/:id", authMiddleware, deleteProject);

module.exports = router;
