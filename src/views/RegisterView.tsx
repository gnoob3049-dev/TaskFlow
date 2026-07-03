"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Train, ArrowLeft, UserPlus } from "lucide-react";
import {
  GrooveBackground,
  DisplayPanel,
  GrooveDivider,
  SplitFlapText,
  FlapButton,
} from "@/components/solari";
import { useAuth } from "@/context/AuthContext";
import { useNav } from "@/context/NavContext";

export function RegisterView() {
  const { register, loading } = useAuth();
  const { navigate } = useNav();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 2) {
      setError("Name must be at least 2 characters.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    try {
      await register(name.trim(), email.trim().toLowerCase(), password);
      navigate("dashboard");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Registration failed.";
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
                ── Issue a Ticket ──
              </p>
              <h1 className="text-3xl uppercase tracking-tight sm:text-4xl">
                <SplitFlapText
                  text="Register"
                  stagger={0.06}
                  duration={0.4}
                  housing
                  className="justify-center"
                />
              </h1>
            </div>

            <GrooveDivider className="my-6" />

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <AuthField label="Name">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  autoComplete="name"
                  autoFocus
                  className="solari-input h-11 w-full px-3 text-sm"
                />
              </AuthField>
              <AuthField label="Email">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@station.com"
                  autoComplete="email"
                  className="solari-input h-11 w-full px-3 text-sm"
                />
              </AuthField>
              <AuthField label="Password">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  autoComplete="new-password"
                  className="solari-input h-11 w-full px-3 text-sm"
                />
              </AuthField>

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
                {loading ? "Issuing ticket…" : "Create Account"}
                {!loading && <UserPlus className="size-4" />}
              </FlapButton>
            </form>

            <GrooveDivider className="my-6" />

            <p className="text-center text-xs uppercase tracking-widest amber-muted">
              Already have a ticket?{" "}
              <button
                type="button"
                onClick={() => navigate("login")}
                className="amber-glow text-amber underline-offset-4 hover:underline"
              >
                Login here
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

function AuthField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[11px] uppercase tracking-[0.25em] text-amber-muted">
        {label}
      </span>
      {children}
    </label>
  );
}
