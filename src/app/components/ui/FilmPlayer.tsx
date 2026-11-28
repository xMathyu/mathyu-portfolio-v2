"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { FiPlay } from "react-icons/fi";
import { gsap, useGSAP, MOTION_OK } from "@/app/lib/gsap";
import type { VideoClip } from "@/app/lib/videos";

interface FilmPlayerProps {
  clip: VideoClip;
  title: string;
  /** Small line above the title, e.g. "Product film · 1:52" */
  meta: string;
  playLabel: string;
}

/**
 * A film with sound, played on demand. Nothing but the cover downloads until
 * the visitor presses play; the cover stays up until the first frame is ready,
 * then native controls take over. It pauses once scrolled out of view so the
 * soundtrack doesn't follow the visitor down the page.
 */
export default function FilmPlayer({ clip, title, meta, playLabel }: FilmPlayerProps) {
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<"idle" | "loading" | "playing">("idle");

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from(root.current, {
          autoAlpha: 0,
          y: 80,
          scale: 0.94,
          duration: 1.4,
          ease: "expo.out",
          scrollTrigger: { trigger: root.current, start: "top 88%", once: true },
        });
      });
    },
    { scope: root },
  );

  useEffect(() => {
    const el = video.current;
    if (!el || state === "idle") return;
    const io = new IntersectionObserver(
      ([entry]) => entry.intersectionRatio < 0.3 && el.pause(),
      { threshold: [0, 0.3] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [state]);

  const play = () => {
    const el = video.current;
    if (!el) return;
    setState("loading");
    el.play().catch(() => setState("idle"));
  };

  const onPlaying = () => {
    if (state === "playing") return;
    setState("playing");
    // The play button is gone; hand keyboard focus to the native controls
    video.current?.focus({ preventScroll: true });
  };

  // Below lg the frame is too short to hold the copy without covering the
  // poster's own tagline, so the title moves under the frame there.
  const caption = (
    <>
      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-fg/70 lg:text-[11px]">
        {meta}
      </span>
      <span className="text-2xl font-semibold tracking-[-0.03em] text-fg lg:text-4xl">{title}</span>
    </>
  );

  return (
    <div ref={root}>
      <div className="card aspect-video w-full rounded-[22px] bg-black sm:rounded-[32px]">
        <video
          ref={video}
          src={clip.src}
          preload="none"
          playsInline
          controls={state === "playing"}
          onPlaying={onPlaying}
          aria-label={title}
          className="absolute inset-0 h-full w-full"
        />

        {state !== "playing" && (
          <button
            type="button"
            onClick={play}
            disabled={state === "loading"}
            data-cursor={playLabel}
            aria-label={`${playLabel}: ${title}`}
            className="group absolute inset-0 block h-full w-full text-left"
          >
            <Image
              src={clip.poster}
              alt=""
              fill
              sizes="(min-width: 1320px) 1224px, 100vw"
              className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
            />
            <span className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/85 via-black/40 to-transparent lg:h-1/2" />

            <span className="absolute inset-x-0 bottom-0 flex items-center gap-6 p-4 sm:p-6 lg:p-10">
              <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-fg text-ink transition-transform duration-500 group-hover:scale-110 sm:h-16 sm:w-16 lg:h-20 lg:w-20">
                {state === "loading" ? (
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-ink/20 border-t-ink sm:h-6 sm:w-6 lg:h-7 lg:w-7" />
                ) : (
                  <FiPlay className="ml-0.5 h-5 w-5 fill-current sm:ml-1 sm:h-6 sm:w-6 lg:h-8 lg:w-8" />
                )}
              </span>
              <span className="hidden min-w-0 flex-col gap-2 lg:flex">{caption}</span>
            </span>
          </button>
        )}
      </div>

      <p className="mt-5 flex flex-col gap-1.5 lg:hidden">{caption}</p>
    </div>
  );
}
