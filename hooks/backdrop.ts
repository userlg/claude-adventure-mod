// The animated scene behind the hero, one per season. Each is particles that move plus pixel props,
// all CSS inside one transparent SVG, so it reads on a light theme and on a dark one.
// The pane shows it in a strip of its own under the header.

import { group, pixels, svg, type Palette } from './pixel'
import type { SeasonId } from './seasons'

export const SCENE_WIDTH = 120
export const SCENE_HEIGHT = 40

const PALETTE: Palette = {
  k: '#3a3346', K: '#5a5070', w: '#f7f7fb', i: '#9fc4e8', y: '#f4c542', Y: '#b8891c',
  o: '#f08a3c', O: '#c96a22', r: '#e0504a', R: '#9e2f38', p: '#e87fb0', v: '#9b6cf0',
  g: '#4caf50', G: '#2a7a36', b: '#3a7bd5', B: '#27508c', c: '#7fd4ff', n: '#8b93a3',
  t: '#8a5a32', T: '#5f3b20', s: '#f2c79e', e: '#d9b27c',
}

// ---------- Props: one letter per pixel ----------

const PROPS = {
  tree: ['....y....', '....g....', '...ggg...', '..grggg..', '...gGg...', '..ggyggg.', '.gggGgbg.', '...ggg...', '.ggrgGgg.', 'gGgggyggg', '....t....', '...TtT...'],
  gift: ['.y.y.', 'rryrr', 'rryrr', 'yyyyy', 'rryrr'],
  snowman: ['..kk..', '.kkkk.', '.wkwk.', '.wwow.', '.rrrr.', 'wwwwww', 'wwkwww', '.wwww.'],
  star: ['...y...', '...y...', '.yyyyy.', 'yyywyyy', '.yyyyy.', '...y...', '...y...'],
  stable: [
    '.........TT.........', '......TTTttTTT......', '...TTTttttttttTTT...', 'TTTttttttttttttttTTT',
    '.T....bb....TT....T.', '.T...bssb...ss....T.', '.T...bbbb..tttt...T.', '.T...bbbb.yssyt...T.', '.T...bbbb.TTTTT...T.',
  ],
  king: ['.y.y.y.', '.yyyyy.', '..sss..', '..wsw..', '.MMwMM.', 'MMMyMMM', 'MMMMMMy', '.MMMMM.', '.k...k.'],
  camel: ['.........ee.', '.........ek.', '...ee....e..', '..eeee..ee..', '.eeeeeeeee..', 'eeeeeeeeee..', '.eeeeeeee...', '.e.e..e.e...', '.e.e..e.e...'],
  pumpkin: ['...G....', '..GG....', '.oOooOo.', 'ookookoo', 'oooooooo', 'okykykoo', '.oOooOo.'],
  grave: ['.nnnn.', 'nnnnnn', 'nnkknn', 'nkkkkn', 'nnkknn', 'nnnnnn', 'nnnnnn'],
  ghost: ['..www..', '.wwwww.', '.wkwkw.', '.wwwww.', '.wwwww.', '.wwwww.', '.w.w.w.'],
  moon: ['..yyy..', '.yyyyy.', 'yyy....', 'yy.....', 'yyy....', '.yyyyy.', '..yyy..'],
  candle: ['.y.', 'yoy', '.o.', 'www', 'wwv', 'www', 'www'],
  marigold: ['.ooo.', 'oyoyo', 'ooooo', '.ooo.', '..G..', '.GG..'],
  diya: ['...y...', '..yoy..', '...o...', 'r.....r', 'OOOOOOO', '.OoOoO.', '..OOO..'],
  lantern: ['..y..', '.RRR.', 'rryrr', 'ryyyr', 'rryrr', '.RRR.', '..y..'],
  egg: ['..p..', '.ppp.', 'wwwww', 'ppppp', 'ccccc', '.ppp.'],
  bunny: ['w...w.', 'wp.pw.', 'wp.pw.', '.www..', '.kwk..', '..p...', '.wwwww', '.wwwww', '.ww.ww'],
  flower: ['.p.p.', 'ppypp', '.p.p.', '..g..', '.gg..', '..g..'],
  tie: ['bBb', '.b.', 'bbb', 'BbB', 'bbb', '.b.'],
  mug: ['.n.n..', 'n.n...', 'bbbbb.', 'bwwwbb', 'bbbbb.', 'bbbbb.', '.bbb..'],
  bonfire: ['....y....', '...yoy...', '..yoooy..', '..orroo..', '.oorrroo.', '..orRro..', 'TT.rRr.TT', '..TTtTT..', 'tTT...TTt'],
  drum: ['wwwwwww', 'r.r.r.r', 'ryryryr', 'r.r.r.r', 'TTTTTTT'],
  flag: ['Tyyyyyyyy', 'Tyyyyyyyy', 'Tbbwbwbbb', 'Tbwbbbwbb', 'Trrrrrrrr', 'Trrrrrrrr', 'T........', 'T........', 'T........'],
  sword: ['..y..', '.www.', '.www.', '.www.', 'yyyyy', '..t..', '..y..'],
  screen: ['kkkkkkkkkk', 'kg.gg....k', 'k..ggg.g.k', 'kg.g.....k', 'kkkkkkkkkk', '....nn....', '..nnnnnn..'],
  pie: ['..ooooo..', '.oOoOoOo.', 'eeeeeeeee', '.eeeeeee.'],
  ship: ['.....w.....', '....www....', '...wwrww...', '..wwwrwww..', '.....t.....', '.....t.....', 'TtttttttttT', '.TttttttTT.', '..TTTTTTT..'],
  wave: ['..cc......cc....', '.cbbc....cbbc...', 'bbbbbbccbbbbbbcc', 'bbbbbbbbbbbbbbbb'],
  turkey: ['.r.o.y....', 'rroyyr....', 'oorryy.tt.', 'yorrortkto', '.yotttttr.', '..tttttt..', '...o..o...'],
  cuatro: ['......tt', '.....tt.', '....tt..', '.ttt....', 'tettt...', 'ttktt...', 'ttett...', '.ttt....'],
  mask: ['.vvv.....', 'vvvvvvvvv', 'vkkvvvkkv', 'vvvvvvvvv', '.vv...vv.'],
  jester: ['y.....y', 'rr...bb', '.rr.bb.', '..rbb..', '.yyyyy.'],
  rainbow: ['....rrrrrrrr....', '..rrooooooooorr.', '.rooyyyyyyyyoor.', 'royyggggggggyyor', 'royg........gyor'],
  menorah: ['y.y.y.y.y', 'w.w.wyw.w', 'e.e.ewe.e', 'e.e.eee.e', 'eeeeeeeee', '....e....', '..eeeee..'],
  kinara: ['y.y.y.y', 'r.r.k.g', 'r.r.k.g', 'TTTTTTT', '..TTT..'],
  crescent: ['..yyy..', '.yy....', 'yy.....', 'yy..y..', 'yy.....', '.yy....', '..yyy..'],
  glass: ['c...c', 'cyyyc', 'cyyyc', '.cyc.', '..c..', '..c..', '.ccc.'],
  bottle: ['..y..', '..y..', '..G..', '.GGG.', '.GGG.', '.GwG.', '.GwG.', '.GGG.'],
  anvil: ['nnnnnnnnn.', '.nnnnnnn..', '...nnn....', '...nnn....', '..nnnnn...', '.kkkkkkk..'],
  galaxy: ['...w.......', '..www......', '.wwnww.....', 'nnnnnnnn...', '.rr..rr....', '..o..o.....'],
  earth: ['..bbbbb..', '.bggbbbb.', 'bgggbbggb', 'bbggbbggb', 'bbbgbbbgb', '.bbggbbb.', '..bbbbb..'],
  grass: ['g...g..g....g...', 'gg.gg.gg..g.gg.g', 'GGGGGGGGGGGGGGGG'],
  sun: ['y..y..y', '.......', '..yyy..', 'y.yoy.y', '..yyy..', '.......', 'y..y..y'],
}

