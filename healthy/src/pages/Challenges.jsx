import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Trophy, Users, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { AnimatePresence } from "framer-motion";

import ChallengeCard from "@/components/challenges/ChallengeCard";
import CreateChallengeDialog from "@/components/challenges/CreateChallengeDialog";
import LogProgressDialog from "@/components/challenges/LogProgressDialog";

export default function Challenges() {
  const queryClient = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const [loggingChallenge, setLoggingChallenge] = useState(null);
  const [tab, setTab] = useState("active");
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: challenges = [], isLoading } = useQuery({
    queryKey: ["challenges"],
    queryFn: () => base44.entities.Challenge.list("-created_date"),
  });

  const createChallenge = useMutation({
    mutationFn: async (data) => {
      const challengeData = {
        ...data,
        participants: user ? [{
          email: user.email,
          name: user.full_name || user.email,
          days_completed: 0,
          joined_date: format(new Date(), "yyyy-MM-dd"),
        }] : [],
      };
      await base44.entities.Challenge.create(challengeData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["challenges"] });
      setShowCreate(false);
    },
  });

  const updateProgress = useMutation({
    mutationFn: async ({ challenge, data }) => {
      await base44.entities.Challenge.update(challenge.id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["challenges"] });
      setLoggingChallenge(null);
    },
  });

  const joinChallenge = useMutation({
    mutationFn: async (challenge) => {
      if (!user) return;
      const newParticipants = [
        ...(challenge.participants || []),
        {
          email: user.email,
          name: user.full_name || user.email,
          days_completed: 0,
          joined_date: format(new Date(), "yyyy-MM-dd"),
        },
      ];
      await base44.entities.Challenge.update(challenge.id, { participants: newParticipants });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["challenges"] }),
  });

  const activeChallenges = challenges.filter((c) => new Date(c.end_date) >= new Date());
  const pastChallenges = challenges.filter((c) => new Date(c.end_date) < new Date());
  const myChallenges = challenges.filter((c) =>
    c.participants?.some((p) => p.email === user?.email)
  );

  const displayed = tab === "active" ? activeChallenges : tab === "mine" ? myChallenges : pastChallenges;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Challenges</h1>
          <p className="text-muted-foreground text-sm mt-1">Compete with friends and stay motivated</p>
        </div>
        <Button onClick={() => setShowCreate(true)} className="gradient-primary text-primary-foreground">
          <Plus className="w-4 h-4 mr-2" /> Create Challenge
        </Button>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="active" className="gap-1.5">
            <Trophy className="w-3.5 h-3.5" /> Active
          </TabsTrigger>
          <TabsTrigger value="mine" className="gap-1.5">
            <Users className="w-3.5 h-3.5" /> My Challenges
          </TabsTrigger>
          <TabsTrigger value="past">Past</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence>
          {displayed.map((challenge) => (
            <ChallengeCard
              key={challenge.id}
              challenge={challenge}
              currentUserEmail={user?.email}
              onJoin={(c) => joinChallenge.mutate(c)}
              onLogProgress={(c) => setLoggingChallenge(c)}
            />
          ))}
        </AnimatePresence>
      </div>

      {displayed.length === 0 && (
        <div className="text-center py-16 text-muted-foreground">
          <Trophy className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No challenges yet</p>
          <p className="text-sm mt-1">Create one to get started!</p>
        </div>
      )}

      <LogProgressDialog
        open={!!loggingChallenge}
        onClose={() => setLoggingChallenge(null)}
        challenge={loggingChallenge}
        currentUserEmail={user?.email}
        onSave={(data) => updateProgress.mutate({ challenge: loggingChallenge, data })}
      />

      <CreateChallengeDialog
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onSave={(data) => createChallenge.mutate(data)}
      />
    </div>
  );
}