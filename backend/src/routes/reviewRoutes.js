const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  analyzeProject,
  analyzeProjectWithAI,
  analyzeProjectComplexity,
  generateProjectDocumentation,
  getProjectReviews,
} = require("../controllers/reviewController");

router.post("/analyze/:projectId", authMiddleware, analyzeProject);
router.post("/ai-analyze/:projectId", authMiddleware, analyzeProjectWithAI);
router.post("/complexity-analyze/:projectId", authMiddleware, analyzeProjectComplexity);
router.post("/document/:projectId", authMiddleware, generateProjectDocumentation);
router.get("/project/:projectId", authMiddleware, getProjectReviews);

module.exports = router;
