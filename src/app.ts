import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import authRoutes from "./routes/auth";
import taskRoutes from "./routes/tasks";
import contractorRoutes from "./routes/contractor";
import bidRoutes from "./routes/bids";
import chatRoutes from "./routes/chat";

const app = express();

/* ---------------- Security ---------------- */
app.use(helmet());
app.set("trust proxy", 1);

/* ---------------- CORS ---------------- */
const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.options("*", cors());

/* ---------------- Middleware ---------------- */
app.use(express.json({ limit: "10mb" }));
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

/* ---------------- Health ---------------- */
app.get("/health", (_req, res) => res.json({ ok: true }));

/* ---------------- Routes ---------------- */
app.use("/auth", authRoutes);
app.use("/tasks", taskRoutes);
app.use("/contractor", contractorRoutes);
app.use("/bid", bidRoutes);
app.use("/chatRoute", chatRoutes);

/* ---------------- 404 ---------------- */
app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

/* ---------------- Error Handler ---------------- */
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error("Unhandled error:", err);
  res.status(err.status || 500).json({
    error: process.env.NODE_ENV === "production" ? "Server error" : err.message,
  });
});

export default app;
