"use client";

import { MotionConfig, motion, useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function PageMotion({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className="page-transition"
        key={pathname}
        initial={{ opacity: 0, y: 12, rotateX: -1.5 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{
          duration: reduceMotion ? 0 : 0.38,
          ease: [0.22, 0.72, 0.2, 1],
        }}
        style={{
          perspective: 1200,
          transformStyle: "preserve-3d",
          transformOrigin: "center top",
        }}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}
