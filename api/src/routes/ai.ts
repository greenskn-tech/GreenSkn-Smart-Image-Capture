import { Router, Request, Response } from "express";
import { GoogleGenAI } from "@google/genai";

export const aiRouter = Router();

aiRouter.post("/analyze-fruit", async (req: Request, res: Response) => {
  try {
    const { imageBase64, fruitName, trialId, formulationId, observationDay } = req.body;

    if (!imageBase64) {
      return res.status(400).json({ error: "imageBase64 is required" });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.json({
        freshnessScore: 88,
        firmnessEstimate: "Firm (Optimal)",
        colorIndex: "Uniform pigmentation, light ripening (78%)",
        surfaceDefects: [
          { type: "Minor Dehydration", severity: "Low", coveragePct: 3 },
          { type: "Bruising", severity: "None", coveragePct: 0 },
          { type: "Fungal Growth", severity: "None", coveragePct: 0 },
        ],
        shelfLifeEstDays: 14,
        observationSummary: `Sample ${fruitName || "fruit"} in ${trialId || "Trial 1"} (${formulationId || "F003"}) at Day ${observationDay || 5} shows strong preservation performance.`,
        aiConfidence: 0.94,
        isSimulated: true,
      });
    }

    const ai = new GoogleGenAI({ apiKey });
    const cleanBase64 = imageBase64.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: [
        { inlineData: { mimeType: "image/jpeg", data: cleanBase64 } },
        {
          text: `Analyze this ${fruitName || "fruit"} specimen (Trial: ${trialId}, Formulation: ${formulationId}, Day: ${observationDay}). Return JSON with freshnessScore, firmnessEstimate, colorIndex, surfaceDefects[], shelfLifeEstDays, observationSummary, aiConfidence.`,
        },
      ],
      config: { responseMimeType: "application/json" },
    });

    const parsedData = JSON.parse(response.text || "{}");
    return res.json({ ...parsedData, isSimulated: false });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to analyze fruit image";
    console.error("Gemini analysis error:", error);
    return res.status(500).json({ error: message, isSimulated: true });
  }
});
