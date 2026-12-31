import rough from "roughjs";
import type { Options } from "roughjs/bin/core";
import { messages } from "@/constants/messages";
import type { Season } from "@/types/season";
import { bitTicks, burstTicks, type Scene, stage } from "./seasonStory";

const stepPx = 5;
const width = stage.width * stepPx;
const height = stage.height * stepPx;
const ground = height - 6;
const propX = 38;

// Always the same one, or the lines and the stripes would change with every drawing
const seed = 1;

const colorNames = {
  ink: "--fuse-foreground",
  paper: "--fuse-background",
  slate: "--fuse-primary",
  soft: "--fuse-accent-soft",
  red: "--fuse-danger",
  gold: "--season-gold",
  green: "--fuse-success",
  skin: "--season-skin",
};

// Written by hand, each in a box of 16 by 32
const digits: Record<string, string> = {
  "0": "M8 0C-3 1-2 31 7 32C18 33 19 2 8 0",
  "1": "M2 7L9 0L8 32",
  "2": "M1 8C2-3 15-2 14 8C13 16 4 22 0 31L16 30",
  "3": "M1 4C6-3 15 0 13 8C12 14 7 15 5 15C12 15 17 20 14 27C11 34 3 33 0 28",
  "4": "M11 32L12 0L0 21L16 20",
  "5": "M14 0L3 1L1 14C8 10 16 14 15 22C14 32 5 34 0 28",
  "6": "M12 0C4 5 0 14 1 23C2 34 15 34 15 23C15 14 4 13 1 22",
  "7": "M0 1L15 0C10 10 7 20 6 32",
  "8": "M8 15C-2 10 0 0 8 0C16 0 18 10 8 15C-3 21 0 32 8 32C17 32 19 21 8 15",
  "9": "M14 9C12 18 1 17 1 9C1-2 14-3 14 9C14 18 11 26 7 32",
};

type Color = keyof typeof colorNames;
const festiveColors: Color[] = ["red", "gold", "slate"];
type Sketch = ReturnType<typeof rough.canvas>;
export type Pen = {
  context: CanvasRenderingContext2D;
  sketch: Sketch;
  colors: Record<Color, string>;
  font: string;
  handFont: string;
  year: string;
};
type Position = [x: number, y: number];

export function makePen(canvas: HTMLCanvasElement, year: number): Pen | undefined {
  const context = canvas.getContext("2d");

  if (!context) return undefined;

  const style = getComputedStyle(canvas);
  const colors = Object.fromEntries(
    Object.entries(colorNames).map(([color, name]) => [color, style.getPropertyValue(name)]),
  ) as Record<Color, string>;

  return {
    context,
    sketch: rough.canvas(canvas),
    colors,
    font: style.fontFamily,
    handFont: style.getPropertyValue("--font-hand"),
    year: String(year),
  };
}

// Empties the canvas, which has to be as sharp as the screen. Gives back its size, or nothing while it is not shown.
function clear({ context }: Pen) {
  const { canvas } = context;
  const { clientWidth, clientHeight } = canvas;
  const scale = Math.min(devicePixelRatio, 2);
  const sharpWidth = Math.round(clientWidth * scale);
  const sharpHeight = Math.round(clientHeight * scale);

  if (canvas.width !== sharpWidth || canvas.height !== sharpHeight) {
    canvas.width = sharpWidth;
    canvas.height = sharpHeight;
  }

  context.setTransform(scale, 0, 0, scale, 0, 0);
  context.clearRect(0, 0, clientWidth, clientHeight);
  context.lineCap = "round";
  context.lineJoin = "round";

  return clientWidth ? { width: clientWidth, height: clientHeight } : undefined;
}

// Everything drawn inside starts from this place
function drawAt({ context }: Pen, [x, y]: Position, draw: () => void, isMirrored = false) {
  context.save();
  context.translate(x, y);
  context.scale(isMirrored ? -1 : 1, 1);
  draw();
  context.restore();
}

function makeStyles({ colors }: Pen) {
  const line: Options = { seed, stroke: colors.ink, strokeWidth: 1.8, roughness: 0.9, bowing: 1.2 };
  const paper: Options = { ...line, fill: colors.paper, fillStyle: "solid" };
  const skin: Options = { ...paper, fill: colors.skin };
  const solid: Options = { ...line, fill: colors.ink, fillStyle: "solid" };
  const shaded = (color: Color): Options => ({
    ...line,
    fill: colors[color],
    fillStyle: "hachure",
    fillWeight: 1.6,
    hachureGap: 3.5,
  });

  return { line, paper, skin, solid, shaded };
}

type Styles = ReturnType<typeof makeStyles>;

