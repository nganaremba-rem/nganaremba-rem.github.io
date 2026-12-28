"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The name "Rem" as solid 3D letters behind the hero. three.js is loaded only
 * in the browser, after the page is readable, so it never delays the text.
 */
export function Letters() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let dispose: (() => void) | undefined;
    let cancelled = false;

    import("@/lib/letters-scene")
      .then(({ createLettersScene }) => {
        if (cancelled || !canvas.current) return;
        dispose = createLettersScene(canvas.current);
        setReady(true);
      })
      .catch(() => {
        // No WebGL: the hero simply stays without the letters.
      });

    return () => {
      cancelled = true;
      dispose?.();
    };
  }, []);

  return <canvas ref={canvas} className="letters" data-ready={ready || undefined} aria-hidden="true" />;
}
