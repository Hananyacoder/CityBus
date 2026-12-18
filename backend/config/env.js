const path = require("path");
const dotenv = require("dotenv");

// Load environment variables from backend/.env into process.env
dotenv.config({ path: path.resolve(__dirname, "..", ".env") });

const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || "development",
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:5173",
  mongodbUri: process.env.MONGODB_URI || "",
  dbName: "citybus",
};

module.exports = env;
