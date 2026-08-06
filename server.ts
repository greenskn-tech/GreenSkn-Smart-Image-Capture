import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "25mb" }));

// Health Check API
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", system: "GreenSkn Smart Image PWA Server", version: "1.0.0" });
});

// Gemini AI Vision Analysis Endpoint
app.post("/api/ai/analyze-fruit", async (req, res) => {
  try {
    const { imageBase64, fruitName, trialId, formulationId, observationDay } = req.body;

    if (!imageBase64) {
      return res.status(400).json({ error: "imageBase64 is required" });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // Return simulated intelligent analysis if API key is not configured
      return res.json({
        freshnessScore: 88,
        firmnessEstimate: "Firm (Optimal)",
        colorIndex: "Uniform pigmentation, light ripening (78%)",
        surfaceDefects: [
          { type: "Minor Dehydration", severity: "Low", coveragePct: 3 },
          { type: "Bruising", severity: "None", coveragePct: 0 },
          { type: "Fungal Growth", severity: "None", coveragePct: 0 }
        ],
        shelfLifeEstDays: 14,
        observationSummary: `Sample ${fruitName || "fruit"} in ${trialId || "Trial 1"} (${formulationId || "F003"}) at Day ${observationDay || 5} shows strong preservation performance. Epidermal gloss maintained; zero mold spores detected.`,
        aiConfidence: 0.94,
        isSimulated: true
      });
    }

    const ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });

    const cleanBase64 = imageBase64.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");

    const promptText = `You are a specialized agricultural R&D vision AI for GreenSkn post-harvest fruit preservation.
Analyze this photo of a ${fruitName || "fruit"} (Trial: ${trialId || "EXP1"}, Formulation: ${formulationId || "F003"}, Observation Day: ${observationDay || 5}).

Respond strictly in valid JSON with these exact fields:
{
  "freshnessScore": number (0-100),
  "firmnessEstimate": "Very Soft" | "Soft" | "Firm (Optimal)" | "Hard",
  "colorIndex": "string describing color distribution and ripening percentage",
  "surfaceDefects": [
    { "type": "browning" | "fungal growth" | "bruising" | "dehydration" | "epidermal decay", "severity": "None" | "Low" | "Medium" | "High", "coveragePct": number }
  ],
  "shelfLifeEstDays": number,
  "observationSummary": "2-3 sentences scientific observation report on fruit condition and formulation performance",
  "aiConfidence": number (0.0 to 1.0)
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: [
        {
          inlineData: {
            mimeType: "image/jpeg",
            data: cleanBase64
          }
        },
        {
          text: promptText
        }
      ],
      config: {
        responseMimeType: "application/json"
      }
    });

    const responseText = response.text || "{}";
    const parsedData = JSON.parse(responseText);

    return res.json({
      ...parsedData,
      isSimulated: false
    });
  } catch (error: any) {
    console.error("Gemini Fruit Vision Analysis Error:", error);
    return res.status(500).json({
      error: error.message || "Failed to analyze fruit image",
      freshnessScore: 82,
      firmnessEstimate: "Firm (Optimal)",
      colorIndex: "Normal coloration (80%)",
      surfaceDefects: [{ type: "dehydration", severity: "Low", coveragePct: 4 }],
      shelfLifeEstDays: 12,
      observationSummary: "Analysis completed with baseline post-harvest assessment.",
      aiConfidence: 0.85,
      isSimulated: true
    });
  }
});

// Start Server with Vite Middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`GreenSkn PWA Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
