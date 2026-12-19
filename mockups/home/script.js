const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const $$ = (s, el = document) => [...el.querySelectorAll(s)]
document.documentElement.classList.add('js')

// Things arrive one after another, in reading order, once.
for (const group of ['.hero > :not(.engraving)', '#writing > h2, .latest > article, .latest li, .topics', '#projects > h2, .lead > *, .more', '.cards li', '#about > h2, .who > div', '.talk', '.foot > *'])
  $$(group).forEach((el, i) => { el.dataset.in = ''; el.style.setProperty('--i', i) })
// Once arrived, an element is handed back to its own hover styles.
const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target)
  setTimeout(() => e.target.removeAttribute('data-in'), 1900) } }), { rootMargin: '0px 400px -7% 400px' })
$$('[data-in], .engraving').forEach((el) => seen.observe(el))

// Where am I: the menu underlines the section on screen.
const here = new IntersectionObserver((es) => es.forEach((e) => {
  const a = document.querySelector(`.menu a[href="#${e.target.id}"]`)
  if (a) e.isIntersecting ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')
}), { rootMargin: '-45% 0px -54% 0px' })
$$('section[id]').forEach((s) => here.observe(s))

// Project slider: native scrolling, the buttons only nudge it.
const cards = document.querySelector('.cards'), [prev, next] = $$('[data-slide]')
const ends = () => { prev.disabled = cards.scrollLeft < 8; next.disabled = cards.scrollLeft > cards.scrollWidth - cards.clientWidth - 8 }
;[prev, next].forEach((b) => b.addEventListener('click', () => cards.scrollBy({ left: b.dataset.slide * (cards.children[0].offsetWidth + 20), behavior: calm ? 'auto' : 'smooth' })))
cards.addEventListener('scroll', ends, { passive: true }); new ResizeObserver(ends).observe(cards)

// Depth: the skyline leans a few pixels away from the pointer, like a layer behind the words.
const hero = document.querySelector('.hero'), city = hero.querySelector('canvas')
if (!calm) hero.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return
  city.style.translate = `${(0.5 - e.clientX / innerWidth) * 22}px ${(0.5 - e.clientY / innerHeight) * 8}px`
})
hero.addEventListener('pointerleave', () => { city.style.translate = '' })

// Mock-up: these pages are not built yet.
$$('[data-page]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()))

// Copy the address for people without a mail program at hand.
$$('[data-copy]').forEach((b) => {
  const label = b.textContent
  b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied' }
    catch { b.textContent = b.dataset.copy } // clipboard blocked: show the address instead
    setTimeout(() => { b.textContent = label }, 2400)
  })
})

// Contact form. MOCK-UP: send() only waits; the real site will store the message for the admin.
const form = document.querySelector('.write'), status = form.querySelector('.status'), submit = form.querySelector('[type=submit]')
const send = (data) => new Promise((ok) => setTimeout(ok, 900, data))
form.addEventListener('submit', async (e) => {
  e.preventDefault()
  if (submit.disabled) return
  const data = Object.fromEntries(new FormData(form))
  submit.disabled = true; submit.textContent = 'Sending'; status.textContent = ''
  try {
    await send(data)
    form.reset()
    status.textContent = `Thank you, ${data.name}. I will reply to ${data.email}.`
  } catch {
    status.textContent = 'That did not go through. Your message is still here: try again, or email me directly.'
  }
  submit.disabled = false; submit.textContent = 'Send message'; status.focus()
})
