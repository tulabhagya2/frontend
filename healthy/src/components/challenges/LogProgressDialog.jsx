import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trophy } from "lucide-react";

export default function LogProgressDialog({ open, onClose, challenge, currentUserEmail, onSave }) {
  const myProgress = challenge?.participants?.find(p => p.email === currentUserEmail);
  const [days, setDays] = useState(myProgress?.days_completed || 0);

  const handleSave = () => {
    const updated = (challenge.participants || []).map(p =>
      p.email === currentUserEmail ? { ...p, days_completed: Number(days) } : p
    );
    onSave({ participants: updated });
    onClose();
  };

  if (!challenge) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-accent" /> Log Progress
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          <p className="text-sm text-muted-foreground">{challenge.title}</p>
          <div>
            <Label>Days Completed</Label>
            <Input
              type="number"
              min={0}
              max={challenge.duration_days}
              value={days}
              onChange={e => setDays(e.target.value)}
              className="mt-1"
            />
            <p className="text-xs text-muted-foreground mt-1">Goal: {challenge.duration_days} days</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
            <Button onClick={handleSave} className="flex-1 gradient-primary text-primary-foreground">Save</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}