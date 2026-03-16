import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  type Candidate,
  type CandidateResult,
  type User,
  addCandidate,
  deleteCandidate,
  getCandidates,
  getResults,
  getTotalVotes,
  getUsers,
} from "@/lib/store";
import {
  BarChart3,
  Plus,
  Shield,
  Trash2,
  Trophy,
  Users,
  Vote,
} from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

export function AdminPage() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [voters, setVoters] = useState<User[]>([]);
  const [results, setResults] = useState<CandidateResult[]>([]);
  const [totalVotes, setTotalVotes] = useState(0);
  const [newCandidate, setNewCandidate] = useState({
    name: "",
    party: "",
    description: "",
  });
  const [addErrors, setAddErrors] = useState<Record<string, string>>({});
  const [adding, setAdding] = useState(false);

  const loadData = useCallback(() => {
    setCandidates(getCandidates());
    setVoters(getUsers().filter((u) => u.role === "voter"));
    setResults(getResults());
    setTotalVotes(getTotalVotes());
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const validateCandidate = () => {
    const errs: Record<string, string> = {};
    if (!newCandidate.name.trim()) errs.name = "Name is required";
    if (!newCandidate.party.trim()) errs.party = "Party is required";
    if (!newCandidate.description.trim())
      errs.description = "Description is required";
    return errs;
  };

  const handleAddCandidate = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateCandidate();
    if (Object.keys(errs).length) {
      setAddErrors(errs);
      return;
    }
    setAddErrors({});
    setAdding(true);
    await new Promise((r) => setTimeout(r, 400));
    addCandidate(newCandidate);
    setNewCandidate({ name: "", party: "", description: "" });
    loadData();
    toast.success("Candidate added successfully");
    setAdding(false);
  };

  const handleDeleteCandidate = (id: string, name: string) => {
    deleteCandidate(id);
    loadData();
    toast.success(`${name} removed from the election`);
  };

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-10"
        >
          <div
            className="inline-flex items-center gap-2 mb-3 px-3 py-1 rounded-full text-xs font-semibold tracking-widest uppercase"
            style={{
              background: "oklch(0.78 0.17 82 / 0.12)",
              border: "1px solid oklch(0.78 0.17 82 / 0.3)",
              color: "oklch(0.84 0.14 82)",
            }}
          >
            <Shield className="w-3 h-3" />
            Admin Dashboard
          </div>
          <h1 className="text-4xl font-display font-bold">
            Election <span className="gold-text">Control Centre</span>
          </h1>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-4 mt-6">
            {[
              {
                icon: Vote,
                label: "Candidates",
                value: candidates.length,
                color: "oklch(0.78 0.17 82)",
              },
              {
                icon: Users,
                label: "Registered Voters",
                value: voters.length,
                color: "oklch(0.55 0.18 255)",
              },
              {
                icon: BarChart3,
                label: "Votes Cast",
                value: totalVotes,
                color: "oklch(0.65 0.18 180)",
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="p-4 rounded-xl glass-card flex items-center gap-3"
              >
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center"
                  style={{
                    backgroundColor: `oklch(${stat.color.replace("oklch(", "").replace(")", "")} / 0.12)`,
                  }}
                >
                  <stat.icon
                    className="w-4 h-4"
                    style={{ color: stat.color }}
                  />
                </div>
                <div>
                  <p className="text-xl font-display font-bold gold-text">
                    {stat.value}
                  </p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Tabs */}
        <Tabs defaultValue="candidates">
          <TabsList
            className="mb-6 h-11 p-1 rounded-xl"
            style={{ background: "oklch(0.16 0.04 258)" }}
          >
            <TabsTrigger
              value="candidates"
              data-ocid="admin.tab"
              className="rounded-lg data-[state=active]:bg-secondary"
            >
              Candidates
            </TabsTrigger>
            <TabsTrigger
              value="voters"
              data-ocid="admin.tab"
              className="rounded-lg data-[state=active]:bg-secondary"
            >
              Voters
            </TabsTrigger>
            <TabsTrigger
              value="results"
              data-ocid="admin.tab"
              className="rounded-lg data-[state=active]:bg-secondary"
            >
              Results
            </TabsTrigger>
          </TabsList>

          {/* ===== CANDIDATES TAB ===== */}
          <TabsContent value="candidates">
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
              {/* Candidate List */}
              <div className="lg:col-span-3 space-y-3">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
                  Current Candidates ({candidates.length})
                </h3>
                {candidates.map((candidate, idx) => (
                  <motion.div
                    key={candidate.id}
                    data-ocid={`admin.candidate_item.${idx + 1}`}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.06 }}
                    className="flex items-start gap-4 p-5 rounded-xl glass-card group"
                  >
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-display font-bold"
                      style={{
                        background: "oklch(0.22 0.07 260)",
                        color: "oklch(0.7 0.08 255)",
                      }}
                    >
                      {candidate.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-foreground">
                            {candidate.name}
                          </p>
                          <p
                            className="text-xs font-medium"
                            style={{ color: "oklch(0.78 0.17 82)" }}
                          >
                            {candidate.party}
                          </p>
                        </div>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8 shrink-0 opacity-0 group-hover:opacity-100 hover:text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="rounded-2xl">
                            <AlertDialogHeader>
                              <AlertDialogTitle className="font-display">
                                Remove Candidate?
                              </AlertDialogTitle>
                              <AlertDialogDescription>
                                This will permanently remove{" "}
                                <strong>{candidate.name}</strong> from the
                                election. Any votes cast for this candidate will
                                also be cleared.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel
                                data-ocid="admin.cancel_button"
                                className="rounded-xl"
                              >
                                Cancel
                              </AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() =>
                                  handleDeleteCandidate(
                                    candidate.id,
                                    candidate.name,
                                  )
                                }
                                data-ocid="admin.delete_button"
                                className="rounded-xl bg-destructive hover:bg-destructive/90"
                              >
                                Remove
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 leading-relaxed line-clamp-2">
                        {candidate.description}
                      </p>
                    </div>
                  </motion.div>
                ))}
                {candidates.length === 0 && (
                  <div className="text-center py-12 text-muted-foreground">
                    <Vote className="w-10 h-10 mx-auto mb-3 opacity-30" />
                    <p className="text-sm">No candidates added yet.</p>
                  </div>
                )}
              </div>

              {/* Add Candidate Form */}
              <div className="lg:col-span-2">
                <div className="p-6 rounded-2xl glass-card card-glow sticky top-24">
                  <div className="flex items-center gap-2 mb-5">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{ background: "oklch(0.78 0.17 82 / 0.12)" }}
                    >
                      <Plus
                        className="w-4 h-4"
                        style={{ color: "oklch(0.78 0.17 82)" }}
                      />
                    </div>
                    <h3 className="font-display font-semibold">
                      Add Candidate
                    </h3>
                  </div>
                  <form
                    onSubmit={handleAddCandidate}
                    className="space-y-4"
                    noValidate
                  >
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium">Full Name</Label>
                      <Input
                        data-ocid="admin.candidate_name_input"
                        placeholder="Candidate name"
                        value={newCandidate.name}
                        onChange={(e) =>
                          setNewCandidate({
                            ...newCandidate,
                            name: e.target.value,
                          })
                        }
                        className={addErrors.name ? "border-destructive" : ""}
                      />
                      {addErrors.name && (
                        <p className="text-xs text-destructive">
                          {addErrors.name}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium">Party Name</Label>
                      <Input
                        data-ocid="admin.candidate_party_input"
                        placeholder="Political party"
                        value={newCandidate.party}
                        onChange={(e) =>
                          setNewCandidate({
                            ...newCandidate,
                            party: e.target.value,
                          })
                        }
                        className={addErrors.party ? "border-destructive" : ""}
                      />
                      {addErrors.party && (
                        <p className="text-xs text-destructive">
                          {addErrors.party}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium">Description</Label>
                      <Textarea
                        data-ocid="admin.candidate_description_input"
                        placeholder="Candidate's vision and agenda..."
                        value={newCandidate.description}
                        onChange={(e) =>
                          setNewCandidate({
                            ...newCandidate,
                            description: e.target.value,
                          })
                        }
                        rows={3}
                        className={`resize-none ${addErrors.description ? "border-destructive" : ""}`}
                      />
                      {addErrors.description && (
                        <p className="text-xs text-destructive">
                          {addErrors.description}
                        </p>
                      )}
                    </div>
                    <Button
                      type="submit"
                      data-ocid="admin.add_candidate_button"
                      disabled={adding}
                      className="w-full h-10 font-semibold rounded-xl"
                      style={{
                        background: "oklch(0.78 0.17 82)",
                        color: "oklch(0.14 0.04 260)",
                      }}
                    >
                      {adding ? "Adding..." : "Add Candidate"}
                    </Button>
                  </form>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* ===== VOTERS TAB ===== */}
          <TabsContent value="voters">
            <div className="rounded-2xl glass-card overflow-hidden">
              <div className="px-6 py-4 border-b border-border/60 flex items-center justify-between">
                <h3 className="text-lg font-display font-semibold">
                  Registered Voters
                </h3>
                <Badge variant="outline" className="border-border/60">
                  {voters.length} voters
                </Badge>
              </div>
              <Table>
                <TableHeader>
                  <TableRow className="border-border/60 hover:bg-transparent">
                    <TableHead className="text-muted-foreground">
                      Name
                    </TableHead>
                    <TableHead className="text-muted-foreground">
                      Email
                    </TableHead>
                    <TableHead className="text-muted-foreground">
                      Voter ID
                    </TableHead>
                    <TableHead className="text-muted-foreground">
                      Registered
                    </TableHead>
                    <TableHead className="text-muted-foreground">
                      Status
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {voters.map((voter, idx) => (
                    <TableRow
                      key={voter.id}
                      data-ocid={idx === 0 ? "admin.voter.row" : undefined}
                      className="border-border/40 hover:bg-secondary/50"
                    >
                      <TableCell className="font-medium text-foreground">
                        {voter.name}
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {voter.email}
                      </TableCell>
                      <TableCell>
                        <code
                          className="text-xs px-2 py-1 rounded font-mono"
                          style={{
                            background: "oklch(0.22 0.07 260)",
                            color: "oklch(0.7 0.08 255)",
                          }}
                        >
                          {voter.voterId}
                        </code>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {new Date(voter.registeredAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        {voter.hasVoted ? (
                          <Badge
                            style={{
                              background: "oklch(0.78 0.17 82 / 0.15)",
                              color: "oklch(0.84 0.14 82)",
                              border: "1px solid oklch(0.78 0.17 82 / 0.3)",
                            }}
                          >
                            Voted
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="text-muted-foreground border-border/60"
                          >
                            Pending
                          </Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                  {voters.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="text-center py-12 text-muted-foreground"
                      >
                        No voters registered yet.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          {/* ===== RESULTS TAB ===== */}
          <TabsContent value="results">
            {results.length > 0 && results[0].votes > 0 && (
              <div
                className="mb-6 p-5 rounded-2xl"
                style={{
                  background: "oklch(0.2 0.08 260)",
                  border: "2px solid oklch(0.78 0.17 82 / 0.4)",
                }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Trophy
                    className="w-5 h-5"
                    style={{ color: "oklch(0.78 0.17 82)" }}
                  />
                  <span
                    className="text-sm font-semibold"
                    style={{ color: "oklch(0.84 0.14 82)" }}
                  >
                    Leading Candidate
                  </span>
                </div>
                <p className="text-2xl font-display font-bold">
                  {results[0].name}
                </p>
                <p className="text-sm" style={{ color: "oklch(0.78 0.17 82)" }}>
                  {results[0].votes} votes · {results[0].percentage.toFixed(1)}%
                </p>
              </div>
            )}
            <div className="space-y-3">
              {results.map((candidate, idx) => (
                <div key={candidate.id} className="p-4 rounded-xl glass-card">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      {idx === 0 && candidate.votes > 0 ? (
                        <Trophy
                          className="w-4 h-4"
                          style={{ color: "oklch(0.78 0.17 82)" }}
                        />
                      ) : (
                        <span className="text-sm font-bold text-muted-foreground w-4">
                          #{candidate.rank}
                        </span>
                      )}
                      <span className="font-semibold text-sm">
                        {candidate.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        ({candidate.party})
                      </span>
                    </div>
                    <span
                      className="text-sm font-bold"
                      style={{ color: "oklch(0.78 0.17 82)" }}
                    >
                      {candidate.votes} votes
                    </span>
                  </div>
                  <div
                    className="w-full h-2.5 rounded-full"
                    style={{ background: "oklch(0.22 0.07 260)" }}
                  >
                    <div
                      className="h-2.5 rounded-full transition-all duration-700"
                      style={{
                        width: `${Math.max(candidate.percentage, 1)}%`,
                        background:
                          idx === 0
                            ? "linear-gradient(90deg, oklch(0.72 0.17 82) 0%, oklch(0.84 0.14 75) 100%)"
                            : "oklch(0.45 0.12 255)",
                      }}
                    />
                  </div>
                </div>
              ))}
              {totalVotes === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  <BarChart3 className="w-10 h-10 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">No votes have been cast yet.</p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