type Prop = keyof typeof PROPS

/** A grey rim one pixel around a prop, so its white parts also show on a light theme. */
function rim(map: readonly string[], x: number, y: number): string {
  const grey = Object.fromEntries(Object.keys(PALETTE).map(letter => [letter, '#6f7a8a']))
  return [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([dx, dy]) => pixels(map, grey, x + dx!, y + dy!)).join('')
}

const WHITE_PROPS = new Set<string>(['snowman', 'ghost', 'bunny', 'ship', 'candle'])

/** A prop at (x, y). `opacity` and `motion` dress it; `colors` overrides the palette. */
function prop(name: Prop, x: number, y: number, o: { opacity?: number; motion?: string; colors?: Palette } = {}): string {
  const edge = WHITE_PROPS.has(name) ? rim(PROPS[name], x, y) : ''
  const drawn = edge + pixels(PROPS[name], o.colors ? { ...PALETTE, ...o.colors } : PALETTE, x, y)
  const moving = o.motion ? group(o.motion, drawn) : drawn
  return `<g opacity="${o.opacity ?? 0.85}">${moving}</g>`
}

/** A prop repeated along the ground. */
const ground = (name: Prop, width: number, y: number, opacity: number) =>
  Array.from({ length: Math.ceil(SCENE_WIDTH / width) }, (_, i) => prop(name, i * width, y, { opacity })).join('')

