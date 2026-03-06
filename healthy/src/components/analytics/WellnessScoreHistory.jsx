import React, { useMemo } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { format, subDays } from "date-fns";
import { Smile, Frown } from "lucide-react";

export default function WellnessScoreHistory({ habits, logs, moodLogs }) {
  const data = useMemo(() => {
    return Array.from({ length: 14 }, (_, i) => {
      const date = subDays(new Date(), 13 - i);
      const dateStr = format(date, "yyyy-MM-dd");
      
      const dayLogs = logs.filter(l => l.date === dateStr);
      const completed = habits.filter(h => {
        const log = dayLogs.find(l => l.habit_id === h.id);
        return log && log.completed;
      }).length;
      const score = habits.length > 0 ? Math.round((completed / habits.length) * 100) : 0;

      const moodEntry = moodLogs.find(m => m.date === dateStr);
      const moodMap = { great: 100, good: 75, okay: 50, bad: 25, terrible: 0 };
      const moodScore = moodEntry ? moodMap[moodEntry.mood] : null;

      return {
        date: format(date, "MMM d"),
        wellness: score,
        mood: moodScore,
      };
    });
  }, [habits, logs, moodLogs]);

  return (
    <div className="glass-card rounded-2xl p-6">
      <h3 className="text-sm font-medium text-muted-foreground tracking-wide uppercase mb-4">
        Wellness & Mood Trends
      </h3>
      <div className="h-52">
        <ResponsiveContainer>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
              interval={2}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
              domain={[0, 100]}
            />
            <Tooltip
              contentStyle={{
                background: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "12px",
                fontSize: "12px",
              }}
            />
            <Line
              type="monotone"
              dataKey="wellness"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              dot={false}
              name="Wellness"
            />
            <Line
              type="monotone"
              dataKey="mood"
              stroke="hsl(var(--accent))"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={false}
              name="Mood"
              connectNulls
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <div className="w-3 h-0.5 bg-primary rounded" /> Wellness Score
        </span>
        <span className="flex items-center gap-1">
          <div className="w-3 h-0.5 bg-accent rounded border-dashed" /> Mood
        </span>
      </div>
    </div>
  );
}