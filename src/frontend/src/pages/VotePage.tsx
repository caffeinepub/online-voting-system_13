import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  type Candidate,
  castVote,
  getCandidates,
  getCurrentUser,
  refreshCurrentUser,
} from "@/lib/store";
import { CheckCircle2, Trophy, Users, Vote } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export function VotePage() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [currentUser, setCurrentUser] = useState(getCurrentUser());
  const [confirmCandidate, setConfirmCandidate] = useState<Candidate | null>(
    null,
  );
  const [voting, setVoting] = useState(false);

  useEffect(() => {
    setCandidates(getCandidates());
    setCurrentUser(refreshCurrentUser());
  }, []);

  const votedCandidate = currentUser?.votedFor
    ? candidates.find((c) => c.id === currentUser.votedFor)
    : null;

  const handleVoteConfirm = async () => {
    if (!confirmCandidate || !currentUser) return;
    setVoting(true);
    await new Promise((r) => setTimeout(r, 700));
    const result = castVote(currentUser.id, confirmCandidate.id);
    if (result.success) {
      const updated = refreshCurrentUser();
      setCurrentUser(updated);
      toast.success(`Vote cast for ${confirmCandidate.name}!`);
    } else {
      toast.error(result.error ?? "Vote failed");
    }
    setVoting(false);
    setConfirmCandidate(null);
  };

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <div
            className="inline-flex items-center gap-2 mb-4 px-4 py-1.5 rounded-full text-xs font-semibold tracking-widest uppercase"
            style={{
              background: "oklch(0.78 0.17 82 / 0.12)",
              border: "1px solid oklch(0.78 0.17 82 / 0.3)",
              color: "oklch(0.84 0.14 82)",
            }}
          >
            <Vote className="w-3 h-3" />
            Voting Booth
          </div>
          <h1 className="text-4xl md:text-5xl font-display font-bold mb-3">
            Cast Your <span className="gold-text">Vote</span>
          </h1>
          <p className="text-muted-foreground max-w-md mx-auto">
            Select the candidate you wish to support. Your vote is final and
            cannot be changed.
          </p>
        </motion.div>

        {/* Already Voted Banner */}
        <AnimatePresence>
          {currentUser?.hasVoted && votedCandidate && (
            <motion.div
              data-ocid="vote.success_state"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-8 p-6 rounded-2xl text-center"
              style={{
                background: "oklch(0.78 0.17 82 / 0.08)",
                border: "2px solid oklch(0.78 0.17 82 / 0.4)",
              }}
            >
              <CheckCircle2
                className="w-10 h-10 mx-auto mb-3"
                style={{ color: "oklch(0.78 0.17 82)" }}
              />
              <h3 className="text-lg font-display font-bold mb-1">
                You Have Already Voted
              </h3>
              <p className="text-muted-foreground text-sm">
                You voted for{" "}
                <span
                  className="font-semibold"
                  style={{ color: "oklch(0.84 0.14 82)" }}
                >
                  {votedCandidate.name}
                </span>{" "}
                ({votedCandidate.party})
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Candidates Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {candidates.map((candidate, idx) => {
            const isVotedFor = currentUser?.votedFor === candidate.id;
            const hasVoted = currentUser?.hasVoted;
            const ocidIdx = idx + 1;
            return (
              <motion.div
                key={candidate.id}
                data-ocid={`vote.candidate_item.${ocidIdx}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1, duration: 0.5 }}
                className={`relative p-6 rounded-2xl card-hover ${
                  isVotedFor ? "winner-glow" : "glass-card"
                }`}
                style={
                  isVotedFor
                    ? {
                        background: "oklch(0.18 0.06 258)",
                        border: "2px solid oklch(0.78 0.17 82 / 0.5)",
                      }
                    : {}
                }
              >
                {isVotedFor && (
                  <div className="absolute top-4 right-4">
                    <Badge
                      style={{
                        background: "oklch(0.78 0.17 82)",
                        color: "oklch(0.14 0.04 260)",
                      }}
                      className="font-semibold"
                    >
                      <CheckCircle2 className="w-3 h-3 mr-1" /> Your Vote
                    </Badge>
                  </div>
                )}

                {/* Avatar */}
                <div className="flex items-start gap-4 mb-4">
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 font-display font-bold text-lg"
                    style={{
                      background: isVotedFor
                        ? "oklch(0.78 0.17 82 / 0.2)"
                        : "oklch(0.22 0.07 260)",
                      color: isVotedFor
                        ? "oklch(0.78 0.17 82)"
                        : "oklch(0.7 0.08 255)",
                      border: `1px solid ${isVotedFor ? "oklch(0.78 0.17 82 / 0.4)" : "oklch(0.28 0.06 258)"}`,
                    }}
                  >
                    {candidate.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-lg font-display font-bold text-foreground">
                      {candidate.name}
                    </h3>
                    <p
                      className="text-sm font-medium"
                      style={{ color: "oklch(0.78 0.17 82)" }}
                    >
                      {candidate.party}
                    </p>
                  </div>
                </div>

                <p className="text-sm text-muted-foreground leading-relaxed mb-5">
                  {candidate.description}
                </p>

                <Button
                  data-ocid={`vote.button.${ocidIdx}`}
                  onClick={() => !hasVoted && setConfirmCandidate(candidate)}
                  disabled={!!hasVoted}
                  className="w-full h-10 font-semibold rounded-xl"
                  style={
                    hasVoted
                      ? {}
                      : {
                          background: "oklch(0.78 0.17 82)",
                          color: "oklch(0.14 0.04 260)",
                        }
                  }
                  variant={hasVoted ? "outline" : "default"}
                >
                  {isVotedFor ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 mr-1.5" />
                      Voted
                    </>
                  ) : hasVoted ? (
                    "Voting Closed"
                  ) : (
                    <>
                      <Vote className="w-4 h-4 mr-1.5" />
                      Vote for {candidate.name.split(" ")[0]}
                    </>
                  )}
                </Button>
              </motion.div>
            );
          })}
        </div>

        {/* Empty state */}
        {candidates.length === 0 && (
          <div className="text-center py-20">
            <Users className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-xl font-display font-semibold mb-2">
              No Candidates Yet
            </h3>
            <p className="text-muted-foreground">
              The admin hasn't added any candidates. Check back later.
            </p>
          </div>
        )}
      </div>

      {/* Confirm Vote Dialog */}
      <Dialog
        open={!!confirmCandidate}
        onOpenChange={(open) => !open && setConfirmCandidate(null)}
      >
        <DialogContent className="rounded-2xl" data-ocid="vote.dialog">
          <DialogHeader>
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3"
              style={{
                background: "oklch(0.78 0.17 82 / 0.12)",
                border: "1px solid oklch(0.78 0.17 82 / 0.3)",
              }}
            >
              <Trophy
                className="w-6 h-6"
                style={{ color: "oklch(0.78 0.17 82)" }}
              />
            </div>
            <DialogTitle className="text-center font-display">
              Confirm Your Vote
            </DialogTitle>
            <DialogDescription className="text-center">
              You are voting for{" "}
              <span className="font-semibold text-foreground">
                {confirmCandidate?.name}
              </span>{" "}
              from{" "}
              <span
                className="font-medium"
                style={{ color: "oklch(0.78 0.17 82)" }}
              >
                {confirmCandidate?.party}
              </span>
              .
              <br />
              <span className="text-xs mt-1 block">
                This action cannot be undone.
              </span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              variant="outline"
              onClick={() => setConfirmCandidate(null)}
              data-ocid="vote.cancel_button"
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleVoteConfirm}
              disabled={voting}
              data-ocid="vote.confirm_button"
              className="flex-1 font-semibold"
              style={{
                background: "oklch(0.78 0.17 82)",
                color: "oklch(0.14 0.04 260)",
              }}
            >
              {voting ? "Casting Vote..." : "Confirm Vote"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
