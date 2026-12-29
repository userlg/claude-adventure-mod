// The hero in pixel art, for any class in heroes.ts. Gear grows every 20 levels and changes
// material each prestige; high prestiges add aura, halo, wings, particles and crown. Fatigue
// layers (sweat, tired eyes, drooping head, slower walk) and the victory/defeat/celebration
// poses come from the hero state machine. Every look is generated from these rules.

import { GEAR_COUNT, MAX_PRESTIGE, type Trophy } from './progression'
import type { Fatigue, HeroPose } from './hero-state'
import { HERO_CLASSES, type GearLayer, type GearPiece, type HeroClass, type HeroClassId, type Material } from './heroes'
import { dot, dots, group, pixels, svg, type Palette, type Point } from './pixel'

export type { Material }

export const HERO_WIDTH = 16
export const HERO_HEIGHT = 22
const BODY_X = 2 // the 12 x 16 body starts at column 2...
const BODY_Y = 5 // ...and row 5, leaving room above for halo, crown or a raised trophy

const BASE: Palette = {
  k: '#14141c', // outline
  h: '#6b4423', // hair
  s: '#f2c79e', // skin
  e: '#14141c', // eyes
  t: '#3fa34d', // top (the adventurer's green hoodie)
  T: '#2a7a36', // top shade
  d: '#7a4b2a', // belt
  j: '#3a5a8c', // legs
  b: '#4a3222', // boots
  w: '#ffffff',
  y: '#f4c542', // gold
  Y: '#b8891c',
  r: '#d04848', // red
  g: '#4caf50', // sprout green
  c: '#7fd4ff', // sweat / rain / crystal
  n: '#8b93a3', // cloud grey
  u: '#d9a882', // tired under-eyes
}

// ---------- Materials: one per prestige ----------

function hslToHex(h: number, s: number, l: number): string {
  const sat = s / 100
  const light = l / 100
  const a = sat * Math.min(light, 1 - light)
  const channel = (n: number) => {
    const k = (n + h / 30) % 12
    return light - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))
  }
  return '#' + [channel(0), channel(8), channel(4)].map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('')
}

function mixHex(a: string, b: string, t: number): string {
  const parse = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))
  const [x, y] = [parse(a), parse(b)]
  return '#' + x.map((v, i) => Math.round(v + ((y[i] ?? v) - v) * t).toString(16).padStart(2, '0')).join('')
}

const STEEL: Material = { M: '#c9d1dc', N: '#6f7a8a' }

/** Steel at prestige 0, legendary gold at 50 and, in between, a distinct hue per prestige. */
export function material(prestige: number): Material {
  if (prestige <= 0) return STEEL
  if (prestige >= MAX_PRESTIGE) return { M: '#ffd75e', N: '#b8891c' }
  const hue = Math.round((prestige * 137.508 + 20) % 360) // golden angle: neighbours look clearly different
  return { M: hslToHex(hue, 75, 66), N: hslToHex(hue, 60, 36) }
}

export type Appearance = { prestige: number; evolution: number; heroClass: HeroClassId }

/**
 * A gear piece's material: the current prestige's once earned in this run, the previous
 * prestige's when carried over, or none (not earned yet). Wood, straw, cloth and gold keep
 * their own look: steel shows their natural colors, and a prestige tints only their light
 * tone halfway, so a straw hat never turns grey and its handle stays wood.
 */
function pieceMaterial(slot: number, piece: GearPiece, a: Appearance): Material | null {
  let m: Material | null = null
  if (a.evolution >= slot) m = material(a.prestige)
  else if (a.prestige >= 1) m = material(a.prestige - 1)
  if (!m || !piece.base) return m
  if (m === STEEL) return piece.base
  return { M: mixHex(piece.base.M, m.M, 0.5), N: piece.base.N }
}

// ---------- Maps (coordinates on the 16 x 22 canvas) ----------

