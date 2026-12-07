// The hero classes. Each one is data only: palette, head style, four gear pieces (levels 20, 40,
// 60, 80), rank titles and an ambient touch. hero.ts draws any of them with the same rules, so
// levels, fatigue, prestige materials, poses and sounds work the same for every class.
// Designs reviewed with Codex and Gemini (agy); all original.

import type { HeroClassId } from '../types'
import type { Palette } from './pixel'

export type { HeroClassId }

/** Light and dark tone of a material. */
export type Material = { M: string; N: string }

/**
 * Where a gear part is drawn: behind the body, on the torso, on the head, or held in a hand.
 * Right is the hero's weapon hand (viewer's right); left holds the off-hand item.
 */
export type GearLayer = 'back' | 'body' | 'head' | 'right' | 'left'

/** One pixel map of a piece, with its top-left corner on the 16 x 22 canvas. */
export type GearPart = { layer: GearLayer; map: readonly string[]; x: number; y: number; className?: string }

export type GearPiece = {
  name: string
  /** Toast on unlock. */
  unlocked: string
  /** Its natural look before prestige tints it (wood, straw, cloth, gold); steel when absent. */
  base?: Material
  parts: readonly GearPart[]
  /** Raised above the head in the item-get pose, drawn at (5, 0); 6 x 4. */
  trophy: readonly string[]
  /** Headwear: hides the prestige crown; a tall one also hides the halo. */
  hat?: 'low' | 'tall'
  /** Clothing the piece recolors: boots or legs take its dark (N) or light (M) tone. */
  recolor?: { b?: 'M' | 'N'; j?: 'M' | 'N' }
}

/** A small effect that gives each class its own feel while idle or walking. */
export type Ambient = 'none' | 'dust' | 'glint' | 'leaf' | 'sparkle' | 'arcane'

export type HeroClass = {
  id: HeroClassId
  name: string
  /** Rank titles by evolution, 0 to 4. */
  ranks: readonly [string, string, string, string, string]
  /** Overrides of the base palette: s skin, h hair, t top, T top shade, j legs, b boots. */
  palette: Palette
  head: 'hood' | 'hair'
  beard: boolean
  gear: readonly [GearPiece, GearPiece, GearPiece, GearPiece]
  ambient: Ambient
}

// ---------- Shared shapes ----------

const CAPE = [
  '..NNNNNNNN..',
  '.NNNNNNNNNN.',
  '.NNNNNNNNNN.',
  'NNNNNNNNNNNN',
  'NNNNNNNNNNNN',
  'NNNNNNNNNNNN',
  'NNNNNNNNNNNN',
  'MNNMNNNNMNNM',
]
const PAULDRONS: GearPart[] = [
  { layer: 'body', map: ['.MM', 'NN.'], x: 2, y: 12 },
  { layer: 'body', map: ['MM.', '.NN'], x: 11, y: 12 },
]
const BREASTPLATE: GearPart = { layer: 'body', map: ['NMMMMN', 'NMyyMN', '.NMMN.'], x: 5, y: 13 }

const GOLD: Material = { M: '#ffd75e', N: '#b8891c' }

// ---------- Classes ----------

const adventurer: HeroClass = {
  id: 'adventurer',
  name: 'Adventurer',
  ranks: ['Adventurer', 'Swordswoman', 'Guardian', 'Knight', 'Hero'],
  palette: {},
  head: 'hood',
  beard: false,
  ambient: 'none',
  gear: [
    {
      name: 'Sword',
      unlocked: 'Sword unlocked! Stronger than ever',
      parts: [{ layer: 'right', map: ['.M..', '.MN.', '.MN.', '.MN.', '.MN.', '.MN.', '.MN.', 'NNNN', '....', '.N..'], x: 11, y: 7 }, ...PAULDRONS],
      trophy: ['......', '.N....', 'dNMMMM', '.N....'],
    },
    {
      name: 'Shield',
      unlocked: 'Shield unlocked!',
      parts: [{ layer: 'left', map: ['NNNN', 'NMMN', 'NMyN', 'NMMN', '.NN.'], x: 0, y: 12 }],
      trophy: ['.NNNN.', '.NMMN.', '.NyyN.', '..NN..'],
    },
    {
      name: 'Armor',
      unlocked: 'Armor unlocked!',
      parts: [BREASTPLATE],
      trophy: ['NN..NN', 'NMMMMN', '.MyyM.', '.NMMN.'],
      recolor: { b: 'N' },
    },
    {
      name: "Hero's cape",
      unlocked: "Hero's cape unlocked!",
      base: { M: '#d04848', N: '#8e2a2a' },
      parts: [
        { layer: 'back', map: CAPE, x: 2, y: 12, className: 'cape' },
        { layer: 'head', map: ['NMyyMN'], x: 5, y: 7 },
      ],
      trophy: ['.NNNN.', 'NNNNNN', 'NNNNNN', 'NMNNMN'],
    },
  ],
}

