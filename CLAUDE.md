# thevudev

Source of thevudev.site, in the same repo as the GitHub profile README. No product code yet, only a static layout mock. It is a working direction, not a final design, and its text is placeholder: do not treat either as decided.

- `mockups/home/`: the home page. Open `index.html`, there is no build.
- `DESIGN.md`: what the design system is for. `mockups/home/tokens.css`: its values.
- `assets/`: logos used by `README.md` only.

## CSS

- Raw colours, font sizes, radii and reused durations only in `tokens.css`. Everywhere else `var(--…)`. One-off timings stay in the motion block of `style.css`.
- Use roles (`--bg`, `--ink`), never `--night` or a hex, so a component works on both grounds.
- One rule per line, grouped by page section in page order. Change the existing rule; do not append an override at the end of the file.
- Short class names for what a thing is (`.lead`, `.cover`). Ids only for sections the menu links to.
- Widths in `rem`, breakpoints 64, 56 and 40rem.

## HTML and JS

- Plain HTML works without JS: content is visible, links work. JS adds motion, the slider buttons, Copy and the form states.
- `data-page` marks a link whose page does not exist yet.
- No semicolons, no framework in mocks. A comment says why, not what.
- The form only pretends to send. Say so wherever it still does.

## Images

- WebP, at most 2200px wide, in `mockups/home/assets/`. Originals stay out of the repo.
- Delete a picture when the last use of it goes.
- Credit photographers in the footer.

## Copy

English, first person, short sentences. No claims that cannot be checked, no promises about unfinished projects.

## Before calling a page done

Look at it at 1440, 768 and 390px: no sideways scroll, no console errors, usable by keyboard and with reduced motion.
