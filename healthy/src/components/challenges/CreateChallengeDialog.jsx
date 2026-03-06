import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format, addDays } from "date-fns";

export default function CreateChallengeDialog({ open, onClose, onSave }) {
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "fitness",
    duration_days: 30,
    goal_description: "",
    is_public: true,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const startDate = format(new Date(), "yyyy-MM-dd");
    const endDate = format(addDays(new Date(), form.duration_days), "yyyy-MM-dd");
    onSave({
      ...form,
      start_date: startDate,
      end_date: endDate,
      participants: [],
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create Challenge</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Challenge Title</Label>
            <Input
              placeholder="e.g., 30-Day Hydration Challenge"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              placeholder="What's this challenge about?"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="h-20 resize-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="fitness">Fitness</SelectItem>
                  <SelectItem value="nutrition">Nutrition</SelectItem>
                  <SelectItem value="hydration">Hydration</SelectItem>
                  <SelectItem value="sleep">Sleep</SelectItem>
                  <SelectItem value="mindfulness">Mindfulness</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Duration (days)</Label>
              <Input
                type="number"
                min="1"
                max="365"
                value={form.duration_days}
                onChange={(e) => setForm({ ...form, duration_days: Number(e.target.value) })}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Goal Description</Label>
            <Input
              placeholder="e.g., Drink 8 glasses of water every day"
              value={form.goal_description}
              onChange={(e) => setForm({ ...form, goal_description: e.target.value })}
              required
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="gradient-primary text-primary-foreground">Create</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}