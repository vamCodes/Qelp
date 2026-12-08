import express from "express";
import authRoutes from "./routes/authroutes.js";
import activityRoutes from "./routes/activities.js";
import profileRoutes from "./routes/profile.js";
import communityRoutes from "./routes/community.js";
import articlesRoutes from "./routes/articles.js";
import topicRoutes from "./routes/topics.js";
import listRoutes from "./routes/lists.js";
import journalRoutes from "./routes/journal.js";
import discussionRoutes from "./routes/discussion_routes.js";
import resourceRoutes from "./routes/resources.js";
import bookmarkRoutes from "./routes/bookmarks.js";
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
  app.use("/api/activities", activityRoutes);
  app.use("/api/topics", topicRoutes);
   app.use("/api/lists", listRoutes);
   app.use("/api/journal", journalRoutes);
   app.use("/api/discussions", discussionRoutes);
app.use("/api/resources", resourceRoutes);
app.use("/api/bookmarks", bookmarkRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/community", communityRoutes);
app.use("/api/articles", articlesRoutes);






  // the error handler should be the last thing the app uses , so that it can catch any errors that happen in the routes above it.
app.use(errorHandler);
  return app;
}