"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/** Prevents SSR/hydration blank screens: content stays visible until
 *  the client is ready to run Framer Motion animations. Returns
 *  `enabled` (motion allowed), `shouldReduce`, and `ready` state. */
export function useMotionSafe() {
  const [ready, setReady] = useState(false);
  const shouldReduce = useReducedMotion();

  useEffect(() => {
    setReady(true);
  }, []);

  const enabled = ready && !shouldReduce;

  return { enabled, shouldReduce, ready };
}
