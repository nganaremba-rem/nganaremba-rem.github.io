"use client";

import { useRef } from "react";
import { Icon, type IconName } from "@/components/Icon";

/** Tells CSS where the pointer entered, so the fill can spread from there. */
function trackEntry(event: React.PointerEvent<HTMLElement>) {
  const box = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--x", `${event.clientX - box.left}px`);
  event.currentTarget.style.setProperty("--y", `${event.clientY - box.top}px`);
}

/** Main action: colour floods in from the pointer while the label rolls over. */
export function FillButton({ href, children }: { href: string; children: string }) {
  return (
    <a className="fill-button" href={href} onPointerEnter={trackEntry} onPointerLeave={trackEntry}>
      <span className="flood" />
      <span className="roll" data-label={children}>
        <span>{children}</span>
      </span>
      <Icon name="arrow" />
    </a>
  );
}

type IconButtonProps = { icon: IconName; label: string; tip?: string } & (
  | { href: string; onClick?: never }
  | { onClick: () => void; href?: never }
);

/** Round icon button that leans towards the pointer and names itself on hover. */
export function IconButton({ icon, label, tip = label, href, onClick }: IconButtonProps) {
  const face = useRef<HTMLSpanElement>(null);

  function lean(event: React.PointerEvent<HTMLElement>) {
    if (event.pointerType === "touch") return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left - box.width / 2) * 0.35;
    const y = (event.clientY - box.top - box.height / 2) * 0.35;
    face.current!.style.transform = `translate(${x}px, ${y}px)`;
  }

  const shared = {
    className: "icon-button",
    "aria-label": label,
    onPointerEnter: trackEntry,
    onPointerMove: lean,
    onPointerLeave: () => {
      face.current!.style.transform = "";
    },
  };
  const content = (
    <>
      <span className="face" ref={face}>
        <Icon name={icon} />
      </span>
      <span className="tip" aria-hidden="true">
        {tip}
      </span>
    </>
  );

  return href ? (
    <a href={href} {...shared}>
      {content}
    </a>
  ) : (
    <button type="button" onClick={onClick} {...shared}>
      {content}
    </button>
  );
}

/** Text link whose underline redraws itself and whose arrow flies through. */
export function ArrowLink({ href, children }: { href: string; children: string }) {
  return (
    <a className="arrow-link" href={href}>
      <span className="label">{children}</span>
      <span className="arrows">
        <Icon name="arrow" />
        <Icon name="arrow" />
      </span>
    </a>
  );
}
