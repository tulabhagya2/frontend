import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Download, Trash2, Shield, Bell, Palette, Loader2, Check, Sparkles, Brain } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

export default function Settings() {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [aiRecommendations, setAiRecommendations] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: habits = [] } = useQuery({
    queryKey: ["habits"],
    queryFn: () => base44.entities.Habit.list(),
  });

  const { data: logs = [] } = useQuery({
    queryKey: ["allLogs"],
    queryFn: () => base44.entities.HabitLog.list("-date", 500),
  });

  // Export data as CSV
  const handleExport = () => {
    const csvHeader = "Habit,Category,Date,Value,Goal,Completed\n";
    const csvRows = logs.map((l) => {
      const habit = habits.find((h) => h.id === l.habit_id);
      return `"${habit?.name || "Unknown"}","${habit?.category || ""}","${l.date}",${l.value},${habit?.goal_value || ""},${l.completed}`;
    }).join("\n");
    const csv = csvHeader + csvRows;
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `healthy-habits-export-${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Data exported successfully!");
  };

  // AI Recommendations
  const getAIRecommendations = async () => {
    setLoadingAI(true);
    const habitSummary = habits.map((h) => {
      const habitLogs = logs.filter((l) => l.habit_id === h.id);
      const completed = habitLogs.filter((l) => l.completed).length;
      return `${h.name} (${h.category}): ${completed}/${habitLogs.length} completed, streak: ${h.current_streak || 0}`;
    }).join("\n");

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `You are a wellness coach. Based on this user's habit tracking data, provide personalized recommendations for new habits they should try and tips to improve their wellness journey. Be specific, actionable, and encouraging.

User's habits:
${habitSummary || "No habits tracked yet."}

Provide exactly 3-4 recommendations with a brief explanation for each.`,
      response_json_schema: {
        type: "object",
        properties: {
          recommendations: {
            type: "array",
            items: {
              type: "object",
              properties: {
                title: { type: "string" },
                category: { type: "string" },
                description: { type: "string" },
                goal_suggestion: { type: "string" },
              },
            },
          },
          overall_feedback: { type: "string" },
        },
      },
    });
    setAiRecommendations(result);
    setLoadingAI(false);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">Manage your preferences and data</p>
      </div>

      {/* Profile */}
      <Card className="glass-card border-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Shield className="w-5 h-5 text-primary" /> Profile
          </CardTitle>
        </CardHeader>
        <CardContent>
          {user ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full gradient-primary flex items-center justify-center text-primary-foreground font-bold text-lg">
                  {(user.full_name || user.email)?.[0]?.toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold">{user.full_name || "User"}</p>
                  <p className="text-sm text-muted-foreground">{user.email}</p>
                </div>
                <Badge variant="outline" className="ml-auto capitalize">{user.role || "user"}</Badge>
              </div>
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">Loading profile...</p>
          )}
        </CardContent>
      </Card>

      {/* AI Recommendations */}
      <Card className="glass-card border-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Brain className="w-5 h-5 text-chart-4" /> AI-Powered Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Get personalized habit suggestions based on your tracking patterns.
          </p>
          <Button
            onClick={getAIRecommendations}
            disabled={loadingAI}
            className="gradient-primary text-primary-foreground"
          >
            {loadingAI ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Analyzing...</>
            ) : (
              <><Sparkles className="w-4 h-4 mr-2" /> Get Recommendations</>
            )}
          </Button>

          {aiRecommendations && (
            <div className="space-y-3 mt-4">
              {aiRecommendations.overall_feedback && (
                <p className="text-sm bg-primary/5 p-3 rounded-xl border border-primary/10">
                  {aiRecommendations.overall_feedback}
                </p>
              )}
              {aiRecommendations.recommendations?.map((rec, i) => (
                <div key={i} className="p-3 rounded-xl bg-muted/50 space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs capitalize">{rec.category}</Badge>
                    <h4 className="font-semibold text-sm">{rec.title}</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">{rec.description}</p>
                  {rec.goal_suggestion && (
                    <p className="text-xs text-primary">Goal: {rec.goal_suggestion}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Data Export */}
      <Card className="glass-card border-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Download className="w-5 h-5 text-chart-2" /> Export Data
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">Download your habit data as a CSV file for offline access or analysis.</p>
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <span>{habits.length} habits</span>
            <span>•</span>
            <span>{logs.length} log entries</span>
          </div>
          <Button variant="outline" onClick={handleExport} disabled={logs.length === 0}>
            <Download className="w-4 h-4 mr-2" /> Export as CSV
          </Button>
        </CardContent>
      </Card>

      {/* Danger zone */}
      <Card className="border-destructive/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg text-destructive">
            <Trash2 className="w-5 h-5" /> Danger Zone
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-3">
            Once you delete your data, there is no going back. Please be certain.
          </p>
          <Button
            variant="destructive"
            onClick={async () => {
              if (window.confirm("Are you sure you want to delete ALL habit data? This cannot be undone.")) {
                for (const log of logs) {
                  await base44.entities.HabitLog.delete(log.id);
                }
                for (const habit of habits) {
                  await base44.entities.Habit.delete(habit.id);
                }
                queryClient.invalidateQueries();
                toast.success("All data deleted.");
              }
            }}
          >
            <Trash2 className="w-4 h-4 mr-2" /> Delete All Data
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}