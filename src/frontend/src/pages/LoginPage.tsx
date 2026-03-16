import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getUserByEmail, setCurrentUser } from "@/lib/store";
import { Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, Shield, Vote } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

export function LoginPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!form.email || !form.password) {
      setError("Please fill in all fields");
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 500));
    const user = getUserByEmail(form.email.trim());
    if (!user || user.password !== form.password) {
      setError("Invalid email or password. Please try again.");
      setLoading(false);
      return;
    }
    setCurrentUser(user);
    toast.success(`Welcome back, ${user.name}!`);
    setLoading(false);
    navigate({ to: user.role === "admin" ? "/admin" : "/vote" });
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-16">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-5"
            style={{
              background: "oklch(0.78 0.17 82 / 0.12)",
              border: "1px solid oklch(0.78 0.17 82 / 0.3)",
            }}
          >
            <Vote
              className="w-7 h-7"
              style={{ color: "oklch(0.78 0.17 82)" }}
            />
          </div>
          <h1 className="text-3xl font-display font-bold mb-2">Welcome Back</h1>
          <p className="text-muted-foreground text-sm">
            Sign in to access your voting portal
          </p>
        </div>

        {/* Form Card */}
        <div className="p-8 rounded-2xl glass-card card-glow">
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {/* Error State */}
            {error && (
              <div
                data-ocid="login.error_state"
                className="px-4 py-3 rounded-lg text-sm flex items-start gap-2"
                style={{
                  background: "oklch(0.55 0.22 25 / 0.12)",
                  border: "1px solid oklch(0.55 0.22 25 / 0.3)",
                  color: "oklch(0.75 0.15 25)",
                }}
              >
                <span className="mt-0.5">⚠</span>
                <span>{error}</span>
              </div>
            )}

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium">
                Email Address
              </Label>
              <Input
                id="email"
                type="email"
                data-ocid="login.email_input"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                autoComplete="email"
              />
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium">
                Password
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  data-ocid="login.password_input"
                  placeholder="Your password"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  className="pr-10"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              data-ocid="login.submit_button"
              disabled={loading}
              className="w-full h-11 font-semibold rounded-xl"
              style={{
                background: "oklch(0.78 0.17 82)",
                color: "oklch(0.14 0.04 260)",
              }}
            >
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          {/* Admin hint */}
          <div className="mt-6 pt-5 border-t border-border/60">
            <div
              className="flex items-start gap-3 px-4 py-3 rounded-lg"
              style={{
                background: "oklch(0.78 0.17 82 / 0.06)",
                border: "1px solid oklch(0.78 0.17 82 / 0.15)",
              }}
            >
              <Shield
                className="w-4 h-4 mt-0.5 shrink-0"
                style={{ color: "oklch(0.78 0.17 82)" }}
              />
              <div className="text-xs text-muted-foreground">
                <p
                  className="font-semibold mb-0.5"
                  style={{ color: "oklch(0.84 0.14 82)" }}
                >
                  Admin Access
                </p>
                <p>
                  Email: <code className="font-mono">admin@voting.com</code>
                </p>
                <p>
                  Password: <code className="font-mono">rehan123</code>
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="text-center text-sm text-muted-foreground mt-6">
          New voter?{" "}
          <Link
            to="/register"
            className="font-medium hover:underline"
            style={{ color: "oklch(0.78 0.17 82)" }}
          >
            Register here
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
