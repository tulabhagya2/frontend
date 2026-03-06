import React, { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { format, subDays } from "date-fns";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart3, Brain, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

import HabitTrendChart from "@/components/analytics/HabitTrendChart";
import CategoryBreakdown from "@/components/analytics/CategoryBreakdown";
import BestWorstHabits from "@/components/analytics/BestWorstHabits";
import WellnessScoreHistory from "@/components/analytics/WellnessScoreHistory";

export default function Analytics() {
  const [period, setPeriod] = useState("month");

  const { data: habits = [], isLoading: habitsLoading } = useQuery({
    queryKey: ["habits"],
    queryFn: () => base44.entities.Habit.list(),
  });

  const { data: logs = [], isLoading: logsLoading } = useQuery({
    queryKey: ["allLogs"],
    queryFn: () => base44.entities.HabitLog.list("-date", 1000),
  });

  const { data: moodLogs = [] } = useQuery({
    queryKey: ["moodLogs"],
    queryFn: () => base44.entities.MoodLog.list("-date", 30),
  });

  const isLoading = habitsLoading || logsLoading;

  // Summary stats
  const stats = useMemo(() => {
    const totalLogs = logs.length;
    const completedLogs = logs.filter((l) => l.completed).length;
    const rate = totalLogs > 0 ? Math.round((completedLogs / totalLogs) * 100) : 0;
    const totalHabits = habits.length;
    const avgStreak = habits.length > 0
      ? Math.round(habits.reduce((s, h) => s + (h.current_streak || 0), 0) / habits.length)
      : 0;

    return { totalLogs, completedLogs, rate, totalHabits, avgStreak };
  }, [habits, logs]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Analytics</h1>
          <p className="text-muted-foreground text-sm mt-1">Deep insights into your wellness journey</p>
        </div>
        <Tabs value={period} onValueChange={setPeriod}>
          <TabsList>
            <TabsTrigger value="week">7 Days</TabsTrigger>
            <TabsTrigger value="month">30 Days</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Total Habits", value: stats.totalHabits, icon: "📊" },
          { label: "Total Logs", value: stats.totalLogs, icon: "📝" },
          { label: "Completion Rate", value: `${stats.rate}%`, icon: "🎯" },
          { label: "Avg Streak", value: `${stats.avgStreak}d`, icon: "🔥" },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card rounded-2xl p-4"
          >
            <span className="text-2xl">{s.icon}</span>
            <p className="text-2xl font-bold mt-2">{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <HabitTrendChart logs={logs} habits={habits} period={period} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <CategoryBreakdown habits={habits} logs={logs} />
        <WellnessScoreHistory habits={habits} logs={logs} moodLogs={moodLogs} />
      </div>

      <BestWorstHabits habits={habits} logs={logs} />
    </div>
  );
}