import { Button } from "@/components/ui/button";
import { getCandidates, getTotalVotes, getUsers, initStore } from "@/lib/store";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Shield,
  Users,
  Vote,
  Zap,
} from "lucide-react";
import { type Variants, motion } from "motion/react";
import { useEffect, useState } from "react";

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.1,
      duration: 0.6,
      ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
    },
  }),
};

export function HomePage() {
  const [stats, setStats] = useState({ voters: 0, candidates: 0, votes: 0 });

  useEffect(() => {
    initStore();
    const voters = getUsers().filter((u) => u.role === "voter").length;
    const candidates = getCandidates().length;
    const votes = getTotalVotes();
    setStats({ voters, candidates, votes });
  }, []);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-24 md:py-36">
        <div className="absolute inset-0 pointer-events-none">
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] rounded-full opacity-10"
            style={{
              background:
                "radial-gradient(circle, oklch(0.78 0.17 82) 0%, transparent 70%)",
            }}
          />
          <div
            className="absolute bottom-0 right-0 w-64 h-64 opacity-5"
            style={{
              background:
                "radial-gradient(circle, oklch(0.55 0.18 255) 0%, transparent 70%)",
            }}
          />
          <svg
            aria-hidden="true"
            className="absolute inset-0 w-full h-full opacity-[0.03]"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <pattern
                id="grid"
                width="60"
                height="60"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 60 0 L 0 0 0 60"
                  fill="none"
                  stroke="oklch(0.78 0.17 82)"
                  strokeWidth="1"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            custom={0}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="inline-flex items-center gap-2 mb-8"
          >
            <div
              className="flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold tracking-widest uppercase"
              style={{
                background: "oklch(0.78 0.17 82 / 0.12)",
                border: "1px solid oklch(0.78 0.17 82 / 0.3)",
                color: "oklch(0.84 0.14 82)",
              }}
            >
              <Shield className="w-3 h-3" />
              Secure Digital Democracy
            </div>
          </motion.div>

          <motion.h1
            custom={1}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="text-5xl md:text-7xl lg:text-8xl font-display font-bold mb-6 leading-tight"
          >
            <span className="block text-foreground">Online</span>
            <span className="block gold-text">Voting System</span>
          </motion.h1>

          <motion.p
            custom={2}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Participate in a secure, transparent, and democratic election
            process. Your voice matters — cast your vote with confidence.
          </motion.p>

          <motion.div
            custom={3}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Button
              asChild
              size="lg"
              data-ocid="home.register_button"
              className="h-14 px-8 text-base font-semibold rounded-xl group"
              style={{
                background: "oklch(0.78 0.17 82)",
                color: "oklch(0.14 0.04 260)",
              }}
            >
              <Link to="/register">
                Register as Voter
                <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              data-ocid="home.login_button"
              className="h-14 px-8 text-base font-semibold rounded-xl border-border/80 hover:bg-secondary"
            >
              <Link to="/login">Login to Vote</Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 border-t border-b border-border/40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Users,
                label: "Registered Voters",
                value: stats.voters,
                color: "oklch(0.55 0.18 255)",
              },
              {
                icon: Vote,
                label: "Total Candidates",
                value: stats.candidates,
                color: "oklch(0.78 0.17 82)",
              },
              {
                icon: BarChart3,
                label: "Votes Cast",
                value: stats.votes,
                color: "oklch(0.65 0.18 180)",
              },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="text-center p-8 rounded-2xl glass-card card-hover"
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-4"
                  style={{
                    backgroundColor: `oklch(${stat.color.replace("oklch(", "").replace(")", "")} / 0.12)`,
                  }}
                >
                  <stat.icon
                    className="w-6 h-6"
                    style={{ color: stat.color }}
                  />
                </div>
                <p className="stat-number gold-text mb-2">{stat.value}</p>
                <p className="text-sm text-muted-foreground font-medium">
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-14"
          >
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
              Why <span className="gold-text">CivicVote?</span>
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Built on principles of transparency, security, and accessibility
              for every citizen.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Shield,
                title: "Secure & Tamper-proof",
                desc: "Each vote is cryptographically stored. Double voting is technically impossible. Your vote is counted exactly once.",
                color: "oklch(0.78 0.17 82)",
              },
              {
                icon: Zap,
                title: "Instant Results",
                desc: "Live vote tallying with real-time bar charts and percentage breakdowns. See who's leading the moment you vote.",
                color: "oklch(0.55 0.18 255)",
              },
              {
                icon: CheckCircle2,
                title: "Verified Identity",
                desc: "Unique Voter ID ensures every participant is a legitimate, registered voter. One person, one vote.",
                color: "oklch(0.65 0.18 180)",
              },
            ].map((feature, i) => (
              <motion.div
                key={feature.title}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="p-8 rounded-2xl glass-card card-hover"
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-5"
                  style={{
                    backgroundColor: `oklch(${feature.color.replace("oklch(", "").replace(")", "")} / 0.12)`,
                  }}
                >
                  <feature.icon
                    className="w-6 h-6"
                    style={{ color: feature.color }}
                  />
                </div>
                <h3 className="text-lg font-display font-semibold mb-3 text-foreground">
                  {feature.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feature.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative rounded-3xl p-12 md:p-16 text-center overflow-hidden"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.22 0.1 260) 0%, oklch(0.18 0.08 265) 100%)",
              border: "1px solid oklch(0.78 0.17 82 / 0.2)",
            }}
          >
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "radial-gradient(ellipse 60% 60% at 50% 0%, oklch(0.78 0.17 82 / 0.1) 0%, transparent 70%)",
              }}
            />
            <h2 className="relative text-3xl md:text-5xl font-display font-bold mb-4 text-foreground">
              Ready to make your <span className="gold-text">voice heard?</span>
            </h2>
            <p className="relative text-muted-foreground mb-8 max-w-lg mx-auto">
              Register now and participate in shaping the future of your
              community.
            </p>
            <div className="relative flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                asChild
                size="lg"
                className="h-12 px-8 font-semibold rounded-xl"
                style={{
                  background: "oklch(0.78 0.17 82)",
                  color: "oklch(0.14 0.04 260)",
                }}
              >
                <Link to="/register">Get Started</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 px-8 font-semibold rounded-xl"
              >
                <Link to="/results">View Results</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/40 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-muted-foreground">
          <p>
            © {new Date().getFullYear()}. Built with ♥ using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
