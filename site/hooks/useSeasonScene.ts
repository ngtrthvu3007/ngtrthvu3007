import { useEffect, useRef, useState } from "react";
import type { Activity } from "@/types/activity";
import type { Season } from "@/types/season";
import { prefersReducedMotion } from "@/utils/motion";
import { drawCorner, drawGarland, drawPage, makePen } from "@/utils/seasonDrawing";
import { makeScene, moveScene, type Scene, stage, tellStory } from "@/utils/seasonStory";

const frameMs = 80;
const weekMs = 7 * 24 * 60 * 60 * 1000;

// Draws the corner and, where there are canvases for it, the whole page and the garland. A hidden one costs nothing.
export function useSeasonScene(season: Season, activity?: Activity) {
  const cornerRef = useRef<HTMLCanvasElement>(null);
  const pageRef = useRef<HTMLCanvasElement>(null);
  const garlandRef = useRef<HTMLCanvasElement>(null);
  const characterRef = useRef<HTMLButtonElement>(null);
  const sceneRef = useRef<Scene>(undefined);
  // The commit or pull request on the screen of the character
  const [work, setWork] = useState<Scene["code"]>();

  useEffect(() => {
    // In the last days of December this is already the next year
    const year = new Date(Date.now() + weekMs).getFullYear();
    const corner = cornerRef.current && makePen(cornerRef.current, year);
    const page = pageRef.current && makePen(pageRef.current, year);
    const garland = garlandRef.current && makePen(garlandRef.current, year);

    if (!corner) return;

    const isStill = prefersReducedMotion();
    const scene = makeScene(season, isStill);
    const story = tellStory(season, scene);
    sceneRef.current = scene;

    // What can be pointed at goes where the character goes
    const moveButton = () => {
      if (characterRef.current) characterRef.current.style.left = `${((scene.actor.x + 5) / stage.width) * 100}%`;
    };

    const tick = () => {
      if (document.hidden) return;

      moveScene(scene);
      story.next();
      drawCorner(corner, season, scene, Boolean(page));
      moveButton();
      setWork(scene.code?.url ? scene.code : undefined);

      if (page) drawPage(page, scene);

      // It stays at the top when the page scrolls
      if (garland && scrollY < garland.context.canvas.clientHeight) drawGarland(garland, season, scene.tick);
    };

    // A canvas does not wait for a font
    document.fonts.load(`700 42px ${corner.handFont}`);
    drawCorner(corner, season, scene, Boolean(page));
    moveButton();

    if (garland) drawGarland(garland, season, 0);

    if (isStill) return;

    const timer = setInterval(tick, frameMs);

    return () => clearInterval(timer);
  }, [season]);

  // GitHub answers later than the first drawing, and that must not start the story again
  // biome-ignore lint/correctness/useExhaustiveDependencies: another season makes a new scene, which has to hear it too
  useEffect(() => {
    if (!sceneRef.current) return;

    sceneRef.current.presence = activity?.presence?.state;
    sceneRef.current.work = activity?.work ?? [];
  }, [season, activity]);

  const sayHello = () => {
    if (sceneRef.current) sceneRef.current.isPoked = true;
  };

  const startShow = () => {
    sayHello();

    // Every day there is no show
    if (sceneRef.current) sceneRef.current.isWanted = season !== "everyday";
  };

  const holdWork = (isHeld: boolean) => {
    if (sceneRef.current) sceneRef.current.isHeld = isHeld;
  };

  return { cornerRef, pageRef, garlandRef, characterRef, work, sayHello, startShow, holdWork };
}
