import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/utils/motion";

// Plays the videos inside while they are on the screen
export function useAutoPlay() {
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const videos = [...(boxRef.current?.querySelectorAll("video") ?? [])];
    if (!videos.length || prefersReducedMotion()) return;

    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ target, isIntersecting }) => {
          const video = target as HTMLVideoElement;
          if (isIntersecting) video.play().catch(() => {});
          else video.pause();
        }),
      { threshold: 0.4 },
    );
    videos.forEach((video) => {
      // Browsers only start a video by themselves when it has no sound
      video.muted = true;
      observer.observe(video);
    });
    return () => observer.disconnect();
  }, []);

  return boxRef;
}
