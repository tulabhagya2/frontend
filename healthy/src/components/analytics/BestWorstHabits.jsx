import React from "react";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Dumbbell, Apple, Droplets, Moon, Brain, Flame } from "lucide-react";

const iconMap = {
  fitness: Dumbbell, nutrition: Apple, hydration: Droplets,
  sleep: Moon, mindfulness: Brain, other: Flame,
};

export default function BestWorstHabits({ habits, logs }) {
  const habitStats = habits.map(h => {
    const habitLogs = logs.filter(l => l.habit_id === h.id);
    const completedLogs = habitLogs.filter(l => l.completed);
    const rate = habitLogs.length > 0 ? Math.round((completedLogs.length / habitLogs.length) * 100) : 0;
    return { ...h, rate, logCount: habitLogs.length };
  }).sort((a, b) => b.rate - a.rate);

  const best = habitStats.slice(0, 3);
  const worst = habitStats.filter(h => h.logCount > 0).slice(-3).reverse();

  const HabitRow = ({ habit, index, type }) => {
    const Icon = iconMap[habit.category] || Flame;
    return (
      <motion.div
        initial={{ opacity: 0, x: type === "best" ? -10 : 10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.1 }}
        className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-muted/50 transition-colors"
      >
        <div className={`p-1.5 rounded-lg ${type === "best" ? "bg-primary/10" : "bg-destructive/10"}`}>
          <Icon className={`w-4 h-4 ${type === "best" ? "text-primary" : "text-destructive"}`} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{habit.name}</p>
          <p className="text-xs text-muted-foreground">{habit.logCount} logs</p>
        </div>
        <span className={`text-sm font-semibold ${type === "best" ? "text-primary" : "text-destructive"}`}>
          {habit.rate}%
        </span>
      </motion.div>
    );
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-medium text-muted-foreground tracking-wide uppercase">Best Performing</h3>
        </div>
        <div className="space-y-1">
          {best.length > 0 ? best.map((h, i) => (
            <HabitRow key={h.id} habit={h} index={i} type="best" />
          )) : (
            <p className="text-sm text-muted-foreground text-center py-4">No data yet</p>
          )}
        </div>
      </div>

      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <TrendingDown className="w-4 h-4 text-destructive" />
          <h3 className="text-sm font-medium text-muted-foreground tracking-wide uppercase">Needs Attention</h3>
        </div>
        <div className="space-y-1">
          {worst.length > 0 ? worst.map((h, i) => (
            <HabitRow key={h.id} habit={h} index={i} type="worst" />
          )) : (
            <p className="text-sm text-muted-foreground text-center py-4">No data yet</p>
          )}
        </div>
      </div>
    </div>
  );
}