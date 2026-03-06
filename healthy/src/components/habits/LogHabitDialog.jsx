import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Minus, Plus } from "lucide-react";

export default function LogHabitDialog({ open, onClose, habit, currentValue, onSave }) {
  const [value, setValue] = useState(currentValue || 0);
  const [notes, setNotes] = useState("");

  const increment = () => setValue(v => v + 1);
  const decrement = () => setValue(v => Math.max(0, v - 1));

  const handleSave = () => {
    onSave({ value, notes, completed: value >= (habit?.goal_value || 1) });
    setNotes("");
  };

  if (!habit) return null;

  const progress = Math.min((value / habit.goal_value) * 100, 100);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Log: {habit.name}</DialogTitle>
        </DialogHeader>

        <div className="py-4 space-y-6">
          <div className="text-center">
            <p className="text-xs text-muted-foreground mb-3">
              Goal: {habit.goal_value} {habit.goal_unit}
            </p>
            <div className="flex items-center justify-center gap-4">
              <Button
                variant="outline"
                size="icon"
                className="h-10 w-10 rounded-full"
                onClick={decrement}
              >
                <Minus className="w-4 h-4" />
              </Button>
              <div className="w-20 text-center">
                <Input
                  type="number"
                  min="0"
                  value={value}
                  onChange={(e) => setValue(Number(e.target.value))}
                  className="text-center text-2xl font-bold h-14 border-none shadow-none"
                />
              </div>
              <Button
                variant="outline"
                size="icon"
                className="h-10 w-10 rounded-full"
                onClick={increment}
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-1">{habit.goal_unit}</p>
          </div>

          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full rounded-full gradient-primary transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="space-y-2">
            <Label>Notes (optional)</Label>
            <Textarea
              placeholder="How did it go?"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="h-20 resize-none"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave} className="gradient-primary text-primary-foreground">
            Save Log
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}