"use client";

import { useEffect, useRef, useState } from "react";

export function ScrollToTop() {
  const [visible, setVisible] = useState(false);
  const visibleRef = useRef(false);

  useEffect(() => {
    let frame = 0;
    const updateVisibility = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const nextVisible = window.scrollY > 300;
        if (nextVisible !== visibleRef.current) {
          visibleRef.current = nextVisible;
          setVisible(nextVisible);
        }
      });
    };

    window.addEventListener("scroll", updateVisibility, { passive: true });
    frame = requestAnimationFrame(updateVisibility);

    return () => {
      window.removeEventListener("scroll", updateVisibility);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <button
      type="button"
      className={`scroll-to-top${visible ? " is-visible" : ""}`}
      aria-label="Наверх"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    >
      <span aria-hidden="true">↑</span>
    </button>
  );
}
