"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type View = "landing" | "login" | "register" | "dashboard" | "notfound";

interface NavContextValue {
  view: View;
  navigate: (view: View) => void;
}

const NavContext = createContext<NavContextValue | undefined>(undefined);

export function NavProvider({
  children,
  initialView = "landing",
}: {
  children: ReactNode;
  initialView?: View;
}) {
  const [view, setView] = useState<View>(initialView);

  const navigate = useCallback((v: View) => {
    setView(v);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, []);

  const value = useMemo(() => ({ view, navigate }), [view, navigate]);
  return <NavContext.Provider value={value}>{children}</NavContext.Provider>;
}

export function useNav(): NavContextValue {
  const ctx = useContext(NavContext);
  if (!ctx) throw new Error("useNav must be used within a NavProvider");
  return ctx;
}