const explorer: HeroClass = {
  id: 'explorer',
  name: 'Explorer',
  ranks: ['Wanderer', 'Scout', 'Pathfinder', 'Cartographer', 'Worldwalker'],
  palette: { s: '#f2c6a0', h: '#6b4226', t: '#c89b54', T: '#9a7238', j: '#5a4a3a', b: '#3e2b1d' },
  head: 'hair',
  beard: false,
  ambient: 'dust',
  gear: [
    {
      name: 'Pickaxe',
      unlocked: 'Pickaxe unlocked! No wall stops you now',
      base: { M: '#b7bfca', N: '#8b5a2b' },
      parts: [{ layer: 'right', map: ['MMMMM', 'M.N.M', '..N..', '..N..', '..N..', '..N..', '..N..', '..N..'], x: 10, y: 8 }],
      trophy: ['MMMMM.', 'M.N.M.', '..N...', '..N...'],
    },
    {
      name: 'Lantern',
      unlocked: 'Lantern unlocked! Light for the dark paths',
      base: { M: '#d9b36a', N: '#7a5a2a' },
      parts: [{ layer: 'left', map: ['.N.', 'NMN', 'NyN', 'NyN', 'NMN'], x: 1, y: 13, className: 'lf' }],
      trophy: ['..N...', '.NMN..', '.NyN..', '.NMN..'],
    },
    {
      name: 'Satchel',
      unlocked: 'Satchel unlocked! Maps and supplies on hand',
      base: { M: '#9a6a3a', N: '#5c3a1e' },
      parts: [{ layer: 'body', map: ['N.....', '.N....', '..N...', '...N..', '..MMMM', '..MyMM'], x: 5, y: 12 }],
      trophy: ['.NNNN.', 'NMMMMN', 'NMyyMN', 'NMMMMN'],
    },
    {
      name: 'Pith helmet',
      unlocked: 'Pith helmet unlocked! Ready for any horizon',
      base: { M: '#e4d3a8', N: '#b59a62' },
      parts: [{ layer: 'head', map: ['...MMMM...', '..MMMMMM..', 'NNNNNNNNNN'], x: 3, y: 3 }],
      trophy: ['..MM..', '.MMMM.', 'NNNNNN', '......'],
      hat: 'low',
    },
  ],
}

const cowboy: HeroClass = {
  id: 'cowboy',
  name: 'Cowboy',
  ranks: ['Greenhorn', 'Wrangler', 'Deputy', 'Sheriff', 'Frontier Legend'],
  palette: { s: '#e9b48e', h: '#5a3620', t: '#3f8f8a', T: '#2c6662', j: '#3f5f8f', b: '#5a3a22' },
  head: 'hair',
  beard: false,
  ambient: 'dust',
  gear: [
    {
      name: 'Lasso',
      unlocked: 'Lasso unlocked! Nothing gets away now',
      base: { M: '#d8b878', N: '#9a7440' },
      parts: [{ layer: 'right', map: ['.MMM.', 'M...M', 'M...M', '.MNM.', '..N..', '..N..'], x: 10, y: 10 }],
      trophy: ['.MMM..', 'M...M.', '.MNM..', '..N...'],
    },
    {
      name: 'Bandana',
      unlocked: 'Bandana unlocked! Ready for the dust',
      base: { M: '#d04848', N: '#8e2a2a' },
      parts: [{ layer: 'body', map: ['MMMMMM', '.MNNM.', '..MM..'], x: 5, y: 11 }],
      trophy: ['MMMMMM', '.MNNM.', '..MM..', '......'],
    },
    {
      name: 'Sheriff vest',
      unlocked: 'Sheriff vest unlocked! The law rides with you',
      base: { M: '#8a5a32', N: '#5e3a1e' },
      parts: [{ layer: 'body', map: ['N....N', 'NN..NN', 'NN.yNN', 'NN..NN'], x: 5, y: 13 }],
      trophy: ['NN..NN', 'N.yy.N', 'N.yy.N', 'NN..NN'],
      recolor: { b: 'N' },
    },
    {
      name: 'Cowboy hat',
      unlocked: 'Cowboy hat unlocked! A legend of the frontier',
      base: { M: '#a0703e', N: '#6b4626' },
      parts: [{ layer: 'head', map: ['....MMMM....', '...MMMMMM...', 'M..NNNNNN..M', 'MMMMMMMMMMMM'], x: 2, y: 3 }],
      trophy: ['..MM..', '.NNNN.', 'MMMMMM', '......'],
      hat: 'low',
    },
  ],
}

