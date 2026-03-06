import React from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Check, Flame, Droplets, Moon, Brain, Dumbbell, Apple, MoreHorizontal } from "lucide-react";

const iconMap = {
  fitness: Dumbbell,
  nutrition: Apple,
  hydration: Droplets,
  sleep: Moon,
  mindfulness: Brain,
  other: Flame,
};

const colorMap = {
  fitness: "from-rose-500/20 to-orange-500/20 border-rose-500/30",
  nutrition: "from-green-500/20 to-emerald-500/20 border-green-500/30",
  hydration: "from-blue-500/20 to-cyan-500/20 border-blue-500/30",
  sleep: "from-indigo-500/20 to-purple-500/20 border-indigo-500/30",
  mindfulness: "from-violet-500/20 to-pink-500/20 border-violet-500/30",
  other: "from-amber-500/20 to-yellow-500/20 border-amber-500/30",
};

const iconColorMap = {
  fitness: "text-rose-500",
  nutrition: "text-green-500",
  hydration: "text-blue-500",
  sleep: "text-indigo-500",
  mindfulness: "text-violet-500",
  other: "text-amber-500",
};

export default function HabitCard({ habit, todayLog, onLog, onEdit }) {
  const Icon = iconMap[habit.category] || Flame;
  const progress = todayLog ? Math.min((todayLog.value / habit.goal_value) * 100, 100) : 0;
  const isComplete = progress >= 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative rounded-2xl border bg-gradient-to-br ${colorMap[habit.category]} p-4 overflow-hidden transition-all hover:shadow-md`}
    >
      {isComplete && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute top-3 right-3 w-6 h-6 rounded-full bg-primary flex items-center justify-center"
        >
          <Check className="w-3.5 h-3.5 text-primary-foreground" />
        </motion.div>
      )}

      <div className="flex items-start gap-3 mb-3">
        <div className={`p-2.5 rounded-xl bg-card/60 backdrop-blur ${iconColorMap[habit.category]}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-sm truncate">{habit.name}</h4>
          <p className="text-xs text-muted-foreground mt-0.5">
            {todayLog?.value || 0} / {habit.goal_value} {habit.goal_unit}
          </p>
        </div>
      </div>

      <div className="h-2 bg-card/40 rounded-full overflow-hidden mb-3">
        <motion.div
          className="h-full rounded-full gradient-primary"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.8 }}
        />
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          {habit.current_streak > 0 && (
            <span className="flex items-center gap-1 text-xs font-medium text-accent">
              <Flame className="w-3 h-3" />
              {habit.current_streak}d streak
            </span>
          )}
        </div>
        <div className="flex gap-1.5">
          <Button
            size="sm"
            variant="ghost"
            className="h-7 w-7 p-0 rounded-lg"
            onClick={() => onEdit(habit)}
          >
            <MoreHorizontal className="w-3.5 h-3.5" />
          </Button>
          {!isComplete && (
            <Button
              size="sm"
              className="h-7 px-3 rounded-lg text-xs gradient-primary text-primary-foreground"
              onClick={() => onLog(habit)}
            >
              Log
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  );
}