import React from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, Calendar, Trophy, ArrowRight, PlusCircle } from "lucide-react";
import { format, differenceInDays } from "date-fns";

export default function ChallengeCard({ challenge, onJoin, currentUserEmail, onLogProgress }) {
  const isParticipant = challenge.participants?.some(p => p.email === currentUserEmail);
  const daysLeft = differenceInDays(new Date(challenge.end_date), new Date());
  const isActive = daysLeft > 0;
  const participantCount = challenge.participants?.length || 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-2xl p-5 hover:shadow-lg transition-all"
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h4 className="font-semibold">{challenge.title}</h4>
          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{challenge.description}</p>
        </div>
        <Badge variant={isActive ? "default" : "secondary"} className={isActive ? "gradient-primary text-primary-foreground" : ""}>
          {isActive ? `${daysLeft}d left` : "Ended"}
        </Badge>
      </div>

      <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
        <span className="flex items-center gap-1">
          <Users className="w-3.5 h-3.5" />
          {participantCount} participants
        </span>
        <span className="flex items-center gap-1">
          <Calendar className="w-3.5 h-3.5" />
          {challenge.duration_days} days
        </span>
        <Badge variant="outline" className="text-xs capitalize">
          {challenge.category}
        </Badge>
      </div>

      <p className="text-xs text-muted-foreground mb-4 bg-muted/50 p-2 rounded-lg">
        {challenge.goal_description}
      </p>

      {/* Leaderboard preview */}
      {challenge.participants && challenge.participants.length > 0 && (
        <div className="space-y-1.5 mb-4">
          {challenge.participants
            .sort((a, b) => (b.days_completed || 0) - (a.days_completed || 0))
            .slice(0, 3)
            .map((p, i) => (
              <div key={p.email} className="flex items-center gap-2 text-xs">
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                  i === 0 ? "gradient-accent text-accent-foreground" : "bg-muted text-muted-foreground"
                }`}>
                  {i + 1}
                </span>
                <span className="flex-1 truncate">{p.name || p.email}</span>
                <span className="font-medium">{p.days_completed || 0}d</span>
              </div>
            ))}
        </div>
      )}

      {isActive && !isParticipant && (
        <Button onClick={() => onJoin(challenge)} className="w-full gradient-primary text-primary-foreground" size="sm">
          Join Challenge <ArrowRight className="w-3.5 h-3.5 ml-1" />
        </Button>
      )}
      {isParticipant && (
        <Button
          size="sm"
          variant="outline"
          className="w-full text-xs"
          onClick={() => onLogProgress && onLogProgress(challenge)}
        >
          <PlusCircle className="w-3.5 h-3.5 mr-1" /> Log My Progress
        </Button>
      )}
    </motion.div>
  );
}