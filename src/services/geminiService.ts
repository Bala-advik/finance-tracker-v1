import { GoogleGenAI, Type } from "@google/genai";
import type { Schema } from "@google/genai";
import type { Transaction } from "../types";
import { CATEGORIES } from "../types";

const apiKey = "";
const ai = new GoogleGenAI({ apiKey });

const MODEL_FAST = "gemini-2.5-flash";

// --- Helper to categorize transaction based on description ---
export const suggestCategory = async (
  description: string,
  type: "income" | "expense"
): Promise<string> => {
  if (!apiKey) return "General";

  try {
    const response = await ai.models.generateContent({
      model: MODEL_FAST,
      contents: `Categorize this ${type} transaction description into exactly one of these categories: ${CATEGORIES.join(
        ", "
      )}. Description: "${description}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING },
          },
          required: ["category"],
        } as Schema,
      },
    });

    const result = JSON.parse(response.text || "{}");
    const cat = result.category;
    // @ts-ignore
    return CATEGORIES.includes(cat) ? cat : "General";
  } catch (error) {
    console.error("Gemini categorization error:", error);
    return "General";
  }
};

// --- Financial Advisor Chat ---
export const getFinancialAdvice = async (
  query: string,
  contextData: Transaction[]
): Promise<string> => {
  if (!apiKey) return "Please configure your API Key to receive AI insights.";

  const summary = contextData.reduce(
    (acc, t) => {
      if (t.type === "income") acc.income += t.amount;
      else acc.expense += t.amount;
      return acc;
    },
    { income: 0, expense: 0 }
  );

  // Simplified context string to avoid token limits with large lists,
  // taking last 10 transactions for context
  const recentTransactions = contextData
    .slice(0, 15)
    .map((t) => `${t.date}: ${t.description} (${t.category}) - ₹${t.amount}`)
    .join("\n");

  const prompt = `
    You are an expert financial advisor for Indian users. 
    User Context:
    - Total Income: ₹${summary.income}
    - Total Expenses: ₹${summary.expense}
    - Recent Activity: 
    ${recentTransactions}

    User Question: ${query}

    Provide a concise, helpful, and friendly response. Use ₹ for currency. Format with Markdown.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_FAST,
      contents: prompt,
      config: {
        systemInstruction:
          "You are Finance Tracker, a helpful and encouraging personal finance assistant.",
      },
    });
    return response.text || "I couldn't generate a response at the moment.";
  } catch (error) {
    console.error("Advice generation error:", error);
    return "Sorry, I'm having trouble connecting to my brain right now.";
  }
};
