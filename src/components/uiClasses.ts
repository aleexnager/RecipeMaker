/* Clases compartidas para botones y chips: un único lugar donde ajustar el lenguaje visual. */
export const btnPrimary =
  'tap inline-flex items-center justify-center gap-2 rounded-full bg-zinc-900 px-5 py-3.5 text-[15px] font-semibold text-white disabled:opacity-35 dark:bg-white dark:text-zinc-900'
export const btnAccent =
  'tap inline-flex items-center justify-center gap-2 rounded-full bg-brand-600 px-5 py-3.5 text-[15px] font-semibold text-white disabled:opacity-35'
export const btnSecondary =
  'tap inline-flex items-center justify-center gap-2 rounded-full bg-zinc-900/[0.05] px-5 py-3.5 text-[15px] font-semibold text-zinc-800 disabled:opacity-35 dark:bg-white/[0.08] dark:text-zinc-100'
export const iconBtn =
  'tap flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-zinc-700 shadow-[0_0_0_1px_rgb(0_0_0/0.05)] dark:bg-surface-dark dark:text-zinc-200 dark:shadow-[0_0_0_1px_rgb(255_255_255/0.07)]'

export function chipClass(active: boolean): string {
  return `tap inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-semibold ${
    active
      ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
      : 'bg-white text-zinc-600 shadow-[0_0_0_1px_rgb(0_0_0/0.06)] dark:bg-surface-dark dark:text-zinc-300 dark:shadow-[0_0_0_1px_rgb(255_255_255/0.07)]'
  }`
}
