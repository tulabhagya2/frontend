import React, { useState, useEffect, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { format, subDays } from "date-fns";
import { Trophy, Star, Flame, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import MilestoneShareCard from "@/components/milestones/MilestoneShareCard";

const MILESTONE_THRESHOLDS = [7, 14, 21, 30, 60, 90, 100];

function computeMilestones(habits, allLogs) {
  const milestones = [];
  habits.forEach((habit) => {
    const habitLogs = allLogs.filter(l => l.habit_id === habit.id && l.completed);
    const completedDays = habitLogs.length;

    MILESTONE_THRESHOLDS.forEach((threshold) => {
      if (completedDays >= threshold) {
        milestones.push({
          id: `${habit.id}-${threshold}`,
          title: `Completed ${threshold} days of ${habit.name}!`,
          description: `You've logged ${threshold} successful days for "${habit.name}". Keep it up!`,
          category: habit.category,
          streak: habit.best_streak || 0,
          completionRate: Math.round((completedDays / Math.max(completedDays, 1)) * 100),
          days: completedDays,
          threshold,
          habitName: habit.name,
        });
      }
    });
  });
  return milestones.sort((a, b) => b.threshold - a.threshold);
}

export default function Milestones() {
  const [user, setUser] = useState(null);
  const [sharing, setSharing] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: habits = [] } = useQuery({
    queryKey: ["habits"],
    queryFn: () => base44.entities.Habit.list(),
  });

  const { data: allLogs = [] } = useQuery({
    queryKey: ["habitLogs"],
    queryFn: () => base44.entities.HabitLog.list("-date", 500),
  });

  const milestones = useMemo(() => computeMilestones(habits, allLogs), [habits, allLogs]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
          <Trophy className="w-7 h-7 text-accent" /> Milestones
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Celebrate your achievements and share them with friends</p>
      </div>

      {milestones.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <Star className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No milestones yet</p>
          <p className="text-sm mt-1">Start logging your habits to unlock milestones!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {milestones.map((milestone, i) => (
              <motion.div
                key={milestone.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass-card rounded-2xl p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shrink-0">
                    <Trophy className="w-5 h-5 text-primary-foreground" />
                  </div>
                  <Badge variant="secondary" className="capitalize">{milestone.category}</Badge>
                </div>
                <div>
                  <h3 className="font-semibold text-sm">{milestone.title}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{milestone.description}</p>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="flex items-center gap-1 text-xs text-accent font-medium">
                    <Flame className="w-3.5 h-3.5" /> {milestone.streak}d best streak
                  </span>
                  <span className="text-xs text-muted-foreground">• {milestone.days} days logged</span>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full text-xs"
                  onClick={() => setSharing(milestone)}
                >
                  <Share2 className="w-3.5 h-3.5 mr-1.5" /> Share Milestone
                </Button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <Dialog open={!!sharing} onOpenChange={() => setSharing(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Share Your Milestone</DialogTitle>
          </DialogHeader>
          {sharing && (
            <MilestoneShareCard milestone={sharing} onClose={() => setSharing(null)} />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}