// Head (rows 0-6) and torso (rows 7-11) are split so the head can droop when tired.
const HOOD_HEAD = ['....kkkk....', '...kttttk...', '..kttttttk..', '..kthhhhtk..', '..ktessetk..', '..ktsssstk..', '...ktsstk...']
const HAIR_HEAD = ['....kkkk....', '...khhhhk...', '..khhhhhhk..', '..khhsshhk..', '..khessehk..', '..kssssssk..', '...kssssk...']
const BEARD = ['', '', '', '', '', '...hhsshh...', '...khhhhk...', '.....hh.....']
const TORSO = ['', '', '', '', '', '', '', '..kTttttTk..', '.kTttttttTk.', '.kTttttttTk.', '..kttttttk..', '..kddddddk..']
const EYES_CLOSED = ['', '', '', '', '....s..s....']
// Happy closed eyes for a victory: each eye bends down and out like a small arc, with a blush below.
const EYES_HAPPY = ['', '', '', '', '....e..e....', '...ep..pe...']
const BLUSH = '#e8847a'
const STANDING = ['..kjjkkjjk..', '..kjk..kjk..', '..kbk..kbk..', '.kbbk..kbbk.']
const STEP_A = ['..kjjkkjjk..', '.kjjk...kjk.', '.kbk....kbk.', 'kbbk....kbbk']
const STEP_B = ['...kjjjjk...', '...kjjjk....', '...kbbk.....', '...kbbbk....']

const CROWN = ['y.yy.y', 'yYyyYy'] // (5, 3), prestige 40+
const HALO = ['.AAAA.', 'A....A'] // (5, 1), prestige 10+
const WING_LEFT = ['..W', '.WW', 'WWW', 'WWA', 'WA.', 'A..'] // (0, 8), prestige 20+
const WING_RIGHT = ['W..', 'WW.', 'WWW', 'AWW', '.AW', '..A'] // (13, 8)
const MEDAL_TROPHY = ['.r..r.', '..rr..', '.yyyy.', '.yMMy.']

// Arms raised in a cheering V, outlined and outside the head, drawn under the torso so the
// shoulders cover their ends. LEFT_ARM_UP sits at (0, 3); the right arm is its mirror at (11, 3).
const LEFT_ARM_UP = ['.kk..', 'kssk.', 'kssk.', 'kTtk.', 'kTtk.', 'kTtk.', '.kTtk', '.kTtk', '..kTt', '..kT.']
const RIGHT_ARM_UP = LEFT_ARM_UP.map(row => [...row].reverse().join(''))
const RAYS: Point[] = [[4, 0], [11, 0], [3, 2], [12, 2]]
const PARTICLES: [number, number, string][] = [[1, 19, 'd1'], [14, 17, 'd2'], [2, 11, 'd3'], [13, 10, '']]
const SWEAT_DROPS: [number, number, string][] = [[4, 8, ''], [11, 9, 'd2'], [12, 7, 'd1']]
const UNDER_EYES: Point[] = [[6, 10], [9, 10]]
const PANT_PUFFS: Point[] = [[13, 10], [14, 9]]
const RAIN_CLOUD = ['.nnnn.', 'nnnnnn', '.nnnn.'] // (5, 0), defeat
const RAIN_DROPS: [number, number, string][] = [[6, 3, ''], [8, 3, 'd1'], [10, 3, 'd2']]

/** Each class's ambient touch: [x, y, color, animation class]. */
const AMBIENTS: Record<HeroClass['ambient'], [number, number, string, string][]> = {
  none: [],
  dust: [[5, 21, '#a08868', 'du'], [11, 21, '#a08868', 'du d2']], // explorer: dust from the trail
  glint: [[12, 12, '#ffffff', 'gt'], [3, 13, '#ffffff', 'gt d2']], // knight: polished metal glints
  leaf: [[14, 5, '#6bbf59', 'lv'], [1, 8, '#c9a13b', 'lv d2']], // farmer: a falling leaf and seed
  sparkle: [[3, 6, '#ffd75e', 'tw'], [13, 4, '#ffd75e', 'tw d2'], [14, 10, '#ffffff', 'tw d1']], // king: royal sparkle
  arcane: [[2, 18, '#9b6cf0', 'pt'], [14, 16, '#7fd4ff', 'pt d2'], [1, 12, '#c7a8ff', 'pt d1']], // mage: rising motes
}

/** Walk step length per fatigue level, in seconds: the exhausted hero drags the feet. */
const STEP_SECONDS: Record<Fatigue, number> = { 0: 0.5, 1: 0.5, 2: 0.65, 3: 0.85, 4: 1.2 }

