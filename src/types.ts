export interface CookingTask {
  id: string;
  stepNumber: number;
  instruction: string;
  durationMinutes?: number; // Optional timed step duration
  section: "prep" | "cooking" | "assembly";
  ingredientsNeeded: string[];
}

export interface MealRecommendation {
  id: string;
  title: string;
  description: string;
  prepTime: number;
  cookTime: number;
  energyNeeded: "low" | "medium" | "high";
  dietaryTags: string[];
  budgetEstimate: string;
  extraIngredientsNeeded: string[];
  cookingToDoList: CookingTask[];
}

export interface KitchenProfile {
  timeAvailable: number; // minutes
  budget: number; // dollars
  pantry: string[];
  dietaryPreferences: string[];
  energyLevel: "low" | "medium" | "high";
}

export interface ActiveCookingSession {
  mealId: string;
  completedTaskIds: string[];
  notes: { [taskId: string]: string }; // Custom substitution notes or personal reminders per task
  startTime: number; // Unix timestamp when cooking started
  completedAt?: number; // Unix timestamp when cooking was finished
}
