"use client";

import { useEffect, useState } from "react";

const TYPE_MS = 78;
const ERASE_MS = 42;
const HOLD_MS = 1700;
const NEXT_MS = 340;

export function Typewriter({ phrases }: { phrases: string[] }) {
  const [text, setText] = useState(phrases[0]);

  useEffect(() => {
    let phrase = 0;
    let length = phrases[0].length;
    let erasing = true;
    let timer = setTimeout(step, HOLD_MS);

    function step() {
      length += erasing ? -1 : 1;
      setText(phrases[phrase].slice(0, length));
      let wait = erasing ? ERASE_MS : TYPE_MS;
      if (erasing && length === 0) {
        erasing = false;
        phrase = (phrase + 1) % phrases.length;
        wait = NEXT_MS;
      } else if (!erasing && length === phrases[phrase].length) {
        erasing = true;
        wait = HOLD_MS;
      }
      timer = setTimeout(step, wait);
    }

    return () => clearTimeout(timer);
  }, [phrases]);

  return (
    <p className="typed">
      <span className="sr-only">{phrases.join(", ")}</span>
      <span aria-hidden="true">
        <b>const</b> role = <i>&quot;</i>
        <em>{text}</em>
        <span className="caret" />
        <i>&quot;</i>
      </span>
    </p>
  );
}
