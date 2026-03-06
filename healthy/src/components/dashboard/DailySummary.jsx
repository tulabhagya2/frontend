import React from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Circle, Target, TrendingUp } from "lucide-react";

export default function DailySummary({ habits, todayLogs }) {
  const totalHabits = habits.length;
  const completedHabits = habits.filter(h => {
    const log = todayLogs.find(l => l.habit_id === h.id);
    return log && log.value >= h.goal_value;
  }).length;
  const completionRate = totalHabits > 0 ? Math.round((completedHabits / totalHabits) * 100) : 0;

  return (
    <div className="glass-card rounded-2xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-muted-foreground tracking-wide uppercase">Today's Progress</h3>
        <Target className="w-4 h-4 text-primary" />
      </div>

      <div className="flex items-end gap-2 mb-4">
        <span className="text-4xl font-bold">{completedHabits}</span>
        <span className="text-lg text-muted-foreground mb-1">/ {totalHabits}</span>
        <span className="text-xs text-muted-foreground mb-1.5 ml-1">habits done</span>
      </div>

      <div className="h-2 bg-muted rounded-full overflow-hidden mb-4">
        <motion.div
          className="h-full rounded-full gradient-primary"
          initial={{ width: 0 }}
          animate={{ width: `${completionRate}%` }}
          transition={{ duration: 1 }}
        />
      </div>

      <div className="space-y-2">
        {habits.slice(0, 4).map((habit, i) => {
          const log = todayLogs.find(l => l.habit_id === habit.id);
          const done = log && log.value >= habit.goal_value;
          return (
            <motion.div
              key={habit.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex items-center gap-2 text-sm"
            >
              {done ? (
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
              ) : (
                <Circle className="w-4 h-4 text-muted-foreground/40 shrink-0" />
              )}
              <span className={done ? "text-foreground" : "text-muted-foreground"}>{habit.name}</span>
              {done && <span className="ml-auto text-xs text-primary font-medium">Done</span>}
            </motion.div>
          );
        })}
        {habits.length > 4 && (
          <p className="text-xs text-muted-foreground pl-6">+{habits.length - 4} more</p>
        )}
      </div>
    </div>
  );
}