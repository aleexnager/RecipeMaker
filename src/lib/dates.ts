import type { Language } from './i18n/types'

/** Clave local YYYY-MM-DD de una fecha (no usa UTC para no desplazar el día). */
export function toDateKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function fromDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function todayKey(): string {
  return toDateKey(new Date())
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

export function addMonths(date: Date, months: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + months, 1)
}

export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

export function daysInMonth(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
}

/** Lunes de la semana a la que pertenece la fecha. */
export function startOfWeek(date: Date): Date {
  const day = (date.getDay() + 6) % 7
  return addDays(new Date(date.getFullYear(), date.getMonth(), date.getDate()), -day)
}

/**
 * Celdas de una vista mensual que empieza en lunes: `null` para los huecos previos al día 1
 * y relleno final hasta completar la última semana.
 */
export function monthGrid(month: Date): Array<Date | null> {
  const first = startOfMonth(month)
  const leading = (first.getDay() + 6) % 7
  const total = daysInMonth(month)
  const cells: Array<Date | null> = Array.from({ length: leading }, () => null)
  for (let d = 1; d <= total; d++) cells.push(new Date(month.getFullYear(), month.getMonth(), d))
  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}

export function locale(language: Language): string {
  return language === 'es' ? 'es-ES' : 'en-GB'
}

export function formatMonthYear(date: Date, language: Language): string {
  const text = new Intl.DateTimeFormat(locale(language), { month: 'long', year: 'numeric' }).format(date)
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function formatLongDay(date: Date, language: Language): string {
  const text = new Intl.DateTimeFormat(locale(language), { weekday: 'long', day: 'numeric', month: 'long' }).format(date)
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function formatShortDay(date: Date, language: Language): string {
  return new Intl.DateTimeFormat(locale(language), { day: 'numeric', month: 'short' }).format(date)
}

/** Iniciales de los días de la semana empezando en lunes (L M X J V S D / M T W T F S S). */
export function weekdayInitials(language: Language): string[] {
  if (language === 'es') return ['L', 'M', 'X', 'J', 'V', 'S', 'D']
  return ['M', 'T', 'W', 'T', 'F', 'S', 'S']
}

export function weekdayShort(date: Date, language: Language): string {
  const text = new Intl.DateTimeFormat(locale(language), { weekday: 'short' }).format(date).replace('.', '')
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** Alias con el nombre usado por el diario: clave del día de hoy o de una fecha. */
export function toDayKey(date: Date = new Date()): string {
  return toDateKey(date)
}

/** Suma días a una clave YYYY-MM-DD y devuelve otra clave. */
export function addDaysToKey(key: string, days: number): string {
  return toDateKey(addDays(fromDateKey(key), days))
}

/** Últimos `count` días terminando en `end` (incluido), del más antiguo al más reciente. */
export function lastDays(end: string, count: number): string[] {
  return Array.from({ length: count }, (_, i) => addDaysToKey(end, i - count + 1))
}
