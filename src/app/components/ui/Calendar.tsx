"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { FiArrowUpRight } from "react-icons/fi";
import { CALENDLY_URL, loadCalendly } from "@/app/lib/calendly";

/**
 * The Calendly calendar, with a plain link under it for when it can't load here.
 * `source` says which button brought the booking (Calendly keeps it as utm_campaign).
 */
export default function Calendar({ source, className = "" }: { source: string; className?: string }) {
  const t = useTranslations("Booking");
  const locale = useLocale();
  const box = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let gone = false;
    const show = () => {
      loadCalendly().then(
        (calendly) => {
          if (gone) return;
          setFailed(false);
          const url = new URL(CALENDLY_URL);
          // In a narrow box the meeting details push the days out of view
          if (el.clientWidth < 650) url.searchParams.set("hide_event_type_details", "1");
          calendly.initInlineWidget({
            url: url.href,
            parentElement: el,
            utm: {
              utmSource: "portfolio",
              utmMedium: "cta",
              utmCampaign: source,
              utmContent: locale,
            },
          });
        },
        () => {
          if (!gone) setFailed(true);
        },
      );
    };
    // Asked for a little before it comes into view, so it is there on arrival
    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        near.disconnect();
        show();
      },
      { rootMargin: "600px" },
    );
    near.observe(el);
    return () => {
      gone = true;
      near.disconnect();
      el.replaceChildren();
    };
  }, [source, locale]);

  return (
    <div className={`flex min-h-0 flex-col ${className}`}>
      <div className="relative min-h-0 flex-1 bg-white">
        <p role="status" className="absolute inset-0 grid place-items-center p-8 text-center text-sm text-neutral-600">
          {failed ? t("failed") : t("loading")}
        </p>
        {/* Calendly's script puts its iframe in here */}
        <div ref={box} className="absolute inset-0 [&>iframe]:relative [&>iframe]:h-full [&>iframe]:w-full" />
      </div>
      <a
        href={CALENDLY_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="flex shrink-0 items-center justify-center gap-2 border-t border-white/[0.08] px-6 py-4 text-sm text-muted transition-colors hover:text-fg"
      >
        {t("open")}
        <FiArrowUpRight className="h-4 w-4" />
      </a>
    </div>
  );
}
