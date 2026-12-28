import type { ToolsDisplay } from "@/constants/tools";

export type Kind = "app" | "package" | "tool" | "infrastructure" | "experiment";
export type Media = { src: string; width: number; height: number; alt: string; video?: string };
export type Story = { title: string; paragraphs: string[] };
export type Project = {
  name: string;
  kind: Kind;
  stage?: "building" | "soon";
  tagline: string;
  headline: string;
  summary: string;
  description: string;
  stack: string[];
  links: { label: string; href: string; action?: string }[];
  install?: string;
  media?: Media;
  intro: Story;
  features: { title: string; items: { title: string; text: string; image?: Media }[] };
  outro: Story;
};

export const certificates = [
  {
    id: "aws-solutions-architect",
    label: "AWS Certified Solutions Architect – Associate",
    short: "AWS Certified",
    href: "https://www.credly.com/badges/73cea865-26ff-427d-9a1c-998f6f9e61cc/public_url",
    picture: "/img/stack/aws-saa-badge.webp",
  },
];

export const stack = ["typescript", "react", "vue", "nextjs", "nodejs", "go", "postgresql", "aws", "claude"];

export const toolsDisplay = {
  intro: "icon-label",
  projects: "label",
  outro: "icon-label",
} satisfies Record<string, ToolsDisplay>;

