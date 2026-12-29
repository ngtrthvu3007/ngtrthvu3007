import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/utils/browser";

const shownPart = 0.4;

function playWhileShown({ target, isIntersecting }: IntersectionObserverEntry) {
  const video = target as HTMLVideoElement;

  if (isIntersecting) {
    video.play().catch(() => {});
  } else {
    video.pause();
  }
}

// Plays the videos inside while they are on the screen
export function useAutoPlay() {
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const videos = boxRef.current?.querySelectorAll("video");

    if (!videos?.length || prefersReducedMotion()) return;

    const observer = new IntersectionObserver((entries) => entries.forEach(playWhileShown), { threshold: shownPart });

    videos.forEach((video) => {
      // Browsers only start a video by themselves when it has no sound
      video.muted = true;
      observer.observe(video);
    });

    return () => observer.disconnect();
  }, []);

  return boxRef;
}
