import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dumbbell, Apple, Droplets, Moon, Brain, Flame } from "lucide-react";

const categories = [
  { value: "fitness", label: "Fitness", icon: Dumbbell },
  { value: "nutrition", label: "Nutrition", icon: Apple },
  { value: "hydration", label: "Hydration", icon: Droplets },
  { value: "sleep", label: "Sleep", icon: Moon },
  { value: "mindfulness", label: "Mindfulness", icon: Brain },
  { value: "other", label: "Other", icon: Flame },
];

const defaultHabit = {
  name: "",
  category: "fitness",
  goal_value: 1,
  goal_unit: "times",
  frequency: "daily",
  reminder_time: "",
  is_active: true,
  current_streak: 0,
  best_streak: 0,
};

export default function HabitFormDialog({ open, onClose, onSave, habit, onDelete }) {
  const [form, setForm] = useState(defaultHabit);

  useEffect(() => {
    if (habit) {
      setForm({ ...defaultHabit, ...habit });
    } else {
      setForm(defaultHabit);
    }
  }, [habit, open]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{habit ? "Edit Habit" : "Create New Habit"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Habit Name</Label>
            <Input
              placeholder="e.g., Morning Meditation"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Category</Label>
            <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c.value} value={c.value}>
                    <div className="flex items-center gap-2">
                      <c.icon className="w-4 h-4" />
                      {c.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Goal Value</Label>
              <Input
                type="number"
                min="1"
                value={form.goal_value}
                onChange={(e) => setForm({ ...form, goal_value: Number(e.target.value) })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Unit</Label>
              <Input
                placeholder="e.g., glasses, minutes"
                value={form.goal_unit}
                onChange={(e) => setForm({ ...form, goal_unit: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Frequency</Label>
              <Select value={form.frequency} onValueChange={(v) => setForm({ ...form, frequency: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Reminder Time</Label>
              <Input
                type="time"
                value={form.reminder_time || ""}
                onChange={(e) => setForm({ ...form, reminder_time: e.target.value })}
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            {habit && onDelete && (
              <Button type="button" variant="destructive" onClick={() => onDelete(habit.id)} className="mr-auto">
                Delete
              </Button>
            )}
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="gradient-primary text-primary-foreground">
              {habit ? "Save Changes" : "Create Habit"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}