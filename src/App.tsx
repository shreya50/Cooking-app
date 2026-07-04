import React, { useState, useEffect } from "react";
import { KitchenProfile, MealRecommendation, ActiveCookingSession } from "./types";
import { DEFAULT_PANTRY } from "./constants";
import KitchenSetup from "./components/KitchenSetup";
import MealRecommendations from "./components/MealRecommendations";
import CookingWorkspace from "./components/CookingWorkspace";
import { 
  Sparkles, CookingPot, History, BookOpen, AlertCircle, 
  X, Calendar, ClipboardCheck, ArrowRight, RefreshCw, ChefHat
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Local storage keys
const HISTORY_STORAGE_KEY = "cooking_todo_journal_history";
const PROFILE_STORAGE_KEY = "cooking_todo_kitchen_profile";

interface SavedCookLog {
  id: string;
  mealTitle: string;
  completedAt: string;
  totalSteps: number;
  dietaryTags: string[];
  energyNeeded: string;
  notes: { [taskId: string]: string };
}

export default function App() {
  // Screens: "setup" | "recommendations" | "workspace"
  const [screen, setScreen] = useState<"setup" | "recommendations" | "workspace">("setup");
  
  // Kitchen state
  const [profile, setProfile] = useState<KitchenProfile>(() => {
    const saved = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Fallback
      }
    }
    return {
      timeAvailable: 35,
      budget: 15,
      pantry: [...DEFAULT_PANTRY],
      dietaryPreferences: [],
      energyLevel: "medium"
    };
  });

  // Persist profile
  useEffect(() => {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  }, [profile]);

  // Recommendation & Active session states
  const [meals, setMeals] = useState<MealRecommendation[]>([]);
  const [selectedMeal, setSelectedMeal] = useState<MealRecommendation | null>(null);
  const [activeSession, setActiveSession] = useState<ActiveCookingSession | null>(null);
  
  // Completed Cooks History
  const [history, setHistory] = useState<SavedCookLog[]>(() => {
    const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Fallback
      }
    }
    return [];
  });

  // Loading, Errors, and Notification triggers
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [celebratingLog, setCelebratingLog] = useState<SavedCookLog | null>(null);

  const fetchRecommendations = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const response = await fetch("/api/recommend-meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile)
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Server responded with ${response.status}`);
      }

      const data = await response.json();
      if (!data.meals || !Array.isArray(data.meals) || data.meals.length === 0) {
        throw new Error("Invalid response format received from AI server.");
      }

      setMeals(data.meals);
      setScreen("recommendations");
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to load meal recommendations. Please check server connections and secrets.");
    } finally {
      setIsLoading(false);
    }
  };

  const startCookingSession = (meal: MealRecommendation) => {
    setSelectedMeal(meal);
    setActiveSession({
      mealId: meal.id,
      completedTaskIds: [],
      notes: {},
      startTime: Math.floor(Date.now() / 1000)
    });
    setScreen("workspace");
  };

  const handleToggleTask = (taskId: string) => {
    if (!activeSession) return;
    const completed = activeSession.completedTaskIds.includes(taskId)
      ? activeSession.completedTaskIds.filter(id => id !== taskId)
      : [...activeSession.completedTaskIds, taskId];
    
    setActiveSession({
      ...activeSession,
      completedTaskIds: completed
    });
  };

  const handleSaveNote = (taskId: string, note: string) => {
    if (!activeSession) return;
    setActiveSession({
      ...activeSession,
      notes: {
        ...activeSession.notes,
        [taskId]: note
      }
    });
  };

  const handleCompleteMeal = () => {
    if (!selectedMeal || !activeSession) return;

    const newLog: SavedCookLog = {
      id: `cook-${Date.now()}`,
      mealTitle: selectedMeal.title,
      completedAt: new Date().toLocaleDateString(undefined, { 
        month: "short", 
        day: "numeric", 
        hour: "2-digit", 
        minute: "2-digit" 
      }),
      totalSteps: selectedMeal.cookingToDoList.length,
      dietaryTags: selectedMeal.dietaryTags,
      energyNeeded: selectedMeal.energyNeeded,
      notes: { ...activeSession.notes }
    };

    const updatedHistory = [newLog, ...history];
    setHistory(updatedHistory);
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updatedHistory));

    setCelebratingLog(newLog);
    
    // Reset back to setup screen
    setScreen("setup");
    setSelectedMeal(null);
    setActiveSession(null);
  };

  const clearHistory = () => {
    if (window.confirm("Are you sure you want to clear your entire Cooking Journal?")) {
      setHistory([]);
      localStorage.removeItem(HISTORY_STORAGE_KEY);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-800 font-sans flex flex-col" id="app-root">
      {/* Dynamic Ambient Background Elements */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-200/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-[400px] h-[400px] bg-rose-200/10 rounded-full blur-3xl pointer-events-none" />

      {/* Elegant Toast-style alert banner */}
      {errorMsg && (
        <div className="bg-rose-50 border-b border-rose-100 text-rose-800 px-4 py-3" id="error-alert">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
              <p className="text-xs md:text-sm font-medium">{errorMsg}</p>
            </div>
            <button
              onClick={() => setErrorMsg(null)}
              className="text-rose-500 hover:text-rose-800 font-bold p-1 rounded-md transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Global Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-100 px-4 py-4 md:py-5 shadow-2xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Logo Brand */}
          <div className="flex items-center gap-2.5">
            <div className="bg-amber-600 p-2.5 rounded-xl shadow-xs text-white">
              <ChefHat className="w-5.5 h-5.5" />
            </div>
            <div>
              <h1 className="font-display font-bold text-lg md:text-xl text-slate-800 leading-tight">
                AI Cooking To-Do
              </h1>
              <p className="text-[10px] md:text-xs font-mono font-medium text-amber-600 tracking-wide uppercase">
                Hackathon Smart Chef Checklist
              </p>
            </div>
          </div>

          {/* Quick Stats & Journal Button */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowHistoryModal(true)}
              className="flex items-center gap-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-100 hover:border-slate-200 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:text-slate-800 transition-all cursor-pointer"
            >
              <History className="w-4 h-4 text-slate-500" />
              <span>Cooking Journal ({history.length})</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8 md:py-12 z-10">
        <AnimatePresence mode="wait">
          {screen === "setup" && (
            <motion.div
              key="setup"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <KitchenSetup
                profile={profile}
                onChange={setProfile}
                onSubmit={fetchRecommendations}
                isLoading={isLoading}
              />
            </motion.div>
          )}

          {screen === "recommendations" && (
            <motion.div
              key="recommendations"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <MealRecommendations
                meals={meals}
                onSelect={startCookingSession}
                onBack={() => setScreen("setup")}
              />
            </motion.div>
          )}

          {screen === "workspace" && selectedMeal && activeSession && (
            <motion.div
              key="workspace"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <CookingWorkspace
                meal={selectedMeal}
                completedTaskIds={activeSession.completedTaskIds}
                notes={activeSession.notes}
                onToggleTask={handleToggleTask}
                onSaveNote={handleSaveNote}
                onBackToMeals={() => setScreen("recommendations")}
                onCompleteMeal={handleCompleteMeal}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Celebration Overlay Modal */}
      {celebratingLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full border border-slate-100 shadow-2xl space-y-6 text-center"
          >
            <div className="mx-auto w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center text-amber-600">
              <Sparkles className="w-8 h-8 animate-bounce" />
            </div>

            <div className="space-y-2">
              <h3 className="font-display text-xl md:text-2xl font-bold text-slate-800">
                Meal Completed!
              </h3>
              <p className="text-slate-500 font-sans text-xs md:text-sm leading-relaxed">
                Congratulations! You completed all task steps for <strong className="text-slate-700">{celebratingLog.mealTitle}</strong>. Your cook has been saved to your personal history journal.
              </p>
            </div>

            {Object.keys(celebratingLog.notes).length > 0 && (
              <div className="bg-slate-50 rounded-2xl p-4 text-left space-y-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold">Your Substitutions Logged:</span>
                <ul className="space-y-1 text-xs text-slate-600">
                  {Object.entries(celebratingLog.notes).map(([taskId, note], i) => (
                    <li key={i} className="list-disc pl-4 ml-1 italic font-sans leading-relaxed">
                      "{note}"
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <button
              type="button"
              onClick={() => setCelebratingLog(null)}
              className="w-full bg-slate-800 hover:bg-slate-900 text-white font-display font-semibold py-3 px-4 rounded-xl text-sm transition-colors cursor-pointer"
            >
              Awesome, Start Another Cook!
            </button>
          </motion.div>
        </div>
      )}

      {/* Cooking Journal Modal */}
      {showHistoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs" id="history-modal">
          <motion.div
            initial={{ scale: 0.98, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl p-6 md:p-8 max-w-2xl w-full border border-slate-100 shadow-2xl flex flex-col max-h-[85vh]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-amber-600" />
                <h3 className="font-display text-lg md:text-xl font-bold text-slate-800">
                  Your Cooking Journal
                </h3>
              </div>
              <button
                onClick={() => setShowHistoryModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-50 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* List Body */}
            <div className="flex-1 overflow-y-auto py-4 space-y-4">
              {history.length === 0 ? (
                <div className="text-center py-12 text-slate-400 space-y-2">
                  <BookOpen className="w-10 h-10 mx-auto opacity-50" />
                  <p className="text-xs italic">Your kitchen history is currently empty.</p>
                  <p className="text-[11px]">Check off tasks and complete meals to log them in your cooking journal!</p>
                </div>
              ) : (
                history.map((log) => (
                  <div key={log.id} className="bg-slate-50 rounded-2xl p-4 border border-slate-100/80 space-y-3">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <h4 className="font-display font-bold text-slate-800 text-sm md:text-base leading-snug">
                          {log.mealTitle}
                        </h4>
                        <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1 font-sans">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{log.completedAt}</span>
                          <span>•</span>
                          <span>{log.totalSteps} checklist tasks completed</span>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono uppercase bg-slate-200 text-slate-700 px-2.5 py-0.5 rounded-full shrink-0 font-semibold">
                        {log.energyNeeded}
                      </span>
                    </div>

                    {/* Dietary Tags & Substitution Details */}
                    <div className="flex flex-wrap gap-1">
                      {log.dietaryTags.map(tag => (
                        <span key={tag} className="text-[9px] bg-white border border-slate-150 px-1.5 py-0.1 text-slate-500 rounded font-sans uppercase">
                          {tag}
                        </span>
                      ))}
                    </div>

                    {Object.keys(log.notes).length > 0 && (
                      <div className="pt-2 border-t border-slate-100/60 text-xs">
                        <span className="font-semibold text-slate-500">Substitution & Cooking Notes:</span>
                        <ul className="space-y-1 mt-1 text-slate-600 pl-3">
                          {Object.entries(log.notes).map(([taskId, note], index) => (
                            <li key={index} className="list-disc leading-relaxed text-slate-500 italic">
                              "{note}"
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-slate-100 pt-4 flex justify-between items-center">
              {history.length > 0 ? (
                <button
                  type="button"
                  onClick={clearHistory}
                  className="text-xs text-rose-500 hover:text-rose-700 font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  Clear Entire Journal
                </button>
              ) : <div />}
              <button
                type="button"
                onClick={() => setShowHistoryModal(false)}
                className="bg-slate-800 hover:bg-slate-900 text-white font-display font-semibold text-xs py-2 px-4 rounded-xl transition-colors cursor-pointer"
              >
                Close Journal
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Global Footer */}
      <footer className="bg-white border-t border-slate-100 py-6 px-4 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400 font-sans">
          <p>© 2026 AI Cooking To-Do List Applet • Custom-crafted using Gemini 3.5 & Tailwind</p>
          <div className="flex gap-4">
            <span className="text-slate-300">|</span>
            <span className="font-mono text-[10px]">100% Client-Side Persistence Secured</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
