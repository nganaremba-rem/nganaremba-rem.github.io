"use client";

import { useEffect } from "react";

/**
 * Drives every scroll effect on the page. Elements opt in with an attribute and
 * CSS decides what the numbers do:
 *
 * - data-scroll: gets `--p`, from 1 (just entering at the bottom of the screen)
 *   through 0 (centred) to -1 (leaving at the top), and `--in`, from 0 to 1 as
 *   the element travels from the bottom edge to the middle.
 * - data-reveal: gets `data-shown` the first time it is on screen.
 */
export function ScrollEffects() {
  useEffect(() => {
    const revealer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.setAttribute("data-shown", "");
          revealer.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => revealer.observe(el));

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => revealer.disconnect();

    let items: { el: HTMLElement; middle: number; height: number; on: boolean }[] = [];
    let y = window.scrollY;
    let frame = 0;

    function measure() {
      items = [...document.querySelectorAll<HTMLElement>("[data-scroll]")].map((el) => {
        const box = el.getBoundingClientRect();
        return { el, middle: box.top + window.scrollY + box.height / 2, height: box.height, on: true };
      });
      request();
    }

    function tick() {
      const target = window.scrollY;
      y += (target - y) * 0.16;
      if (Math.abs(target - y) < 0.3) y = target;

      const screen = window.innerHeight;
      for (const item of items) {
        const fromCentre = item.middle - y - screen / 2;
        const reach = (screen + item.height) / 2;
        const p = Math.min(1, Math.max(-1, fromCentre / reach));
        const on = Math.abs(p) < 1;
        if (!on && !item.on) continue;
        item.on = on;
        const entered = Math.min(1, Math.max(0, 1 - fromCentre / (screen / 2)));
        item.el.style.setProperty("--p", p.toFixed(4));
        item.el.style.setProperty("--in", entered.toFixed(4));
      }
      frame = y === target ? 0 : requestAnimationFrame(tick);
    }
    function request() {
      frame ||= requestAnimationFrame(tick);
    }

    const resize = new ResizeObserver(measure);
    resize.observe(document.body);
    window.addEventListener("scroll", request, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      revealer.disconnect();
      resize.disconnect();
      window.removeEventListener("scroll", request);
    };
  }, []);

  return null;
}
