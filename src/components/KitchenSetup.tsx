import React, { useState } from "react";
import { KitchenProfile } from "../types";
import { POPULAR_PANTRY_ITEMS, DIETARY_PREFERENCES } from "../constants";
import { Plus, X, Clock, DollarSign, Battery, Heart, Trash2, CookingPot, PlusCircle } from "lucide-react";
import { motion } from "motion/react";

interface KitchenSetupProps {
  profile: KitchenProfile;
  onChange: (profile: KitchenProfile) => void;
  onSubmit: () => void;
  isLoading: boolean;
}

export default function KitchenSetup({ profile, onChange, onSubmit, isLoading }: KitchenSetupProps) {
  const [customItem, setCustomItem] = useState("");

  const addPantryItem = (item: string) => {
    const cleanItem = item.trim();
    if (cleanItem && !profile.pantry.some(p => p.toLowerCase() === cleanItem.toLowerCase())) {
      onChange({
        ...profile,
        pantry: [...profile.pantry, cleanItem]
      });
    }
  };

  const removePantryItem = (item: string) => {
    onChange({
      ...profile,
      pantry: profile.pantry.filter(p => p !== item)
    });
  };

  const toggleDietary = (id: string) => {
    const isSelected = profile.dietaryPreferences.includes(id);
    const updated = isSelected
      ? profile.dietaryPreferences.filter(p => p !== id)
      : [...profile.dietaryPreferences, id];
    onChange({
      ...profile,
      dietaryPreferences: updated
    });
  };

  const handleCustomItemSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customItem) {
      addPantryItem(customItem);
      setCustomItem("");
    }
  };

  return (
    <div className="space-y-8" id="kitchen-setup-container">
      {/* Intro Header */}
      <div className="text-center md:text-left space-y-2">
        <h2 className="font-display text-2xl md:text-3xl text-slate-800 font-bold tracking-tight">
          What is in your kitchen today?
        </h2>
        <p className="text-slate-500 font-sans text-sm md:text-base max-w-xl">
          Enter your current constraints, available ingredients, and energy levels. Gemini AI will build a custom Cooking To-Do List for you.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Side: Parameters (Time, Budget, Energy, Dietary) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Energy Level Selector */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <Battery className="w-5 h-5 text-amber-500" />
              <label className="font-display font-medium text-slate-700 text-sm">Your Energy Level</label>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(["low", "medium", "high"] as const).map((lvl) => {
                const label = lvl === "low" ? "Minimal" : lvl === "medium" ? "Standard" : "Chef Mode";
                const desc = lvl === "low" ? "1-pot & toast" : lvl === "medium" ? "Regular meal" : "Epic & hands-on";
                const active = profile.energyLevel === lvl;

                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => onChange({ ...profile, energyLevel: lvl })}
                    className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all duration-200 cursor-pointer ${
                      active
                        ? "bg-amber-50 border-amber-400 text-amber-900 shadow-2xs"
                        : "bg-slate-50/50 border-slate-100 text-slate-600 hover:bg-slate-50 hover:border-slate-200"
                    }`}
                  >
                    <span className="font-sans text-xs font-semibold uppercase tracking-wider">{label}</span>
                    <span className="font-sans text-[10px] text-slate-500 mt-1 leading-tight">{desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Time Available */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-emerald-500" />
                <label className="font-display font-medium text-slate-700 text-sm">Max Total Cooking Time</label>
              </div>
              <span className="font-mono text-sm font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                {profile.timeAvailable} mins
              </span>
            </div>
            <input
              type="range"
              min="10"
              max="120"
              step="5"
              value={profile.timeAvailable}
              onChange={(e) => onChange({ ...profile, timeAvailable: parseInt(e.target.value) })}
              className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>10m (Quick snack)</span>
              <span>60m</span>
              <span>120m (Slow cooking)</span>
            </div>
          </div>

          {/* Budget Limit */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-indigo-500" />
                <label className="font-display font-medium text-slate-700 text-sm">Extra Shopping Budget</label>
              </div>
              <span className={`font-mono text-sm font-semibold px-2.5 py-0.5 rounded-full ${
                profile.budget === 0 ? "text-indigo-700 bg-indigo-50" : "text-slate-700 bg-slate-100"
              }`}>
                {profile.budget === 0 ? "Utilize Pantry Only" : `$${profile.budget}`}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="50"
              step="5"
              value={profile.budget}
              onChange={(e) => onChange({ ...profile, budget: parseInt(e.target.value) })}
              className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>$0 (No extra items)</span>
              <span>$25</span>
              <span>$50 (Full buy allowed)</span>
            </div>
          </div>

          {/* Dietary Preferences */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-rose-500" />
              <label className="font-display font-medium text-slate-700 text-sm">Dietary Toggles</label>
            </div>
            <div className="flex flex-wrap gap-2">
              {DIETARY_PREFERENCES.map((pref) => {
                const active = profile.dietaryPreferences.includes(pref.id);
                return (
                  <button
                    key={pref.id}
                    type="button"
                    onClick={() => toggleDietary(pref.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-sans border transition-all duration-150 cursor-pointer ${
                      active
                        ? "bg-rose-50 border-rose-300 text-rose-700 shadow-2xs font-medium"
                        : "bg-slate-50 border-slate-100 text-slate-600 hover:bg-slate-100 hover:border-slate-200"
                    }`}
                    title={pref.description}
                  >
                    {pref.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Side: Pantry Manager */}
        <div className="lg:col-span-7 flex flex-col space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs flex-1 flex flex-col space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h3 className="font-display font-semibold text-slate-800 text-base flex items-center gap-2">
                <CookingPot className="w-5 h-5 text-amber-600" />
                Pantry & Fridge Inventory
              </h3>
              <form onSubmit={handleCustomItemSubmit} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add custom ingredient..."
                  value={customItem}
                  onChange={(e) => setCustomItem(e.target.value)}
                  className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-amber-500 font-sans w-full sm:w-44"
                />
                <button
                  type="submit"
                  className="bg-amber-600 hover:bg-amber-700 text-white p-1.5 rounded-lg flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </form>
            </div>

            {/* Current Items Pills */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-sans text-xs text-slate-400 uppercase tracking-wider">Currently Added ({profile.pantry.length})</span>
                {profile.pantry.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onChange({ ...profile, pantry: [] })}
                    className="text-xs text-slate-400 hover:text-rose-600 flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Clear All
                  </button>
                )}
              </div>
              <div className="min-h-16 p-3 bg-slate-50/50 rounded-xl border border-dashed border-slate-200 flex flex-wrap gap-2 items-center">
                {profile.pantry.length === 0 ? (
                  <p className="text-xs text-slate-400 italic text-center w-full">No items added. Click category items below or type to add ingredients!</p>
                ) : (
                  profile.pantry.map((item) => (
                    <span
                      key={item}
                      className="bg-amber-100/70 border border-amber-200 text-amber-900 px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5"
                    >
                      {item}
                      <button
                        type="button"
                        onClick={() => removePantryItem(item)}
                        className="hover:bg-amber-200 rounded-full p-0.5 text-amber-700 transition-colors cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Quick-Add Categories */}
            <div className="space-y-4 flex-1 overflow-y-auto max-h-72 pr-1">
              <span className="font-sans text-xs text-slate-400 uppercase tracking-wider">Quick-Add Pantry Staples</span>
              <div className="space-y-4">
                {Object.entries(POPULAR_PANTRY_ITEMS).map(([category, items]) => (
                  <div key={category} className="space-y-1.5">
                    <h4 className="font-sans text-xs font-semibold text-slate-500">{category}</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {items.map((item) => {
                        const inPantry = profile.pantry.some(p => p.toLowerCase() === item.toLowerCase());
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => inPantry ? removePantryItem(item) : addPantryItem(item)}
                            className={`px-2 py-1 rounded-md text-[11px] font-sans transition-all duration-150 flex items-center gap-1 cursor-pointer ${
                              inPantry
                                ? "bg-amber-600 text-white"
                                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                            }`}
                          >
                            {inPantry ? <X className="w-2.5 h-2.5" /> : <PlusCircle className="w-2.5 h-2.5" />}
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <div className="flex justify-center md:justify-end pt-2">
        <button
          type="button"
          onClick={onSubmit}
          disabled={isLoading || profile.pantry.length === 0}
          className={`px-8 py-4 rounded-xl font-display font-semibold text-white shadow-md flex items-center gap-2 transition-all duration-300 cursor-pointer ${
            profile.pantry.length === 0
              ? "bg-slate-300 cursor-not-allowed opacity-75"
              : "bg-amber-600 hover:bg-amber-700 hover:shadow-lg hover:-translate-y-0.5"
          }`}
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Optimizing Recipe Tasklists...
            </>
          ) : (
            "Analyze and Create Custom To-Do List"
          )}
        </button>
      </div>
    </div>
  );
}