const knight: HeroClass = {
  id: 'knight',
  name: 'Knight',
  ranks: ['Page', 'Squire', 'Knight', 'Paladin', 'Champion'],
  palette: { s: '#f5d0b5', h: '#c9a24a', t: '#3a64c8', T: '#284a96', j: '#6f7a8a', b: '#2b303a' },
  head: 'hair',
  beard: false,
  ambient: 'glint',
  gear: [
    {
      name: 'Lance',
      unlocked: 'Lance unlocked! Charge!',
      parts: [{
        layer: 'right',
        map: ['.M..', '.MM.', '.Mrr', '.Mr.', '.N..', '.N..', '.N..', '.N..', '.N..', '.N..', '.N..', '.N..', 'NNN.', '.N..', '.N..'],
        x: 11, y: 2,
      }],
      trophy: ['.....M', '.rrMM.', 'NNM...', 'N.....'],
    },
    {
      name: 'Kite shield',
      unlocked: 'Kite shield unlocked! Bear the crest with honor',
      parts: [{ layer: 'left', map: ['NNNNN', 'NMrMN', 'NrrrN', 'NMrMN', '.NMN.', '..N..'], x: 0, y: 12 }],
      trophy: ['NNNNN.', 'NMrMN.', 'NrrrN.', '.NMN..'],
    },
    {
      name: 'Plate armor',
      unlocked: 'Plate armor unlocked! Iron from shoulder to boot',
      parts: [...PAULDRONS, BREASTPLATE],
      trophy: ['NN..NN', 'NMMMMN', '.MyyM.', '.NMMN.'],
      recolor: { b: 'N' },
    },
    {
      name: 'Plumed helm',
      unlocked: 'Plumed helm unlocked! A true champion',
      parts: [{
        layer: 'head',
        map: ['...rr...', '..rr....', '.NMMMMN.', 'NMMMMMMN', 'NMMMMMMN', 'NMMMMMMN', 'NkkkkkkN', 'NMMMMMMN'],
        x: 4, y: 3,
      }],
      trophy: ['..rr..', '.NMMN.', 'NMMMMN', 'NkkkkN'],
      hat: 'low',
    },
  ],
}

const farmer: HeroClass = {
  id: 'farmer',
  name: 'Farmer',
  ranks: ['Sprout', 'Tiller', 'Harvester', 'Harvestmaster', 'Earthkeeper'],
  palette: { s: '#e8b892', h: '#a66838', t: '#5c8a4d', T: '#3e6332', j: '#4b688a', b: '#4e3422' },
  head: 'hair',
  beard: true,
  ambient: 'leaf',
  gear: [
    {
      name: 'Pitchfork',
      unlocked: 'Pitchfork unlocked! The fields await',
      base: { M: '#b8c0cc', N: '#9c6b3b' },
      parts: [{ layer: 'right', map: ['M.M.M', 'M.M.M', 'MMMMM', '..N..', '..N..', '..N..', '..N..', '..N..', '..N..', '..N..', '..N..', '..N..', '..N..', '..N..'], x: 10, y: 4 }],
      trophy: ['M.M.M.', 'MMMMM.', '..N...', '..N...'],
    },
    {
      name: 'Harvest basket',
      unlocked: 'Harvest basket unlocked! A good season',
      base: { M: '#c49a5b', N: '#8a6230' },
      parts: [{ layer: 'left', map: ['.g.g.', 'NMMMN', 'MNMNM', 'NMMMN', '.NNN.'], x: 0, y: 13 }],
      trophy: ['.g.g..', 'NMMMN.', 'MNMNM.', '.NNN..'],
    },
    {
      name: 'Overalls',
      unlocked: 'Overalls unlocked! Built for hard work',
      base: { M: '#3e5c82', N: '#2c4361' },
      parts: [{ layer: 'body', map: ['N....N', 'NMMMMN', 'NyMMyN', 'NMMMMN'], x: 5, y: 12 }],
      trophy: ['N....N', 'NMMMMN', 'NyMMyN', 'NMMMMN'],
      recolor: { j: 'M' },
    },
    {
      name: 'Straw hat',
      unlocked: 'Straw hat unlocked! Lord of the harvest',
      base: { M: '#e3c26b', N: '#b8913a' },
      parts: [{ layer: 'head', map: ['....MMMM....', '...NrrrrN...', 'NMMMMMMMMMMN'], x: 2, y: 4 }],
      trophy: ['.MMMM.', 'NrrrrN', 'MMMMMM', '......'],
      hat: 'low',
    },
  ],
}

