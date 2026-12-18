const mongoose = require("mongoose");
const env = require("./env");

let listenersRegistered = false;

function registerConnectionListeners() {
  if (listenersRegistered) return;
  listenersRegistered = true;

  mongoose.connection.on("error", (err) => {
    // Log only the error message so connection URIs/passwords are never printed
    console.error("MongoDB runtime error:", err.message);
  });

  mongoose.connection.on("disconnected", () => {
    console.warn("MongoDB disconnected.");
  });
}

/**
 * Connects to MongoDB Atlas (database: "citybus") using MONGODB_URI from .env.
 * Throws a safe error if MONGODB_URI is missing or connection fails.
 */
async function connectDB() {
  const uri = env.mongodbUri.trim();

  if (!uri) {
    throw new Error(
      "MONGODB_URI is not set in backend/.env. Add your MongoDB Atlas connection string before starting the server."
    );
  }

  if (uri.includes("<username>") || uri.includes("<password>") || uri.includes("<cluster-url>")) {
    throw new Error(
      "MONGODB_URI still contains placeholder values. Replace <username>, <password>, and <cluster-url> in backend/.env."
    );
  }

  registerConnectionListeners();

  try {
    const conn = await mongoose.connect(uri, {
      dbName: env.dbName,
      serverSelectionTimeoutMS: 5000,
    });

    console.log(
      `MongoDB connected: ${conn.connection.host} (database: ${conn.connection.name})`
    );
    return conn;
  } catch (error) {
    // Never log the raw URI or credentials on failure
    throw new Error(`MongoDB connection failed: ${error.message}`);
  }
}

module.exports = connectDB;