const restingArms: [back: Position[], front: Position[]] = [
  [
    [-11, -46],
    [-18, -37],
    [-17, -27],
  ],
  [
    [11, -46],
    [18, -37],
    [17, -27],
  ],
];

const arms: Record<Scene["actor"]["pose"], typeof restingArms> = {
  stand: restingArms,
  sleep: restingArms,
  step: [
    [
      [-11, -46],
      [-19, -38],
      [-23, -29],
    ],
    [
      [11, -46],
      [18, -37],
      [25, -33],
    ],
  ],
  cheer: [
    [
      [-11, -46],
      [-35, -48],
      [-45, -73],
    ],
    [
      [11, -46],
      [35, -48],
      [45, -73],
    ],
  ],
  reach: [
    restingArms[0],
    [
      [11, -46],
      [22, -41],
      [34, -39],
    ],
  ],
  ski: [
    [
      [-11, -46],
      [-2, -35],
      [15, -35],
    ],
    [
      [11, -46],
      [21, -39],
      [29, -36],
    ],
  ],
  wave: [
    restingArms[0],
    [
      [11, -46],
      [35, -48],
      [45, -73],
    ],
  ],
  sip: [
    restingArms[0],
    [
      [11, -46],
      [22, -35],
      [29, -45],
    ],
  ],
  type: [
    [
      [-10, -46],
      [4, -36],
      [21, -34],
    ],
    [
      [11, -46],
      [20, -37],
      [30, -34],
    ],
  ],
};

function findArms({ actor, tick }: Scene): typeof restingArms {
  const [back, front] = arms[actor.pose];

  if (actor.pose !== "wave") return [back, front];

  const swing = Math.sin(tick / 1.5) * 6;

  return [back, front.map(([x, y], index) => [index === 2 ? x + swing : x, y])];
}

// An outline with its colour on top. With the same seed both take the same way.
function drawLimb({ sketch }: Pen, { line }: Styles, points: Position[], color: string, limbWidth: number) {
  const limb = { ...line, roughness: 0.4, disableMultiStroke: true };
  sketch.curve(points, { ...limb, strokeWidth: limbWidth + 3 });
  sketch.curve(points, { ...limb, stroke: color, strokeWidth: limbWidth });
}

function drawArm(pen: Pen, styles: Styles, points: Position[]) {
  const [x, y] = points.at(-1) ?? [0, 0];
  drawLimb(pen, styles, points, pen.colors.slate, 6);
  pen.sketch.circle(x, y, 8, styles.skin);
}

function drawLeg(pen: Pen, styles: Styles, points: Position[]) {
  const [x, y] = points.at(-1) ?? [0, 0];
  const shoe = `M${x - 5} ${y + 1}C${x - 5} ${y - 8} ${x + 3} ${y - 7} ${x + 5} ${y - 4}C${x + 11} ${y - 4} ${x + 11} ${y + 1} ${x + 10} ${y + 1}Z`;
  drawLimb(pen, styles, points, pen.colors.ink, 5);
  pen.sketch.path(shoe, { ...styles.paper, roughness: 0.4 });
}

type Mood = "awake" | "closed" | "happy";

function findMood({ actor, tick }: Scene): Mood {
  if (actor.pose === "cheer" || actor.pose === "wave") return "happy";

  // It blinks now and then
  return actor.pose === "sleep" || tick % 50 > 47 ? "closed" : "awake";
}

