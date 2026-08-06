import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { projectsRouter } from "./routes/projects.js";
import { trialsRouter } from "./routes/trials.js";
import { formulationsRouter } from "./routes/formulations.js";
import { aiRouter } from "./routes/ai.js";
import { authRouter } from "./routes/auth.js";
import { imagesRouter } from "./routes/images.js";
import { auditRouter } from "./routes/audit.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const app = express();
const PORT = Number(process.env.API_PORT || 3000);

const allowedOrigins = [
  process.env.APP_URL,
  process.env.NEXT_PUBLIC_APP_URL,
  "http://localhost:3001",
  "http://localhost:3000",
].filter(Boolean) as string[];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) callback(null, true);
      else callback(null, true); // permissive in dev; tighten in production
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "25mb" }));

const WEB_APP_URL =
  process.env.APP_URL || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001";

/** Forward OAuth callbacks that land on the API port (misconfigured Supabase Site URL). */
app.get("/", (req, res) => {
  const code = req.query.code as string | undefined;
  if (code) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(req.query)) {
      if (typeof value === "string") params.set(key, value);
    }
    return res.redirect(302, `${WEB_APP_URL}/auth/callback?${params.toString()}`);
  }
  res.json({
    message: "GreenSkn API",
    health: "/api/health",
    webApp: WEB_APP_URL,
  });
});

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    system: "GreenSkn API",
    version: "0.2.0",
    supabase: Boolean(process.env.SUPABASE_URL),
    driveRoot: Boolean(process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID),
    driveConfigured: Boolean(process.env.GOOGLE_SERVICE_ACCOUNT_JSON),
  });
});

app.use("/api/auth", authRouter);
app.use("/api/projects", projectsRouter);
app.use("/api/trials", trialsRouter);
app.use("/api/formulations", formulationsRouter);
app.use("/api/images", imagesRouter);
app.use("/api/audit", auditRouter);
app.use("/api/ai", aiRouter);

app.listen(PORT, "0.0.0.0", () => {
  console.log(`GreenSkn API running on http://0.0.0.0:${PORT}`);
});

export default app;
