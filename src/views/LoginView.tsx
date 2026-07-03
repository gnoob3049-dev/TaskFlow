"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Train, ArrowLeft, LogIn } from "lucide-react";
import {
  GrooveBackground,
  DisplayPanel,
  GrooveDivider,
  SplitFlapText,
  FlapButton,
} from "@/components/solari";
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
    <GrooveBackground className="flex min-h-screen flex-col">
      <header className="border-b border-[#2a2a2a] px-4 py-3 sm:px-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <button
            type="button"
            onClick={() => navigate("landing")}
            className="flex items-center gap-2 text-amber-muted transition-colors hover:text-amber"
          >
            <ArrowLeft className="size-4" />
            <span className="text-[11px] uppercase tracking-[0.25em]">
              Back
            </span>
          </button>
          <div className="flex items-center gap-2">
            <Train className="size-5 text-amber amber-glow" />
            <span className="text-sm uppercase tracking-[0.3em] text-amber">
              TaskFlow
            </span>
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          <DisplayPanel className="rounded-md p-6 sm:p-8">
            <div className="text-center">
              <p className="amber-muted mb-3 text-[11px] uppercase tracking-[0.35em]">
                ── Present Your Ticket ──
              </p>
              <h1 className="text-3xl uppercase tracking-tight sm:text-4xl">
                <SplitFlapText
                  text="Login"
                  stagger={0.06}
                  duration={0.4}
                  housing
                  className="justify-center"
                />
              </h1>
            </div>

            <GrooveDivider className="my-6" />

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] uppercase tracking-[0.25em] text-amber-muted">
                  Email
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@station.com"
                  autoComplete="email"
                  autoFocus
                  className="solari-input h-11 w-full px-3 text-sm"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] uppercase tracking-[0.25em] text-amber-muted">
                  Password
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••"
                  autoComplete="current-password"
                  className="solari-input h-11 w-full px-3 text-sm"
                />
              </label>

              {error && (
                <p className="amber-glow text-xs uppercase tracking-wider text-[#e88a6a]">
                  ⚠ {error}
                </p>
              )}

              <FlapButton
                type="submit"
                variant="primary"
                size="lg"
                disabled={loading}
                className="mt-2 w-full"
              >
                {loading ? "Validating…" : "Board Now"}
                {!loading && <LogIn className="size-4" />}
              </FlapButton>
            </form>

            <GrooveDivider className="my-6" />

            <p className="text-center text-xs uppercase tracking-widest amber-muted">
              No ticket yet?{" "}
              <button
                type="button"
                onClick={() => navigate("register")}
                className="amber-glow text-amber underline-offset-4 hover:underline"
              >
                Register here
              </button>
            </p>
          </DisplayPanel>
        </motion.div>
      </main>

      <footer className="border-t border-[#2a2a2a] px-4 py-4">
        <div className="mx-auto max-w-6xl text-center text-[10px] uppercase tracking-[0.25em] amber-dim">
          TaskFlow · Platform 03
        </div>
      </footer>
    </GrooveBackground>
  );
}
