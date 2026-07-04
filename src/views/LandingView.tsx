"use client";

import { motion } from "framer-motion";
import { ArrowRight, Zap, Lock, Layers } from "lucide-react";
import {
  BrutalBackground,
  BrutalCard,
  BrutalDivider,
  BrutalButton,
  BrutalHeading,
  BrutalMarquee,
} from "@/components/brutalist";
import { ThemeToggle } from "@/components/brutalist/ThemeToggle";
import { useNav } from "@/context/NavContext";

export function LandingView() {
  const { navigate } = useNav();

  return (
    <BrutalBackground className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="border-b-2 border-border bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-8">
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center border-2 border-border bg-[var(--yellow)] font-display text-lg">
              T
            </span>
            <span className="font-display text-lg uppercase tracking-tight">
              TaskFlow
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <BrutalButton size="sm" onClick={() => navigate("login")}>
              Login
            </BrutalButton>
            <BrutalButton size="sm" variant="primary" onClick={() => navigate("register")}>
              Register
            </BrutalButton>
          </div>
        </div>
      </header>

      {/* Marquee ticker */}
      <BrutalMarquee
        items={[
          "GET STUFF DONE",
          "NO FLUFF",
          "JUST TASKS",
          "BRUTALIST PRODUCTIVITY",
          "SHIP IT",
        ]}
        accent="yellow"
      />

      {/* Hero */}
      <main className="flex flex-1 flex-col items-center justify-center overflow-x-hidden px-4 py-14 sm:px-8">
        <div className="mx-auto w-full max-w-5xl">
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="mb-5 inline-flex items-center gap-2 border-2 border-border bg-card px-3 py-1 shadow-brutal-xs"
            >
              <span className="size-2 bg-[var(--pink)]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.2em]">
                Brutalist Task Board · v2.0
              </span>
            </motion.div>

            <h1 className="text-6xl uppercase leading-[0.85] sm:text-8xl md:text-9xl">
              <BrutalHeading
                text="Task"
                split="chars"
                stagger={0.04}
                className="justify-center"
              />
              <BrutalHeading
                text="Flow"
                split="chars"
                stagger={0.04}
                delay={0.2}
                className="justify-center text-[var(--blue)]"
              />
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.3 }}
              className="mx-auto mt-6 max-w-2xl text-base font-medium text-muted-foreground sm:text-lg"
            >
              A no-nonsense task manager with thick borders, hard shadows, and
              tactile interactions. Create, track, and ship your tasks — fast.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.65, duration: 0.3 }}
              className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row"
            >
              <BrutalButton
                size="lg"
                variant="primary"
                onClick={() => navigate("register")}
                className="w-full sm:w-auto"
              >
                Get Started
                <ArrowRight className="size-4" />
              </BrutalButton>
              <BrutalButton
                size="lg"
                variant="ink"
                onClick={() => navigate("login")}
                className="w-full sm:w-auto"
              >
                I Have an Account
              </BrutalButton>
            </motion.div>
          </div>

          {/* Demo card: press interaction showcase */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.35 }}
            className="mt-14"
          >
            <BrutalCard className="overflow-hidden">
              <div className="flex items-center justify-between border-b-2 border-border bg-foreground px-5 py-3 text-background">
                <span className="font-display text-sm uppercase tracking-[0.2em]">
                  ▸ Demo Board
                </span>
                <span className="text-[11px] font-bold uppercase tracking-widest text-[var(--yellow)]">
                  Hover to press
                </span>
              </div>
              <div className="grid grid-cols-1 divide-y-2 divide-black sm:grid-cols-3 sm:divide-x-2 sm:divide-y-0">
                {[
                  { n: "01", t: "Design the system", d: "Define schemas & API", tag: "Done", tagClass: "bg-[var(--yellow)] text-black" },
                  { n: "02", t: "Build the UI", d: "Brutalist components", tag: "Active", tagClass: "bg-[var(--blue)] text-white" },
                  { n: "03", t: "Ship to prod", d: "Deploy & verify", tag: "High", tagClass: "bg-[var(--pink)] text-white" },
                ].map((row) => (
                  <div key={row.n} className="brutal-press cursor-default p-5">
                    <div className="flex items-center justify-between">
                      <span className="font-display text-2xl text-muted-foreground">
                        {row.n}
                      </span>
                      <span className={`brutal-tag ${row.tagClass}`}>
                        {row.tag}
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-lg uppercase tracking-tight">
                      {row.t}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-muted-foreground">
                      {row.d}
                    </p>
                  </div>
                ))}
              </div>
            </BrutalCard>
          </motion.div>

          <BrutalDivider className="my-14" />

          {/* Feature cards */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            {[
              {
                icon: Zap,
                t: "Tactile",
                d: "Every button & card presses into its own hard shadow. Snappy, mechanical, satisfying.",
                accent: "yellow",
              },
              {
                icon: Lock,
                t: "Private",
                d: "JWT auth keeps your board private. You only ever see your own tasks — never anyone else's.",
                accent: "blue",
              },
              {
                icon: Layers,
                t: "Organized",
                d: "Filter by status and priority. Low, Medium, High. Active or done. Find what's next, instantly.",
                accent: "pink",
              },
            ].map((f, i) => {
              const Icon = f.icon;
              const bg =
                f.accent === "yellow"
                  ? "bg-[var(--yellow)]"
                  : f.accent === "blue"
                    ? "bg-[var(--blue)]"
                    : "bg-[var(--pink)]";
              const fg = f.accent === "yellow" ? "text-black" : "text-background";
              return (
                <motion.div
                  key={f.t}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.9 + i * 0.1, duration: 0.3 }}
                >
                  <BrutalCard pressable className="h-full p-5">
                    <div
                      className={`mb-4 flex size-12 items-center justify-center border-2 border-border ${bg} ${fg}`}
                    >
                      <Icon className="size-6" strokeWidth={2.5} />
                    </div>
                    <h3 className="font-display text-xl uppercase tracking-tight">
                      {f.t}
                    </h3>
                    <p className="mt-2 text-sm font-medium text-muted-foreground">
                      {f.d}
                    </p>
                  </BrutalCard>
                </motion.div>
              );
            })}
          </div>
        </div>
      </main>

      <footer className="mt-auto border-t-2 border-border bg-foreground px-4 py-4 text-background sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.2em] sm:flex-row">
          <span>TaskFlow · Brutalist Task Board</span>
          <span className="text-[var(--yellow)]">Built to ship.</span>
        </div>
      </footer>
    </BrutalBackground>
  );
}
