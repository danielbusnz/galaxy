// The first visit: small popups that say what the buttons and sliders do, one at a time. The page works as always meanwhile.

const touch = matchMedia('(hover: none)').matches
/** What it points at ('' = the picture), its name, what it does. */
const TIPS: [at: string, name: string, text: string][] = [
  ['', 'Look around', touch ? 'Drag to turn the galaxy and pinch to zoom. Tap a star to fly to it, keep zooming to go inside.' : 'Drag to turn the galaxy and scroll to zoom. Click a star to fly to it, keep scrolling to go inside, Esc to come back.'],
  ['[name=pace]', 'Speed', 'How fast time runs. All the way to the left it stands still.'],
  ['#bang', 'Big Bang', 'Starts from the beginning of the universe and lets the galaxy form.'],
  ['#hole', 'Black hole', 'Puts a black hole into the middle and takes you there. Press again to go back.'],
  ['#pan', 'Slide', 'With this on, dragging slides the view instead of turning it.'],
  ['#dials', 'Sliders', '<dl><dt>Gravity<dd>how hard stars pull<dt>Density<dd>lower it: they flow like water<dt>Thickness<dd>from water to honey<dt>Stickiness<dd>stars that touch become one</dl>'],
]

/** panel: opens and closes the sliders; done: it was read, or skipped. */
export function tour(panel: (open: boolean) => void, done: () => void) {
  const find = <T extends HTMLElement>(what: string) => document.querySelector<T>(what)!, box = find('#tip'), [name, text, count] = ['b', 'p', 'span'].map(tag => find('#tip ' + tag)), [skip, next] = box.querySelectorAll('button')
  let step = 0, target: HTMLElement | null = null
  /** Above the bar, as close to what it is about as fits, with the arrow right over that. */
  const place = () => {
    const all = box.parentElement!.getBoundingClientRect(), it = (target ?? box.parentElement!).getBoundingClientRect(), middle = it.left + it.width / 2 - all.left, left = Math.max(0, Math.min(all.width - box.offsetWidth, middle - box.offsetWidth / 2))
    box.style.marginLeft = left + 'px'; box.style.setProperty('--arrow', middle - left + 'px')
  }
  const watch = new ResizeObserver(place)
  const show = () => {
    const [about, title, what] = TIPS[step], low = innerHeight < 420, at = about === '#dials' && low ? '#fold' : about, last = step === TIPS.length - 1; target?.classList.remove('lit'); target = at ? find(at) : null; target?.classList.add('lit'); panel(at === '#dials')   // low: a phone on its side has no room for both
    name.textContent = title; text.innerHTML = what; count.textContent = `${step + 1} of ${TIPS.length}`; next.textContent = last ? 'Done' : 'Next'; skip.style.visibility = last ? 'hidden' : ''; box.classList.toggle('plain', !at); place()
  }
  const end = () => { watch.disconnect(); removeEventListener('keydown', key); target?.classList.remove('lit'); box.hidden = true; done() }
  const key = (e: KeyboardEvent) => { if (e.key === 'Escape') end() }
  skip.onclick = end; next.onclick = () => { if (++step < TIPS.length) show(); else end() }
  panel(false); setTimeout(() => { box.hidden = false; show(); watch.observe(box.parentElement!); addEventListener('keydown', key) }, 1200)   // first the galaxy itself
}
