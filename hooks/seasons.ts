// Which theme a date wears. Pure: no engine, no clock, so every date can be tested.
// The list is read top to bottom and the first match wins: single days go before the ranges around them.

export const SEASON_IDS = [
  'new-year', 'epiphany', 'lunar-new-year', 'valentine', 'carnival', 'womens-day', 'pi-day', 'st-patrick', 'holy-week', 'easter', 'eid', 'pride', 'hanukkah', 'kwanzaa',
  'april-fools', 'earth-day', 'labor-day', 'galaxy-day', 'mothers-day', 'fathers-day', 'san-juan', 'independence',
  'bolivar', 'programmer', 'ocean-voyage', 'diwali', 'halloween', 'day-of-the-dead', 'chinita', 'thanksgiving', 'innocents',
  'nativity', 'christmas', 'spring', 'summer', 'autumn', 'winter',
] as const

export type SeasonId = (typeof SEASON_IDS)[number]

export const isSeasonId = (value: unknown): value is SeasonId => (SEASON_IDS as readonly unknown[]).includes(value)

export type Day = { year: number; month: number; day: number }

export const dayOf = (ms: number): Day => {
  const date = new Date(ms)
  return { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() }
}

/** Days since 1970 of a calendar date; months and days may overflow, as in Date. */
const serial = (year: number, month: number, day: number) => Math.round(Date.UTC(year, month - 1, day) / 86_400_000)

/** Easter Sunday (Gregorian computus), as a serial day. */
export function easter(year: number): number {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const month = Math.floor((h + l - 7 * m + 114) / 31)
  return serial(year, month, ((h + l - 7 * m + 114) % 31) + 1)
}

/** The n-th given weekday (0 = Sunday) of a month, as a serial day. */
function nthWeekday(year: number, month: number, weekday: number, n: number): number {
  const first = serial(year, month, 1)
  const firstWeekday = (first + 4) % 7 // serial 0 was a Thursday
  return first + ((weekday - firstWeekday + 7) % 7) + 7 * (n - 1)
}

/** Lunar New Year has no short rule; after the last year listed the theme just does not show. */
const LUNAR_NEW_YEAR: Record<number, [month: number, day: number]> = {
  2027: [2, 6], 2028: [1, 26], 2029: [2, 13], 2030: [2, 3], 2031: [1, 23], 2032: [2, 11],
}

const DIWALI: Record<number, [month: number, day: number]> = {
  2027: [10, 29], 2028: [10, 17], 2029: [11, 5], 2030: [10, 26],
}

// Lunar and Hebrew dates: approximate (a day either way with the sighting), listed up to 2030.
const EID: Record<number, [month: number, day: number][]> = {
  2027: [[3, 9], [5, 16]], 2028: [[2, 26], [5, 5]], 2029: [[2, 14], [4, 24]], 2030: [[2, 4], [4, 13]],
}
const HANUKKAH: Record<number, [month: number, day: number]> = {
  2027: [12, 25], 2028: [12, 13], 2029: [12, 2], 2030: [12, 21],
}

/** Hanukkah shows on its first two days that no other holiday of late December claims. */
function isHanukkah(year: number, today: number): boolean {
  const start = HANUKKAH[year]
  if (!start) return false
  const first = serial(year, start[0], start[1])
  const free = [0, 1, 2, 3, 4, 5, 6, 7]
    .map(n => first + n)
    .filter(d => ![24, 25, 26, 28].includes(new Date(d * 86_400_000).getUTCDate()) || start[0] !== 12 || d < serial(year, 12, 24))
  return free.slice(0, 2).includes(today)
}

/** Holidays of one fixed date; they win over every range around them. */
const FIXED_DAYS: Record<number, SeasonId> = {
  214: 'valentine', 308: 'womens-day', 314: 'pi-day', 317: 'st-patrick', 401: 'april-fools', 422: 'earth-day',
  501: 'labor-day', 504: 'galaxy-day', 628: 'pride', 705: 'independence', 724: 'bolivar', 1012: 'ocean-voyage',
  1118: 'chinita', 1224: 'nativity', 1225: 'nativity', 1226: 'kwanzaa', 1228: 'innocents',
}

export function seasonFor({ year, month, day }: Day): SeasonId {
  const today = serial(year, month, day)
  const md = month * 100 + day
  const between = (from: number, to: number) => md >= from && md <= to
  const fromEaster = today - easter(year)
  const lunar = LUNAR_NEW_YEAR[year]
  const sinceLunar = lunar ? today - serial(year, lunar[0], lunar[1]) : -1
  const diwali = DIWALI[year]
  const thanksgiving = nthWeekday(year, 11, 4, 4)

  // Single days first. Where two fall together the first line wins (in 2029 Valentine's Day hides Eid).
  if (md === 1231 || md === 101) return 'new-year'
  if (fromEaster === 0) return 'easter'
  const fixed = FIXED_DAYS[md]
  if (fixed) return fixed
  if (EID[year]?.some(([m, d]) => m === month && d === day)) return 'eid'
  if (sinceLunar === 0) return 'lunar-new-year'
  if (today === nthWeekday(year, 5, 0, 2)) return 'mothers-day'
  if (today === nthWeekday(year, 6, 0, 3)) return 'fathers-day'
  if (today === serial(year, 1, 256)) return 'programmer'
  if (diwali && month === diwali[0] && day === diwali[1]) return 'diwali'
  if (isHanukkah(year, today)) return 'hanukkah'

  // Ranges.
  if (between(102, 106)) return 'epiphany'
  if (sinceLunar > 0 && sinceLunar <= 2) return 'lunar-new-year'
  if (between(212, 213)) return 'valentine'
  if (fromEaster >= -50 && fromEaster <= -47) return 'carnival'
  if (fromEaster >= -7 && fromEaster <= -1) return 'holy-week'
  if (fromEaster === 1) return 'easter'
  if (between(623, 624)) return 'san-juan'
  if (between(1024, 1031)) return 'halloween'
  if (between(1101, 1102)) return 'day-of-the-dead'
  if (today === thanksgiving || today === thanksgiving + 1) return 'thanksgiving'
  if (between(1227, 1230)) return 'nativity'
  if (between(1201, 1223)) return 'christmas'

  // Any other day wears its season (northern hemisphere).
  if (between(320, 620)) return 'spring'
  if (between(621, 921)) return 'summer'
  if (between(922, 1220)) return 'autumn'
  return 'winter'
}
