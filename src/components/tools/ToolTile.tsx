import type { KitchenTool } from '../../types'
import { TOOL_CATEGORY_META } from '../../lib/toolMeta'
import { toolLabel } from '../../lib/i18n/labels'
import { useI18n } from '../../lib/i18n/context'
import { CheckIcon } from '../icons'

/** Tarjeta seleccionable de utensilio: icono de su familia, nombre y marca de selección. */
export function ToolTile({
  tool,
  selected,
  onToggle,
  note,
}: {
  tool: KitchenTool
  selected: boolean
  onToggle: () => void
  /** Texto secundario opcional (p.ej. "No lo tienes"). */
  note?: string
}) {
  const { t } = useI18n()
  const { icon: Icon, tint } = TOOL_CATEGORY_META[tool.category]
  const label = toolLabel(tool, t)

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={selected}
      className={`tap relative flex h-full min-h-[104px] w-full flex-col items-start justify-between gap-3 rounded-[20px] p-3.5 text-left ${
        selected
          ? 'bg-brand-50 shadow-[0_0_0_2px_var(--color-brand-500)] dark:bg-brand-900/30'
          : 'bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.06)] dark:bg-surface-dark dark:shadow-[0_0_0_1px_rgb(255_255_255/0.07)]'
      }`}
    >
      <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${tint}`}>
        <Icon className="h-5 w-5" />
      </span>
      <span className="w-full">
        <span className="line-clamp-2 text-[13.5px] font-semibold leading-snug text-zinc-800 dark:text-zinc-100">{label}</span>
        {note && <span className="mt-0.5 block text-[11.5px] font-medium text-zinc-400 dark:text-zinc-500">{note}</span>}
      </span>
      <span
        className={`absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full transition-all duration-200 ${
          selected
            ? 'scale-100 bg-brand-600 text-white'
            : 'scale-90 bg-zinc-900/[0.05] text-transparent dark:bg-white/[0.08]'
        }`}
      >
        <CheckIcon className="h-3.5 w-3.5" strokeWidth={3} />
      </span>
    </button>
  )
}
