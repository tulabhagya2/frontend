import React, { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Smile, Meh, Frown, Laugh, Angry } from "lucide-react";

const moods = [
  { value: "great", icon: Laugh, label: "Great", color: "text-primary hover:bg-primary/10" },
  { value: "good", icon: Smile, label: "Good", color: "text-chart-2 hover:bg-chart-2/10" },
  { value: "okay", icon: Meh, label: "Okay", color: "text-accent hover:bg-accent/10" },
  { value: "bad", icon: Frown, label: "Bad", color: "text-chart-5 hover:bg-chart-5/10" },
  { value: "terrible", icon: Angry, label: "Terrible", color: "text-destructive hover:bg-destructive/10" },
];

const energyLevels = [1, 2, 3, 4, 5];

export default function MoodLogger({ todayMood, onSave }) {
  const [selectedMood, setSelectedMood] = useState(todayMood?.mood || null);
  const [energy, setEnergy] = useState(todayMood?.energy_level || 3);
  const [notes, setNotes] = useState(todayMood?.notes || "");
  const [showForm, setShowForm] = useState(!todayMood);

  if (!showForm && todayMood) {
    const currentMood = moods.find(m => m.value === todayMood.mood);
    const MoodIcon = currentMood?.icon || Meh;
    return (
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium text-muted-foreground tracking-wide uppercase">Today's Mood</h3>
        </div>
        <div className="flex items-center gap-3">
          <MoodIcon className={`w-8 h-8 ${currentMood?.color?.split(" ")[0]}`} />
          <div>
            <p className="font-semibold capitalize">{todayMood.mood}</p>
            <p className="text-xs text-muted-foreground">Energy: {todayMood.energy_level}/5</p>
          </div>
          <Button variant="ghost" size="sm" className="ml-auto text-xs" onClick={() => setShowForm(true)}>
            Update
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card rounded-2xl p-6">
      <h3 className="text-sm font-medium text-muted-foreground tracking-wide uppercase mb-4">
        How are you feeling?
      </h3>

      <div className="flex justify-between mb-5">
        {moods.map((m) => {
          const Icon = m.icon;
          return (
            <motion.button
              key={m.value}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setSelectedMood(m.value)}
              className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${
                selectedMood === m.value ? "bg-primary/10 ring-2 ring-primary/30" : m.color
              }`}
            >
              <Icon className={`w-6 h-6 ${selectedMood === m.value ? "text-primary" : ""}`} />
              <span className="text-[10px] font-medium">{m.label}</span>
            </motion.button>
          );
        })}
      </div>

      <div className="mb-4">
        <p className="text-xs text-muted-foreground mb-2">Energy Level</p>
        <div className="flex gap-2">
          {energyLevels.map((level) => (
            <button
              key={level}
              onClick={() => setEnergy(level)}
              className={`flex-1 h-8 rounded-lg text-xs font-medium transition-all ${
                energy >= level ? "gradient-primary text-primary-foreground" : "bg-muted text-muted-foreground"
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      <Textarea
        placeholder="Any thoughts or reflections..."
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        className="h-16 resize-none mb-3 text-sm"
      />

      <Button
        onClick={() => {
          if (selectedMood) {
            onSave({ mood: selectedMood, energy_level: energy, notes });
            setShowForm(false);
          }
        }}
        disabled={!selectedMood}
        className="w-full gradient-primary text-primary-foreground"
        size="sm"
      >
        Save Mood
      </Button>
    </div>
  );
}