import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Bell, X, Send, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

const HABIT_MESSAGES = {
  hydration: "💧 Don't forget to drink water today!",
  fitness: "🏃 Time to get moving — complete your fitness habit!",
  sleep: "😴 Log your sleep to track your rest quality.",
  mindfulness: "🧘 Take a moment to meditate or breathe deeply.",
  nutrition: "🥗 Don't forget to log your nutrition habit!",
  other: "✅ You have habits waiting to be logged today!",
};

export default function ReminderBanner({ pendingHabits, user }) {
  const [dismissed, setDismissed] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  if (dismissed || pendingHabits.length === 0) return null;

  const topCategory = pendingHabits[0]?.category || "other";
  const message = HABIT_MESSAGES[topCategory] || HABIT_MESSAGES.other;

  const sendReminderEmail = async () => {
    if (!user?.email) return;
    setSending(true);
    const habitList = pendingHabits.map((h) => `• ${h.name} (${h.goal_value} ${h.goal_unit})`).join("\n");
    await base44.integrations.Core.SendEmail({
      to: user.email,
      subject: "⏰ HealthyHabits Reminder — Don't forget today!",
      body: `Hi ${user.full_name || "there"},\n\nHere are the habits you haven't logged yet today:\n\n${habitList}\n\nKeep up the streak and stay healthy!\n\n— HealthyHabits Tracker`,
    });
    setSending(false);
    setSent(true);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className="glass-card rounded-2xl p-4 border-l-4 border-accent flex items-start justify-between gap-4"
      >
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl gradient-accent flex items-center justify-center flex-shrink-0">
            <Bell className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="font-medium text-sm">{message}</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {pendingHabits.length} habit{pendingHabits.length > 1 ? "s" : ""} pending:{" "}
              {pendingHabits.map((h) => h.name).join(", ")}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {!sent ? (
            <Button
              size="sm"
              variant="outline"
              onClick={sendReminderEmail}
              disabled={sending}
              className="text-xs h-8"
            >
              {sending ? (
                <><Loader2 className="w-3 h-3 mr-1 animate-spin" /> Sending...</>
              ) : (
                <><Send className="w-3 h-3 mr-1" /> Email me</>
              )}
            </Button>
          ) : (
            <span className="text-xs text-primary flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Sent!
            </span>
          )}
          <button
            onClick={() => setDismissed(true)}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}