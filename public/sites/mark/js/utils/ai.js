import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey || 'placeholder');
const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro-latest" });

/**
 * AI-Driven BNPL Risk Assessment
 */
export async function calculateBNPLRisk(salesRecords, currentCredit) {
  if (!apiKey) {
    console.warn("Gemini API key missing, using fallback logic.");
    const avg = salesRecords.reduce((s, r) => s + r.total, 0) / Math.max(1, salesRecords.length);
    return { limit: Math.floor(avg * 5), risk: "Low", message: "Fallback calculation" };
  }

  try {
    const prompt = `
      You are an AI financial analyst for a South African B2B supply chain platform.
      Analyze the following informal retailer data and suggest a "Restock Credit Limit" (Buy-Now-Pay-Later) in ZAR.
      Total Sales Records: ${salesRecords.length}
      Total Revenue: ${salesRecords.reduce((s, r) => s + r.total, 0)} ZAR
      Outstanding Credit: ${currentCredit} ZAR
      
      Respond with ONLY a JSON object: { "limit": number, "risk": "Low" | "Medium" | "High", "message": "short explanation" }
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    // Parse the JSON block from the text
    const jsonStr = text.replace(/```json|```/g, '').trim();
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error("Gemini API Error:", error);
    return { limit: 2500, risk: "Medium", message: "Error calculating dynamic limit, using default." };
  }
}
