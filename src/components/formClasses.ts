/** Clases compartidas por los formularios y tarjetas de las pantallas de seguimiento. */
/** Estilo de campo sin tamaño, para componer anchos/rellenos propios sin clases en conflicto. */
export const fieldBase =
  'rounded-xl border-0 bg-white text-[15px] shadow-sm shadow-black/[0.03] outline-none ring-1 ring-black/[0.04] focus:ring-2 focus:ring-brand-500 dark:bg-zinc-900 dark:text-zinc-100 dark:ring-white/[0.06]'

export const fieldClass = `${fieldBase} w-full px-3.5 py-2.5`

export const labelClass = 'mb-1.5 block px-1 text-[13px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400'

export const cardClass = 'rounded-2xl bg-white p-4 shadow-sm shadow-black/[0.03] dark:bg-zinc-900'

export const primaryButtonClass =
  'tap w-full rounded-2xl bg-brand-600 py-3.5 text-[16px] font-semibold text-white shadow-sm shadow-brand-600/20 disabled:opacity-40 dark:disabled:opacity-30'

export function chipClass(active: boolean): string {
  return `tap shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium ${
    active ? 'bg-brand-600 text-white' : 'bg-zinc-200/60 text-zinc-600 dark:bg-zinc-800/70 dark:text-zinc-300'
  }`
}
