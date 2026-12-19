---
name: thevudev
description: A channel for projects and notes by Vũ. Ink on paper, closing in the dark.
colors:
  paper: "#fbfbfa"
  tint: "#edf1f3"
  ink: "#1b2a38"
  accent: "#9a3324"
  night: "#14202b"
  night-ink: "#ffffff"
  night-soft: "#d0d9df"
  night-press: "#d5dfe6"
typography:
  display: { fontFamily: "Newsreader, Georgia, serif", fontSize: "clamp(2.4rem, 6.4vw, 5rem)", fontWeight: 400, lineHeight: 1.06, letterSpacing: "-0.025em" }
  talk: { fontFamily: "Newsreader, Georgia, serif", fontSize: "clamp(2.75rem, 6vw, 4.25rem)", fontWeight: 400, lineHeight: 1, letterSpacing: "-0.025em" }
  feature: { fontFamily: "Newsreader, Georgia, serif", fontSize: "clamp(2rem, 4vw, 3.1rem)", fontWeight: 400, lineHeight: 1.1, letterSpacing: "-0.02em" }
  section: { fontFamily: "Newsreader, Georgia, serif", fontSize: "clamp(1.75rem, 3vw, 2.25rem)", fontWeight: 500, lineHeight: 1.2, letterSpacing: "-0.01em" }
  name: { fontFamily: "Newsreader, Georgia, serif", fontSize: "1.9rem", fontWeight: 500, lineHeight: 1.3, letterSpacing: "-0.01em" }
  lead: { fontFamily: "Newsreader, Georgia, serif", fontSize: "1.3125rem", fontWeight: 400, lineHeight: 1.6 }
  title: { fontFamily: "Newsreader, Georgia, serif", fontSize: "1.25rem", fontWeight: 500, lineHeight: 1.3 }
  body: { fontFamily: "Newsreader, Georgia, serif", fontSize: "1.1875rem", fontWeight: 400, lineHeight: 1.6 }
  ui: { fontFamily: "ui-sans-serif, system-ui, sans-serif", fontSize: "1rem", fontWeight: 400, lineHeight: 1.5 }
  sm: { fontFamily: "ui-sans-serif, system-ui, sans-serif", fontSize: "0.9375rem", fontWeight: 400, lineHeight: 1.5 }
  xs: { fontFamily: "ui-sans-serif, system-ui, sans-serif", fontSize: "0.75rem", fontWeight: 400, lineHeight: 1.5 }
rounded:
  control: "6px"
  media: "8px"
spacing:
  gap: "clamp(2.5rem, 6vw, 5rem)"
  section: "clamp(4rem, 8vw, 6.5rem)"
components:
  button: { backgroundColor: "{colors.ink}", textColor: "{colors.paper}", typography: "{typography.ui}", rounded: "{rounded.control}", padding: "0.95rem 1.35rem" }
  button-hover: { backgroundColor: "{colors.accent}" }
  button-night: { backgroundColor: "{colors.night-ink}", textColor: "{colors.night}" }
  button-night-hover: { backgroundColor: "{colors.night-press}" }
  field-night: { backgroundColor: "{colors.night}", textColor: "{colors.night-ink}", rounded: "{rounded.control}", padding: "0.8rem 0.9rem" }
---

# Design System: thevudev

Status: draft. It describes the current layout mock, [mockups/home/](mockups/home/), which is not final and has no real content yet. Expect both to change. Values live in [tokens.css](mockups/home/tokens.css); when the two disagree, `tokens.css` wins and this file gets corrected.

## Overview

A quiet page that reads like print: one serif, navy ink, a lot of paper, one brick accent. Pictures do the talking twice, Saigon in ink at the top and code in the dark at the end. It should feel down to earth and well made, not clever.

It is a channel, not a CV. The latest writing comes first, then what is being built, then who is behind it, then a way to write to me.

## Colors

Navy ink on near-white paper, with one brick red used sparingly.

- **Paper** is the ground. **Tint** sets off one section (projects) without a border.
- **Ink** is text and filled buttons. Secondary text is *soft*: ink mixed into the ground, never a separate grey.
- **Accent** marks what is newest and what the pointer is on. Nothing else.
- **Night** is the ground of contact and footer, and of the header while it is above them.

**The Two Grounds Rule.** Components only use roles (`--bg`, `--ink`, `--soft`, `--accent`, `--press`, `--line`, `--edge`). Putting something inside `.night` is enough to make it dark; no component has a dark variant of its own.

## Typography

**Newsreader** carries everything you read, the **system sans** everything you use: menu, buttons, fields, dates, lists of names.

Headings are light (400 to 500) and get their weight from size. Only the name in the hero is 600. Running text stays under 38rem.

**The One Scale Rule.** Every size is a `--text-*` token. Need another size? Use the nearest one first.

## Layout

One centred column, 72rem wide, at least 1.5rem from the edge. Two-column sections split 7/5 or 5/7 with the same gap. Rows that scroll run to the edge of the screen but start on the column.

Breakpoints: 64rem (footer regroups), 56rem (two columns become one), 40rem (phone: menu wraps, header stops sticking, the photo moves above the contact heading).

## Elevation & Depth

Flat at rest. A soft shadow appears only under a picture being pointed at. Depth comes from the pictures: the skyline leans a few pixels with the pointer, the code photo sits out of focus behind the form.

## Shapes

6px on anything you use, 8px on media and covers, a circle for the portrait and the slider buttons. Lines are 1px: *line* to divide, the stronger *edge* around anything usable.

## Components

- **Button.** Ink, with an arrow that moves 5px on hover. One per view. Everything next to it is a plain link or an outlined button.
- **Link.** A hairline underline inside text, none in lists and menus. On hover an accent line is drawn from the left.
- **Header.** Wordmark, menu, and Contact as a button at the end. Underlines the section on screen.
- **Latest note.** One large, three small beside it, separated by lines. Title, one sentence, date and reading time.
- **Project.** The finished one gets the demo and two links. The others are a row of covers: logo, name, one sentence, status. An unfinished one says "Coming soon" or "In development", without promises.
- **Missing logo.** A dashed square of the same size, so nothing is faked.
- **Contact.** Invitation, email and Copy on the left, form on the right; stacked in that order when narrow. Sits straight on the photo, no panel.
- **Field.** Label above, always visible. Solid ground so the photo never runs through what is typed.

## Do's and Don'ts

- **Do** keep text on a photo readable by darkening and softening the photo, not by putting a box under the text.
- **Do** keep the closing picture about code, and the portrait small.
- **Do** let things arrive once, and show everything at once under `prefers-reduced-motion`.
- **Don't** put announcements on the home page; they have their own.
- **Don't** add a second accent, gradients on text, small labels above headings, or numbered sections.
- **Don't** build a page around a metaphor, or strip it down until nothing is left to look at.
