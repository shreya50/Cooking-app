import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Setup JSON body parser
app.use(express.json());

// Initialize Gemini SDK with telemetry User-Agent
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// JSON Schema for structured Gemini output
const mealResponseSchema = {
  type: Type.OBJECT,
  properties: {
    meals: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          prepTime: { type: Type.INTEGER },
          cookTime: { type: Type.INTEGER },
          energyNeeded: { type: Type.STRING },
          dietaryTags: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING } 
          },
          budgetEstimate: { type: Type.STRING },
          extraIngredientsNeeded: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING } 
          },
          cookingToDoList: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                stepNumber: { type: Type.INTEGER },
                instruction: { type: Type.STRING },
                durationMinutes: { type: Type.INTEGER },
                section: { type: Type.STRING, description: "Must be 'prep', 'cooking', or 'assembly'" },
                ingredientsNeeded: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                }
              },
              required: ["id", "stepNumber", "instruction", "section"]
            }
          }
        },
        required: [
          "id", "title", "description", "prepTime", "cookTime", 
          "energyNeeded", "dietaryTags", "budgetEstimate", 
          "extraIngredientsNeeded", "cookingToDoList"
        ]
      }
    }
  },
  required: ["meals"]
};

// API Endpoint for generating custom cooking todo lists
app.post("/api/recommend-meals", async (req, res) => {
  try {
    const { timeAvailable, budget, pantry, dietaryPreferences, energyLevel } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ 
        error: "GEMINI_API_KEY is not configured. Please add it via Settings > Secrets." 
      });
    }

    const systemInstruction = `You are an expert chef, kitchen optimizer, and time-management specialist.
Your goal is NOT to give general recipes. Instead, you create personalized, highly efficient, bite-sized Cooking To-Do Lists.
You must help the user decide what to cook today by recommending exactly 3 distinct meal options tailored to their kitchen state:
1. Available Time: ${timeAvailable} minutes maximum (this includes BOTH prep time and cook time combined).
2. Budget: $${budget} (If budget is 0, utilize ONLY ingredients listed in the pantry. If budget is greater than 0, you can include low-cost staple ingredients in 'extraIngredientsNeeded' such as butter, eggs, bread, or canned items, keeping the total cost of extra ingredients strictly below the budget limit).
3. Pantry Inventory: [${pantry.join(", ")}]. Maximize the use of these ingredients.
4. Dietary Preferences: [${dietaryPreferences.join(", ")}]. You must strictly adhere to these preferences. For example, if Vegan is listed, all dishes must be entirely plant-based.
5. Energy Level: "${energyLevel}" (Low, Medium, or High).
   - "Low" energy: Create extremely simple, high-comfort, low-effort dishes requiring minimal washing up (e.g. 1-pot meals, microwave, simple pans). No complex chopping or fine techniques.
   - "Medium" energy: Standard household cooking.
   - "High" energy: Exciting, creative, and highly rewarding chef-like meals that still fit the time constraints.

For each of the 3 meal options, output:
- A unique ID, catchy human title, and a warm, enticing description.
- Realistic 'prepTime' and 'cookTime' (ensure total time = prepTime + cookTime <= ${timeAvailable}).
- An appropriate 'budgetEstimate' explaining the cost dynamic (e.g. "Using 100% pantry ingredients" or "Extra items cost ~$3").
- An array of 'extraIngredientsNeeded' which serve as a shopping list for the dish.
- A highly detailed, granular 'cookingToDoList' broken into three logical stages: 'prep', 'cooking', and 'assembly'.
  - Each task must have a unique ID, stepNumber, precise instruction, optional durationMinutes (only if the step is a timed action like simmer, boil, roast, or rest), section, and ingredients used in that step.
  - The instructions must read like an action-oriented to-do list (e.g., "Dice the 1 medium onion", "Bring 4 cups of salted water to a boil in a medium pot", "Stir-fry pantry beans with garlic for 3 minutes").`;

    const userPrompt = `Generate exactly 3 tailored meal ideas with complete Cooking To-Do Lists based on my constraints:
- Available Time: ${timeAvailable} minutes
- Budget: $${budget}
- Pantry: [${pantry.join(", ")}]
- Dietary Preferences: [${dietaryPreferences.join(", ")}]
- Energy Level: ${energyLevel}

Ensure all steps in the Cooking To-Do List are highly interactive, practical, and clear.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: mealResponseSchema,
        temperature: 0.7,
      },
    });

    const textOutput = response.text;
    if (!textOutput) {
      throw new Error("Empty response returned from Gemini API");
    }

    const data = JSON.parse(textOutput);
    res.json(data);
  } catch (error: any) {
    console.error("Error in /api/recommend-meals:", error);
    res.status(500).json({ error: error.message || "An error occurred while generating your cooking to-do list." });
  }
});

// Setup Vite development server or production static serving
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
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