function css(fatigue: Fatigue): string {
  const step = STEP_SECONDS[fatigue]
  const sweat = fatigue >= 3 ? 0.9 : 1.4
  return (
    'g{transform-box:fill-box}' +
    // idle: breathes and blinks
    '.br{animation:br 1.6s steps(1) infinite}@keyframes br{50%{transform:translateY(1px)}}' +
    '.bl{opacity:0;animation:bl 3.2s steps(1) infinite}@keyframes bl{92%{opacity:1}97%{opacity:0}}' +
    // walk: bob, alternating steps, waving cape (slower when tired)
    `.bo{animation:bo ${step / 2}s steps(1) infinite}@keyframes bo{50%{transform:translateY(-1px)}}` +
    `.sa{animation:sa ${step}s steps(1) infinite}@keyframes sa{50%{opacity:0}}` +
    `.sb{opacity:0;animation:sb ${step}s steps(1) infinite}@keyframes sb{50%{opacity:1}}` +
    `.cw{animation:cw ${step}s steps(1) infinite}@keyframes cw{50%{transform:translateX(-1px)}}` +
    // fatigue: drooping head, falling sweat, panting puffs
    '.dr{transform:translateY(1px)}' +
    `.sw{animation:sw ${sweat}s linear infinite}@keyframes sw{to{transform:translateY(3px);opacity:0}}` +
    '.pf{animation:pf .7s steps(1) infinite}@keyframes pf{50%{opacity:0}}' +
    // celebrate / victory: crouch (anticipation), stretch into a jump, land; the sprite glows on start
    '.jp{transform-origin:50% 100%;animation:jp .9s ease-out infinite}' +
    '@keyframes jp{0%{transform:scale(1.08,.88)}25%{transform:translateY(-2px) scale(.94,1.08)}50%,100%{transform:none}}' +
    '.ry{animation:ry .4s steps(1) infinite}@keyframes ry{50%{opacity:0}}' +
    '.fl{animation:fl .45s ease-out 1}@keyframes fl{0%{filter:brightness(1.8)}100%{filter:none}}' +
    // defeat: slow sway under a raincloud
    '.sy{animation:sy 1.4s steps(1) infinite}@keyframes sy{50%{transform:translateX(1px)}}' +
    '.rn{animation:rn .8s linear infinite}@keyframes rn{to{transform:translateY(4px);opacity:0}}' +
    // prestige: pulsing aura, halo, wings, rising particles, rainbow at 50
    '.au{animation:au 1.6s ease-in-out infinite}@keyframes au{50%{opacity:.06}}' +
    '.ha{animation:ha 1.2s steps(2) infinite}@keyframes ha{50%{opacity:.5}}' +
    '.wg{animation:wg .8s steps(1) infinite}@keyframes wg{50%{transform:translateY(-1px)}}' +
    '.pt{animation:pt 1.8s linear infinite}@keyframes pt{to{transform:translateY(-6px);opacity:0}}' +
    '.d1{animation-delay:-.45s}.d2{animation-delay:-.9s}.d3{animation-delay:-1.35s}' +
    '.rb{animation:rb 2.4s linear infinite}@keyframes rb{to{filter:hue-rotate(360deg)}}' +
    // gear touches: lantern flicker, crystal glow, floating spellbook
    '.lf{animation:lf .5s steps(2) infinite}@keyframes lf{50%{opacity:.8}}' +
    '.gl{animation:gl 1.4s steps(3) infinite alternate}@keyframes gl{to{opacity:.75}}' +
    '.fb{animation:fb 1.2s steps(1) infinite}@keyframes fb{50%{transform:translateY(-1px)}}' +
    // class ambients: dust, glint, falling leaf, twinkle
    '.du{opacity:0;animation:du .5s steps(1) infinite}@keyframes du{50%{opacity:.7}}' +
    '.gt{opacity:0;animation:gt 2.4s steps(1) infinite}@keyframes gt{90%{opacity:1}96%{opacity:0}}' +
    '.lv{animation:lv 4s linear infinite}@keyframes lv{0%{transform:none;opacity:1}100%{transform:translate(-3px,12px);opacity:0}}' +
    '.tw{animation:tw 1.6s steps(2) infinite}@keyframes tw{50%{opacity:0}}'
  )
}

const drops = (list: [number, number, string][], color: string, cls: string) =>
  list.map(([x, y, delay]) => dot(x, y, color, `${cls}${delay ? ' ' + delay : ''}`)).join('')

export type HeroOptions = { pose: HeroPose; fatigue: Fatigue; trophy?: Trophy }

const CACHE = new Map<string, string>()
const CACHE_LIMIT = 96