// ---------- Particles ----------

type Motion = 'fall' | 'rise' | 'drift' | 'twinkle'

type Particles = { height?: number; count: number; colors: string[]; motion: Motion; shape?: string[]; seconds?: number; opacity?: number; seed?: number }

/** Scattered at fixed random spots (same sky every time), so a still frame also looks right. */
function particles({ count, colors, motion, shape, seconds = 5, opacity = 0.65, seed = 11, height = SCENE_HEIGHT - 4 }: Particles): string {
  let state = seed
  const random = () => (state = (state * 9301 + 49297) % 233280) / 233280
  let out = ''
  for (let i = 0; i < count; i++) {
    const x = Math.floor(random() * (SCENE_WIDTH - 3))
    const y = Math.floor(random() * height)
    const color = colors[i % colors.length]!
    const duration = seconds * (0.7 + random() * 0.6)
    const delay = -(random() * duration)
    const drawn = shape
      ? pixels(shape, { x: color }, x, y)
      : `<rect x="${x}" y="${y}" width="1" height="1" fill="${color}"/>`
    out += `<g class="${motion}" style="animation-duration:${duration.toFixed(2)}s;animation-delay:${delay.toFixed(2)}s">${drawn}</g>`
  }
  return `<g opacity="${opacity}">${out}</g>`
}

/** A firework: a ring of sparks that bursts from (x, y) and fades. */
function firework(x: number, y: number, color: string, delay: number): string {
  const sparks = [[0, -4], [3, -3], [4, 0], [3, 3], [0, 4], [-3, 3], [-4, 0], [-3, -3], [0, -2], [2, 0], [0, 2], [-2, 0]]
    .map(([dx, dy]) => `<rect x="${x + dx!}" y="${y + dy!}" width="1" height="1" fill="${color}"/>`)
    .join('')
  return `<g class="burst" style="animation-delay:${delay}s">${sparks}</g>`
}

const CSS =
  'g{transform-box:fill-box;transform-origin:center}' +
  `.fall{animation:fall linear infinite}@keyframes fall{from{transform:translateY(-${SCENE_HEIGHT}px)}to{transform:translateY(${SCENE_HEIGHT}px)}}` +
  `.rise{animation:rise linear infinite}@keyframes rise{from{transform:translateY(12px);opacity:1}to{transform:translateY(-${SCENE_HEIGHT}px);opacity:0}}` +
  `.drift{animation:drift linear infinite}@keyframes drift{from{transform:translateX(-${SCENE_WIDTH}px)}to{transform:translateX(${SCENE_WIDTH}px)}}` +
  '.twinkle{animation:twinkle steps(2) infinite}@keyframes twinkle{50%{opacity:.1}}' +
  '.burst{animation:burst 1.8s ease-out infinite}@keyframes burst{0%{transform:scale(.1);opacity:0}15%{opacity:1}70%{transform:scale(1.2);opacity:.8}100%{transform:scale(1.5);opacity:0}}' +
  '.bob{animation:bob 1s steps(1) infinite}@keyframes bob{50%{transform:translateY(-1px)}}' +
  '.sway{animation:sway 2.4s steps(1) infinite}@keyframes sway{50%{transform:translateX(1px)}}' +
  '.flick{animation:flick .5s steps(2) infinite}@keyframes flick{50%{opacity:.7}}' +
  '.walk{animation:walk 14s ease-in-out infinite alternate}@keyframes walk{from{transform:translateX(6px)}to{transform:translateX(-8px)}}' +
  '.float{animation:float 3s ease-in-out infinite}@keyframes float{50%{transform:translateY(-3px)}}'

