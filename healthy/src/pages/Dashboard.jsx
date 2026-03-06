import React, { useState, useMemo, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format, subDays } from "date-fns";
import { Plus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnimatePresence, motion } from "framer-motion";

import WellnessScore from "@/components/dashboard/WellnessScore";
import HabitCard from "@/components/dashboard/HabitCard";
import DailySummary from "@/components/dashboard/DailySummary";
import StreakHighlight from "@/components/dashboard/StreakHighlight";
import WeeklyChart from "@/components/dashboard/WeeklyChart";
import MoodLogger from "@/components/mood/MoodLogger";
import HabitFormDialog from "@/components/habits/HabitFormDialog";
import LogHabitDialog from "@/components/habits/LogHabitDialog";
import ReminderBanner from "@/components/dashboard/ReminderBanner";

export default function Dashboard() {
  const queryClient = useQueryClient();
  const today = format(new Date(), "yyyy-MM-dd");
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.isAuthenticated().then((auth) => {
      if (!auth) base44.auth.redirectToLogin(window.location.href);
    });
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const [showHabitForm, setShowHabitForm] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [loggingHabit, setLoggingHabit] = useState(null);

  const { data: habits = [] } = useQuery({
    queryKey: ["habits"],
    queryFn: () => base44.entities.Habit.list(),
  });

  const { data: allLogs = [] } = useQuery({
    queryKey: ["habitLogs"],
    queryFn: () => base44.entities.HabitLog.list("-date", 500),
  });

  const { data: moodLogs = [] } = useQuery({
    queryKey: ["moodLogs"],
    queryFn: () => base44.entities.MoodLog.list("-date", 30),
  });

  const todayLogs = useMemo(() => allLogs.filter((l) => l.date === today), [allLogs, today]);
  const todayMood = useMemo(() => moodLogs.find((m) => m.date === today), [moodLogs, today]);

  // Compute wellness score
  const wellnessData = useMemo(() => {
    const categories = ["fitness", "nutrition", "hydration", "sleep", "mindfulness"];
    const categoryScores = {};
    const last7Days = Array.from({ length: 7 }, (_, i) => format(subDays(new Date(), i), "yyyy-MM-dd"));
    const prev7Days = Array.from({ length: 7 }, (_, i) => format(subDays(new Date(), 7 + i), "yyyy-MM-dd"));

    let totalScore = 0;
    let totalCategories = 0;

    categories.forEach((cat) => {
      const catHabits = habits.filter((h) => h.category === cat);
      if (catHabits.length === 0) return;
      let completed = 0;
      let total = 0;
      last7Days.forEach((d) => {
        catHabits.forEach((h) => {
          const log = allLogs.find((l) => l.habit_id === h.id && l.date === d);
          total++;
          if (log && log.value >= h.goal_value) completed++;
        });
      });
      const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
      categoryScores[cat] = rate;
      totalScore += rate;
      totalCategories++;
    });

    const score = totalCategories > 0 ? Math.round(totalScore / totalCategories) : 0;

    // Previous week score
    let prevTotal = 0;
    let prevCats = 0;
    categories.forEach((cat) => {
      const catHabits = habits.filter((h) => h.category === cat);
      if (catHabits.length === 0) return;
      let completed = 0;
      let total = 0;
      prev7Days.forEach((d) => {
        catHabits.forEach((h) => {
          const log = allLogs.find((l) => l.habit_id === h.id && l.date === d);
          total++;
          if (log && log.value >= h.goal_value) completed++;
        });
      });
      prevTotal += total > 0 ? Math.round((completed / total) * 100) : 0;
      prevCats++;
    });
    const previousScore = prevCats > 0 ? Math.round(prevTotal / prevCats) : 0;

    return { score, previousScore, categoryScores };
  }, [habits, allLogs]);

  const createHabit = useMutation({
    mutationFn: (data) => base44.entities.Habit.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["habits"] });
      setShowHabitForm(false);
    },
  });

  const updateHabit = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Habit.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["habits"] });
      setShowHabitForm(false);
      setEditingHabit(null);
    },
  });

  const deleteHabit = useMutation({
    mutationFn: (id) => base44.entities.Habit.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["habits"] });
      setShowHabitForm(false);
      setEditingHabit(null);
    },
  });

  const logHabit = useMutation({
    mutationFn: async ({ habit, logData }) => {
      const existingLog = todayLogs.find((l) => l.habit_id === habit.id);
      if (existingLog) {
        await base44.entities.HabitLog.update(existingLog.id, {
          ...logData,
          habit_id: habit.id,
          date: today,
        });
      } else {
        await base44.entities.HabitLog.create({
          ...logData,
          habit_id: habit.id,
          date: today,
        });
      }
      // Update streak
      const newStreak = logData.completed ? (habit.current_streak || 0) + 1 : 0;
      const bestStreak = Math.max(newStreak, habit.best_streak || 0);
      await base44.entities.Habit.update(habit.id, {
        current_streak: newStreak,
        best_streak: bestStreak,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["habitLogs"] });
      queryClient.invalidateQueries({ queryKey: ["habits"] });
      setLoggingHabit(null);
    },
  });

  const saveMood = useMutation({
    mutationFn: async (data) => {
      if (todayMood) {
        await base44.entities.MoodLog.update(todayMood.id, { ...data, date: today });
      } else {
        await base44.entities.MoodLog.create({ ...data, date: today });
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["moodLogs"] }),
  });

  const activeHabits = habits.filter((h) => h.is_active !== false);
  const pendingHabits = activeHabits.filter((h) => {
    const log = todayLogs.find((l) => l.habit_id === h.id);
    return !log || !log.completed;
  });

  return (
    <div className="space-y-6">
      {/* Reminder Banner */}
      <ReminderBanner pendingHabits={pendingHabits} user={user} />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">{format(new Date(), "EEEE, MMMM d, yyyy")}</p>
        </div>
        <Button onClick={() => { setEditingHabit(null); setShowHabitForm(true); }} className="gradient-primary text-primary-foreground">
          <Plus className="w-4 h-4 mr-2" /> New Habit
        </Button>
      </div>

      {/* Top Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <WellnessScore
          score={wellnessData.score}
          previousScore={wellnessData.previousScore}
          categoryScores={wellnessData.categoryScores}
        />
        <DailySummary habits={activeHabits} todayLogs={todayLogs} />
        <StreakHighlight habits={activeHabits} />
      </div>

      {/* Habits Grid */}
      <div>
        <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-accent" /> Today's Habits
        </h2>
        {activeHabits.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass-card rounded-2xl p-12 text-center"
          >
            <div className="w-16 h-16 rounded-2xl gradient-primary mx-auto flex items-center justify-center mb-4">
              <Plus className="w-8 h-8 text-primary-foreground" />
            </div>
            <h3 className="font-semibold text-lg mb-2">Start Your Wellness Journey</h3>
            <p className="text-muted-foreground text-sm mb-4">Create your first habit to begin tracking</p>
            <Button onClick={() => setShowHabitForm(true)} className="gradient-primary text-primary-foreground">
              Create Habit
            </Button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            <AnimatePresence>
              {activeHabits.map((habit) => (
                <HabitCard
                  key={habit.id}
                  habit={habit}
                  todayLog={todayLogs.find((l) => l.habit_id === habit.id)}
                  onLog={(h) => setLoggingHabit(h)}
                  onEdit={(h) => { setEditingHabit(h); setShowHabitForm(true); }}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <WeeklyChart habits={activeHabits} logs={allLogs} />
        </div>
        <MoodLogger todayMood={todayMood} onSave={(data) => saveMood.mutate(data)} />
      </div>

      {/* Dialogs */}
      <HabitFormDialog
        open={showHabitForm}
        onClose={() => { setShowHabitForm(false); setEditingHabit(null); }}
        habit={editingHabit}
        onSave={(data) => {
          if (editingHabit) {
            updateHabit.mutate({ id: editingHabit.id, data });
          } else {
            createHabit.mutate(data);
          }
        }}
        onDelete={(id) => deleteHabit.mutate(id)}
      />

      <LogHabitDialog
        open={!!loggingHabit}
        onClose={() => setLoggingHabit(null)}
        habit={loggingHabit}
        currentValue={todayLogs.find((l) => l.habit_id === loggingHabit?.id)?.value || 0}
        onSave={(logData) => logHabit.mutate({ habit: loggingHabit, logData })}
      />
    </div>
  );
}