import { useEffect } from "react";
import { longestView, visitAddress } from "@/constants/visits";
import type { Visit } from "@/types/visit";
import { countClick, findDevice, findSource, isCounted, nameClick, takeClicks } from "@/utils/visitBrowser";

function isShown() {
  return document.visibilityState === "visible";
}

// Counts the time while the page can be seen, and sends it whenever the page is covered or left
export function useVisitCount() {
  useEffect(() => {
    if (!isCounted()) return;

    const from = findSource();
    // Asked now: a page that is being left gives the wrong answer
    const device = findDevice();
    let stayed = 0;
    let before: number | undefined;
    let shownAt = isShown() ? performance.now() : undefined;

    const send = () => {
      if (shownAt === undefined) return;

      const passed = Math.round((performance.now() - shownAt) / 1000);
      stayed = Math.min(stayed + passed, longestView);

      const visit: Visit = {
        page: location.pathname,
        from: before === undefined ? from : undefined,
        stayed,
        before,
        clicks: takeClicks(),
        device,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      };

      // The browser finishes this one also when the page is already gone
      navigator.sendBeacon(visitAddress, JSON.stringify(visit));

      before = stayed;
      shownAt = undefined;
    };

    const followScreen = () => {
      if (isShown()) {
        shownAt = performance.now();
      } else {
        send();
      }
    };

    const followClick = ({ target }: MouseEvent) => {
      const name = nameClick(target);

      if (name) countClick(name);
    };

    document.addEventListener("visibilitychange", followScreen);
    document.addEventListener("click", followClick, { capture: true });

    return () => {
      document.removeEventListener("visibilitychange", followScreen);
      document.removeEventListener("click", followClick, { capture: true });
    };
  }, []);
}