export const projects: Project[] = [
  {
    name: "local-console",
    kind: "infrastructure",
    tagline: "a web console for local AWS",
    headline: "See what your app does on AWS, while it is still on your machine.",
    summary: "A web console for AWS on your own machine: S3, Lambda, SQS, SES and 20 more services.",
    description:
      "local-console is a free web console for local AWS development. Read SES emails, SQS messages, DynamoDB tables and Lambda logs on your own machine.",
    stack: ["typescript", "react", "nodejs", "docker", "floci"],
    links: [
      { label: "Docs", href: "https://ngtrthvu3007.github.io/local-console/", action: "Read the docs" },
      { label: "GitHub", href: "https://github.com/ngtrthvu3007/local-console" },
    ],
    media: {
      video: "/media/local-console/demo.webm",
      src: "/media/local-console/home.webp",
      width: 1426,
      height: 900,
      alt: "A 30-second tour of local-console",
    },
    intro: {
      title: "Debug local AWS without guessing",
      paragraphs: [
        "Your app runs against a local AWS, and something is wrong. Did the sign-up email go out? What is in that queue? Why did the upload not start the function?",
        "The answers are there, but behind one command after another. local-console puts them on one screen: a web console with the look you already know, for the services running on your own machine.",
      ],
    },
    features: {
      title: "See inside SES, Lambda, SQS and DynamoDB",
      items: [
        {
          title: "Open the email SES would send",
          text: "Every message your app sends through SES lands in a mailbox, ready to read.",
          image: {
            src: "/media/local-console/ses.webp",
            width: 1426,
            height: 900,
            alt: "The SES mailbox with a welcome email open",
          },
        },
        {
          title: "Edit a Lambda function and run it again",
          text: "Edit Lambda code in the browser, send a test event, read the logs.",
          image: {
            src: "/media/local-console/lambda.webp",
            width: 1426,
            height: 900,
            alt: "The code editor of a Lambda function",
          },
        },
        {
          title: "See what is waiting in an SQS queue",
          text: "Look at messages without taking them out, and find the ones that failed.",
          image: {
            src: "/media/local-console/sqs.webp",
            width: 1426,
            height: 900,
            alt: "An SQS queue with seven messages",
          },
        },
        {
          title: "Browse your DynamoDB tables",
          text: "Browse and edit the items in a table, without writing a query.",
          image: {
            src: "/media/local-console/dynamodb.webp",
            width: 1426,
            height: 900,
            alt: "A DynamoDB table with five orders",
          },
        },
      ],
    },
    outro: {
      title: "No AWS bill, no real account",
      paragraphs: [
        "Your code keeps using the normal AWS SDK, but nothing goes to AWS. There is no bill and no real account to protect, so it is a good place to break things on purpose.",
        "Your coding assistant can use it too, through the built-in MCP server.",
        "local-console runs in Docker, on top of Floci, an open-source AWS emulator. It is made for local development only.",
      ],
    },
  },
  {
    name: "tw-fuse",
    kind: "package",
    tagline: "one theme for Tailwind CSS and antd or MUI",
    headline: "One theme for Tailwind CSS and your component library.",
    summary: "One theme for Tailwind CSS v4 and antd, MUI, Mantine or Chakra UI. This site uses it.",
    description:
      "tw-fuse keeps Tailwind CSS v4 and antd, MUI, Mantine or Chakra UI on one theme. Change a colour once, and both sides follow, in light and dark mode.",
    stack: ["typescript", "react", "tailwindcss", "vite", "nextjs"],
    links: [
      { label: "Docs", href: "https://ngtrthvu3007.github.io/tw-fuse/", action: "Read the docs" },
      { label: "npm", href: "https://www.npmjs.com/package/tw-fuse" },
      { label: "GitHub", href: "https://github.com/ngtrthvu3007/tw-fuse" },
    ],
    install: "npm i tw-fuse\nnpx tw-fuse init",
    media: {
      video: "/media/tw-fuse/demo.webm",
      src: "/media/tw-fuse/poster.webp",
      width: 1200,
      height: 336,
      alt: "Changing the colour, the radius and the mode in the tw-fuse playground",
    },
    intro: {
      title: "Why Tailwind and your components drift apart",
      paragraphs: [
        "Tailwind has a theme. Your component library has another. They look the same on the first day. Then a colour changes, dark mode arrives, and two buttons on the same page no longer match.",
        "tw-fuse gives both sides one source. You describe the look in a small file, and Tailwind and your components read it together.",
      ],
    },
    features: {
      title: "Colours, dark mode and class names that work",
      items: [
        {
          title: "Colours that are easy to read",
          text: "Contrast is checked in light and dark. When your colour is hard to read, tw-fuse moves it a step and tells you.",
        },
        {
          title: "Tailwind classes win",
          text: "Add a Tailwind class to a component and it works, without !important.",
        },
        {
          title: "Dark mode without a flash",
          text: "The page opens in the right mode, with server rendering too.",
        },
        {
          title: "antd, MUI, Mantine or Chakra UI",
          text: "Choose the library you like. Your theme stays when you switch.",
        },
      ],
    },
    outro: {
      title: "This site uses tw-fuse",
      paragraphs: [
        "The colours, buttons and fields on this site come from tw-fuse. It is still young, and no large production app has used it yet. If something looks off, I would like to hear about it.",
      ],
    },
  },
  {
    name: "snapit",
    kind: "tool",
    tagline: "a free screenshot tool for macOS and Linux",
    headline: "Take a screenshot, draw on it, paste it anywhere.",
    summary: "A free screenshot tool for macOS and Linux. Select, draw, then copy or save.",
    description:
      "snapit is a free, open-source screenshot tool for macOS and Linux. Press a key, select an area, add an arrow or a note, then copy or save it.",
    stack: ["rust", "tauri", "typescript", "macos", "debianubuntu"],
    links: [
      { label: "Website", href: "https://ngtrthvu3007.github.io/snapit/" },
      { label: "Download", href: "https://github.com/ngtrthvu3007/snapit/releases", action: "Download" },
      { label: "GitHub", href: "https://github.com/ngtrthvu3007/snapit" },
    ],
    media: {
      video: "/media/snapit/demo.mp4",
      src: "/media/snapit/draw.webp",
      width: 1280,
      height: 800,
      alt: "Taking a screenshot with snapit and drawing on it",
    },
    intro: {
      title: "Easier to point than to explain",
      paragraphs: [
        "Some things take three messages to describe and one arrow to show. snapit is for those moments: press a key, mark what matters, and get back to the conversation.",
      ],
    },
    features: {
      title: "From screenshot to chat",
      items: [
        {
          title: "Freeze the screen",
          text: "Press the key and everything freezes, so you can choose calmly.",
          image: {
            src: "/media/snapit/frozen.webp",
            width: 1280,
            height: 800,
            alt: "A frozen screen, ready to select",
          },
        },
        {
          title: "Draw on the screenshot",
          text: "Add an arrow, a box, a highlight or a short note.",
          image: {
            src: "/media/snapit/draw.webp",
            width: 1280,
            height: 800,
            alt: "A selection with an arrow, a box and a note",
          },
        },
        {
          title: "Copy it or save it",
          text: "Copy the picture into any chat, or save it as a file.",
          image: { src: "/media/snapit/result.webp", width: 882, height: 592, alt: "The finished screenshot" },
        },
        {
          title: "Choose your own shortcut",
          text: "Change the shortcut to the one your hands already know.",
          image: {
            src: "/media/snapit/hotkey.webp",
            width: 800,
            height: 560,
            alt: "The window for changing the shortcut",
          },
        },
      ],
    },
    outro: {
      title: "Private, free and open source",
      paragraphs: [
        "snapit never connects to the internet. There is no account and no upload. It is free, and the code is open.",
        "It is in public beta for macOS and Linux. The macOS app is not signed yet, so the first launch takes one more step.",
      ],
    },
  },
  {
    name: "nodus",
    kind: "app",
    stage: "building",
    tagline: "linked technical docs in markdown",
    headline: "Technical docs that stay connected.",
    summary: "Technical docs that link to each other. I am getting it ready for the first beta.",
    description:
      "nodus is a place to write linked technical docs in markdown, with mermaid diagrams and backlinks. It is in development, before its first beta.",
    stack: ["go", "postgresql", "nextjs", "tailwindcss"],
    links: [
      { label: "Website", href: "https://nodus.thevudev.site/", action: "Try the early version" },
      { label: "GitHub", href: "https://github.com/ngtrthvu3007/nodus" },
    ],
    intro: {
      title: "When docs are written but hard to find",
      paragraphs: [
        "One page becomes ten, then a hundred. The answer is in there somewhere, but it is hard to say where, or what else depends on it.",
        "nodus keeps the connections for you. Link one doc to another while you write, and every page shows which docs point to it.",
      ],
    },
    features: {
      title: "Markdown, diagrams and backlinks",
      items: [
        {
          title: "Links that keep working",
          text: "Move or rename a doc, and every link to it still opens the right page.",
        },
        {
          title: "Mermaid diagrams beside the text",
          text: "Write markdown and mermaid, and see the result as you type.",
        },
        {
          title: "Saved as you go",
          text: "And you get a warning when the same doc was changed somewhere else.",
        },
        {
          title: "Import and export markdown",
          text: "Bring in markdown files, and take them out again at any time.",
        },
      ],
    },
    outro: {
      title: "Where the project is now",
      paragraphs: [
        "nodus is not in beta yet. The version online is the one I am working on, so expect rough edges. Sharing, publishing and sign-in with Google or GitHub are not built yet.",
      ],
    },
  },
  {
    name: "lar-slm",
    kind: "experiment",
    stage: "soon",
    tagline: "training a small language model from scratch",
    headline: "A small language model to look after my portfolio.",
    summary: "An early experiment: training a small language model from scratch on one GTX 1660 Super.",
    description:
      "lar-slm is my plan to train a small language model from scratch on one GTX 1660 Super, to answer questions about my projects. Nothing to try yet.",
    stack: ["python", "pytorch", "claude", "huggingface", "ollama"],
    links: [{ label: "GitHub", href: "https://github.com/ngtrthvu3007/lar-slm" }],
    intro: {
      title: "Why train a small language model?",
      paragraphs: [
        "In ancient Rome, every house had its own Lar, a spirit that watched over the home. My portfolio is the house, and this model is meant to look after it.",
        "Visitors will ask what I do, what I am building or how to install a project. Lar will look it up and answer. A job this small is a good way to learn how far a small language model can go.",
      ],
    },
    features: {
      title: "How the AI agent should work",
      items: [
        {
          title: "Facts from tools, not from memory",
          text: "Lar will check GitHub and the project docs first. A version, date or number it did not look up will not be sent.",
        },
        {
          title: "English and Vietnamese",
          text: "Visitors will be able to ask in either language, and leave me a message.",
        },
        {
          title: "A project log for me",
          text: "I will tell Lar what I worked on or what is blocking me, and it will write that down.",
        },
        {
          title: "Private things stay private",
          text: "Visitors can read about my projects, but not my problems, hours or ideas.",
        },
      ],
    },
    outro: {
      title: "Training from scratch on one GPU",
      paragraphs: [
        "The plan starts with a trial of 30 million parameters, about one day of training. The real model will have 100 million, about one week. These times are estimates until the trial runs.",
        "A fine-tuned Qwen3-0.6B will take the same exam, to show the gap between training from scratch and fine-tuning. The code, every run and the scores will be public, including the runs that fail.",
        "The project is at the very beginning. The next step is the training loop, then the first trial.",
      ],
    },
  },
];

export type Release = { project: string; version: string; date: string; prerelease: boolean };

export const knownReleases: Release[] = [
  { project: "local-console", version: "v1.3.0", date: "2026-12-24T14:51:47Z", prerelease: false },
  { project: "local-console", version: "v1.2.0", date: "2026-12-17T15:19:32Z", prerelease: false },
  { project: "local-console", version: "v1.1.0", date: "2026-12-10T03:03:26Z", prerelease: false },
  { project: "snapit", version: "v1.0.1-beta.5", date: "2026-12-23T03:20:16Z", prerelease: true },
  { project: "snapit", version: "v1.0.1-beta.4", date: "2026-12-20T10:28:34Z", prerelease: true },
  { project: "snapit", version: "v1.0.1-beta.3", date: "2026-12-20T09:05:42Z", prerelease: true },
  { project: "tw-fuse", version: "v0.4.1", date: "2026-12-20T11:15:14Z", prerelease: false },
  { project: "tw-fuse", version: "v0.4.0", date: "2026-12-20T07:46:25Z", prerelease: false },
  { project: "tw-fuse", version: "v0.3.0", date: "2026-12-17T09:58:17Z", prerelease: false },
];