// ---------- Scenes ----------

const FLAKE = ['.x.', 'xxx', '.x.']
const HEART = ['x.x', 'xxx', '.x.']
const BAT = ['x.....x', 'xx.x.xx', '.xxxxx.', '..x.x..']
const PETAL = ['xx', '.x']
const LEAF = ['.x', 'xx', 'x.']
const CLOVER = ['.x.', 'xxx', '.x.', '..x']
const NOTE = ['.xx', '.x.', 'xx.', 'xx.']
const ZERO = ['xxx', 'x.x', 'x.x', 'xxx']
const ONE = ['.x.', 'xx.', '.x.', 'xxx']
const PI = ['xxxx', '.x.x', '.x.x']

const snow = () =>
  particles({ count: 26, colors: ['#9fc4e8', '#c9ddf2'], motion: 'fall', seconds: 6 }) +
  particles({ count: 7, colors: ['#9fc4e8'], motion: 'fall', shape: FLAKE, seconds: 9, seed: 5 })

const petals = (colors: string[], shape = PETAL, count = 16) => particles({ count, colors, motion: 'fall', shape, seconds: 8 })
const stars = (colors: string[], count = 20) => particles({ count, colors, motion: 'twinkle', seconds: 2 })
const sparks = (colors: string[], count = 18) => particles({ count, colors, motion: 'rise', seconds: 4 })