function drawHead({ sketch, colors }: Pen, { line, paper, skin, solid }: Styles, mood: Mood) {
  const fine = { ...line, strokeWidth: 1.3, roughness: 0.3 };
  const calm = { ...solid, roughness: 0.4 };

  // The hood, the face in its opening, and the hair that comes out of it
  sketch.path("M-32 -74C-35 -102 -16 -119 0 -121C20 -119 37 -102 34 -74C33 -54 20 -46 1 -46C-18 -46 -31 -54 -32 -74Z", {
    ...paper,
    fill: colors.slate,
    roughness: 0.6,
  });
  sketch.path(
    "M-22 -84C-22 -103 -11 -109 1 -109C14 -109 24 -103 24 -84C25 -69 22 -60 13 -55C8 -52 -4 -52 -10 -55C-20 -60 -23 -69 -22 -84Z",
    { ...skin, roughness: 0.4 },
  );
  sketch.path(
    "M-22 -84C-22 -103 -11 -109 1 -109C14 -109 24 -103 24 -84C23 -89 20 -93 16 -95C9 -99 -1 -91 -13 -94C-17 -92 -20 -89 -22 -84Z",
    calm,
  );
  sketch.path("M-10 -101C-3 -104 6 -104 13 -100", { ...fine, stroke: colors.slate });

  [-9, 11].forEach((x) => {
    sketch.path(`M${x - 6} -86L${x + 5} -87`, { ...fine, strokeWidth: 2.4 });
    // Glasses with a heavy bar on top and thin wire below
    sketch.path(`M${x - 8} -81C${x - 8} -68 ${x - 6} -67 ${x} -67C${x + 7} -67 ${x + 8} -70 ${x + 8} -81`, fine);
    sketch.line(x - 8, -81, x + 8, -81, { ...fine, strokeWidth: 2.8 });

    if (mood === "awake") {
      sketch.ellipse(x + 1, -74, 4, 5, { ...solid, roughness: 0.2, strokeWidth: 1 });
      return;
    }

    const bend = mood === "happy" ? -78 : -70;
    sketch.path(`M${x - 4} -73Q${x} ${bend} ${x + 4} -73`, { ...fine, strokeWidth: 1.8 });
  });
  sketch.line(-1, -79, 3, -79, fine);

  if (mood === "happy") {
    sketch.path("M-5 -63L8 -63C7 -55 -3 -55 -5 -63Z", { ...calm, strokeWidth: 1.3, fill: colors.red });
  } else {
    sketch.path("M-3 -61C0 -58 4 -58 7 -61", { ...fine, strokeWidth: 1.7 });
  }
}

function drawSantaHat(sketch: Sketch, { paper, shaded }: Styles) {
  const cone = "M22 -96C18 -130 -14 -134 -34 -104C-26 -110 -24 -104 -22 -96Z";
  sketch.path(cone, paper);
  sketch.path(cone, shaded("red"));
  sketch.path("M-26 -97C-10 -102 10 -102 26 -97L25 -88C10 -93 -10 -93 -25 -88Z", paper);
  sketch.circle(-34, -101, 11, paper);
}

function drawTorso(pen: Pen, styles: Styles, scene: Scene) {
  const { context, sketch, colors, font } = pen;
  const string = { ...styles.line, stroke: colors.paper, strokeWidth: 1.5, roughness: 0.3 };
  sketch.path("M-12 -55C-18 -48 -17 -34 -16 -19L16 -19C17 -34 18 -48 12 -55Z", { ...styles.paper, fill: colors.slate });

  context.save();

  // Letters stay readable when the character looks the other way
  if (context.getTransform().a < 0) context.scale(-1, 1);

  context.fillStyle = colors.paper;
  context.font = `700 11px ${font}`;
  context.textAlign = "center";
  context.fillText("</>", 0, -26);
  context.restore();
  sketch.line(-5, -47, -6, -38, string);
  sketch.line(5, -47, 6, -38, string);

  drawHead(pen, styles, findMood(scene));
}

function drawSnores({ context, colors, handFont }: Pen, tick: number, [x, y]: Position) {
  context.fillStyle = colors.slate;
  [0, 1, 2].forEach((index) => {
    const way = ((tick + index * 14) % 42) / 42;
    context.globalAlpha = 1 - way;
    context.font = `700 ${16 + way * 18}px ${handFont}`;
    context.fillText("z", x + way * 34 + Math.sin(way * 9) * 4, y - way * 62);
  });
  context.globalAlpha = 1;
}

