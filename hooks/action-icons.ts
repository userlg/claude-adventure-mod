// Animated pixel icons for the action log: each one shows its tool doing the work (CSS inside the SVG).
// An icon moves only while its action runs; once finished it freezes in its rest pose.

import { group, pixels, svg, type Palette } from './pixel'

import type { ActionKind, ActionStatus } from '../types'
export type { ActionKind, ActionStatus }

const PALETTE: Palette = {
  L: '#c9d1dc', D: '#5b6472', m: '#8a5a2b', y: '#f4c542', c: '#5fd3e6', v: '#9b6cf0', w: '#ffffff',
  p: '#ead7a8', r: '#e0504a', g: '#3fa34d', k: '#1b1b24', o: '#f08a3c',
}

const px = (map: string[], y0 = 0) => pixels(map, PALETTE, 0, y0)
const icon = (css: string, body: string) => svg(10, 10, `g{transform-box:fill-box}${css}`, body)

const DRAWINGS: Record<ActionKind, () => string> = {
  // The hammer rises and strikes the anvil; sparks fly on impact. (Edit / Write)
  forge: () => icon(
    '.h{transform-origin:100% 0;animation:h .8s steps(4) infinite}' +
    '@keyframes h{0%,45%{transform:rotate(-40deg)}60%,100%{transform:rotate(0)}}' +
    '.s{opacity:0;animation:s .8s steps(1) infinite}@keyframes s{60%{opacity:1}80%{opacity:0}}',
    group('h', px(['........m.', '.......m..', '......m...', '..LLLLm...', '..LLLL....'])) +
    group('s', px(['', '', '', 'y.......', '.y.....y.'])) +
    px(['', '', '', '', '', '', '.DDDDDDD..', '...DDD....', '..DDDDD...']),
  ),
  // Spinning gear. (Bash / PowerShell)
  gear: () => icon(
    '.e{transform-origin:50% 50%;animation:e 1.2s steps(8) infinite}@keyframes e{to{transform:rotate(360deg)}}',
    group('e', px(['....LL....', '.L.LLLL.L.', '..LLLLLL..', '.LLL..LLL.', 'LLL....LLL', 'LLL....LLL', '.LLL..LLL.', '..LLLLLL..', '.L.LLLL.L.', '....LL....'])),
  ),
  // A scroll read line by line. (Read)
  scroll: () => icon(
    '.a,.b,.c{opacity:0;animation:t 1.8s steps(1) infinite}.b{animation-delay:.3s}.c{animation-delay:.6s}' +
    '@keyframes t{0%{opacity:0}20%,85%{opacity:1}}',
    px(['.mmmmmmmm.', '..pppppp..', '..pppppp..', '..pppppp..', '..pppppp..', '..pppppp..', '..pppppp..', '..pppppp..', '.mmmmmmmm.']) +
    group('a', px(['', '', '...kkkk...'])) + group('b', px(['', '', '', '', '...kkk....'])) + group('c', px(['', '', '', '', '', '', '...kkkk...'])),
  ),
  // A magnifier sweeping the area. (Grep / Glob)
  magnifier: () => icon(
    '.l{animation:l 1.6s steps(1) infinite}' +
    '@keyframes l{0%{transform:translate(0,0)}25%{transform:translate(3px,0)}50%{transform:translate(3px,2px)}75%{transform:translate(0,2px)}}',
    group('l', px(['.LLL......', 'LcccL.....', 'LcwcL.....', 'LcccL.....', '.LLLm.....', '.....m....', '......m...'])),
  ),
  // A turning portal with a glowing core. (Composio)
  portal: () => icon(
    '.p{transform-origin:50% 50%;animation:p 1s steps(8) infinite}@keyframes p{to{transform:rotate(360deg)}}' +
    '.n{animation:n .6s steps(1) infinite}@keyframes n{50%{opacity:.2}}',
    group('p', px(['...vvvv...', '..v....c..', '.v......c.', '.v......c.', '.c......v.', '.c......v.', '..c....v..', '...cccc...'], 1)) +
    group('n', px(['', '', '', '', '....ww....', '....ww....'])),
  ),
  // A flapping dove. (Telegram)
  dove: () => icon(
    '.u{animation:u .4s steps(1) infinite}.d{opacity:0;animation:d .4s steps(1) infinite}' +
    '@keyframes u{50%{opacity:0}}@keyframes d{50%{opacity:1}}',
    group('u', px(['.w......w.', '..w....w..', '...wwww...', '..wwwwwwy.', '...wwww...'], 2)) +
    group('d', px(['', '', '...wwww...', '.wwwwwwwy.', 'w..wwww..w'], 2)),
  ),
  // A wand with a twinkling star: an ally is working. (Agent)
  ally: () => icon(
    '.s{transform-origin:50% 50%;animation:s .7s steps(2) infinite}@keyframes s{50%{transform:scale(.5) rotate(45deg)}}',
    px(['', '', '', '', '....m.....', '...m......', '..m.......', '.m........', 'm.........']) +
    group('s', px(['.....y....', '....yyy...', '...yyyyy..', '....yyy...', '.....y....'])),
  ),
  // A spellbook turning its pages. (Skill)
  spellbook: () => icon(
    '.f{transform-origin:50% 100%;animation:f 1s steps(3) infinite}@keyframes f{0%{transform:scaleX(1)}50%{transform:scaleX(-1)}}',
    px(['', '', '', '', 'rrrrrrrrrr', 'rpppprpppr', 'rpppprpppr', 'rrrrrrrrrr']) + group('f', px(['', '', '', '.....pppp.', '.....pppp.'])),
  ),
  // A compass needle looking for north. (Browsers, web)
  compass: () => icon(
    '.a{transform-origin:50% 50%;animation:a 1.4s steps(4) infinite alternate}@keyframes a{from{transform:rotate(-40deg)}to{transform:rotate(40deg)}}',
    px(['..LLLLLL..', '.L......L.', 'L........L', 'L........L', 'L........L', 'L........L', 'L........L', 'L........L', '.L......L.', '..LLLLLL..']) +
    group('a', px(['', '', '....r.....', '....r.....', '....r.....', '....w.....', '....w.....', '....w.....'])),
  ),
  // A clapperboard snapping. (Concat video editor)
  clapper: () => icon(
    '.t{transform-origin:0 100%;animation:t .6s steps(2) infinite}@keyframes t{50%{transform:rotate(-25deg)}}',
    group('t', px(['', '', 'kwkwkwkwk.'], 1)) + px(['', '', '', '', 'kkkkkkkkk.', 'kLLLLLLLk.', 'kLLLLLLLk.', 'kkkkkkkkk.']),
  ),
  // A microphone with sound waves. (ElevenLabs)
  microphone: () => icon(
    '.o{opacity:0;animation:o .9s steps(1) infinite}.q{opacity:0;animation:o .9s steps(1) infinite .3s}@keyframes o{30%,70%{opacity:1}}',
    px(['....LL....', '...LLLL...', '...LLLL...', '...LLLL...', '....LL....', '.....m....', '...mmmm...']) +
    group('o', px(['', '..c....c..', '..c....c..'])) + group('q', px(['', '.c......c.', '.c......c.', '.c......c.'])),
  ),
  // A glowing crystal ball: the oracle of metrics. (vidIQ, Metricool)
  oracle: () => icon(
    '.b{animation:b 1.2s steps(3) infinite alternate}@keyframes b{from{opacity:.4}to{opacity:1}}',
    px(['...vvvv...', '..vvvvvv..', '.vvvvvvvv.', '.vvvvvvvv.', '..vvvvvv..', '...vvvv...', '..mmmmmm..', '.mmmmmmmm.']) +
    group('b', px(['', '...cc.....', '..cwc.....', '...c......'])),
  ),
  // A pulsing spark for everything else.
  spark: () => icon(
    '.s{transform-origin:50% 50%;animation:s .8s steps(2) infinite}@keyframes s{50%{transform:scale(.6)}}',
    group('s', px(['....y.....', '....y.....', '...yyy....', 'yyyywyyyy.', '...yyy....', '....y.....', '....y.....'], 1)),
  ),
}

