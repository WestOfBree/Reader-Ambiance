"use client";

import { useEffect } from "react";

const TARGETS = "button, a[href], summary, label, [role='button']";

// Gives touch users a visible and tactile confirmation that a control registered their tap
const TapFeedback = () => {
  useEffect(() => {
    const onPress = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>(TARGETS);
      if (!el || (el as HTMLButtonElement).disabled) return;

      // Restart the pulse if the control is tapped again before it finishes
      el.removeAttribute("data-tapped");
      void el.offsetWidth;
      el.setAttribute("data-tapped", "");
      el.addEventListener("animationend", () => el.removeAttribute("data-tapped"), { once: true });

      if (e.pointerType === "touch") navigator.vibrate?.(10);
    };

    // iOS Safari only applies :active styles when a touch listener exists
    const noop = () => undefined;
    document.addEventListener("pointerdown", onPress, { passive: true });
    document.addEventListener("touchstart", noop, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", onPress);
      document.removeEventListener("touchstart", noop);
    };
  }, []);

  return null;
};

export default TapFeedback;
