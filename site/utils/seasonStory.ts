import { messages } from "@/constants/messages";
import { codeBits, type Snippet, seasonSnippets } from "@/constants/seasons";
import type { PresenceState, Work } from "@/types/activity";
import type { Season } from "@/types/season";
import { fillText, wrapText } from "./text";

// The story counts in steps of five px
export const stage = { width: 60, height: 56 };

// Far enough from the rocket
const safeX = 43;
// Between what stands at the ends
const seatX = 30;
// Just out of sight, behind the right edge
const outside = 66;
// Where the chair is
const deskX = 13;
const flakeCount = 45;
const burstCount = 9;
export const burstTicks = 16;
export const bitTicks = 26;
const greetingTicks = 60;
const reactionTicks = 24;
// Long enough to walk away from it
const fuseTicks = 48;

type Pose = "stand" | "step" | "cheer" | "reach" | "type" | "ski" | "sip" | "sleep" | "wave";
type Point = { x: number; y: number };
export type Scene = {
  tick: number;
  // What the owner is doing, when that is shown
  presence?: PresenceState;
  // Real commits and pull requests, typed one after the other
  work: Work[];
  // How often something was typed
  typedCount: number;
  // Somebody asked for the show
  isWanted: boolean;
  // Somebody just pointed at it
  isPoked: boolean;
  // The pointer or the keyboard is on the link to what was typed
  isHeld: boolean;
  // Said in a bubble above the head
  words?: string;
  actor: { x: number; isLeft: boolean; pose: Pose; jump: number };
  // How far it is off the ground
  rocketHeight: number;
  // In ticks. Nothing: no wish is written.
  greetingAge?: number;
  // In ticks. Nothing: nobody lit it.
  fuseAge?: number;
  isHatUp: boolean;
  // In ticks. Nothing: the sky is empty.
  fireworkAge?: number;
  // Both from 0 to 1, over whatever they are drawn on
  flakes: (Point & { speed: number })[];
  bursts: (Point & { start: number; reach: number })[];
  bits: (Point & { text: string; up: number; age: number })[];
  // The lines so far, and how many letters of them are there
  code?: Snippet & { typed: number };
};

// Every yield is one drawing
type Story = Generator<void, void, void>;

const between = (least: number, most: number) => least + Math.random() * (most - least);

export function makeScene(season: Season, isStill: boolean): Scene {
  const isChristmas = season === "christmas";

  const flakes = Array.from({ length: isChristmas ? flakeCount : 0 }, () => ({
    x: Math.random(),
    y: Math.random(),
    speed: between(1, 2.5),
  }));

  return {
    tick: 0,
    work: [],
    typedCount: 0,
    isWanted: season !== "everyday",
    isPoked: false,
    isHeld: false,
    // At Christmas it comes in on skis
    actor: {
      x: isChristmas && !isStill ? outside : season === "everyday" ? deskX : seatX,
      isLeft: season !== "everyday",
      pose: "stand",
      jump: 0,
    },
    rocketHeight: 0,
    isHatUp: false,
    flakes,
    bursts: [],
    bits: [],
  };
}

function* hold(scene: Scene, pose: Pose, ticks: number): Story {
  const end = scene.tick + ticks;
  scene.actor.pose = pose;

  while (scene.tick < end) yield;
}

function* walkTo(scene: Scene, x: number, speed = 0.45): Story {
  const { actor } = scene;
  actor.isLeft = x < actor.x;

  while (Math.abs(x - actor.x) >= speed) {
    actor.x += actor.isLeft ? -speed : speed;
    actor.pose = scene.tick % 10 < 5 ? "step" : "stand";
    yield;
  }

  actor.pose = "stand";
}

function* cheer(scene: Scene, ticks: number): Story {
  const { actor } = scene;
  const end = scene.tick + ticks;
  actor.pose = "cheer";

  while (scene.tick < end) {
    actor.jump = Math.abs(Math.sin(scene.tick / 4)) * 2;
    yield;
  }

  actor.jump = 0;
}

function showWork({ kind, repo, text, url }: Work): Snippet {
  const label = kind === "commit" ? messages.character.openCommit : messages.character.openPull;
  const command = kind === "commit" ? "git commit -m" : "gh pr create --title";

  return {
    title: repo,
    lines: [command].concat(wrapText(`"${text}"`, 30, 3)),
    url,
    label: fillText(label, { title: text }),
  };
}

// Something real, then a snippet, then something real
function nextSnippet(scene: Scene, season: Season): Snippet {
  const { work, typedCount } = scene;
  scene.typedCount += 1;

  const real = typedCount % 2 === 0 ? work[(typedCount / 2) % work.length] : undefined;

  if (real) return showWork(real);

  const snippets = seasonSnippets[season];

  return snippets[Math.floor(Math.random() * snippets.length)] ?? { title: "", lines: [] };
}

function* typeCode(scene: Scene, season: Season): Story {
  const snippet = nextSnippet(scene, season);
  const letters = snippet.lines.join("").length;
  scene.actor.pose = "type";
  scene.code = { ...snippet, typed: 0 };

  while (scene.code.typed < letters) {
    // Fingers are never quite even
    scene.code.typed += Math.random() < 0.85 ? 1 : 0;
    yield;
  }

  // Time enough to open it, and it stays while somebody is about to
  yield* hold(scene, "type", snippet.url ? 60 : 25);

  while (scene.isHeld) yield;

  scene.code = undefined;
}

function throwBits(scene: Scene, count: number) {
  const { actor, bits } = scene;
  const thrown = Array.from({ length: count }, () => ({
    x: actor.x + 5 + between(-4, 4),
    y: between(1, 5),
    up: between(0.3, 0.9),
    text: codeBits[Math.floor(Math.random() * codeBits.length)] ?? "",
    age: 0,
  }));

  bits.push(...thrown);
}

