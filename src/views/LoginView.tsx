"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, LogIn } from "lucide-react";
import {
  BrutalBackground,
  BrutalCard,
  BrutalDivider,
  BrutalButton,
  BrutalHeading,
} from "@/components/brutalist";
import { ThemeToggle } from "@/components/brutalist/ThemeToggle";
import { useAuth } from "@/context/AuthContext";
import { useNav } from "@/context/NavContext";

export function LoginView() {
  const { login, loading } = useAuth();
  const { navigate } = useNav();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!password) {
      setError("Password is required.");
      return;
    }
    try {
      await login(email.trim().toLowerCase(), password);
      navigate("dashboard");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Login failed.";
      setError(message);
    }
  };

  return (
    <BrutalBackground className="flex min-h-screen flex-col">
      <header className="border-b-2 border-border bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-8">
          <button
            type="button"
            onClick={() => navigate("landing")}
            className="brutal-btn size-9 flex items-center justify-center !px-0 shadow-brutal-xs"
            aria-label="Back"
          >
            <ArrowLeft className="size-4" />
          </button>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <span className="flex size-7 items-center justify-center border-2 border-border bg-[var(--yellow)] font-display text-sm">
              T
            </span>
            <span className="font-display text-base uppercase tracking-tight">
              TaskFlow
            </span>
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="w-full max-w-md"
        >
          <BrutalCard className="overflow-hidden">
            <div className="border-b-2 border-border bg-[var(--yellow)] px-6 py-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-black/70">
                Welcome back
              </p>
              <h1 className="mt-1 text-3xl uppercase text-black sm:text-4xl">
                <BrutalHeading text="Login" split="chars" stagger={0.04} />
              </h1>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-6">
              <label className="flex flex-col gap-1.5">
                <span className="font-display text-[11px] uppercase tracking-[0.2em] text-foreground">
                  Email
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  autoFocus
                  className="brutal-input h-11 w-full px-3 text-sm"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-display text-[11px] uppercase tracking-[0.2em] text-foreground">
                  Password
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••"
                  autoComplete="current-password"
                  className="brutal-input h-11 w-full px-3 text-sm"
                />
              </label>

              {error && (
                <p className="brutal-tag bg-[var(--pink)] text-white">⚠ {error}</p>
              )}

              <BrutalButton
                type="submit"
                variant="primary"
                size="lg"
                disabled={loading}
                className="mt-2 w-full"
              >
                {loading ? "Checking…" : "Login"}
                {!loading && <LogIn className="size-4" />}
              </BrutalButton>
            </form>

            <BrutalDivider />

            <div className="p-6 text-center">
              <p className="text-sm font-medium text-muted-foreground">
                No account yet?{" "}
                <button
                  type="button"
                  onClick={() => navigate("register")}
                  className="font-display uppercase tracking-tight text-foreground underline decoration-[var(--blue)] decoration-2 underline-offset-4 hover:text-[var(--blue)]"
                >
                  Register
                </button>
              </p>
            </div>
          </BrutalCard>
        </motion.div>
      </main>

      <footer className="mt-auto border-t-2 border-border bg-foreground px-4 py-4 text-background">
        <div className="mx-auto max-w-6xl text-center text-[11px] font-bold uppercase tracking-[0.2em]">
          TaskFlow
        </div>
      </footer>
    </BrutalBackground>
  );
}
