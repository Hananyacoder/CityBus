const mongoose = require("mongoose");
const env = require("../config/env");

const READY_STATES = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting",
};

/**
 * GET /api/health
 * Returns server and MongoDB connection status (without exposing credentials).
 */
function getHealth(req, res) {
  const readyState = mongoose.connection.readyState;

  res.status(200).json({
    success: true,
    status: "ok",
    service: "CityBus Backend API",
    environment: env.nodeEnv,
    database: READY_STATES[readyState] || "unknown",
    databaseName: mongoose.connection.name || env.dbName,
    timestamp: new Date().toISOString(),
  });
}

module.exports = { getHealth };
