import { Button } from "@/components/ui/button";
import { clearCurrentUser, getCurrentUser } from "@/lib/store";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { LogOut, Menu, Shield, Vote, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

export function Navbar() {
  const navigate = useNavigate();
  const router = useRouter();
  const user = getCurrentUser();
  const [mobileOpen, setMobileOpen] = useState(false);
  const currentPath = router.state.location.pathname;

  const handleLogout = () => {
    clearCurrentUser();
    toast.success("Logged out successfully");
    navigate({ to: "/" });
  };

  const navLinks = [
    { to: "/", label: "Home" },
    { to: "/results", label: "Results" },
    ...(user?.role === "voter" ? [{ to: "/vote", label: "Vote" }] : []),
    ...(user?.role === "admin" ? [{ to: "/admin", label: "Dashboard" }] : []),
  ];

  return (
    <header
      className="sticky top-0 z-50 border-b border-border/60"
      style={{
        background: "oklch(0.12 0.04 260 / 0.95)",
        backdropFilter: "blur(16px)",
      }}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2.5 group"
            data-ocid="nav.link"
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: "oklch(0.78 0.17 82)" }}
            >
              <Vote
                className="w-4 h-4"
                style={{ color: "oklch(0.14 0.04 260)" }}
              />
            </div>
            <span className="font-display font-bold text-lg tracking-tight">
              <span style={{ color: "oklch(0.94 0.01 250)" }}>Civic</span>
              <span style={{ color: "oklch(0.78 0.17 82)" }}>Vote</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                data-ocid="nav.link"
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  currentPath === link.to
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Desktop actions */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  {user.role === "admin" && (
                    <Shield
                      className="w-3.5 h-3.5"
                      style={{ color: "oklch(0.78 0.17 82)" }}
                    />
                  )}
                  <span>{user.name}</span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <LogOut className="w-4 h-4 mr-1.5" />
                  Logout
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/login">Login</Link>
                </Button>
                <Button
                  size="sm"
                  asChild
                  style={{
                    background: "oklch(0.78 0.17 82)",
                    color: "oklch(0.14 0.04 260)",
                  }}
                >
                  <Link to="/register">Register</Link>
                </Button>
              </div>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            type="button"
            className="md:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden pb-4 space-y-1"
            >
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={`block px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    currentPath === link.to
                      ? "text-primary bg-secondary"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <div className="pt-2 border-t border-border/60">
                {user ? (
                  <button
                    type="button"
                    onClick={() => {
                      handleLogout();
                      setMobileOpen(false);
                    }}
                    className="w-full text-left px-4 py-2.5 rounded-lg text-sm text-muted-foreground hover:text-destructive hover:bg-secondary"
                  >
                    <LogOut className="w-4 h-4 inline mr-2" />
                    Logout
                  </button>
                ) : (
                  <div className="flex gap-2 px-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="flex-1"
                      asChild
                    >
                      <Link to="/login" onClick={() => setMobileOpen(false)}>
                        Login
                      </Link>
                    </Button>
                    <Button
                      size="sm"
                      className="flex-1"
                      asChild
                      style={{
                        background: "oklch(0.78 0.17 82)",
                        color: "oklch(0.14 0.04 260)",
                      }}
                    >
                      <Link to="/register" onClick={() => setMobileOpen(false)}>
                        Register
                      </Link>
                    </Button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}
