import React from "react";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Minus, Sparkles } from "lucide-react";

export default function WellnessScore({ score, previousScore, categoryScores }) {
  const diff = score - (previousScore || score);
  const trend = diff > 0 ? "up" : diff < 0 ? "down" : "stable";
  
  const getScoreColor = (s) => {
    if (s >= 80) return "text-primary";
    if (s >= 60) return "text-chart-2";
    if (s >= 40) return "text-accent";
    return "text-destructive";
  };

  const getScoreLabel = (s) => {
    if (s >= 80) return "Excellent";
    if (s >= 60) return "Good";
    if (s >= 40) return "Fair";
    return "Needs Work";
  };

  const circumference = 2 * Math.PI * 58;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="glass-card rounded-2xl p-6 relative overflow-hidden">
      <div className="absolute -top-12 -right-12 w-40 h-40 gradient-wellness rounded-full opacity-10 blur-2xl" />
      
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-sm font-medium text-muted-foreground tracking-wide uppercase">Wellness Score</h3>
          <p className={`text-xs mt-1 flex items-center gap-1 ${
            trend === "up" ? "text-primary" : trend === "down" ? "text-destructive" : "text-muted-foreground"
          }`}>
            {trend === "up" && <TrendingUp className="w-3 h-3" />}
            {trend === "down" && <TrendingDown className="w-3 h-3" />}
            {trend === "stable" && <Minus className="w-3 h-3" />}
            {diff !== 0 ? `${diff > 0 ? "+" : ""}${diff} from last week` : "Stable"}
          </p>
        </div>
        <Sparkles className="w-5 h-5 text-accent" />
      </div>

      <div className="flex items-center gap-6">
        <div className="relative">
          <svg width="132" height="132" className="-rotate-90">
            <circle cx="66" cy="66" r="58" fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
            <motion.circle
              cx="66" cy="66" r="58" fill="none"
              stroke="url(#scoreGradient)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 1.5, ease: "easeOut" }}
            />
            <defs>
              <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="hsl(var(--primary))" />
                <stop offset="50%" stopColor="hsl(var(--chart-2))" />
                <stop offset="100%" stopColor="hsl(var(--chart-4))" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <motion.span 
              className={`text-3xl font-bold ${getScoreColor(score)}`}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 }}
            >
              {score}
            </motion.span>
            <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
              {getScoreLabel(score)}
            </span>
          </div>
        </div>

        <div className="flex-1 space-y-2">
          {categoryScores && Object.entries(categoryScores).map(([cat, val]) => (
            <div key={cat} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground capitalize">{cat}</span>
                <span className="font-medium">{val}%</span>
              </div>
              <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full gradient-primary"
                  initial={{ width: 0 }}
                  animate={{ width: `${val}%` }}
                  transition={{ duration: 1, delay: 0.3 }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}