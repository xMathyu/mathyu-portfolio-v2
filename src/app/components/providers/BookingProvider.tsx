"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useLenis } from "lenis/react";
import { FiX } from "react-icons/fi";
import { loadCalendly } from "@/app/lib/calendly";
import Calendar from "../ui/Calendar";

const BookingContext = createContext<(source: string) => void>(() => {});

/** Opens the booking window from anywhere, so nobody has to scroll the whole film to reach it. */
export function BookingProvider({ children }: { children: React.ReactNode }) {
  const t = useTranslations("Booking");
  const lenis = useLenis();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  // Stays after closing: reopening from the same button keeps the date already picked
  const [source, setSource] = useState<string | null>(null);

  const openBooking = useCallback((from: string) => {
    setSource(from);
    setOpen(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    dialog.current?.showModal();
    lenis?.stop();
    return () => lenis?.start();
  }, [open, lenis]);

  return (
    <BookingContext.Provider value={openBooking}>
      {children}
      <dialog
        ref={dialog}
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        aria-labelledby="booking-title"
        data-lenis-prevent
        className="m-0 h-[100dvh] max-h-none w-screen max-w-none overscroll-contain bg-surface p-0 text-fg backdrop:bg-black/70 backdrop:backdrop-blur-sm sm:m-auto sm:h-[min(860px,calc(100dvh-48px))] sm:w-[min(1000px,calc(100vw-48px))] sm:rounded-[28px] sm:border sm:border-white/10"
      >
        <div className="flex h-full flex-col">
          <div className="flex shrink-0 items-start justify-between gap-6 px-5 py-4 sm:px-8 sm:py-6">
            <div>
              <h2 id="booking-title" className="text-xl font-semibold tracking-[-0.02em] sm:text-2xl">
                {t("title")}
              </h2>
              <p className="mt-1 text-sm text-muted">{t("note")}</p>
            </div>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              aria-label={t("close")}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 text-muted transition-colors hover:text-fg"
            >
              <FiX className="h-5 w-5" />
            </button>
          </div>
          {source && <Calendar key={source} source={source} className="flex-1" />}
        </div>
      </dialog>
    </BookingContext.Provider>
  );
}

export const useBooking = () => useContext(BookingContext);

/** Spread on a button: opens the booking window, with a head start when the pointer arrives. */
export function useBookButton(source: string) {
  const openBooking = useBooking();
  return {
    type: "button" as const,
    onClick: () => openBooking(source),
    onPointerEnter: () => {
      loadCalendly().catch(() => {
        // The click tries again
      });
    },
  };
}