const king: HeroClass = {
  id: 'king',
  name: 'King',
  ranks: ['Heir', 'Duke', 'Regent', 'Sovereign', 'High King'],
  palette: { s: '#f4ceb0', h: '#c9c9d1', t: '#7e2a53', T: '#541835', j: '#3b2838', b: '#241822' },
  head: 'hair',
  beard: true,
  ambient: 'sparkle',
  gear: [
    {
      name: 'Scepter',
      unlocked: 'Scepter unlocked! Your word is law',
      base: GOLD,
      parts: [{ layer: 'right', map: ['.M..', 'MrM.', '.M..', '.N..', '.N..', '.N..', '.N..', '.N..', '.N..'], x: 11, y: 7 }],
      trophy: ['..M...', '.MrM..', '..M...', '..N...'],
    },
    {
      name: 'Royal orb',
      unlocked: 'Royal orb unlocked! The realm in your hand',
      base: { M: '#5fa8ff', N: '#2a5a9a' },
      parts: [{ layer: 'left', map: ['.y..', 'NMMN', 'MMMM', 'NMMN'], x: 0, y: 13 }],
      trophy: ['..y...', '.NMMN.', '.MMMM.', '.NMMN.'],
    },
    {
      name: 'Ermine mantle',
      unlocked: 'Ermine mantle unlocked! Robed in majesty',
      base: { M: '#9b2335', N: '#6a1525' },
      parts: [
        { layer: 'back', map: [...CAPE.slice(0, 7), 'wkwwkwwkwwkw'], x: 2, y: 12, className: 'cape' },
        { layer: 'body', map: ['wkwwwwkw'], x: 4, y: 12 },
      ],
      trophy: ['.NNNN.', 'NNNNNN', 'NNNNNN', 'wkwwkw'],
    },
    {
      name: 'Crown',
      unlocked: 'Crown unlocked! Long live the king',
      base: GOLD,
      parts: [{ layer: 'head', map: ['M.MM.M', 'MrMMrM'], x: 5, y: 3 }],
      trophy: ['......', 'M.MM.M', 'MrMMrM', '......'],
      hat: 'low',
    },
  ],
}

const mage: HeroClass = {
  id: 'mage',
  name: 'Mage',
  ranks: ['Apprentice', 'Adept', 'Arcanist', 'Archmage', 'Starcaller'],
  palette: { s: '#ead2c4', h: '#d9d6ec', t: '#3b3e7a', T: '#252754', j: '#2b2945', b: '#1b192e' },
  head: 'hood',
  beard: true,
  ambient: 'arcane',
  gear: [
    {
      name: 'Crystal staff',
      unlocked: 'Crystal staff unlocked! Magic flows',
      base: { M: '#9b6cf0', N: '#6b4423' },
      parts: [{ layer: 'right', map: ['.MM.', 'McwM', '.MM.', '..N.', '..N.', '..N.', '..N.', '..N.', '..N.', '..N.', '..N.', '..N.', '..N.'], x: 10, y: 4, className: 'gl' }],
      trophy: ['.MM...', 'McwM..', '.MM...', '..N...'],
    },
    {
      name: 'Spellbook',
      unlocked: 'Spellbook unlocked! Ancient words awaken',
      base: { M: '#c0392b', N: '#7a1f17' },
      parts: [{ layer: 'left', map: ['MMMM', 'MwwM', 'MwwM', 'NNNN'], x: 0, y: 12, className: 'fb' }],
      trophy: ['.MMMM.', '.MwwM.', '.MwwM.', '.NNNN.'],
    },
    {
      name: 'Starry mantle',
      unlocked: 'Starry mantle unlocked! Woven from the night sky',
      base: { M: '#3a4fb0', N: '#1e2a6a' },
      parts: [{
        layer: 'back',
        map: ['..NNNNNNNN..', '.NNyNNNNNNN.', '.NNNNNNNyNN.', 'NNNNNNNNNNNN', 'NyNNNNNNNNyN', 'NNNNNNNNNNNN', 'NNNNyNNNNNNN', 'MNNMNNNNMNNM'],
        x: 2, y: 12, className: 'cape',
      }],
      trophy: ['.NNNN.', 'NyNNyN', 'NNNNNN', 'MNNNNM'],
    },
    {
      name: 'Wizard hat',
      unlocked: 'Wizard hat unlocked! The stars answer you',
      base: { M: '#5a3aa0', N: '#3e2878' },
      parts: [{ layer: 'head', map: ['......NM..', '.....NM...', '....NMMN..', '...NMMMMN.', '...NMyyMN.', 'NNNNNNNNNN'], x: 3, y: 0 }],
      trophy: ['...N..', '..NM..', '.NMMN.', 'NNNNNN'],
      hat: 'tall',
    },
  ],
}

export const HERO_CLASSES: Record<HeroClassId, HeroClass> = { adventurer, explorer, knight, farmer, king, mage, cowboy }
export const HERO_CLASS_IDS = Object.keys(HERO_CLASSES) as HeroClassId[]
export const DEFAULT_HERO_CLASS: HeroClassId = 'adventurer'

export const isHeroClassId = (v: unknown): v is HeroClassId => typeof v === 'string' && v in HERO_CLASSES
