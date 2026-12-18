const express = require("express");
const { getHealth } = require("../controllers/healthController");

const router = express.Router();

// Mounted at /api/health in server.js
router.get("/", getHealth);

module.exports = router;
