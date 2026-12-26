"use client";

import { useRef, useState } from "react";
import { CODES } from "./codes";

const QUIET = 4; // blank modules around the code that scanners need

/**
 * Phones show one code at a time, so a camera never catches the wrong one:
 * tap a tab or swipe to change it. From md up both sit side by side.
 */
export default function QrCards() {
  const [active, setActive] = useState(0);
  const startX = useRef<number | null>(null);

  const onTouchEnd = (x: number) => {
    if (startX.current === null) return;
    const dx = x - startX.current;
    startX.current = null;
    if (Math.abs(dx) < 40) return;
    setActive((i) => Math.min(CODES.length - 1, Math.max(0, i + (dx < 0 ? 1 : -1))));
  };

  return (
    <>
      <div className="flex rounded-full border border-white/10 bg-white/[0.03] p-1 md:hidden">
        {CODES.map((code, i) => (
          <button
            key={code.key}
            type="button"
            aria-pressed={i === active}
            onClick={() => setActive(i)}
            className={`h-11 rounded-full px-6 text-[15px] font-medium transition-colors ${
              i === active ? "bg-fg text-ink" : "text-muted"
            }`}
          >
            {code.name}
          </button>
        ))}
      </div>

      <div
        className="flex w-full justify-center gap-8"
        onTouchStart={(e) => {
          startX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => onTouchEnd(e.changedTouches[0].clientX)}
      >
        {CODES.map((code, i) => {
          const box = code.size + QUIET * 2;
          return (
            <a
              key={code.key}
              href={code.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`${i === active ? "flex" : "hidden"} w-full max-w-[24rem] flex-col items-center gap-4 md:flex`}
            >
              <svg
                viewBox={`${-QUIET} ${-QUIET} ${box} ${box}`}
                shapeRendering="crispEdges"
                role="img"
                aria-label={`QR: ${code.name}`}
                className="aspect-square w-full rounded-[28px] bg-white"
              >
                <path d={code.path} fill="#000" />
              </svg>
              <span className="hidden text-xl font-medium md:block">{code.name}</span>
              <span className="font-mono text-[13px] text-muted">{code.label}</span>
            </a>
          );
        })}
      </div>
    </>
  );
}