const SCENES: Record<SeasonId, () => string> = {
  'new-year': () =>
    firework(62, 9, '#f4c542', 0) + firework(92, 15, '#e87fb0', -0.6) + firework(109, 8, '#3a7bd5', -1.2) + firework(40, 7, '#4caf50', -0.9) +
    firework(76, 22, '#e0504a', -1.5) + firework(16, 6, '#9b6cf0', -0.3) +
    particles({ count: 22, colors: ['#f4c542', '#e0504a', '#4caf50', '#3a7bd5', '#e87fb0'], motion: 'fall', shape: ['xx'], seconds: 6 }) +
    prop('bottle', 112, 32) + prop('glass', 100, 33, { motion: 'sway' }) + prop('glass', 93, 33, { motion: 'bob' }),
  epiphany: () =>
    stars(['#f4c542', '#c9ddf2'], 16) + prop('star', 98, 1, { motion: 'twinkle-slow flick' }) +
    prop('stable', 97, 31) +
    `<g class="walk">${prop('camel', 36, 30)}${prop('king', 50, 31, { motion: 'bob', colors: { M: '#e0504a' } })}${prop('camel', 58, 30)}${prop('king', 72, 31, { motion: 'bob', colors: { M: '#9b6cf0' } })}${prop('king', 81, 31, { motion: 'bob', colors: { M: '#3a7bd5' } })}</g>`,
  'lunar-new-year': () =>
    prop('lantern', 70, 2, { motion: 'sway' }) + prop('lantern', 90, 6, { motion: 'float' }) + prop('lantern', 108, 1, { motion: 'sway' }) +
    sparks(['#f4c542', '#e0504a'], 16) + prop('lantern', 100, 31),
  valentine: () => particles({ count: 16, colors: ['#e0504a', '#e87fb0'], motion: 'rise', shape: HEART, seconds: 7 }),
  carnival: () =>
    petals(['#f4c542', '#e0504a', '#4caf50', '#7fd4ff', '#9b6cf0'], ['xx'], 36) + prop('mask', 104, 33, { motion: 'bob' }) + prop('mask', 80, 34, { colors: { v: '#e87fb0' } }),
  'womens-day': () =>
    sparks(['#9b6cf0', '#c7a8ff']) + prop('flower', 106, 33, { colors: { p: '#9b6cf0' } }) + prop('flower', 96, 34, { colors: { p: '#c7a8ff' } }),
  'pi-day': () => particles({ count: 12, colors: ['#3a7bd5', '#9b6cf0'], motion: 'rise', shape: PI, seconds: 8 }) + prop('pie', 102, 35),
  'st-patrick': () => petals(['#4caf50', '#2a7a36'], CLOVER, 14) + prop('rainbow', 100, 0, { opacity: 0.5 }) + ground('grass', 16, 37, 0.7),
  'holy-week': () =>
    stars(['#c9ddf2'], 8) + petals(['#4caf50', '#8b93a3'], LEAF, 9) +
    `<g opacity=".45" transform="translate(0 6)"><ellipse cx="102" cy="40" rx="18" ry="9" fill="#5a5070"/><path d="M95 22h1v10h-1zM93 25h5v1h-5zM102 18h2v14h-2zM99 22h8v2h-8zM110 22h1v10h-1zM108 25h5v1h-5z" fill="#8a5a32"/></g>`,
  easter: () =>
    particles({ count: 12, colors: ['#e87fb0', '#f4c542', '#7fd4ff'], motion: 'fall', shape: PETAL, seconds: 9 }) +
    ground('grass', 16, 37, 0.8) + prop('bunny', 106, 30, { motion: 'bob' }) + prop('egg', 90, 33) +
    prop('egg', 78, 34, { colors: { p: '#f4c542', c: '#4caf50' } }) + prop('egg', 62, 34, { colors: { p: '#7fd4ff', c: '#9b6cf0' } }),
  eid: () =>
    stars(['#f4c542', '#c9ddf2'], 18) + prop('crescent', 104, 2) + prop('lantern', 76, 2, { motion: 'sway' }) +
    prop('lantern', 92, 7, { motion: 'sway' }) + prop('lantern', 108, 31, { motion: 'flick' }),
  pride: () =>
    petals(['#e0504a', '#f08a3c', '#f4c542', '#4caf50', '#3a7bd5', '#9b6cf0'], ['xx'], 30) + prop('rainbow', 100, 34),
  hanukkah: () => stars(['#c9ddf2', '#3a7bd5'], 16) + prop('menorah', 106, 32, { motion: 'flick' }),
  kwanzaa: () => sparks(['#e0504a', '#4caf50', '#f4c542'], 14) + prop('kinara', 108, 34, { motion: 'flick' }),
  'april-fools': () =>
    particles({ count: 14, colors: ['#e0504a', '#3a7bd5', '#f4c542'], motion: 'drift', shape: ['.x.', '..x', '.x.', '...', '.x.'], seconds: 12 }) +
    prop('jester', 106, 2, { motion: 'sway' }),
  'earth-day': () => petals(['#4caf50', '#2a7a36', '#8bbf59'], LEAF) + prop('earth', 106, 2, { motion: 'float' }) + ground('grass', 16, 37, 0.8),
  'labor-day': () => sparks(['#f4c542', '#f08a3c'], 22) + prop('anvil', 102, 34),
  'galaxy-day': () =>
    stars(['#c9ddf2', '#7fd4ff', '#f4c542'], 34) + `<g class="drift" style="animation-duration:11s">${prop('galaxy', 60, 3)}</g>` +
    prop('sword', 108, 30, { motion: 'flick', colors: { w: '#7fd4ff' } }),
  'mothers-day': () =>
    petals(['#e87fb0', '#f4a8c8']) + ground('grass', 16, 37, 0.7) + prop('flower', 108, 32, { motion: 'sway' }) +
    prop('flower', 96, 33, { colors: { p: '#e0504a' } }) + prop('flower', 84, 32, { motion: 'sway', colors: { p: '#9b6cf0' } }),
  'fathers-day': () => stars(['#f4c542', '#7fd4ff'], 16) + prop('tie', 110, 34) + prop('mug', 96, 33, { motion: 'bob' }),
  'san-juan': () =>
    sparks(['#f4c542', '#f08a3c', '#e0504a'], 24) + prop('bonfire', 104, 31, { motion: 'flick' }) + prop('drum', 92, 35, { motion: 'bob' }) +
    particles({ count: 5, colors: ['#8b93a3'], motion: 'rise', shape: NOTE, seconds: 6, seed: 3 }),
  independence: () =>
    firework(70, 9, '#f4c542', 0) + firework(92, 12, '#3a7bd5', -0.6) + firework(52, 7, '#e0504a', -1.2) + prop('flag', 108, 30, { motion: 'sway' }),
  bolivar: () => stars(['#f4c542'], 22) + prop('flag', 108, 30, { motion: 'sway' }) + prop('sword', 98, 33),
  programmer: () =>
    particles({ count: 14, colors: ['#3fa34d'], motion: 'fall', shape: ZERO, seconds: 7, opacity: 0.45 }) +
    particles({ count: 12, colors: ['#4caf50'], motion: 'fall', shape: ONE, seconds: 5, opacity: 0.45, seed: 29 }) +
    prop('screen', 106, 32),
  'ocean-voyage': () =>
    `<g class="walk">${prop('ship', 92, 27, { motion: 'bob' })}</g>` +
    `<g class="sway">${ground('wave', 16, 36, 0.8)}</g>` + stars(['#c9ddf2'], 7),
  diwali: () =>
    stars(['#f4c542', '#f08a3c'], 16) + firework(96, 9, '#f4c542', 0) + firework(66, 7, '#e87fb0', -0.9) +
    prop('diya', 108, 33, { motion: 'flick' }) + prop('diya', 90, 33, { motion: 'flick' }) + prop('diya', 72, 33, { motion: 'flick' }),
  halloween: () =>
    `<ellipse class="float" cx="70" cy="39" rx="60" ry="4" fill="#9b6cf0" opacity=".18"/>` +
    prop('moon', 104, 2, { opacity: 0.8 }) +
    particles({ count: 6, colors: ['#5a5070', '#7a5ab0'], motion: 'drift', shape: BAT, seconds: 9, opacity: 0.85, height: 12 }) +
    prop('grave', 82, 33) + prop('ghost', 95, 32, { motion: 'float', opacity: 0.7 }) +
    prop('pumpkin', 108, 33, { motion: 'flick' }) + prop('pumpkin', 70, 34),
  'day-of-the-dead': () =>
    petals(['#f08a3c', '#f4c542']) + prop('candle', 112, 33, { motion: 'flick' }) + prop('candle', 92, 34, { motion: 'flick' }) +
    prop('marigold', 101, 34) + prop('marigold', 81, 34) + prop('candle', 72, 33, { motion: 'flick', colors: { v: '#e87fb0' } }),
  chinita: () =>
    prop('lantern', 74, 2, { motion: 'sway', colors: { r: '#f4c542', R: '#b8891c' } }) +
    prop('lantern', 106, 3, { motion: 'sway', colors: { r: '#3a7bd5', R: '#27508c' } }) +
    particles({ count: 9, colors: ['#f4c542', '#7fd4ff'], motion: 'rise', shape: NOTE, seconds: 6 }) + prop('cuatro', 108, 31, { motion: 'bob' }),
  thanksgiving: () => petals(['#f08a3c', '#c96a22', '#b8891c'], LEAF) + prop('turkey', 104, 33, { motion: 'bob' }) + prop('pumpkin', 88, 34),
  innocents: () =>
    particles({ count: 14, colors: ['#f4c542', '#e87fb0', '#7fd4ff'], motion: 'rise', shape: ['.x.', 'xxx', 'xxx', '.x.', '.x.'], seconds: 8 }) +
    prop('jester', 108, 34, { motion: 'bob' }),
  nativity: () =>
    snow() + prop('star', 102, 0, { motion: 'flick' }) + prop('stable', 88, 31) + prop('tree', 110, 29, { opacity: 0.7 }) + prop('gift', 80, 35),
  christmas: () =>
    snow() + prop('tree', 108, 28) + prop('gift', 101, 35) +
    prop('gift', 95, 35, { colors: { r: '#3a7bd5' } }) + prop('snowman', 80, 32, { motion: 'bob' }),
  spring: () => petals(['#e87fb0', '#f4a8c8'], PETAL, 11),
  summer: () => prop('sun', 110, 2, { opacity: 0.6, motion: 'flick' }) + sparks(['#f4c542'], 8),
  autumn: () => petals(['#f08a3c', '#c96a22', '#b8891c'], LEAF, 11),
  winter: () => particles({ count: 18, colors: ['#9fc4e8'], motion: 'fall', seconds: 7 }),
}

const CACHE = new Map<SeasonId, string>()

export function backdrop(season: SeasonId): string {
  let drawn = CACHE.get(season)
  if (!drawn) {
    drawn = svg(SCENE_WIDTH, SCENE_HEIGHT, CSS, SCENES[season]())
    CACHE.set(season, drawn)
  }
  return drawn
}