function drawActor(pen: Pen, styles: Styles, scene: Scene, hasHat: boolean) {
  const { actor, tick } = scene;
  const { sketch } = pen;
  const { line, solid } = styles;
  const isAsleep = actor.pose === "sleep";
  const isSitting = actor.pose === "type" || isAsleep;
  const middle = (actor.x + 5) * stepPx;
  const feet = ground - actor.jump * stepPx;
  const stride = actor.pose === "step" ? 11 : 6;
  const [backArm, frontArm] = findArms(scene);
  // The hands go up and down on the keys
  const typing = actor.pose === "type" && tick % 6 < 3 ? 2 : 0;

  const drawUpperBody = () => {
    drawArm(pen, styles, backArm);
    drawTorso(pen, styles, scene);

    // On top of the hood
    if (hasHat) drawAt(pen, [0, -15], () => drawSantaHat(sketch, styles));
  };

  const drawFrontArm = () => drawAt(pen, [0, typing], () => drawArm(pen, styles, frontArm));

  if (actor.pose === "ski") {
    drawAt(
      pen,
      [middle, feet],
      () => {
        sketch.path("M-36 -2L30 -2C38 -3 43 -7 45 -12", { ...line, stroke: pen.colors.red, strokeWidth: 3.4 });
        drawLeg(pen, styles, [
          [-7, -20],
          [4, -14],
          [-6, -5],
        ]);
        drawLeg(pen, styles, [
          [5, -20],
          [16, -14],
          [9, -5],
        ]);
        pen.context.rotate(0.2);
        drawUpperBody();
        drawFrontArm();
        sketch.line(29, -38, -14, -4, line);
      },
      actor.isLeft,
    );

    return;
  }

  if (isSitting) {
    drawAt(
      pen,
      [middle, feet],
      () => {
        drawLeg(pen, styles, [
          [-6, -5],
          [16, -9],
          [36, -3],
        ]);
        drawLeg(pen, styles, [
          [2, -4],
          [22, -8],
          [44, -2],
        ]);
        drawAt(pen, [0, 16], () => {
          drawAt(pen, [0, 0], () => {
            // Nodding off over the keys
            if (isAsleep) pen.context.rotate(0.14 + Math.sin(tick / 7) * 0.02);

            drawUpperBody();
          });
          sketch.path("M34 -27L44 -50L48 -49L39 -26Z", solid);
          sketch.line(14, -27, 38, -27, { ...line, strokeWidth: 3, roughness: 0.4 });
          drawFrontArm();
        });
      },
      actor.isLeft,
    );

    if (isAsleep) drawSnores(pen, tick, [middle + (actor.isLeft ? -70 : 36), feet - 100]);

    return;
  }

  drawAt(
    pen,
    [middle, feet],
    () => {
      drawLeg(pen, styles, [
        [-6, -20],
        [-stride, -2],
      ]);
      drawLeg(pen, styles, [
        [6, -20],
        [stride, -2],
      ]);
      drawUpperBody();
      drawFrontArm();
    },
    actor.isLeft,
  );
}

// Behind the character, at the other end from the snowman
function drawTree(pen: Pen, { line, paper, solid, shaded }: Styles, { tick }: Scene) {
  const { sketch, colors } = pen;
  const lights: Position[] = [
    [-6, -92],
    [9, -74],
    [-14, -62],
    [16, -44],
    [-4, -40],
    [-24, -30],
    [26, -24],
  ];
  const branches = ["M0 -122L-20 -84L20 -84Z", "M0 -100L-29 -52L29 -52Z", "M0 -72L-37 -16L37 -16Z"];

  drawAt(pen, [252, ground], () => {
    sketch.rectangle(-5, -17, 10, 17, shaded("gold"));
    branches.toReversed().forEach((branch) => {
      sketch.path(branch, paper);
      sketch.path(branch, shaded("green"));
    });
    lights.forEach(([x, y], index) => {
      // One in three is off, and it is another one all the time
      const isOn = (Math.floor(tick / 6) + index) % 3 > 0;
      const color = colors[festiveColors[index % 3] ?? "red"];
      sketch.circle(x, y, 7, { ...solid, roughness: 0.4, stroke: color, fill: isOn ? color : colors.paper });
    });
    sketch.path("M0 -138L4 -128L14 -127L6 -120L9 -110L0 -116L-9 -110L-6 -120L-14 -127L-4 -128Z", {
      ...solid,
      stroke: colors.gold,
      fill: colors.gold,
    });
    sketch.rectangle(14, -20, 24, 20, paper);
    sketch.rectangle(14, -20, 24, 20, shaded("red"));
    sketch.line(26, -20, 26, 0, { ...line, stroke: colors.gold, strokeWidth: 3 });
    sketch.path("M26 -20C18 -32 14 -22 26 -20C38 -32 38 -22 26 -20", { ...line, stroke: colors.gold });
  });
}

function drawGlass(sketch: Sketch, { line, paper, shaded }: Styles, straw: Position = [6, -31]) {
  sketch.path("M-7 -22L7 -22L5 0L-5 0Z", paper);
  sketch.path("M-6 -16L6 -16L5 0L-5 0Z", shaded("gold"));
  sketch.line(1, -8, ...straw, line);
}

// Every bug is explained to it first
function drawDuck({ sketch, colors }: Pen, { paper, solid }: Styles) {
  const rubber = { ...paper, roughness: 0.4, strokeWidth: 1.4, fill: colors.gold };
  sketch.path("M-8 -6C-9 0 7 1 8 -5L10 -10C5 -7 0 -9 -2 -9C-6 -10 -8 -9 -8 -6Z", rubber);
  sketch.circle(-3, -13, 10, rubber);
  sketch.path("M-8 -14L-13 -12L-8 -11Z", { ...rubber, fill: colors.red });
  sketch.circle(-5, -14, 1.5, solid);
}

