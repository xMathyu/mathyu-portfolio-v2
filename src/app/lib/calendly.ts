/**
 * Calendly's calendar inside this page. Its script comes from another site, so it is fetched
 * only when someone is about to book: the contact section gets close or a booking button is touched.
 */

/** Public Calendly link. The only place to change it. */
export const CALENDLY_URL = "https://calendly.com/mathyusolutions/30min";

const WIDGET = "https://assets.calendly.com/assets/external/widget.js";

interface Calendly {
  initInlineWidget(options: {
    url: string;
    parentElement: HTMLElement;
    utm?: Record<string, string>;
  }): void;
}

let widget: Promise<Calendly> | undefined;

export function loadCalendly(): Promise<Calendly> {
  widget ??= new Promise<Calendly>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = WIDGET;
    script.async = true;
    script.onload = () => {
      const api = (window as unknown as { Calendly?: Calendly }).Calendly;
      if (api) resolve(api);
      else reject(new Error("Calendly did not start"));
    };
    script.onerror = () => {
      script.remove();
      widget = undefined; // the next try asks for it again
      reject(new Error("Calendly could not load"));
    };
    document.head.appendChild(script);
  });
  return widget;
}
