const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const env = require("./config/env");
const connectDB = require("./config/db");
const healthRoutes = require("./routes/healthRoutes");
const { notFoundHandler, errorHandler } = require("./middleware/errorMiddleware");

const app = express();

// 1. Global middleware: enable CORS and JSON body parsing
app.use(
  cors({
    origin: env.corsOrigin,
    credentials: true,
  })
);
app.use(express.json());

// 2. API routes
app.use("/api/health", healthRoutes);

// 3. 404 and centralized error-handling middleware (must be registered after routes)
app.use(notFoundHandler);
app.use(errorHandler);

// 4. Connect to MongoDB Atlas, then start the HTTP server
async function startServer() {
  try {
    await connectDB();

    const server = app.listen(env.port, () => {
      console.log(
        `CityBus backend server running in ${env.nodeEnv} mode on http://localhost:${env.port}`
      );
    });

    const shutdown = async (signal) => {
      console.log(`${signal} received. Closing HTTP server and MongoDB connection...`);
      server.close(async () => {
        await mongoose.connection.close();
        process.exit(0);
      });
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

startServer();