function drawCat(pen: Pen, { line, paper, solid, shaded }: Styles, tick: number) {
  const { sketch } = pen;
  const tail = Math.sin(tick / 8) * 7;

  drawAt(pen, [262, ground], () => {
    sketch.path(`M20 -6C34 -8 ${32 + tail} -24 ${26 + tail} -32`, { ...line, strokeWidth: 3 });
    ["M-22 0C-24 -26 22 -28 24 0Z", "M-34 -12L-32 -29L-24 -22L-16 -23L-9 -30L-7 -12C-10 -2 -31 -2 -34 -12Z"].forEach(
      (part) => {
        sketch.path(part, paper);
        sketch.path(part, shaded("gold"));
      },
    );
    sketch.path("M-29 -14C-27 -11 -25 -11 -23 -14", line);
    sketch.path("M-18 -14C-16 -11 -14 -11 -12 -14", line);
    sketch.circle(-20, -10, 2.5, solid);
  });
}

// At the desk: working, drinking iced coffee, or asleep beside the laptop
function drawDesk(pen: Pen, styles: Styles, scene: Scene) {
  const { actor, tick } = scene;
  const { context, sketch, colors } = pen;
  const { line, paper, solid, shaded } = styles;
  const { pose } = actor;
  const isAsleep = pose === "sleep";
  const middle = (actor.x + 5) * stepPx;
  const [backArm, frontArm] = findArms(scene);

  drawCat(pen, styles, tick);
  drawAt(pen, [middle, ground], () => {
    // The office chair and the legs
    sketch.path("M-26 -70C-21 -73 -18 -71 -18 -66L-15 -34L-21 -33Z", { ...paper, fill: colors.slate });
    sketch.path("M-20 -28L15 -28L15 -23L-19 -22Z", { ...paper, fill: colors.slate });
    sketch.line(-3, -22, -3, -9, { ...line, strokeWidth: 3 });
    sketch.linearPath(
      [
        [-17, -4],
        [-3, -10],
        [11, -4],
      ],
      line,
    );
    sketch.circle(-17, -3, 5, solid);
    sketch.circle(11, -3, 5, solid);
    drawLeg(pen, styles, [
      [-2, -28],
      [12, -28],
      [20, -24],
      [19, -2],
    ]);

    // The desk, with the laptop and the glass
    sketch.rectangle(24, -50, 122, 6, paper);
    sketch.rectangle(24, -50, 122, 6, shaded("gold"));
    sketch.line(32, -43, 30, 0, line);
    sketch.line(138, -43, 140, 0, line);
    sketch.path("M74 -52L85 -77L89 -76L79 -51Z", solid);
    sketch.line(52, -52, 78, -52, { ...line, strokeWidth: 3, roughness: 0.4 });

    drawAt(pen, [100, -51], () => drawDuck(pen, styles));

    if (pose !== "sip") drawAt(pen, [126, -51], () => drawGlass(sketch, styles));

    if (isAsleep) {
      const breath = Math.sin(tick / 7);
      const back = "M-15 -28L15 -28C22 -38 30 -48 32 -56L10 -66C-4 -58 -14 -44 -15 -28Z";
      sketch.path(back, { ...paper, fill: colors.slate });
      drawArm(pen, styles, [
        [22, -56],
        [42, -55],
        [62, -55],
      ]);
      drawAt(pen, [36, -72 + breath], () => {
        context.rotate(1.1);
        context.translate(0, 78);
        drawHead(pen, styles, findMood(scene));
      });

      drawSnores(pen, tick, [62, -98]);
      return;
    }

    drawAt(pen, [0, -8 - actor.jump * stepPx], () => {
      const typing = pose === "type" ? 1 - (tick % 6 < 3 ? 2 : 0) : 0;
      const isTyping = pose === "type";
      drawArm(
        pen,
        styles,
        isTyping
          ? [
              [-8, -45],
              [20, -39],
              [53, -47 - typing],
            ]
          : backArm,
      );
      drawTorso(pen, styles, scene);

      if (pose === "sip") drawAt(pen, [28, -36], () => drawGlass(sketch, styles, [-15, -26]));

      drawArm(
        pen,
        styles,
        isTyping
          ? [
              [11, -45],
              [30, -37],
              [60, -47 + typing],
            ]
          : frontArm,
      );
    });
  });
}

// Written letter by letter
function drawGreeting({ context, colors, handFont }: Pen, season: Exclude<Season, "everyday">, age: number) {
  const text = messages.greetings[season];
  const isChristmas = season === "christmas";
  context.font = `700 42px ${handFont}`;
  const left = (width - context.measureText(text).width) / 2;

  context.fillStyle = isChristmas ? colors.red : colors.slate;
  // At New Year the year is above it
  context.fillText(text.slice(0, age), left, season === "newYear" ? 128 : 84);
}

