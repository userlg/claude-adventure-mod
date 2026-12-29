import { expect, test } from 'claude-code/testing'

import { backdrop } from './backdrop'
import { dayOf, SEASON_IDS, seasonFor } from './seasons'

const on = (year: number, month: number, day: number) => seasonFor({ year, month, day })

test('fixed, movable and overlapping dates pick the right theme', async () => {
  const cases: [number, number, number, string][] = [
    [2026, 12, 29, 'nativity'], [2026, 12, 28, 'innocents'], [2026, 12, 31, 'new-year'], [2027, 1, 1, 'new-year'],
    [2027, 1, 6, 'epiphany'], [2027, 1, 7, 'winter'], [2027, 2, 6, 'lunar-new-year'], [2027, 2, 7, 'lunar-new-year'],
    [2027, 2, 9, 'carnival'], [2028, 2, 29, 'carnival'], [2027, 3, 28, 'easter'], [2028, 4, 16, 'easter'],
    [2027, 3, 22, 'holy-week'], [2027, 5, 9, 'mothers-day'], [2027, 6, 20, 'fathers-day'], [2027, 9, 13, 'programmer'],
    [2028, 9, 12, 'programmer'], [2027, 10, 29, 'diwali'], [2027, 10, 31, 'halloween'], [2027, 11, 2, 'day-of-the-dead'],
    [2027, 12, 24, 'nativity'], [2027, 12, 25, 'nativity'], [2027, 12, 27, 'hanukkah'], [2028, 2, 26, 'eid'], [2029, 2, 14, 'valentine'],
    [2030, 2, 4, 'eid'], [2030, 4, 22, 'earth-day'], [2027, 11, 25, 'thanksgiving'], [2027, 12, 1, 'christmas'], [2027, 8, 10, 'summer'],
  ]
  for (const [year, month, day, season] of cases) expect(`${year}-${month}-${day} ${on(year, month, day)}`).toBe(`${year}-${month}-${day} ${season}`)
})

test('no theme is hidden by another, year after year', async () => {
  // Real collisions: in 2029 Easter falls on April Fools' Day.
  const hidden = new Set(['2029 april-fools'])
  for (const year of [2027, 2028, 2029, 2030]) {
    const shown = new Set<string>()
    for (let n = 0; n < 366; n++) shown.add(seasonFor(dayOf(new Date(year, 0, 1 + n, 12).getTime())))
    expect(SEASON_IDS.filter(id => !shown.has(id) && !hidden.has(`${year} ${id}`)).map(id => `${year} ${id}`)).toEqual([])
  }
})

test('every theme draws a scene the pane accepts', async () => {
  for (const id of SEASON_IDS) {
    const drawn = backdrop(id)
    expect(drawn.length).toBeLessThan(131_072)
    expect(drawn).not.toContain('undefined')
    expect(drawn).not.toContain('NaN')
  }
})

test('a timestamp becomes a local calendar day', async () => {
  expect(dayOf(new Date(2026, 11, 29, 23, 30).getTime())).toEqual({ year: 2026, month: 12, day: 29 })
})
