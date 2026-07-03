"use client";

import { useEffect } from "react";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { NavProvider, useNav, type View } from "@/context/NavContext";
import { BrutalBackground, BrutalCard, BrutalLoader } from "@/components/brutalist";
import { LandingView } from "@/views/LandingView";
import { RegisterView } from "@/views/RegisterView";
import { LoginView } from "@/views/LoginView";
import { DashboardView } from "@/views/DashboardView";
import { NotFoundView } from "@/views/NotFoundView";

function AppShell() {
  const { user, initialized } = useAuth();
  const { view, navigate } = useNav();

  // Set the initial view based on auth state once hydration completes.
  useEffect(() => {
    if (!initialized) return;
    if (user && view === "landing") {
      navigate("dashboard");
    }
    if (!user && view === "dashboard") {
      navigate("login");
    }
  }, [initialized]);

  // Enforce protected-route rules on every view change.
  useEffect(() => {
    if (!initialized) return;
    if (view === "dashboard" && !user) {
      navigate("login");
    }
    if ((view === "login" || view === "register") && user) {
      navigate("dashboard");
    }
  }, [view, user, initialized, navigate]);

  if (!initialized) {
    return <BootScreen />;
  }

  switch (view as View) {
    case "landing":
      return <LandingView />;
    case "register":
      return <RegisterView />;
    case "login":
      return <LoginView />;
    case "dashboard":
      return user ? <DashboardView /> : <LoginView />;
    case "notfound":
      return <NotFoundView />;
    default:
      return <NotFoundView />;
  }
}

function BootScreen() {
  return (
    <BrutalBackground className="flex min-h-screen flex-col items-center justify-center gap-6 px-4">
      <BrutalCard className="flex flex-col items-center gap-6 px-10 py-12">
        <span className="flex size-12 items-center justify-center border-2 border-border bg-[var(--yellow)] font-display text-2xl">
          T
        </span>
        <BrutalLoader bars={5} />
        <p className="font-display text-[11px] uppercase tracking-[0.3em] text-foreground">
          Loading board…
        </p>
      </BrutalCard>
    </BrutalBackground>
  );
}

export default function Home() {
  return (
    <AuthProvider>
      <NavProvider initialView="landing">
        <AppShell />
      </NavProvider>
    </AuthProvider>
  );
}
