// Prestige medal, shown from prestige 1 on. Its disc takes the prestige material; a light
// sweep crosses it every 3 minutes (a 180 s CSS cycle, so the pane never redraws for it).
// When a prestige is reached it pops in once with a burst of rays.

import { material } from './hero'
import { dots, group, pixels, svg, type Palette, type Point } from './pixel'

export const MEDAL_WIDTH = 12
export const MEDAL_HEIGHT = 13

const MEDAL = [
  '..RR....RR..',
  '..RRr..rRR..',
  '...RRrrRR...',
  '....RRRR....',
  '....kkkk....',
  '..kkyyyykk..',
  '.kyyMMMMyyk.',
  '.kyMMMwMMMyk',
  '.kyMMwwwMMyk',
  '.kyMMMwMMMyk',
  '.kyyMMMMyyk.',
  '..kkyyyykk..',
  '....kkkk....',
]

// A two-pixel diagonal band that sweeps over the disc.
const SHINE: Point[] = [[3, 11], [4, 10], [5, 9], [6, 8], [7, 7], [8, 6], [4, 11], [5, 10], [6, 9], [7, 8], [8, 7], [9, 6]]
const BURST: Point[] = [[0, 8], [11, 6], [1, 4], [10, 3], [0, 12], [11, 11]]

const SHINE_CYCLE_S = 180 // every 3 minutes
const SHINE_SWEEP_PERCENT = 0.5 // 0.5 % of 180 s = a 0.9 s sweep

const CSS =
  'g{transform-box:fill-box}' +
  `.sh{opacity:0;animation:sh ${SHINE_CYCLE_S}s linear infinite}` +
  `@keyframes sh{0%{opacity:.9;transform:translateX(-6px)}${SHINE_SWEEP_PERCENT}%{opacity:.9;transform:translateX(6px)}` +
  `${SHINE_SWEEP_PERCENT + 0.01}%,100%{opacity:0;transform:translateX(6px)}}` +
  `.tw{opacity:0;animation:tw ${SHINE_CYCLE_S}s steps(1) infinite}` +
  `@keyframes tw{0%{opacity:0}${SHINE_SWEEP_PERCENT}%{opacity:1}${SHINE_SWEEP_PERCENT * 2}%,100%{opacity:0}}` +
  // one-time reveal: pop in with overshoot and a burst of rays
  '.rv{transform-origin:50% 50%;animation:rv .6s cubic-bezier(.3,1.7,.5,1) 1 both}' +
  '@keyframes rv{0%{transform:scale(0) rotate(-120deg)}100%{transform:none}}' +
  '.bu{opacity:0;animation:bu 1.4s ease-out 1}@keyframes bu{0%,30%{opacity:1}100%{opacity:0}}'

const CACHE = new Map<string, string>()

/** The medal SVG; `reveal` plays the pop-in once (used during the prestige celebration). */
export function medal(prestige: number, reveal: boolean): string {
  const key = `${prestige}:${reveal}`
  const cached = CACHE.get(key)
  if (cached) return cached
  const m = material(prestige)
  const palette: Palette = { R: '#8e2a2a', r: '#d04848', k: '#14141c', y: '#f4c542', M: m.M, w: '#ffffff' }
  const disc = pixels(MEDAL, palette)
  // The shine is clipped to the disc so it never paints the ribbon.
  const shine =
    '<clipPath id="disc"><circle cx="6" cy="8.5" r="4.6"/></clipPath>' +
    `<g clip-path="url(#disc)">${group('sh', dots(SHINE, '#ffffff'))}</g>` +
    group('tw', dots([[10, 5]], '#ffffff'))
  const body = disc + shine
  const result = svg(MEDAL_WIDTH, MEDAL_HEIGHT, CSS, reveal ? group('rv', body) + group('bu', dots(BURST, '#f4c542')) : body)
  CACHE.set(key, result)
  return result
}
