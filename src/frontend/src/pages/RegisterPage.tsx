import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { registerUser } from "@/lib/store";
import { Link, useNavigate } from "@tanstack/react-router";
import { CheckCircle2, Eye, EyeOff, Vote } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

export function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    voterId: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = "Full name is required";
    if (!form.email.trim()) errs.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      errs.email = "Enter a valid email";
    if (!form.voterId.trim()) errs.voterId = "Voter ID is required";
    if (!form.password) errs.password = "Password is required";
    else if (form.password.length < 6)
      errs.password = "Password must be at least 6 characters";
    if (form.password !== form.confirmPassword)
      errs.confirmPassword = "Passwords do not match";
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    const result = registerUser({
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      voterId: form.voterId.trim().toUpperCase(),
      password: form.password,
    });
    setLoading(false);
    if (!result.success) {
      setErrors({ general: result.error ?? "Registration failed" });
      toast.error(result.error ?? "Registration failed");
    } else {
      setSuccess(true);
      toast.success("Registration successful! Please login.");
      setTimeout(() => navigate({ to: "/login" }), 1500);
    }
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
          <h1 className="text-3xl font-display font-bold mb-2">
            Create Account
          </h1>
          <p className="text-muted-foreground text-sm">
            Register as a voter to participate in elections
          </p>
        </div>

        {/* Form Card */}
        <div className="p-8 rounded-2xl glass-card card-glow">
          {success ? (
            <div className="text-center py-8">
              <CheckCircle2
                className="w-14 h-14 mx-auto mb-4"
                style={{ color: "oklch(0.78 0.17 82)" }}
              />
              <h3 className="text-lg font-display font-semibold mb-2">
                Registration Successful!
              </h3>
              <p className="text-muted-foreground text-sm">
                Redirecting you to login...
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {errors.general && (
                <div
                  className="px-4 py-3 rounded-lg text-sm"
                  style={{
                    background: "oklch(0.55 0.22 25 / 0.12)",
                    border: "1px solid oklch(0.55 0.22 25 / 0.3)",
                    color: "oklch(0.75 0.15 25)",
                  }}
                >
                  {errors.general}
                </div>
              )}

              {/* Full Name */}
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-medium">
                  Full Name
                </Label>
                <Input
                  id="name"
                  data-ocid="register.name_input"
                  placeholder="Rahul Sharma"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className={errors.name ? "border-destructive" : ""}
                />
                {errors.name && (
                  <p className="text-xs text-destructive">{errors.name}</p>
                )}
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  data-ocid="register.email_input"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className={errors.email ? "border-destructive" : ""}
                />
                {errors.email && (
                  <p className="text-xs text-destructive">{errors.email}</p>
                )}
              </div>

              {/* Voter ID */}
              <div className="space-y-2">
                <Label htmlFor="voterId" className="text-sm font-medium">
                  Voter ID
                </Label>
                <Input
                  id="voterId"
                  data-ocid="register.voter_id_input"
                  placeholder="e.g. VTR12345"
                  value={form.voterId}
                  onChange={(e) =>
                    setForm({ ...form, voterId: e.target.value })
                  }
                  className={errors.voterId ? "border-destructive" : ""}
                />
                {errors.voterId && (
                  <p className="text-xs text-destructive">{errors.voterId}</p>
                )}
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
                    data-ocid="register.password_input"
                    placeholder="Minimum 6 characters"
                    value={form.password}
                    onChange={(e) =>
                      setForm({ ...form, password: e.target.value })
                    }
                    className={`pr-10 ${errors.password ? "border-destructive" : ""}`}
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
                {errors.password && (
                  <p className="text-xs text-destructive">{errors.password}</p>
                )}
              </div>

              {/* Confirm Password */}
              <div className="space-y-2">
                <Label
                  htmlFor="confirmPassword"
                  className="text-sm font-medium"
                >
                  Confirm Password
                </Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  data-ocid="register.confirm_password_input"
                  placeholder="Repeat your password"
                  value={form.confirmPassword}
                  onChange={(e) =>
                    setForm({ ...form, confirmPassword: e.target.value })
                  }
                  className={errors.confirmPassword ? "border-destructive" : ""}
                />
                {errors.confirmPassword && (
                  <p className="text-xs text-destructive">
                    {errors.confirmPassword}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                data-ocid="register.submit_button"
                disabled={loading}
                className="w-full h-11 font-semibold rounded-xl"
                style={{
                  background: "oklch(0.78 0.17 82)",
                  color: "oklch(0.14 0.04 260)",
                }}
              >
                {loading ? "Creating account..." : "Create Account"}
              </Button>
            </form>
          )}
        </div>

        <p className="text-center text-sm text-muted-foreground mt-6">
          Already registered?{" "}
          <Link
            to="/login"
            className="font-medium hover:underline"
            style={{ color: "oklch(0.78 0.17 82)" }}
          >
            Login here
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
