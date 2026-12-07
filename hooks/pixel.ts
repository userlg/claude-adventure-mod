// Pixel art as SVG: each letter of a map is one pixel of the color its palette gives it.
// Animation lives inside the SVG (CSS), so the pane never redraws just to move a sprite.

export type Palette = Record<string, string>
export type Point = readonly [x: number, y: number]

/** Draws `map` with its top-left corner at (x0, y0); `.` and unknown letters are transparent. */
export function pixels(map: readonly string[], palette: Palette, x0 = 0, y0 = 0): string {
  let rects = ''
  map.forEach((row, y) => {
    ;[...row].forEach((letter, x) => {
      const color = palette[letter]
      if (color) rects += `<rect x="${x + x0}" y="${y + y0}" width="1" height="1" fill="${color}"/>`
    })
  })
  return rects
}

export function dot(x: number, y: number, color: string, className = ''): string {
  const cls = className ? ` class="${className}"` : ''
  return `<rect${cls} x="${x}" y="${y}" width="1" height="1" fill="${color}"/>`
}

export function dots(points: readonly Point[], color: string): string {
  return points.map(([x, y]) => dot(x, y, color)).join('')
}

/**
 * With the system's "reduce motion" setting on, every sprite holds its still pose. It goes last so it wins
 * over each sprite's own rules; pieces that start hidden (blinks, flashes, dust) stay hidden.
 */
const REDUCED_MOTION = '@media (prefers-reduced-motion:reduce){*{animation:none!important}}'

export function svg(width: number, height: number, css: string, body: string): string {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges">` +
    `<style>${css}${css ? REDUCED_MOTION : ''}</style>${body}</svg>`
  )
}

/** Wraps content in a group; `transform-box: fill-box` is set globally by each sprite's CSS. */
export const group = (className: string, content: string) => `<g class="${className}">${content}</g>`

// ---------- Quest checkbox ----------

import type { StageStatus } from '../types'
export type { StageStatus }

const CHECKBOX_PALETTE: Palette = { G: '#1f8a45', g: '#3ecf6e', w: '#ffffff', Y: '#b8891c', y: '#f4c542', n: '#5c5c6e' }

const CHECKBOXES: Record<StageStatus, string[]> = {
  done: ['GGGGGGGG', 'GgggggwG', 'GggggwwG', 'GwgggwgG', 'GwwgwwgG', 'GgwwwggG', 'GggwgggG', 'GGGGGGGG'],
  active: ['YYYYYYYY', 'Y......Y', 'Y......Y', 'Y..yy..Y', 'Y..yy..Y', 'Y......Y', 'Y......Y', 'YYYYYYYY'],
  pending: ['nnnnnnnn', 'n......n', 'n......n', 'n......n', 'n......n', 'n......n', 'n......n', 'nnnnnnnn'],
}

/** 8 x 8 checkbox; the active stage's center light blinks. */
export function checkbox(status: StageStatus): string {
  const map = CHECKBOXES[status]
  if (status !== 'active') return svg(8, 8, '', pixels(map, CHECKBOX_PALETTE))
  const frame = map.map(row => row.replace(/y/g, '.'))
  const light = map.map(row => row.replace(/[^y]/g, '.'))
  const css = '.p{animation:p 1s steps(1) infinite}@keyframes p{50%{opacity:.25}}'
  return svg(8, 8, css, pixels(frame, CHECKBOX_PALETTE) + group('p', pixels(light, CHECKBOX_PALETTE)))
}
