"use client";

import { motion } from "framer-motion";
import {
  BrutalBackground,
  BrutalCard,
  BrutalButton,
  BrutalHeading,
  BrutalLoader,
} from "@/components/brutalist";
import { useNav } from "@/context/NavContext";

export function NotFoundView() {
  const { navigate } = useNav();

  return (
    <BrutalBackground className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <BrutalCard className="w-full max-w-lg overflow-hidden p-0 text-center">
          <div className="border-b-2 border-border bg-[var(--pink)] px-6 py-4">
            <span className="font-display text-sm uppercase tracking-[0.25em] text-white">
              Error 404
            </span>
          </div>
          <div className="px-8 py-10">
            <h1 className="text-7xl uppercase leading-none sm:text-8xl">
              <BrutalHeading text="404" split="chars" stagger={0.08} />
            </h1>
            <h2 className="mt-4 font-display text-2xl uppercase tracking-tight">
              Page Not Found
            </h2>
            <p className="mx-auto mt-3 max-w-sm text-sm font-medium text-muted-foreground">
              The page you&rsquo;re looking for doesn&rsquo;t exist or has been
              moved. Let&rsquo;s get you back on track.
            </p>
            <div className="mt-8 flex justify-center">
              <BrutalLoader bars={5} />
            </div>
            <div className="mt-8">
              <BrutalButton
                size="lg"
                variant="primary"
                onClick={() => navigate("landing")}
              >
                Back to Home
              </BrutalButton>
            </div>
          </div>
        </BrutalCard>
      </motion.div>
    </BrutalBackground>
  );
}
