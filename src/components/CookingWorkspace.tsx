import React, { useState, useEffect } from "react";
import { MealRecommendation, CookingTask } from "../types";
import { 
  ArrowLeft, CheckCircle2, Circle, Clock, Flame, 
  ChefHat, Play, Pause, RotateCcw, Edit3, 
  Check, ShoppingCart, Award, Sparkles, BookOpen 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface CookingWorkspaceProps {
  meal: MealRecommendation;
  completedTaskIds: string[];
  notes: { [taskId: string]: string };
  onToggleTask: (taskId: string) => void;
  onSaveNote: (taskId: string, note: string) => void;
  onBackToMeals: () => void;
  onCompleteMeal: () => void;
}

export default function CookingWorkspace({
  meal,
  completedTaskIds,
  notes,
  onToggleTask,
  onSaveNote,
  onBackToMeals,
  onCompleteMeal
}: CookingWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<"all" | "prep" | "cooking" | "assembly">("all");
  const [editingNoteTaskId, setEditingNoteTaskId] = useState<string | null>(null);
  const [tempNoteText, setTempNoteText] = useState("");
  const [shoppingChecked, setShoppingChecked] = useState<string[]>([]);

  // Timer state dictionary: { [taskId]: { secondsLeft: number, isRunning: boolean } }
  const [timers, setTimers] = useState<{ [taskId: string]: { secondsLeft: number; isRunning: boolean } }>({});

  // Initialize timers for tasks that have durationMinutes specified
  useEffect(() => {
    const initialTimers: typeof timers = {};
    meal.cookingToDoList.forEach(task => {
      if (task.durationMinutes) {
        initialTimers[task.id] = {
          secondsLeft: task.durationMinutes * 60,
          isRunning: false
        };
      }
    });
    setTimers(initialTimers);
  }, [meal]);

  // Main timer ticking effect
  useEffect(() => {
    const interval = setInterval(() => {
      setTimers(prev => {
        const next = { ...prev };
        let updated = false;
        Object.keys(next).forEach(taskId => {
          if (next[taskId].isRunning && next[taskId].secondsLeft > 0) {
            next[taskId] = {
              ...next[taskId],
              secondsLeft: next[taskId].secondsLeft - 1
            };
            updated = true;
          } else if (next[taskId].isRunning && next[taskId].secondsLeft === 0) {
            next[taskId] = {
              ...next[taskId],
              isRunning: false
            };
            updated = true;
            // Play a gentle notify sound or visual cue if possible (we do standard visual highlight)
          }
        });
        return updated ? next : prev;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const toggleTimer = (taskId: string) => {
    setTimers(prev => {
      if (!prev[taskId]) return prev;
      return {
        ...prev,
        [taskId]: {
          ...prev[taskId],
          isRunning: !prev[taskId].isRunning
        }
      };
    });
  };

  const resetTimer = (taskId: string, originalMinutes: number) => {
    setTimers(prev => {
      if (!prev[taskId]) return prev;
      return {
        ...prev,
        [taskId]: {
          secondsLeft: originalMinutes * 60,
          isRunning: false
        }
      };
    });
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // Filter tasks based on selected tab
  const filteredTasks = meal.cookingToDoList.filter(task => {
    if (activeTab === "all") return true;
    return task.section === activeTab;
  });

  const totalTasksCount = meal.cookingToDoList.length;
  const completedTasksCount = meal.cookingToDoList.filter(t => completedTaskIds.includes(t.id)).length;
  const progressPercentage = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;
  const isFinished = completedTasksCount === totalTasksCount && totalTasksCount > 0;

  const handleStartNoteEdit = (task: CookingTask) => {
    setEditingNoteTaskId(task.id);
    setTempNoteText(notes[task.id] || "");
  };

  const handleSaveNote = (taskId: string) => {
    onSaveNote(taskId, tempNoteText);
    setEditingNoteTaskId(null);
  };

  const toggleShopping = (item: string) => {
    setShoppingChecked(prev => 
      prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]
    );
  };

  return (
    <div className="space-y-8" id="cooking-workspace-root">
      {/* Top Banner Navigation */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBackToMeals}
            className="flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors cursor-pointer group"
          >
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
            Switch Recipe / Back to Recommendations
          </button>
          <h2 className="font-display text-2xl md:text-3xl text-slate-800 font-bold tracking-tight flex items-center gap-2">
            <ChefHat className="w-6 h-6 text-amber-600" />
            {meal.title} To-Do List
          </h2>
          <p className="text-slate-500 font-sans text-xs md:text-sm">
            Check off each bite-sized step as you work. Gemini structured your workflow for peak kitchen efficiency.
          </p>
        </div>

        {/* Action Button */}
        {isFinished && (
          <button
            type="button"
            onClick={onCompleteMeal}
            className="bg-amber-600 hover:bg-amber-700 text-white font-display font-bold text-sm px-5 py-2.5 rounded-xl flex items-center gap-1.5 shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4" /> Celebrate Complete Meal!
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Side: Tasks & Active Interactive Checklist */}
        <div className="lg:col-span-8 space-y-6">
          {/* Progress Indicator Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="font-display font-semibold text-slate-700 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Overall Kitchen Progress
              </span>
              <span className="font-mono font-semibold text-slate-500">
                {completedTasksCount} / {totalTasksCount} tasks ({progressPercentage}%)
              </span>
            </div>
            {/* Progress Bar */}
            <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-emerald-500 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${progressPercentage}%` }}
                transition={{ duration: 0.3, ease: "easeOut" }}
              />
            </div>
            {isFinished && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-emerald-50 text-emerald-800 text-xs px-3 py-2 rounded-xl border border-emerald-100 font-medium flex items-center gap-2"
              >
                <Award className="w-4 h-4 text-emerald-600 shrink-0" />
                Incredible chef skills! All steps checked off. Make sure to complete the cooking log!
              </motion.div>
            )}
          </div>

          {/* Tab Filter Toggles */}
          <div className="flex overflow-x-auto pb-1 gap-2">
            {[
              { id: "all", name: "All Tasks" },
              { id: "prep", name: "1. Prep Work" },
              { id: "cooking", name: "2. Cooking" },
              { id: "assembly", name: "3. Assembly & Serve" }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2 rounded-xl text-xs font-display font-semibold border whitespace-nowrap transition-all duration-150 cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-slate-800 border-slate-800 text-white shadow-xs"
                    : "bg-white border-slate-100 text-slate-500 hover:bg-slate-50 hover:border-slate-200"
                }`}
              >
                {tab.name}
              </button>
            ))}
          </div>

          {/* Checklist Area */}
          <div className="space-y-4">
            {filteredTasks.length === 0 ? (
              <div className="bg-slate-50/50 border border-dashed border-slate-200 rounded-2xl p-8 text-center text-slate-400 text-xs">
                No tasks available for this section filter. Check "All Tasks" to see the full plan.
              </div>
            ) : (
              filteredTasks.map((task, idx) => {
                const isChecked = completedTaskIds.includes(task.id);
                const hasTimer = !!task.durationMinutes;
                const timerState = timers[task.id];
                const isTimerRunning = timerState?.isRunning || false;
                const secondsLeft = timerState?.secondsLeft ?? 0;
                const isTimerFinished = hasTimer && secondsLeft === 0;

                return (
                  <motion.div
                    key={task.id}
                    layoutId={`task-${task.id}`}
                    className={`p-5 rounded-2xl border transition-all duration-200 flex gap-4 bg-white ${
                      isChecked 
                        ? "border-emerald-100/80 bg-emerald-50/10 shadow-3xs" 
                        : "border-slate-100 shadow-4xs hover:border-slate-200"
                    }`}
                  >
                    {/* Checkbox Icon */}
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      className="mt-1 shrink-0 text-slate-400 hover:text-emerald-600 transition-colors cursor-pointer"
                    >
                      {isChecked ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-300" />
                      )}
                    </button>

                    {/* Step Content */}
                    <div className="flex-1 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[10px] font-semibold text-slate-400 bg-slate-50 px-2 py-0.5 rounded uppercase">
                          Step {task.stepNumber} • {task.section}
                        </span>
                        
                        {/* Timed Step Indicator pill */}
                        {hasTimer && (
                          <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                            isTimerFinished 
                              ? "bg-rose-100 text-rose-700 animate-pulse" 
                              : isTimerRunning 
                              ? "bg-emerald-100 text-emerald-800" 
                              : "bg-slate-100 text-slate-500"
                          }`}>
                            <Flame className={`w-3 h-3 ${isTimerRunning ? "animate-bounce" : ""}`} />
                            {isTimerFinished ? "TIMEOUT" : `${task.durationMinutes}m Timed`}
                          </span>
                        )}
                      </div>

                      {/* Main Task Description */}
                      <p className={`font-sans text-sm text-slate-700 leading-relaxed ${
                        isChecked ? "text-slate-400 strike-through-line active line-through" : ""
                      }`}>
                        {task.instruction}
                      </p>

                      {/* Ingredients used in this step */}
                      {task.ingredientsNeeded && task.ingredientsNeeded.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1">
                          <span className="text-[10px] font-mono text-slate-400 mr-1 uppercase">Using:</span>
                          {task.ingredientsNeeded.map(ing => (
                            <span key={ing} className="bg-amber-50 text-amber-800 border border-amber-100 text-[10px] px-1.5 py-0.2 rounded font-sans">
                              {ing}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Active Countdown Timer Block */}
                      {hasTimer && timerState && (
                        <div className={`p-3 rounded-xl flex items-center justify-between gap-4 border transition-all ${
                          isTimerFinished 
                            ? "bg-rose-50 border-rose-100" 
                            : isTimerRunning 
                            ? "bg-emerald-50/50 border-emerald-100/50" 
                            : "bg-slate-50 border-slate-100"
                        }`}>
                          <div className="flex items-center gap-2">
                            <Clock className={`w-4 h-4 ${isTimerRunning ? "text-emerald-600" : "text-slate-400"}`} />
                            <span className="font-mono font-semibold text-sm tracking-wider text-slate-700">
                              {formatTime(secondsLeft)}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => toggleTimer(task.id)}
                              className={`p-1 rounded-lg border transition-all cursor-pointer ${
                                isTimerRunning
                                  ? "bg-amber-100 border-amber-200 text-amber-700 hover:bg-amber-200"
                                  : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                              }`}
                              title={isTimerRunning ? "Pause timer" : "Start timer"}
                            >
                              {isTimerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                            </button>
                            <button
                              type="button"
                              onClick={() => resetTimer(task.id, task.durationMinutes || 0)}
                              className="p-1 rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 cursor-pointer transition-all"
                              title="Reset timer"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Custom User substitution notes block */}
                      <div className="space-y-1">
                        {editingNoteTaskId === task.id ? (
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={tempNoteText}
                              onChange={(e) => setTempNoteText(e.target.value)}
                              className="flex-1 px-3 py-1 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-amber-500 font-sans"
                              placeholder="e.g. Subbed dairy butter with olive oil..."
                            />
                            <button
                              type="button"
                              onClick={() => handleSaveNote(task.id)}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white px-2 py-1 rounded-lg text-xs font-semibold cursor-pointer"
                            >
                              <Check className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingNoteTaskId(null)}
                              className="bg-slate-100 hover:bg-slate-200 text-slate-500 px-2 py-1 rounded-lg text-xs cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            {notes[task.id] ? (
                              <div className="bg-amber-50/40 border border-amber-100 p-2 rounded-lg text-xs font-sans text-amber-900 flex-1 flex justify-between items-center">
                                <span className="italic leading-relaxed">Note: "{notes[task.id]}"</span>
                                <button
                                  type="button"
                                  onClick={() => handleStartNoteEdit(task)}
                                  className="text-amber-700 hover:text-amber-900 ml-2"
                                >
                                  <Edit3 className="w-3 h-3" />
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleStartNoteEdit(task)}
                                className="text-[11px] font-sans text-slate-400 hover:text-amber-600 transition-colors flex items-center gap-1 cursor-pointer"
                              >
                                <Edit3 className="w-3 h-3" /> Add Substitution Note / Ingredient Change
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Side: Sidebar - Ingredients list and cooking tips */}
        <div className="lg:col-span-4 space-y-6">
          {/* Shopping Checklist Card */}
          {meal.extraIngredientsNeeded.length > 0 && (
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4">
              <h3 className="font-display font-semibold text-slate-800 text-sm flex items-center gap-1.5">
                <ShoppingCart className="w-4 h-4 text-indigo-500" />
                Shopping & Prep Checklist
              </h3>
              <p className="text-xs text-slate-400">
                Check off items as you gather them from the store or cupboard to prep your station:
              </p>
              <div className="space-y-2">
                {meal.extraIngredientsNeeded.map((item) => {
                  const isChecked = shoppingChecked.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleShopping(item)}
                      className={`w-full p-2.5 rounded-xl border text-left text-xs font-sans flex items-center gap-2 transition-all cursor-pointer ${
                        isChecked
                          ? "bg-indigo-50/40 border-indigo-100 text-indigo-800 line-through opacity-70"
                          : "bg-slate-50/50 border-slate-100 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {isChecked ? (
                        <Check className="w-4 h-4 text-indigo-600 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-300 shrink-0" />
                      )}
                      <span>{item}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Active Recipe Stats Panel */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4">
            <h3 className="font-display font-semibold text-slate-800 text-sm flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-amber-500" />
              Workflow Details
            </h3>
            
            <div className="space-y-3 text-xs">
              <div className="flex justify-between border-b border-slate-50 pb-2">
                <span className="text-slate-400">Pantry Ingredients Utilized</span>
                <span className="font-semibold text-slate-700">Maximized</span>
              </div>
              <div className="flex justify-between border-b border-slate-50 pb-2">
                <span className="text-slate-400">Prep Stage Steps</span>
                <span className="font-semibold text-slate-700">
                  {meal.cookingToDoList.filter(t => t.section === "prep").length}
                </span>
              </div>
              <div className="flex justify-between border-b border-slate-50 pb-2">
                <span className="text-slate-400">Active Cooking Steps</span>
                <span className="font-semibold text-slate-700">
                  {meal.cookingToDoList.filter(t => t.section === "cooking").length}
                </span>
              </div>
              <div className="flex justify-between border-b border-slate-50 pb-2">
                <span className="text-slate-400">Assembly & Plating Steps</span>
                <span className="font-semibold text-slate-700">
                  {meal.cookingToDoList.filter(t => t.section === "assembly").length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Energy Profile Matched</span>
                <span className="font-semibold text-slate-700 uppercase">{meal.energyNeeded}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
