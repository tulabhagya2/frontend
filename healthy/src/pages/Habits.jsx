import React, { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, Filter, Dumbbell, Apple, Droplets, Moon, Brain, Flame } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import HabitCard from "@/components/dashboard/HabitCard";
import HabitFormDialog from "@/components/habits/HabitFormDialog";
import LogHabitDialog from "@/components/habits/LogHabitDialog";

const iconMap = {
  fitness: Dumbbell, nutrition: Apple, hydration: Droplets,
  sleep: Moon, mindfulness: Brain, other: Flame,
};

export default function Habits() {
  const queryClient = useQueryClient();
  const today = format(new Date(), "yyyy-MM-dd");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [loggingHabit, setLoggingHabit] = useState(null);

  const { data: habits = [] } = useQuery({
    queryKey: ["habits"],
    queryFn: () => base44.entities.Habit.list(),
  });

  const { data: todayLogs = [] } = useQuery({
    queryKey: ["todayLogs", today],
    queryFn: () => base44.entities.HabitLog.filter({ date: today }),
  });

  const filteredHabits = useMemo(() => {
    return habits.filter((h) => {
      const matchSearch = h.name.toLowerCase().includes(search.toLowerCase());
      const matchCategory = categoryFilter === "all" || h.category === categoryFilter;
      return matchSearch && matchCategory;
    });
  }, [habits, search, categoryFilter]);

  const createHabit = useMutation({
    mutationFn: (data) => base44.entities.Habit.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["habits"] });
      setShowForm(false);
    },
  });

  const updateHabit = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Habit.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["habits"] });
      setShowForm(false);
      setEditingHabit(null);
    },
  });

  const deleteHabit = useMutation({
    mutationFn: (id) => base44.entities.Habit.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["habits"] });
      setShowForm(false);
      setEditingHabit(null);
    },
  });

  const logHabit = useMutation({
    mutationFn: async ({ habit, logData }) => {
      const existingLog = todayLogs.find((l) => l.habit_id === habit.id);
      if (existingLog) {
        await base44.entities.HabitLog.update(existingLog.id, { ...logData, habit_id: habit.id, date: today });
      } else {
        await base44.entities.HabitLog.create({ ...logData, habit_id: habit.id, date: today });
      }
      if (logData.completed) {
        const newStreak = (habit.current_streak || 0) + 1;
        await base44.entities.Habit.update(habit.id, {
          current_streak: newStreak,
          best_streak: Math.max(newStreak, habit.best_streak || 0),
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todayLogs"] });
      queryClient.invalidateQueries({ queryKey: ["habits"] });
      setLoggingHabit(null);
    },
  });

  const categories = ["all", "fitness", "nutrition", "hydration", "sleep", "mindfulness", "other"];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl md:text-3xl font-bold">My Habits</h1>
        <Button onClick={() => { setEditingHabit(null); setShowForm(true); }} className="gradient-primary text-primary-foreground">
          <Plus className="w-4 h-4 mr-2" /> New Habit
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search habits..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full sm:w-44">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {categories.map((c) => (
              <SelectItem key={c} value={c}>
                {c === "all" ? "All Categories" : c.charAt(0).toUpperCase() + c.slice(1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Category stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {["fitness", "nutrition", "hydration", "sleep", "mindfulness", "other"].map((cat) => {
          const Icon = iconMap[cat];
          const count = habits.filter((h) => h.category === cat).length;
          return (
            <motion.button
              key={cat}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setCategoryFilter(categoryFilter === cat ? "all" : cat)}
              className={`glass-card rounded-xl p-3 text-center transition-all ${
                categoryFilter === cat ? "ring-2 ring-primary" : ""
              }`}
            >
              <Icon className="w-5 h-5 mx-auto mb-1 text-muted-foreground" />
              <p className="text-xs font-medium capitalize">{cat}</p>
              <p className="text-lg font-bold">{count}</p>
            </motion.button>
          );
        })}
      </div>

      {/* Habits grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        <AnimatePresence>
          {filteredHabits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              todayLog={todayLogs.find((l) => l.habit_id === habit.id)}
              onLog={(h) => setLoggingHabit(h)}
              onEdit={(h) => { setEditingHabit(h); setShowForm(true); }}
            />
          ))}
        </AnimatePresence>
      </div>

      {filteredHabits.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <p>No habits found. {habits.length === 0 ? "Create your first habit!" : "Try adjusting your filters."}</p>
        </div>
      )}

      <HabitFormDialog
        open={showForm}
        onClose={() => { setShowForm(false); setEditingHabit(null); }}
        habit={editingHabit}
        onSave={(data) => {
          if (editingHabit) updateHabit.mutate({ id: editingHabit.id, data });
          else createHabit.mutate(data);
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