import React from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { format, subDays } from "date-fns";

export default function WeeklyChart({ habits, logs }) {
  const data = Array.from({ length: 7 }, (_, i) => {
    const date = subDays(new Date(), 6 - i);
    const dateStr = format(date, "yyyy-MM-dd");
    const dayLogs = logs.filter(l => l.date === dateStr);
    const completed = habits.filter(h => {
      const log = dayLogs.find(l => l.habit_id === h.id);
      return log && log.value >= h.goal_value;
    }).length;
    return {
      day: format(date, "EEE"),
      completed,
      total: habits.length,
      rate: habits.length > 0 ? Math.round((completed / habits.length) * 100) : 0,
    };
  });

  return (
    <div className="glass-card rounded-2xl p-6">
      <h3 className="text-sm font-medium text-muted-foreground tracking-wide uppercase mb-4">
        Weekly Overview
      </h3>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barSize={28}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
            <XAxis 
              dataKey="day" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
            />
            <YAxis hide domain={[0, 'dataMax + 1']} />
            <Tooltip
              cursor={{ fill: "hsl(var(--muted) / 0.5)" }}
              contentStyle={{
                background: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "12px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                fontSize: "12px",
              }}
              formatter={(value, name) => [value, name === "completed" ? "Completed" : name]}
              labelFormatter={(label) => label}
            />
            <Bar 
              dataKey="completed" 
              fill="hsl(var(--primary))" 
              radius={[6, 6, 0, 0]}
              animationDuration={1000}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}