function* goSkiing(scene: Scene): Story {
  const { actor } = scene;

  if (actor.x < outside - 2) yield* walkTo(scene, outside, 0.6);

  actor.isLeft = true;
  actor.pose = "ski";

  while (actor.x > 18) {
    actor.x -= 0.7;

    if (scene.tick % 5 === 0) throwBits(scene, 1);

    yield;
  }

  // The snow of a sudden stop
  throwBits(scene, 6);
  yield* hold(scene, "ski", 8);
}

function* codeOnTheFloor(scene: Scene, season: Season): Story {
  yield* walkTo(scene, seatX);
  // On this side there is no tree behind the laptop
  scene.actor.isLeft = true;
  yield* typeCode(scene, season);
}

function* spendDay(scene: Scene, season: Season): Story {
  // It stays in its place, and only the show makes it walk
  if (season !== "everyday") {
    yield* codeOnTheFloor(scene, season);
    yield* codeOnTheFloor(scene, season);
    yield* hold(scene, "sleep", between(150, 250));
    return;
  }

  if (scene.presence === "asleep") {
    yield* hold(scene, "sleep", 100);
    return;
  }

  // Awake, but nobody knows with what
  if (scene.presence === "away") {
    yield* hold(scene, "sip", 35);
    yield* hold(scene, "stand", 70);
    return;
  }

  yield* typeCode(scene, season);
  yield* hold(scene, "sip", 35);
  yield* typeCode(scene, season);
  yield* hold(scene, "stand", 15);

  if (scene.presence !== "active") yield* hold(scene, "sleep", between(100, 180));
}

// Nothing special, until somebody asks for the show
function* passTime(scene: Scene, season: Season): Story {
  let day = spendDay(scene, season);

  while (!scene.isWanted) {
    if (day.next().done) day = spendDay(scene, season);
    else yield;
  }

  scene.code = undefined;
}

function* lightRocket(scene: Scene): Story {
  yield* walkTo(scene, 12);
  // The last one flew away
  scene.rocketHeight = 0;
  yield* hold(scene, "reach", 8);
  scene.fuseAge = 0;
  yield* walkTo(scene, safeX, 0.8);
  scene.actor.isLeft = true;
  yield* hold(scene, "stand", 6);

  // It goes up by itself
  while (scene.fuseAge !== undefined) yield;

  yield* cheer(scene, 20);
  scene.greetingAge = 0;
  yield* cheer(scene, greetingTicks);
  scene.fireworkAge = undefined;
  scene.greetingAge = undefined;
}

function* greetSnowman(scene: Scene): Story {
  yield* goSkiing(scene);
  scene.isHatUp = true;
  scene.greetingAge = 0;
  yield* cheer(scene, greetingTicks);
  scene.greetingAge = undefined;
  scene.isHatUp = false;
}

// At once, whatever it was doing. Only the character stops for it, and then goes on where it was.
function* react(scene: Scene): Story {
  const { actor, code } = scene;
  const { pose, jump } = actor;
  const end = scene.tick + reactionTicks;
  const isSkiing = pose === "ski";
  scene.isPoked = false;
  scene.code = undefined;

  // The wish is up there already
  if (scene.fireworkAge === undefined && scene.greetingAge === undefined) {
    scene.words = messages.hellos[Math.floor(Math.random() * messages.hellos.length)];
  }

  if (!isSkiing) actor.pose = "wave";

  throwBits(scene, 5);

  // Pointed at again: a new one starts
  while (scene.tick < end && !scene.isPoked) {
    actor.jump = Math.max(0, Math.sin((end - scene.tick) / 2.5)) * 1.6;
    yield;
  }

  Object.assign(actor, { pose, jump });
  scene.code = code;
  scene.words = undefined;
}

const shows: Partial<Record<Season, (scene: Scene) => Story>> = {
  christmas: greetSnowman,
  newYear: lightRocket,
};

function* live(season: Season, scene: Scene): Story {
  while (true) {
    const show = shows[season];

    if (scene.isWanted && show) yield* show(scene);

    scene.isWanted = false;
    yield* passTime(scene, season);
  }
}

export function* tellStory(season: Season, scene: Scene): Story {
  // A sip first: by then GitHub has mostly said what there is to type, and if the owner is asleep
  if (season === "everyday") yield* hold(scene, "sip", 35);

  const life = live(season, scene);

  while (true) {
    while (scene.isPoked) yield* react(scene);

    life.next();
    yield;
  }
}

// Not part of the story, or it would hang in the air while the character says hello
function flyRocket(scene: Scene) {
  if (scene.fuseAge === undefined) return;

  scene.fuseAge += 1;

  if (scene.fuseAge < fuseTicks) return;

  scene.rocketHeight += 1 + scene.rocketHeight / 6;

  if (scene.rocketHeight < stage.height) return;

  scene.fuseAge = undefined;
  scene.fireworkAge = 0;
  scene.bursts = Array.from({ length: burstCount }, (_, index) => ({
    x: between(0.05, 0.95),
    y: between(0.08, 0.7),
    start: 4 + index * 5,
    reach: between(50, 110),
  }));
}

export function moveScene(scene: Scene) {
  scene.tick += 1;

  if (scene.fireworkAge !== undefined) scene.fireworkAge += 1;

  if (scene.greetingAge !== undefined) scene.greetingAge += 1;

  flyRocket(scene);

  scene.bits = scene.bits.filter(({ age }) => age < bitTicks);
  scene.bits.forEach((bit) => {
    bit.age += 1;
    bit.y += bit.up;
  });
}
