"use client";

import { Children, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

export function MotionGrid({
  children,
  className,
}: {
  children: ReactNode;
  className: string;
}) {
  const reduceMotion = useReducedMotion();
  const items = Children.toArray(children);

  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.14 }}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: reduceMotion ? 0 : 0.075 } },
      }}
      style={{ perspective: 1200, transformStyle: "preserve-3d" }}
    >
      {items.map((item, index) => (
        <motion.div
          key={index}
          className="motion-grid-item"
          variants={{
            hidden: reduceMotion ? {} : { opacity: 0, y: 20, rotateX: -7, scale: 0.985 },
            visible: {
              opacity: 1,
              y: 0,
              rotateX: 0,
              scale: 1,
              transition: { duration: reduceMotion ? 0 : 0.42, ease: [0.22, 0.72, 0.2, 1] },
            },
          }}
          style={{ transformStyle: "preserve-3d" }}
        >
          {item}
        </motion.div>
      ))}
    </motion.div>
  );
}
