const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const { analyzeProject } = require("../controllers/reviewController");

router.post("/analyze/:projectId", authMiddleware, analyzeProject);

module.exports = router;
