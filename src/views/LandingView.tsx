"use client";

import { motion } from "framer-motion";
import { Train, ArrowRight, Radio } from "lucide-react";
import {
  GrooveBackground,
  DisplayPanel,
  GrooveDivider,
  SplitFlapText,
  SplitFlapLoader,
  FlapButton,
} from "@/components/solari";
import { useNav } from "@/context/NavContext";

export function LandingView() {
  const { navigate } = useNav();

  return (
    <GrooveBackground className="flex min-h-screen flex-col">
      {/* Top status bar */}
      <header className="border-b border-[#2a2a2a] px-4 py-3 sm:px-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-2">
            <Train className="size-5 text-amber amber-glow" />
            <span className="text-sm uppercase tracking-[0.3em] text-amber">
              TaskFlow
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 text-[10px] uppercase tracking-widest text-amber-muted sm:flex">
              <Radio className="size-3 animate-solari-blink" />
              Board Online
            </span>
            <FlapButton size="sm" onClick={() => navigate("login")}>
              Login
            </FlapButton>
            <FlapButton
              size="sm"
              variant="primary"
              onClick={() => navigate("register")}
            >
              Register
            </FlapButton>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-12 sm:px-8">
        <div className="mx-auto w-full max-w-5xl">
          {/* Departure board style header strip */}
          <DisplayPanel className="mb-6 rounded-md p-4 sm:p-5">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.25em] amber-muted">
              <span>● Departures</span>
              <span className="hidden sm:inline">Platform 03</span>
              <span>
                {new Date().toLocaleDateString(undefined, {
                  weekday: "short",
                  month: "short",
                  day: "2-digit",
                })}
              </span>
            </div>
          </DisplayPanel>

          <div className="text-center">
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="amber-muted mb-4 text-xs uppercase tracking-[0.4em] sm:text-sm"
            >
              ── The Analog Task Board ──
            </motion.p>

            <h1 className="mb-6 text-5xl uppercase leading-none tracking-tight sm:text-7xl md:text-8xl">
              <SplitFlapText
                text="TaskFlow"
                duration={0.5}
                stagger={0.07}
                housing
                className="justify-center"
              />
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.5 }}
              className="amber-muted mx-auto max-w-2xl text-sm leading-relaxed tracking-wider sm:text-base"
            >
              Your tasks, displayed on a mechanical split-flap departure board.
              Warm, analog, slightly nostalgic — yet clean and modern. Every
              entry flips into place like a train rolling into the station.
            </motion.p>
          </div>

          <GrooveDivider className="my-8" />

          {/* Live demo loader row */}
          <DisplayPanel className="rounded-md p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <span className="amber-muted text-[11px] uppercase tracking-[0.25em]">
                ▸ Next Departure
              </span>
              <span className="text-[10px] uppercase tracking-widest text-amber-dim">
                Now Boarding
              </span>
            </div>
            <div className="flex flex-col items-center gap-4">
              <SplitFlapLoader
                text="SHIP IT TODAY"
                size="lg"
                cycleDuration={1600}
                repeat
              />
              <p className="amber-dim text-[10px] uppercase tracking-[0.3em]">
                · flaps cycling ·
              </p>
            </div>
          </DisplayPanel>

          {/* CTA buttons */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 0.5 }}
            className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <FlapButton
              size="lg"
              variant="primary"
              onClick={() => navigate("register")}
              className="w-full sm:w-auto"
            >
              Create Account
              <ArrowRight className="size-4" />
            </FlapButton>
            <FlapButton
              size="lg"
              onClick={() => navigate("login")}
              className="w-full sm:w-auto"
            >
              I Already Have a Ticket
            </FlapButton>
          </motion.div>

          {/* Feature strip */}
          <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              {
                k: "01",
                t: "Split-Flap UI",
                d: "Every stat and task flips into place on a warm amber departure board.",
              },
              {
                k: "02",
                t: "Private by Design",
                d: "JWT auth keeps your board private — you only ever see your own tasks.",
              },
              {
                k: "03",
                t: "Prioritized",
                d: "Low, Medium, High. Filter by status and priority to find what's next.",
              },
            ].map((f, i) => (
              <motion.div
                key={f.k}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.1 + i * 0.12, duration: 0.4 }}
              >
                <DisplayPanel className="h-full rounded-md p-5">
                  <div className="amber-dim mb-3 text-xs tracking-[0.3em]">
                    {f.k}
                  </div>
                  <h3 className="amber-glow mb-2 text-sm uppercase tracking-widest text-amber">
                    {f.t}
                  </h3>
                  <p className="amber-muted text-xs leading-relaxed tracking-wide">
                    {f.d}
                  </p>
                </DisplayPanel>
              </motion.div>
            ))}
          </div>
        </div>
      </main>

      <footer className="mt-auto border-t border-[#2a2a2a] px-4 py-4 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 text-[10px] uppercase tracking-[0.25em] amber-dim sm:flex-row">
          <span>TaskFlow · Solari-Style Task Board</span>
          <span>Standing at Platform 03 · 24h</span>
        </div>
      </footer>
    </GrooveBackground>
  );
}
