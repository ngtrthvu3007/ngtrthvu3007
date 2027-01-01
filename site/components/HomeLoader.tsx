import { portraitImage } from "@/constants/images";

// In ms. The longest wait also ends it when a picture or the scripts of the page never come.
const times = { least: 1300, most: 3500, check: 50, leaving: 850 };

// Once in a tab. Inline, because it has to start before the first paint and end without the scripts of the page.
// Without JS, and with reduced motion, there is no loader.
const script = (hasCharacter: boolean) => `(() => {
  try {
    if (sessionStorage.getItem("loader-seen")) return
    sessionStorage.setItem("loader-seen", "1")
  } catch { return }
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
  const root = document.documentElement
  const start = Date.now()
  root.dataset.loader = "waiting"
  const isReady = () => {
    const portrait = document.querySelector('img[src="${portraitImage}"]')
    return portrait?.complete && (${!hasCharacter} || document.querySelector("canvas"))
  }
  const aim = () => {
    const line = document.querySelector(".loader-line")
    const prompt = document.querySelector("[data-prompt]")
    if (!line || !prompt) return
    const from = line.getBoundingClientRect()
    const to = prompt.getBoundingClientRect()
    const x = to.left + line.offsetWidth / 2 - (from.left + from.width / 2)
    const y = to.top + to.height / 2 - (from.top + from.height / 2)
    line.style.translate = x + "px " + y + "px"
  }
  const timer = setInterval(() => {
    const waited = Date.now() - start
    if (waited < ${times.least} || (waited < ${times.most} && !isReady())) return
    clearInterval(timer)
    aim()
    root.dataset.loader = "leaving"
    dispatchEvent(new Event("loader-leaves"))
    setTimeout(() => { root.dataset.loader = "done" }, ${times.leaving})
  }, ${times.check})
})()`;

// The first line of the page, typed in the middle of an empty one
export function HomeLoader({ hasCharacter }: { hasCharacter: boolean }) {
  return (
    <>
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed text of this file */}
      <script dangerouslySetInnerHTML={{ __html: script(hasCharacter) }} />
      <div className="loader fixed inset-0 z-60 grid place-content-center print:hidden" aria-hidden="true">
        <div className="loader-fade absolute inset-0 bg-background" />
        {/* As wide as all of its letters, so that it does not move while it is typed */}
        <p className="loader-line relative flex w-[19ch] whitespace-pre font-mono text-muted-foreground text-sm/[1.4]">
          <span className="text-primary">ngtrthvu</span>
          {" ~ % "}
          <span className="w-[6ch] shrink-0 animate-command overflow-hidden">whoami</span>
          <span className="loader-fade ml-0.5 shrink-0 self-center">
            <span className="block h-[1.1em] w-[1ch] animate-caret bg-accent-soft" />
          </span>
        </p>
      </div>
    </>
  );
}
