import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { type CandidateResult, getResults, getTotalVotes } from "@/lib/store";
import { BarChart3, RefreshCw, Trophy, Users } from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";

export function ResultsPage() {
  const [results, setResults] = useState<CandidateResult[]>([]);
  const [totalVotes, setTotalVotes] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const loadResults = useCallback(() => {
    setResults(getResults());
    setTotalVotes(getTotalVotes());
    setLastUpdated(new Date());
  }, []);

  useEffect(() => {
    loadResults();
  }, [loadResults]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await new Promise((r) => setTimeout(r, 400));
    loadResults();
    setRefreshing(false);
  };

  const winner = results[0];

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-10 gap-4"
        >
          <div>
            <div
              className="inline-flex items-center gap-2 mb-3 px-3 py-1 rounded-full text-xs font-semibold tracking-widest uppercase"
              style={{
                background: "oklch(0.78 0.17 82 / 0.12)",
                border: "1px solid oklch(0.78 0.17 82 / 0.3)",
                color: "oklch(0.84 0.14 82)",
              }}
            >
              <BarChart3 className="w-3 h-3" />
              Live Results
            </div>
            <h1 className="text-4xl font-display font-bold">
              Election <span className="gold-text">Results</span>
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <p className="text-xs text-muted-foreground">
              Updated: {lastUpdated.toLocaleTimeString()}
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={refreshing}
              className="gap-1.5"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
          </div>
        </motion.div>

        {/* Total votes */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="flex items-center gap-4 mb-8 p-5 rounded-2xl glass-card"
        >
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: "oklch(0.78 0.17 82 / 0.12)" }}
          >
            <Users
              className="w-5 h-5"
              style={{ color: "oklch(0.78 0.17 82)" }}
            />
          </div>
          <div>
            <p className="text-2xl font-display font-bold gold-text">
              {totalVotes}
            </p>
            <p className="text-sm text-muted-foreground">Total Votes Cast</p>
          </div>
        </motion.div>

        {/* Winner Card */}
        {winner && winner.votes > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.5 }}
            className="mb-8 p-6 rounded-2xl winner-glow"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.2 0.08 260) 0%, oklch(0.17 0.06 265) 100%)",
              border: "2px solid oklch(0.78 0.17 82 / 0.4)",
            }}
          >
            <div className="flex items-center gap-3 mb-4">
              <Trophy
                className="w-6 h-6"
                style={{ color: "oklch(0.78 0.17 82)" }}
              />
              <span
                className="text-sm font-semibold tracking-wide"
                style={{ color: "oklch(0.84 0.14 82)" }}
              >
                CURRENT LEADER
              </span>
            </div>
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h2 className="text-2xl font-display font-bold text-foreground">
                  {winner.name}
                </h2>
                <p
                  className="text-sm font-medium"
                  style={{ color: "oklch(0.78 0.17 82)" }}
                >
                  {winner.party}
                </p>
              </div>
              <div className="text-right">
                <p className="text-3xl font-display font-bold gold-text">
                  {winner.votes}
                </p>
                <p className="text-xs text-muted-foreground">
                  votes ({winner.percentage.toFixed(1)}%)
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Bar Chart */}
        {results.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="mb-8 p-6 rounded-2xl glass-card"
          >
            <h3 className="text-lg font-display font-semibold mb-5">
              Vote Distribution
            </h3>
            <div className="space-y-4">
              {results.map((candidate, idx) => (
                <div key={candidate.id}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-muted-foreground w-5">
                        #{candidate.rank}
                      </span>
                      <span className="text-sm font-medium text-foreground">
                        {candidate.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        ({candidate.party})
                      </span>
                    </div>
                    <span
                      className="text-sm font-semibold"
                      style={{ color: "oklch(0.78 0.17 82)" }}
                    >
                      {candidate.votes} votes
                    </span>
                  </div>
                  <div
                    className="w-full h-3 rounded-full"
                    style={{ background: "oklch(0.22 0.07 260)" }}
                  >
                    <motion.div
                      className="h-3 rounded-full"
                      style={{
                        background:
                          idx === 0
                            ? "linear-gradient(90deg, oklch(0.72 0.17 82) 0%, oklch(0.84 0.14 75) 100%)"
                            : `linear-gradient(90deg, oklch(${0.45 + idx * 0.05} 0.14 ${240 + idx * 15}) 0%, oklch(${0.55 + idx * 0.05} 0.16 ${245 + idx * 15}) 100%)`,
                      }}
                      initial={{ width: 0 }}
                      animate={{
                        width: `${Math.max(candidate.percentage, 1)}%`,
                      }}
                      transition={{
                        delay: 0.3 + idx * 0.1,
                        duration: 0.8,
                        ease: "easeOut",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Table */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.5 }}
          className="rounded-2xl glass-card overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-border/60">
            <h3 className="text-lg font-display font-semibold">
              Detailed Results
            </h3>
          </div>
          <Table data-ocid="results.table">
            <TableHeader>
              <TableRow className="border-border/60 hover:bg-transparent">
                <TableHead className="text-muted-foreground">Rank</TableHead>
                <TableHead className="text-muted-foreground">
                  Candidate
                </TableHead>
                <TableHead className="text-muted-foreground">Party</TableHead>
                <TableHead className="text-right text-muted-foreground">
                  Votes
                </TableHead>
                <TableHead className="text-right text-muted-foreground">
                  Share
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {results.map((candidate, idx) => (
                <TableRow
                  key={candidate.id}
                  data-ocid={idx === 0 ? "results.row.1" : undefined}
                  className="border-border/40 hover:bg-secondary/50"
                >
                  <TableCell>
                    {candidate.rank === 1 ? (
                      <Trophy
                        className="w-4 h-4"
                        style={{ color: "oklch(0.78 0.17 82)" }}
                      />
                    ) : (
                      <span className="text-sm font-bold text-muted-foreground">
                        #{candidate.rank}
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="font-semibold text-foreground">
                    {candidate.name}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className="text-xs border-border/60 text-muted-foreground"
                    >
                      {candidate.party}
                    </Badge>
                  </TableCell>
                  <TableCell
                    className="text-right font-bold"
                    style={{ color: "oklch(0.78 0.17 82)" }}
                  >
                    {candidate.votes}
                  </TableCell>
                  <TableCell className="text-right text-sm text-muted-foreground">
                    {candidate.percentage.toFixed(1)}%
                  </TableCell>
                </TableRow>
              ))}
              {results.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center py-12 text-muted-foreground"
                  >
                    No votes have been cast yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </motion.div>
      </div>
    </div>
  );
}
