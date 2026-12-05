import express from "express";
import mongoose from "mongoose";
import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./utils/db.js";

import userRoutes from "./routes/user.routes.js";
import companyRoutes from "./routes/company.routes.js"; 
import jobRoutes from "./routes/job.routes.js";
import applicationRoutes from "./routes/application.routes.js";

dotenv.config({});
if (!process.env.SECRET_KEY) {
  throw new Error("SECRET_KEY must be configured before starting the API.");
}
const app = express();
const configuredOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

if (process.env.NODE_ENV === "production" && configuredOrigins.length === 0) {
  throw new Error("FRONTEND_URL must contain the deployed frontend origin in production.");
}

const allowedOrigins = configuredOrigins.length
  ? configuredOrigins
  : [process.env.FRONTEND_URL || "http://localhost:5173"];

// middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
const corsOptions = {
  origin(origin, callback) {
    callback(null, !origin || allowedOrigins.includes(origin));
  },
  credentials: true,
};
app.use(cors(corsOptions));
app.use((req, res, next) => {
  const isMutation = ["POST", "PUT", "PATCH", "DELETE"].includes(req.method);
  const origin = req.get("origin");
  if (isMutation && origin && !allowedOrigins.includes(origin)) {
    return res.status(403).json({ message: "Request origin is not allowed.", success: false });
  }
  return next();
});

app.get("/api/health", (req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;
  return res.status(databaseConnected ? 200 : 503).json({
    status: databaseConnected ? "ok" : "unavailable",
  });
});

//api routes
app.use("/api/v1/user", userRoutes);
app.use("/api/v1/company", companyRoutes);
app.use("/api/v1/job", jobRoutes);
app.use("/api/v1/application", applicationRoutes);


const PORT = process.env.PORT || 2000;
await connectDB();
if (process.env.VERCEL !== "1") {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

export default app;