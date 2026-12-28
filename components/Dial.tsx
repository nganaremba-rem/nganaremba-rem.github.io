"use client";

import { useEffect, useRef, useState } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { stations } from "@/lib/content";

const last = stations.length - 1;
const TICKS_PER_STOP = 10;

/** Scroll offset at which each section reaches the dial. */
function sectionOffsets(dialHeight: number) {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return stations.map(({ id }, i) => {
    if (i === 0) return 0;
    if (i === last) return max;
    const el = document.getElementById(id);
    const top = el ? el.getBoundingClientRect().top + window.scrollY : 0;
    return Math.min(top - dialHeight, max);
  });
}

/**
 * A radio tuning dial that doubles as the page navigation. The needle follows
 * the scroll position; dragging along the scale scrolls the page.
 */
export function Dial() {
  const nav = useRef<HTMLElement>(null);
  const scale = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const offsets = sectionOffsets(nav.current!.offsetHeight);
      const y = window.scrollY;
      let i = 0;
      while (i < last - 1 && y >= offsets[i + 1]) i++;
      const span = Math.max(1, offsets[i + 1] - offsets[i]);
      const position = i + Math.min(1, Math.max(0, (y - offsets[i]) / span));
      scale.current!.style.setProperty("--at", String(position / last));
      setActive(Math.round(position));
    };
    const request = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, []);

  function tuneTo(clientX: number) {
    const box = scale.current!.getBoundingClientRect();
    const at = Math.min(1, Math.max(0, (clientX - box.left) / box.width)) * last;
    const offsets = sectionOffsets(nav.current!.offsetHeight);
    const i = Math.min(last - 1, Math.floor(at));
    const top = offsets[i] + (offsets[i + 1] - offsets[i]) * (at - i);
    window.scrollTo({ top, behavior: "instant" });
  }

  return (
    <nav className="dial" aria-label="Sections" ref={nav}>
      <div className="dial-inner">
        <ol className="stops">
          {stations.map((s, i) => (
            <li key={s.id} style={{ left: `${(i / last) * 100}%` }}>
              <a href={`#${s.id}`} aria-current={i === active ? "true" : undefined}>
                {s.label}
              </a>
            </li>
          ))}
        </ol>
        <div
          className="scale"
          ref={scale}
          aria-hidden="true"
          onPointerDown={(e) => {
            dragging.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            tuneTo(e.clientX);
          }}
          onPointerMove={(e) => dragging.current && tuneTo(e.clientX)}
          onPointerUp={() => (dragging.current = false)}
          onPointerCancel={() => (dragging.current = false)}
        >
          {Array.from({ length: last * TICKS_PER_STOP + 1 }, (_, i) => (
            <i
              key={i}
              className={i % TICKS_PER_STOP === 0 ? "major" : i % 5 === 0 ? "mid" : undefined}
              style={{ left: `${(i / (last * TICKS_PER_STOP)) * 100}%` }}
            />
          ))}
          <span className="needle" />
        </div>
      </div>
      <ThemeToggle />
    </nav>
  );
}