// Stops every animation and shows every piece in its rest pose.
const FROZEN = '*{animation:none!important;opacity:1!important}'

const CACHE = new Map<string, string>()

/** Icon SVG for a kind and status, computed once per pair. */
export function actionIcon(kind: ActionKind, status: ActionStatus): string {
  const key = `${kind}:${status}`
  let cached = CACHE.get(key)
  if (!cached) {
    const base = DRAWINGS[kind]()
    cached = status === 'running' ? base : base.replace('</style>', `${FROZEN}</style>`)
    CACHE.set(key, cached)
  }
  return cached
}

/** Which icon each tool gets. */
export function actionKindFor(tool: string): ActionKind {
  const t = tool.toLowerCase()
  if (t === 'bash' || t === 'powershell') return 'gear'
  if (t === 'read') return 'scroll'
  if (t === 'edit' || t === 'write' || t === 'notebookedit') return 'forge'
  if (t === 'grep' || t === 'glob' || t === 'toolsearch') return 'magnifier'
  if (t === 'agent') return 'ally'
  if (t === 'skill') return 'spellbook'
  if (t.includes('chrome') || t.includes('browser') || t.includes('webfetch') || t.includes('websearch')) return 'compass'
  if (t.includes('telegram')) return 'dove'
  if (t.includes('concat')) return 'clapper'
  if (t.includes('9093f562')) return 'microphone' // ElevenLabs
  if (t.includes('76389979') || t.includes('c693574b')) return 'oracle' // vidIQ, Metricool
  if (t.includes('composio')) return 'portal'
  return 'spark'
}