/** The hero SVG for an appearance and state; cached because the pane asks for the same few often. */
export function hero(a: Appearance, options: HeroOptions): string {
  const key = `${a.heroClass}:${a.prestige}:${a.evolution}:${options.pose}:${options.fatigue}:${options.trophy ?? ''}`
  const cached = CACHE.get(key)
  if (cached) return cached
  const result = drawHero(a, options)
  if (CACHE.size >= CACHE_LIMIT) CACHE.delete(CACHE.keys().next().value!)
  CACHE.set(key, result)
  return result
}

/** The worn gear of a class, as drawable parts grouped by layer. */
function wornGear(cls: HeroClass, a: Appearance, palette: Palette) {
  const layers: Record<GearLayer, string> = { back: '', body: '', head: '', right: '', left: '' }
  const clothes: Palette = {}
  let hat: GearPiece['hat']
  for (let slot = 1; slot <= GEAR_COUNT; slot++) {
    const piece = cls.gear[slot - 1]!
    const m = pieceMaterial(slot, piece, a)
    if (!m) continue
    const colors = { ...palette, M: m.M, N: m.N }
    for (const part of piece.parts) {
      const drawn = pixels(part.map, colors, part.x, part.y)
      layers[part.layer] += part.className ? group(part.className, drawn) : drawn
    }
    if (piece.recolor?.b) clothes.b = m[piece.recolor.b]
    if (piece.recolor?.j) clothes.j = m[piece.recolor.j]
    if (piece.hat && hat !== 'tall') hat = piece.hat
  }
  return { layers, clothes, hat }
}

function drawHero(a: Appearance, { pose, fatigue, trophy }: HeroOptions): string {
  const cls = HERO_CLASSES[a.heroClass]
  const palette: Palette = { ...BASE, ...cls.palette }
  const gear = wornGear(cls, a, palette)
  const skin: Palette = { ...palette, ...gear.clothes }
  const glow = a.prestige >= 1 ? material(a.prestige) : null
  const rightHeld = gear.layers.right !== ''
  const leftHeld = gear.layers.left !== ''
  const armsUp = pose === 'celebrate' || pose === 'victory'
  const droop = pose === 'defeat' || (pose === 'walk' && fatigue >= 3)

  // Behind the body: shadow, aura, wings and back gear (capes wave while walking).
  let back = '<ellipse cx="8" cy="21.3" rx="4.5" ry=".7" fill="#000" opacity=".35"/>'
  if (glow) {
    const aura = `<ellipse class="au" cx="8" cy="13" rx="7.6" ry="8.6" fill="${glow.M}" opacity=".18"/>`
    back += a.prestige >= MAX_PRESTIGE ? group('rb', aura) : aura
  }
  if (glow && a.prestige >= 20) {
    const wings: Palette = { W: '#eef2ff', A: glow.M }
    back += group('wg', pixels(WING_LEFT, wings, 0, 8) + pixels(WING_RIGHT, wings, 13, 8))
  }
  back += pose === 'walk' ? group('cw', gear.layers.back) : gear.layers.back

  // Head, headwear and what floats above it (droops as one piece).
  let head = pixels(cls.head === 'hood' ? HOOD_HEAD : HAIR_HEAD, skin, BODY_X, BODY_Y)
  if (cls.beard) head += pixels(BEARD, skin, BODY_X, BODY_Y)
  if (pose === 'victory') head += pixels(EYES_HAPPY, { ...skin, p: BLUSH }, BODY_X, BODY_Y)
  else if (pose === 'defeat') head += pixels(EYES_CLOSED, skin, BODY_X, BODY_Y)
  else if (pose !== 'celebrate') head += group('bl', pixels(EYES_CLOSED, skin, BODY_X, BODY_Y))
  if (pose === 'walk' && fatigue >= 2) head += dots(UNDER_EYES, BASE.u!)
  head += gear.layers.head
  if (a.prestige >= 40 && !gear.hat) head += pixels(CROWN, BASE, 5, 3)
  if (glow && a.prestige >= 10 && gear.hat !== 'tall' && !armsUp && pose !== 'defeat') head += group('ha', pixels(HALO, { A: glow.M }, 5, 1))

  const body = pixels(TORSO, skin, BODY_X, BODY_Y) + gear.layers.body
  const held = gear.layers.right + gear.layers.left
  const legs = (map: string[]) => pixels(map, skin, BODY_X, BODY_Y + 12)
  const headGroup = droop ? group('dr', head) : head
  const ambient = pose === 'idle' || pose === 'walk'
    ? AMBIENTS[cls.ambient].filter(([, , , c]) => c !== 'du' || pose === 'walk').map(([x, y, color, c]) => dot(x, y, color, c)).join('')
    : ''

  let scene: string
  if (armsUp) {
    // Held items are put away while both hands are up.
    const piece = trophy && trophy !== 'medal' ? cls.gear[Number(trophy.slice(4)) - 1] : undefined
    const trophyMap = trophy === 'medal' ? MEDAL_TROPHY : piece?.trophy
    const raisedMaterial = piece ? (pieceMaterial(Number(trophy!.slice(4)), piece, { ...a, evolution: GEAR_COUNT }) ?? material(a.prestige)) : material(a.prestige)
    const raised = trophyMap ? pixels(trophyMap, { ...palette, ...raisedMaterial }, 5, 0) : ''
    const arms = pixels(LEFT_ARM_UP, skin, 0, 3) + pixels(RIGHT_ARM_UP, skin, 11, 3)
    const jumper = back + arms + body + legs(STANDING) + headGroup + raised + group('ry', dots(RAYS, BASE.w!))
    scene = group('fl', group('jp', jumper))
  } else if (pose === 'defeat') {
    const limpHands: Point[] = [[12, 16], ...(leftHeld ? [] : [[3, 16] as Point])]
    scene =
      group('sy', back + body + held + legs(STANDING) + dots(limpHands, skin.s!) + headGroup) +
      pixels(RAIN_CLOUD, BASE, 5, 0) + drops(RAIN_DROPS, BASE.c!, 'rn')
  } else if (pose === 'walk') {
    // The hand that holds something does not swing.
    const handsA: Point[] = [rightHeld ? [12, 15] : [12, 14], ...(leftHeld ? [] : [[3, 15] as Point])]
    const handsB: Point[] = [[12, 15], ...(leftHeld ? [] : [[3, 14] as Point])]
    let effort = ''
    if (fatigue >= 1) effort += drops(SWEAT_DROPS.slice(0, fatigue >= 2 ? 3 : 1), BASE.c!, 'sw')
    if (fatigue >= 3) effort += group('pf', dots(PANT_PUFFS, BASE.w!))
    scene = group(
      'bo',
      back + body + held + headGroup +
        group('sa', legs(STEP_A) + dots(handsA, skin.s!)) +
        group('sb', legs(STEP_B) + dots(handsB, skin.s!)) +
        effort,
    ) + ambient
  } else {
    const hands: Point[] = [[12, 15], ...(leftHeld ? [] : [[3, 15] as Point])]
    scene = group('br', back + body + legs(STANDING) + held + dots(hands, skin.s!) + headGroup) + ambient
  }

  let particles = ''
  if (glow && a.prestige >= 30) {
    particles = PARTICLES.map(([x, y, delay]) => dot(x, y, glow.M, `pt${delay ? ' ' + delay : ''}`)).join('')
    if (a.prestige >= MAX_PRESTIGE) particles = group('rb', particles)
  }
  return svg(HERO_WIDTH, HERO_HEIGHT, css(fatigue), scene + particles)
}