function drawWords({ context, sketch, colors, handFont }: Pen, { paper }: Styles, { actor, words }: Scene) {
  if (!words) return;

  context.font = `700 26px ${handFont}`;
  const boxWidth = context.measureText(words).width + 28;
  const middle = (actor.x + 5) * stepPx;
  const left = Math.max(6, Math.min(middle - boxWidth / 2, width - boxWidth - 6));
  const right = left + boxWidth;
  const top = ground - 196;
  const bottom = top + 38;
  // Its point is over the head, or at the edge while the character is out of sight
  const tip = Math.max(left + 18, Math.min(middle, right - 18));

  sketch.path(
    `M${left + 8} ${top}L${right - 8} ${top}Q${right} ${top} ${right} ${top + 8}L${right} ${bottom - 8}Q${right} ${bottom} ${right - 8} ${bottom}L${tip + 8} ${bottom}L${tip} ${bottom + 11}L${tip - 6} ${bottom}L${left + 8} ${bottom}Q${left} ${bottom} ${left} ${bottom - 8}L${left} ${top + 8}Q${left} ${top} ${left + 8} ${top}Z`,
    { ...paper, roughness: 0.5 },
  );
  context.fillStyle = colors.ink;
  context.fillText(words, left + 14, top + 27);
}

// A small editor above the laptop, that fills up letter by letter
function drawCode(
  { context, sketch, colors, font }: Pen,
  { line, paper, solid }: Styles,
  { actor, code, tick }: Scene,
) {
  if (!code) return;

  const middle = (actor.x + 5) * stepPx;
  const [boxWidth, boxHeight] = [284, 100];
  const left = Math.max(6, Math.min(middle - boxWidth / 2, width - boxWidth - 6));
  const top = ground - 244;
  const lineHeight = 18;

  sketch.rectangle(left, top, boxWidth, boxHeight, paper);
  sketch.line(left, top + 14, left + boxWidth, top + 14, line);
  (["red", "gold", "slate"] as const).forEach((color, index) => {
    sketch.circle(left + 10 + index * 10, top + 7, 5, { ...solid, stroke: colors[color], fill: colors[color] });
  });

  context.fillStyle = colors.ink;
  context.font = `500 11px ${font}`;
  context.fillText(code.title, left + 42, top + 10.5);

  if (code.url) {
    context.textAlign = "right";
    context.fillText(`${messages.character.open} ↗`, left + boxWidth - 8, top + 10.5);
    context.textAlign = "left";
  }

  context.font = `500 13.5px ${font}`;
  let lettersLeft = code.typed;
  // The title of a commit goes on over the next lines, where the first word means nothing
  const isTitle = code.lines[1]?.startsWith('"');

  code.lines.forEach((text, index) => {
    if (lettersLeft < 0) return;

    const shown = text.slice(0, lettersLeft);
    const [firstWord = ""] = index === 0 || !isTitle ? (shown.match(/^\s*\w+/) ?? []) : [];
    const isLast = lettersLeft <= text.length;
    const baseline = top + 31 + index * lineHeight;
    lettersLeft -= text.length;

    context.fillStyle = colors.red;
    context.fillText(firstWord, left + 10, baseline);
    context.fillStyle = colors.ink;
    context.fillText(shown.slice(firstWord.length), left + 10 + context.measureText(firstWord).width, baseline);

    if (!isLast) return;

    lettersLeft = -1;

    if (tick % 8 < 5) context.fillRect(left + 12 + context.measureText(shown).width, baseline - 10, 6, 12);
  });
}

function drawBits({ context, colors, font }: Pen, { bits }: Scene) {
  const bitColors: Color[] = ["red", "slate", "gold"];
  context.font = `600 14px ${font}`;

  bits.forEach(({ x, y, text, age }) => {
    context.globalAlpha = 1 - age / bitTicks;
    context.fillStyle = colors[bitColors[text.length % 3] ?? "red"];
    context.fillText(text, x * stepPx, ground - y * stepPx);
  });
  context.globalAlpha = 1;
}

function drawRocket(pen: Pen, { line, paper, shaded }: Styles, { rocketHeight, fuseAge, tick }: Scene) {
  const { sketch, colors } = pen;
  // Towards the middle of the sky
  const place: Position = [propX + rocketHeight * 1.5, ground - rocketHeight * stepPx];

  drawAt(pen, place, () => {
    sketch.line(0, -32, 0, 0, line);
    sketch.rectangle(-10, -74, 20, 42, paper);
    sketch.rectangle(-10, -74, 20, 14, shaded("gold"));
    sketch.rectangle(-10, -46, 20, 14, shaded("gold"));
    sketch.path("M-15 -73L0 -96L15 -73Z", shaded("red"));

    if (fuseAge === undefined) return;

    const reach = 6 + (tick % 3) * 3;
    [-0.6, 0, 0.6].forEach((lean) => {
      const spark: Position = [6 + lean * reach, -28 + reach];
      sketch.line(6, -29, ...spark, { ...line, stroke: colors.gold, strokeWidth: 2.4 });
    });
  });
}

