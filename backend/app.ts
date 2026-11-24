import express from "express";
import authRoutes from "./routes/authroutes.js";
import cors from "cors";
import { errorHandler } from "./middleware/errorHandler.js";

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
    console.log("Health check endpoint hit");
  });
  app.use("/api/auth", authRoutes);



  // the error handler should be the last thing the app uses , so that it can catch any errors that happen in the routes above it.
app.use(errorHandler);
  return app;
}