// ---------- Confetti ----------

function drawConfetti(dense: boolean): string {
  const colors = ['#f4c542', '#e0504a', '#3fa34d', '#5fd3e6', '#9b6cf0', '#f08a3c', '#ffffff']
  let seed = 7
  const random = () => (seed = (seed * 9301 + 49297) % 233280) / 233280 // fixed seed: same confetti every time
  let style =
    'rect{transform-box:fill-box;transform-origin:center}' +
    '@keyframes f{from{transform:translateY(-6px) rotate(0)}to{transform:translateY(46px) rotate(540deg)}}'
  let pieces = ''
  const count = dense ? 90 : 50
  for (let i = 0; i < count; i++) {
    const duration = 1.4 + random() * 1.4
    style += `.q${i}{animation:f ${duration.toFixed(2)}s linear ${(-random() * duration).toFixed(2)}s infinite}`
    const color = colors[Math.floor(random() * colors.length)]!
    pieces += `<rect class="q${i}" x="${(random() * 118).toFixed(1)}" y="0" width="${1 + Math.round(random())}" height="2" fill="${color}"/>`
  }
  return svg(120, 40, style, pieces)
}

const CONFETTI = { light: drawConfetti(false), dense: drawConfetti(true) }

/** Confetti that keeps falling during a celebration; denser for a prestige. */
export const confetti = (dense: boolean) => (dense ? CONFETTI.dense : CONFETTI.light)