function drawSnowman(pen: Pen, { line, paper, solid, shaded }: Styles, { isHatUp, tick }: Scene) {
  const { sketch } = pen;
  const wave = isHatUp ? Math.sin(tick) * 8 - 16 : 0;

  drawAt(pen, [propX, ground], () => {
    sketch.circle(0, -26, 54, paper);
    sketch.path("M-22 -14C-10 2 14 2 23 -14C10 -6 -10 -6 -22 -14Z", { ...shaded("soft"), stroke: "none" });
    sketch.linearPath(
      [
        [-24, -36],
        [-34, -50],
      ],
      line,
    );
    sketch.linearPath(
      [
        [24, -36],
        [36, -46 + wave],
      ],
      line,
    );
    sketch.circle(0, -65, 36, paper);
    sketch.circle(-4, -69, 3, solid);
    sketch.circle(8, -69, 3, solid);
    sketch.path("M2 -64L18 -61L2 -59Z", shaded("gold"));
    sketch.path("M-15 -54C-5 -48 6 -48 15 -54L16 -47C6 -42 -5 -42 -16 -47Z", shaded("red"));
    sketch.path("M5 -45L13 -46L15 -28L7 -28Z", shaded("red"));
    sketch.circle(-2, -30, 3, solid);
    sketch.circle(-2, -18, 3, solid);
  });
  drawAt(pen, [propX, ground - (isHatUp ? 12 : 0)], () => {
    sketch.rectangle(-11, -102, 22, 20, solid);
    sketch.line(-19, -81, 19, -82, { ...line, strokeWidth: 3 });
  });
}

function drawBurst({ sketch, colors }: Pen, line: Options, [x, y]: Position, reach: number, color: Color) {
  Array.from({ length: 12 }).forEach((_, index) => {
    const angle = (index / 12) * 2 * Math.PI;
    const far = reach * (index % 2 ? 1 : 0.75);
    const [across, down] = [Math.cos(angle), Math.sin(angle)];

    sketch.line(x + across * far * 0.5, y + down * far * 0.5, x + across * far, y + down * far, {
      ...line,
      stroke: colors[color],
      strokeWidth: 2.4,
    });
  });
}

// One burst in the middle, then the year, with two small bursts beside it
function drawFirework(pen: Pen, line: Options, age: number) {
  const { sketch, colors, year } = pen;
  const digitColors: Color[] = ["red", "gold", "slate", "red"];
  const digitGap = 38;

  if (age < 9) {
    drawBurst(pen, line, [150, 60], 12 + age * 8, "red");
    return;
  }

  Array.from(year).forEach((digit, index) => {
    // One after the other
    if (age < 9 + index * 3) return;

    drawAt(pen, [80 + index * digitGap, 40], () => {
      pen.context.scale(1.5, 1.5);
      sketch.path(digits[digit] ?? "", { ...line, stroke: colors[digitColors[index] ?? "red"], strokeWidth: 2.8 });
    });
  });

  const small = ((age - 9) % 16) * 2;
  drawBurst(pen, line, [40, 45], small, "gold");
  drawBurst(pen, line, [262, 70], 32 - small, "slate");
}

type Size = { width: number; height: number };

// So many for the size of what they fall on, or a phone would be full of them
const pxPerFlake = 26_000;

function drawFlakes(pen: Pen, { line }: Styles, flakes: Scene["flakes"], size: Size, tick: number) {
  const { context, colors } = pen;
  const count = Math.max(12, (size.width * size.height) / pxPerFlake);

  flakes.slice(0, count).forEach(({ x, y, speed }, index) => {
    // Out at the bottom, in again at the top
    const top = (y * size.height + speed * tick) % size.height;
    const left = x * size.width + Math.sin(top / 40 + index) * 12;

    if (index % 3) {
      context.fillStyle = colors.soft;
      context.beginPath();
      context.arc(left, top, speed, 0, 2 * Math.PI);
      context.fill();
      return;
    }

    // Every third one is near enough to see its arms
    drawAt(pen, [left, top], () => {
      context.rotate(tick / 40 + index);
      [0, 1, 2].forEach((arm) => {
        const [across, down] = [Math.cos((arm * Math.PI) / 3) * 7, Math.sin((arm * Math.PI) / 3) * 7];
        pen.sketch.line(-across, -down, across, down, {
          ...line,
          roughness: 0.5,
          stroke: colors.soft,
          strokeWidth: 1.4,
        });
      });
    });
  });
}

