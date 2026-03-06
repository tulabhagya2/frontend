import React, { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Share2, Copy, Check, Flame, Trophy, Star } from "lucide-react";
import { toast } from "sonner";

const categoryColors = {
  fitness: "from-rose-500/20 to-orange-500/20 border-rose-500/30",
  nutrition: "from-green-500/20 to-emerald-500/20 border-green-500/30",
  hydration: "from-blue-500/20 to-cyan-500/20 border-blue-500/30",
  sleep: "from-indigo-500/20 to-purple-500/20 border-indigo-500/30",
  mindfulness: "from-violet-500/20 to-pink-500/20 border-violet-500/30",
  other: "from-amber-500/20 to-yellow-500/20 border-amber-500/30",
};

export default function MilestoneShareCard({ milestone, onClose }) {
  const [copied, setCopied] = useState(false);

  const shareText = `🎉 I just hit a milestone: "${milestone.title}"!\n${milestone.description}\n\nTracked with HealthyHabits 🌿`;
  const shareUrl = `${window.location.origin}?milestone=${encodeURIComponent(milestone.title)}`;

  const copyLink = async () => {
    await navigator.clipboard.writeText(`${shareText}\n\n${shareUrl}`);
    setCopied(true);
    toast.success("Link copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const shareToTwitter = () => {
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`, "_blank");
  };

  const shareToWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(`${shareText}\n\n${shareUrl}`)}`, "_blank");
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`rounded-2xl border bg-gradient-to-br ${categoryColors[milestone.category] || categoryColors.other} p-5 space-y-4`}
    >
      {/* Visual Summary */}
      <div className="text-center">
        <div className="w-14 h-14 rounded-2xl gradient-primary mx-auto flex items-center justify-center mb-3">
          <Trophy className="w-7 h-7 text-primary-foreground" />
        </div>
        <h3 className="font-bold text-lg">{milestone.title}</h3>
        <p className="text-sm text-muted-foreground mt-1">{milestone.description}</p>
        <div className="flex items-center justify-center gap-2 mt-3 flex-wrap">
          <Badge className="gradient-primary text-primary-foreground">
            <Flame className="w-3 h-3 mr-1" /> {milestone.streak} day streak
          </Badge>
          <Badge variant="outline" className="capitalize">{milestone.category}</Badge>
          {milestone.completionRate && (
            <Badge variant="secondary">
              <Star className="w-3 h-3 mr-1" /> {milestone.completionRate}% completion
            </Badge>
          )}
        </div>
      </div>

      {/* Share Buttons */}
      <div className="space-y-2">
        <p className="text-xs text-muted-foreground text-center font-medium">Share your achievement</p>
        <div className="grid grid-cols-3 gap-2">
          <Button size="sm" variant="outline" onClick={copyLink} className="text-xs">
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="ml-1">{copied ? "Copied!" : "Copy"}</span>
          </Button>
          <Button size="sm" variant="outline" onClick={shareToTwitter} className="text-xs">
            <Share2 className="w-3.5 h-3.5 mr-1" /> Twitter
          </Button>
          <Button size="sm" variant="outline" onClick={shareToWhatsApp} className="text-xs">
            <Share2 className="w-3.5 h-3.5 mr-1" /> WhatsApp
          </Button>
        </div>
      </div>
    </motion.div>
  );
}