const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY || "";
const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

export type MaterialAnalysis = {
  grade: string;
  recommendedUse: string;
  co2Potential: string;
};

function normalizeAnalysis(payload: any): MaterialAnalysis | null {
  const grade = payload?.Grade || payload?.grade;
  const recommendedUse = payload?.Recommended_use || payload?.recommended_use || payload?.recommendedUse;
  const co2Potential = payload?.Estimated_CO2_saving_potential_per_kg || payload?.co2_potential || payload?.co2Potential;

  if (!grade && !recommendedUse && !co2Potential) {
    return null;
  }

  return {
    grade: String(grade || "-"),
    recommendedUse: String(recommendedUse || "-"),
    co2Potential: String(co2Potential || "-"),
  };
}

export async function analyzeMaterialScrap(description: string): Promise<MaterialAnalysis> {
  if (!GEMINI_API_KEY) {
    throw new Error("Material AI is not configured yet. Add EXPO_PUBLIC_GEMINI_API_KEY to your Expo env file.");
  }

  const prompt = `
    You are an AI Material Intelligence expert for EkoKintsugi, a circular luxury footwear brand.
    Analyze the following description of leather scrap material and provide:
    1. Estimated Grade (A, B, or C)
    2. Recommended use (Sheet conversion, Repair, or Recycle)
    3. Estimated CO2 saving potential per kg.

    Description: ${description}

    Format the response as JSON.
  `;

  try {
    const response = await fetch(`${GEMINI_URL}?key=${encodeURIComponent(GEMINI_API_KEY)}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
        },
      }),
    });

    if (!response.ok) {
      throw new Error("Material AI is temporarily unavailable. Please try again shortly.");
    }

    const payload = await response.json();
    const text = payload?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      throw new Error("Material AI returned an empty response. Please retry with a more specific description.");
    }

    const parsed = JSON.parse(text);
    const normalized = normalizeAnalysis(parsed);

    if (!normalized) {
      throw new Error("Material AI returned a response we could not read. Please try again.");
    }

    return normalized;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Material AI could not complete the analysis.");
  }
}