// Along the top of the page: lights at Christmas, the year and small fireworks at New Year
export function drawGarland(pen: Pen, season: Season, tick: number) {
  const size = clear(pen);

  if (!size) return;

  const { sketch, colors, year } = pen;
  const { line, solid } = makeStyles(pen);
  // On a phone it is smaller, to stay above the menu
  const scale = size.width < 640 ? 0.6 : 1;
  const swagCount = Math.max(2, Math.round(size.width / 320));
  const swag = size.width / swagCount / scale;
  const hangs = 6;
  pen.context.scale(scale, scale);

  Array.from({ length: swagCount }).forEach((_, index) => {
    const left = index * swag;
    sketch.path(`M${left} -2Q${left + swag / 2} 44 ${left + swag} -2`, line);

    Array.from({ length: hangs }).forEach((_, place) => {
      const way = (place + 0.5) / hangs;
      const number = index * hangs + place;
      const color = festiveColors[number % 3] ?? "red";
      const x = left + way * swag;
      // On the curve above
      const y = -2 + 2 * way * (1 - way) * 46;

      // The year on every second one, between two bursts
      const digit = index % 2 ? year[place - 1] : undefined;

      if (season === "newYear" && !digit) {
        drawBurst(pen, line, [x, y + 14], 4 + ((tick / 4 + number * 5) % 9), color);
        return;
      }

      sketch.line(x, y, x, y + 5, line);

      if (season === "newYear") {
        drawAt(pen, [x - 5, y + 6], () => {
          pen.context.scale(0.62, 0.62);
          sketch.path(digits[digit ?? ""] ?? "", { ...line, stroke: colors[color], strokeWidth: 4 });
        });
        return;
      }

      const isOn = (Math.floor(tick / 8) + number) % 4 > 0;
      sketch.ellipse(x, y + 12, 9, 14, { ...solid, roughness: 0.6, fill: isOn ? colors[color] : colors.paper });
    });
  });
}

// What is behind the text of the whole page
export function drawPage(pen: Pen, scene: Scene) {
  const size = clear(pen);

  if (!size) return;

  const styles = makeStyles(pen);
  drawFlakes(pen, styles, scene.flakes, size, scene.tick);

  if (scene.fireworkAge === undefined) return;

  const now = scene.fireworkAge;

  scene.bursts.forEach(({ x, y, start, reach }, index) => {
    const way = (now - start) / burstTicks;

    if (way <= 0 || way >= 1) return;

    const place: Position = [x * size.width, y * size.height];
    const color = festiveColors[index % 3] ?? "red";
    // Fast at first, and paler at the end
    const grown = reach * (1 - (1 - way) ** 2);
    pen.context.globalAlpha = Math.min(1, (1 - way) * 2);
    drawBurst(pen, styles.line, place, grown, color);
    drawBurst(pen, styles.line, place, grown * 0.5, festiveColors[(index + 1) % 3] ?? "gold");
  });
  pen.context.globalAlpha = 1;
}

export function drawCorner(pen: Pen, season: Season, scene: Scene, hasPage: boolean) {
  const size = clear(pen);

  if (!size) return;

  const { sketch, colors } = pen;
  const styles = makeStyles(pen);
  const isChristmas = season === "christmas";

  // On the site the snow of the whole page is behind it already
  if (!hasPage) drawFlakes(pen, styles, scene.flakes, size, scene.tick);

  // The drawing is counted in its own px, and the page decides how large it is
  pen.context.scale(size.width / width, size.width / width);
  sketch.line(4, ground + 1, width - 4, ground + 1, { ...styles.line, stroke: colors.soft });

  if (season === "everyday") {
    drawDesk(pen, styles, scene);
    drawBits(pen, scene);
  } else {
    if (isChristmas) {
      drawTree(pen, styles, scene);
      drawSnowman(pen, styles, scene);
    } else drawRocket(pen, styles, scene);

    drawBits(pen, scene);
    drawActor(pen, styles, scene, isChristmas);
  }

  drawCode(pen, styles, scene);

  drawWords(pen, styles, scene);

  if (scene.fireworkAge !== undefined) drawFirework(pen, styles.line, scene.fireworkAge);

  if (scene.greetingAge !== undefined && season !== "everyday") drawGreeting(pen, season, scene.greetingAge);
}
