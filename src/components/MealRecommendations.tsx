import React from "react";
import { MealRecommendation } from "../types";
import { Clock, Battery, Tag, ArrowLeft, ChevronRight, CheckCircle2 } from "lucide-react";
import { motion } from "motion/react";

interface MealRecommendationsProps {
  meals: MealRecommendation[];
  onSelect: (meal: MealRecommendation) => void;
  onBack: () => void;
}

export default function MealRecommendations({ meals, onSelect, onBack }: MealRecommendationsProps) {
  return (
    <div className="space-y-8" id="meal-recommendations-container">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors cursor-pointer group"
          >
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
            Back to Kitchen Setup
          </button>
          <h2 className="font-display text-2xl md:text-3xl text-slate-800 font-bold tracking-tight">
            Gemini Chef Recommendations
          </h2>
          <p className="text-slate-500 font-sans text-sm md:text-base">
            Select one of the three personalized, time-optimized cooking checklists below.
          </p>
        </div>
      </div>

      {/* Grid of Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {meals.map((meal, index) => {
          const totalTime = meal.prepTime + meal.cookTime;
          const energyColors = {
            low: "bg-emerald-50 text-emerald-700 border-emerald-100",
            medium: "bg-amber-50 text-amber-700 border-amber-100",
            high: "bg-rose-50 text-rose-700 border-rose-100"
          };
          const energyLabel = meal.energyNeeded === "low" ? "Minimal Effort" : meal.energyNeeded === "medium" ? "Standard effort" : "Epic effort";

          return (
            <motion.div
              key={meal.id || index}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.3 }}
              className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden flex flex-col hover:shadow-md hover:border-slate-200/80 transition-all duration-300 h-full"
            >
              {/* Card Body */}
              <div className="p-6 flex-1 flex flex-col space-y-5">
                {/* Header info */}
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={`text-[10px] font-mono uppercase tracking-wider font-semibold border px-2 py-0.5 rounded-full ${energyColors[meal.energyNeeded] || energyColors.medium}`}>
                      {energyLabel}
                    </span>
                    {meal.dietaryTags.slice(0, 2).map((tag) => (
                      <span key={tag} className="text-[10px] font-sans font-medium text-slate-600 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-full">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <h3 className="font-display font-bold text-slate-800 text-lg leading-tight md:text-xl">
                    {meal.title}
                  </h3>
                  <p className="font-sans text-slate-500 text-xs md:text-sm leading-relaxed line-clamp-3">
                    {meal.description}
                  </p>
                </div>

                {/* Metrics row */}
                <div className="grid grid-cols-2 gap-3 border-y border-slate-50 py-3 text-slate-600">
                  <div className="flex items-center gap-2">
                    <div className="bg-slate-50 p-1.5 rounded-lg text-slate-500">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-mono uppercase">Total Time</p>
                      <p className="text-xs font-semibold font-sans">{totalTime} mins</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="bg-slate-50 p-1.5 rounded-lg text-slate-500">
                      <Battery className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-mono uppercase">Ratio</p>
                      <p className="text-xs font-semibold font-sans text-slate-500">
                        {meal.prepTime}m prep / {meal.cookTime}m cook
                      </p>
                    </div>
                  </div>
                </div>

                {/* Shopping items warning */}
                <div className="space-y-2">
                  <p className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">Shopping / Extra Items Needed</p>
                  {meal.extraIngredientsNeeded.length === 0 ? (
                    <div className="bg-emerald-50/50 text-emerald-800 border border-emerald-100/50 p-2.5 rounded-xl text-xs flex items-center gap-1.5 font-medium">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      100% Pantry-friendly! No shopping needed.
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <p className="text-xs text-slate-500 font-semibold mb-1">{meal.budgetEstimate}</p>
                      <div className="flex flex-wrap gap-1">
                        {meal.extraIngredientsNeeded.map((ing) => (
                          <span key={ing} className="bg-indigo-50 text-indigo-700 text-[10px] px-2 py-0.5 rounded-md font-sans">
                            + {ing}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Preview checklist steps */}
                <div className="space-y-2 flex-1">
                  <p className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">Preview To-Do Steps ({meal.cookingToDoList.length})</p>
                  <ul className="space-y-1.5">
                    {meal.cookingToDoList.slice(0, 3).map((step, sIdx) => (
                      <li key={step.id || sIdx} className="text-xs text-slate-600 flex items-start gap-1.5">
                        <span className="font-mono text-[10px] font-semibold text-slate-400 bg-slate-50 px-1 py-0.2 rounded shrink-0">
                          {sIdx + 1}
                        </span>
                        <span className="truncate leading-relaxed">{step.instruction}</span>
                      </li>
                    ))}
                    {meal.cookingToDoList.length > 3 && (
                      <li className="text-[10px] text-slate-400 italic pl-5">
                        + {meal.cookingToDoList.length - 3} more highly detailed tasks
                      </li>
                    )}
                  </ul>
                </div>
              </div>

              {/* Start Button */}
              <div className="p-4 bg-slate-50 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => onSelect(meal)}
                  className="w-full bg-amber-600 hover:bg-amber-700 text-white font-display font-semibold text-sm py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  Start Interactive To-Do List
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
