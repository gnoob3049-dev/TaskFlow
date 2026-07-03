"use client";

import { motion } from "framer-motion";
import { Train } from "lucide-react";
import {
  GrooveBackground,
  DisplayPanel,
  SplitFlapText,
  SplitFlapLoader,
  FlapButton,
} from "@/components/solari";
import { useNav } from "@/context/NavContext";

export function NotFoundView() {
  const { navigate } = useNav();

  return (
    <GrooveBackground className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <DisplayPanel className="w-full max-w-lg rounded-md p-8 text-center sm:p-10">
        <div className="mb-6 flex items-center justify-center gap-2">
          <Train className="size-5 text-amber amber-glow" />
          <span className="text-xs uppercase tracking-[0.3em] text-amber-muted">
            TaskFlow
          </span>
        </div>

        <div className="mb-4 flex justify-center">
          <SplitFlapLoader text="404" size="lg" cycleDuration={1200} />
        </div>

        <h1 className="mb-3 text-2xl uppercase tracking-[0.2em] sm:text-3xl">
          <SplitFlapText
            text="Wrong Platform"
            stagger={0.05}
            duration={0.4}
            className="justify-center"
          />
        </h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="amber-muted mx-auto mb-8 max-w-sm text-sm leading-relaxed tracking-wide"
        >
          The train you&rsquo;re looking for has departed, or this platform
          doesn&rsquo;t exist. Please check the board and head back to the main
          hall.
        </motion.p>

        <FlapButton
          size="lg"
          variant="primary"
          onClick={() => navigate("landing")}
        >
          Return to Main Hall
        </FlapButton>
      </DisplayPanel>
    </GrooveBackground>
  );
}
