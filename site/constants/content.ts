import type { OriginalProject, Release } from "@/types/project";
import type { ToolsDisplay } from "@/types/tools";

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

// The first state of Projects, until something is saved. See constants/projects.ts.
export const originalProjects: OriginalProject[] = [
  {
    name: "local-console",
    kind: "infrastructure",
    tagline: "a web console for local AWS",
    headline: "See what your app does on AWS, while it is still on your machine.",
    summary: "A web console for AWS on your own machine: S3, Lambda, SQS, SES and 20 more services.",
    description:
      "local-console is a free web console for local AWS development. Read SES emails, SQS messages, DynamoDB tables and Lambda logs on your own machine.",
    imageAlt: "A 30-second tour of local-console",
    stack: ["typescript", "react", "nodejs", "docker", "floci"],
    links: [
      { label: "Docs", href: "https://ngtrthvu3007.github.io/local-console/", action: "Read the docs" },
      { label: "GitHub", href: "https://github.com/ngtrthvu3007/local-console" },
    ],
    body: `
<video src="/media/local-console/demo.webm" poster="/media/local-console/home.webp" width="1426" height="900" aria-label="A 30-second tour of local-console" controls muted loop playsinline preload="none"></video>
<h2>Debug local AWS without guessing</h2>
<p>Your app runs against a local AWS, and something is wrong. Did the sign-up email go out? What is in that queue? Why did the upload not start the function?</p>
<p>The answers are there, but behind one command after another. local-console puts them on one screen: a web console with the look you already know, for the services running on your own machine.</p>
<h2>See inside SES, Lambda, SQS and DynamoDB</h2>
<div class="columns">
<div class="columns-box">
<figure><img src="/media/local-console/ses.webp" alt="The SES mailbox with a welcome email open" width="1426" height="900" loading="lazy"></figure>
<h3>Open the email SES would send</h3>
<p>Every message your app sends through SES lands in a mailbox, ready to read.</p>
</div>
<div class="columns-box">
<figure><img src="/media/local-console/lambda.webp" alt="The code editor of a Lambda function" width="1426" height="900" loading="lazy"></figure>
<h3>Edit a Lambda function and run it again</h3>
<p>Edit Lambda code in the browser, send a test event, read the logs.</p>
</div>
<div class="columns-box">
<figure><img src="/media/local-console/sqs.webp" alt="An SQS queue with seven messages" width="1426" height="900" loading="lazy"></figure>
<h3>See what is waiting in an SQS queue</h3>
<p>Look at messages without taking them out, and find the ones that failed.</p>
</div>
<div class="columns-box">
<figure><img src="/media/local-console/dynamodb.webp" alt="A DynamoDB table with five orders" width="1426" height="900" loading="lazy"></figure>
<h3>Browse your DynamoDB tables</h3>
<p>Browse and edit the items in a table, without writing a query.</p>
</div>
</div>
<h2>No AWS bill, no real account</h2>
<p>Your code keeps using the normal AWS SDK, but nothing goes to AWS. There is no bill and no real account to protect, so it is a good place to break things on purpose.</p>
<p>Your coding assistant can use it too, through the built-in MCP server.</p>
<p>local-console runs in Docker, on top of Floci, an open-source AWS emulator. It is made for local development only.</p>
`,
  },
  {
    name: "tw-fuse",
    kind: "package",
    tagline: "one theme for Tailwind CSS and antd or MUI",
    headline: "One theme for Tailwind CSS and your component library.",
    summary: "One theme for Tailwind CSS v4 and antd, MUI, Mantine or Chakra UI. This site uses it.",
    description:
      "tw-fuse keeps Tailwind CSS v4 and antd, MUI, Mantine or Chakra UI on one theme. Change a colour once, and both sides follow, in light and dark mode.",
    imageAlt: "Changing the colour, the radius and the mode in the tw-fuse playground",
    stack: ["typescript", "react", "tailwindcss", "vite", "nextjs"],
    links: [
      { label: "Docs", href: "https://ngtrthvu3007.github.io/tw-fuse/", action: "Read the docs" },
      { label: "npm", href: "https://www.npmjs.com/package/tw-fuse" },
      { label: "GitHub", href: "https://github.com/ngtrthvu3007/tw-fuse" },
    ],
    body: `
<div class="code-block"><button type="button" class="code-copy"><span>Copy</span></button><pre tabindex="0"><code>npm i tw-fuse
npx tw-fuse init</code></pre></div>
<video src="/media/tw-fuse/demo.webm" poster="/media/tw-fuse/poster.webp" width="1200" height="336" aria-label="Changing the colour, the radius and the mode in the tw-fuse playground" controls muted loop playsinline preload="none"></video>
<h2>Why Tailwind and your components drift apart</h2>
<p>Tailwind has a theme. Your component library has another. They look the same on the first day. Then a colour changes, dark mode arrives, and two buttons on the same page no longer match.</p>
<p>tw-fuse gives both sides one source. You describe the look in a small file, and Tailwind and your components read it together.</p>
<h2>Colours, dark mode and class names that work</h2>
<div class="columns">
<div class="columns-box">
<h3>Colours that are easy to read</h3>
<p>Contrast is checked in light and dark. When your colour is hard to read, tw-fuse moves it a step and tells you.</p>
</div>
<div class="columns-box">
<h3>Tailwind classes win</h3>
<p>Add a Tailwind class to a component and it works, without !important.</p>
</div>
<div class="columns-box">
<h3>Dark mode without a flash</h3>
<p>The page opens in the right mode, with server rendering too.</p>
</div>
<div class="columns-box">
<h3>antd, MUI, Mantine or Chakra UI</h3>
<p>Choose the library you like. Your theme stays when you switch.</p>
</div>
</div>
<h2>This site uses tw-fuse</h2>
<p>The colours, buttons and fields on this site come from tw-fuse. It is still young, and no large production app has used it yet. If something looks off, I would like to hear about it.</p>
`,
  },
  {
    name: "snapit",
    kind: "tool",
    tagline: "a free screenshot tool for macOS and Linux",
    headline: "Take a screenshot, draw on it, paste it anywhere.",
    summary: "A free screenshot tool for macOS and Linux. Select, draw, then copy or save.",
    description:
      "snapit is a free, open-source screenshot tool for macOS and Linux. Press a key, select an area, add an arrow or a note, then copy or save it.",
    imageAlt: "Taking a screenshot with snapit and drawing on it",
    stack: ["rust", "tauri", "typescript", "macos", "debianubuntu"],
    links: [
      { label: "Website", href: "https://ngtrthvu3007.github.io/snapit/" },
      { label: "Download", href: "https://github.com/ngtrthvu3007/snapit/releases", action: "Download" },
      { label: "GitHub", href: "https://github.com/ngtrthvu3007/snapit" },
    ],
    body: `
<video src="/media/snapit/demo.mp4" poster="/media/snapit/draw.webp" width="1280" height="800" aria-label="Taking a screenshot with snapit and drawing on it" controls muted loop playsinline preload="none"></video>
<h2>Easier to point than to explain</h2>
<p>Some things take three messages to describe and one arrow to show. snapit is for those moments: press a key, mark what matters, and get back to the conversation.</p>
<h2>From screenshot to chat</h2>
<div class="columns">
<div class="columns-box">
<figure><img src="/media/snapit/frozen.webp" alt="A frozen screen, ready to select" width="1280" height="800" loading="lazy"></figure>
<h3>Freeze the screen</h3>
<p>Press the key and everything freezes, so you can choose calmly.</p>
</div>
<div class="columns-box">
<figure><img src="/media/snapit/draw.webp" alt="A selection with an arrow, a box and a note" width="1280" height="800" loading="lazy"></figure>
<h3>Draw on the screenshot</h3>
<p>Add an arrow, a box, a highlight or a short note.</p>
</div>
<div class="columns-box">
<figure><img src="/media/snapit/result.webp" alt="The finished screenshot" width="882" height="592" loading="lazy"></figure>
<h3>Copy it or save it</h3>
<p>Copy the picture into any chat, or save it as a file.</p>
</div>
<div class="columns-box">
<figure><img src="/media/snapit/hotkey.webp" alt="The window for changing the shortcut" width="800" height="560" loading="lazy"></figure>
<h3>Choose your own shortcut</h3>
<p>Change the shortcut to the one your hands already know.</p>
</div>
</div>
<h2>Private, free and open source</h2>
<p>snapit never connects to the internet. There is no account and no upload. It is free, and the code is open.</p>
<p>It is in public beta for macOS and Linux. The macOS app is not signed yet, so the first launch takes one more step.</p>
`,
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
    body: `
<h2>When docs are written but hard to find</h2>
<p>One page becomes ten, then a hundred. The answer is in there somewhere, but it is hard to say where, or what else depends on it.</p>
<p>nodus keeps the connections for you. Link one doc to another while you write, and every page shows which docs point to it.</p>
<h2>Markdown, diagrams and backlinks</h2>
<div class="columns">
<div class="columns-box">
<h3>Links that keep working</h3>
<p>Move or rename a doc, and every link to it still opens the right page.</p>
</div>
<div class="columns-box">
<h3>Mermaid diagrams beside the text</h3>
<p>Write markdown and mermaid, and see the result as you type.</p>
</div>
<div class="columns-box">
<h3>Saved as you go</h3>
<p>And you get a warning when the same doc was changed somewhere else.</p>
</div>
<div class="columns-box">
<h3>Import and export markdown</h3>
<p>Bring in markdown files, and take them out again at any time.</p>
</div>
</div>
<h2>Where the project is now</h2>
<p>nodus is not in beta yet. The version online is the one I am working on, so expect rough edges. Sharing, publishing and sign-in with Google or GitHub are not built yet.</p>
`,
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
    links: [
      { label: "GitHub", href: "https://github.com/ngtrthvu3007/lar-slm" },
    ],
    body: `
<h2>Why train a small language model?</h2>
<p>In ancient Rome, every house had its own Lar, a spirit that watched over the home. My portfolio is the house, and this model is meant to look after it.</p>
<p>Visitors will ask what I do, what I am building or how to install a project. Lar will look it up and answer. A job this small is a good way to learn how far a small language model can go.</p>
<h2>How the AI agent should work</h2>
<div class="columns">
<div class="columns-box">
<h3>Facts from tools, not from memory</h3>
<p>Lar will check GitHub and the project docs first. A version, date or number it did not look up will not be sent.</p>
</div>
<div class="columns-box">
<h3>English and Vietnamese</h3>
<p>Visitors will be able to ask in either language, and leave me a message.</p>
</div>
<div class="columns-box">
<h3>A project log for me</h3>
<p>I will tell Lar what I worked on or what is blocking me, and it will write that down.</p>
</div>
<div class="columns-box">
<h3>Private things stay private</h3>
<p>Visitors can read about my projects, but not my problems, hours or ideas.</p>
</div>
</div>
<h2>Training from scratch on one GPU</h2>
<p>The plan starts with a trial of 30 million parameters, about one day of training. The real model will have 100 million, about one week. These times are estimates until the trial runs.</p>
<p>A fine-tuned Qwen3-0.6B will take the same exam, to show the gap between training from scratch and fine-tuning. The code, every run and the scores will be public, including the runs that fail.</p>
<p>The project is at the very beginning. The next step is the training loop, then the first trial.</p>
`,
  },
];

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
