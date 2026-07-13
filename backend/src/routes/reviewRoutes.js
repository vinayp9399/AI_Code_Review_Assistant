const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  analyzeProject,
  analyzeProjectWithAI,
  getProjectReviews,
} = require("../controllers/reviewController");

router.post("/analyze/:projectId", authMiddleware, analyzeProject);
router.post("/ai-analyze/:projectId", authMiddleware, analyzeProjectWithAI);
router.get("/project/:projectId", authMiddleware, getProjectReviews);

module.exports = router;
