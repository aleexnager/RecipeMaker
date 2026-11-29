import { useMemo, useState } from 'react'
import type { KitchenTool, ToolCategory } from '../../types'
import { TOOL_CATEGORIES } from '../../types'
import { TOOL_CATEGORY_META } from '../../lib/toolMeta'
import { toolCategoryLabel } from '../../lib/i18n/labels'
import { useI18n } from '../../lib/i18n/context'
import { chipClass } from '../uiClasses'
import { SparklesIcon } from '../icons'
import { ToolTile } from './ToolTile'

/**
 * Selector guiado de utensilios para una receta: primero propone los que se intuyen de los
 * pasos, después deja navegar por familias. Indica cuáles no tiene el usuario en su cocina.
 */
export function ToolPicker({
  tools,
  selectedIds,
  onToggle,
  suggestedIds = [],
}: {
  tools: KitchenTool[]
  selectedIds: string[]
  onToggle: (toolId: string) => void
  suggestedIds?: string[]
}) {
  const { t } = useI18n()
  const selected = new Set(selectedIds)
  const categories = useMemo(
    () => TOOL_CATEGORIES.filter((category) => tools.some((tool) => tool.category === category)),
    [tools],
  )
  const [activeCategory, setActiveCategory] = useState<ToolCategory | 'mine'>('mine')

  const pendingSuggestions = tools.filter((tool) => suggestedIds.includes(tool.id) && !selected.has(tool.id))

  const visible = (
    activeCategory === 'mine'
      ? tools.filter((tool) => tool.owned || selected.has(tool.id))
      : tools.filter((tool) => tool.category === activeCategory)
  ).sort((a, b) => TOOL_CATEGORIES.indexOf(a.category) - TOOL_CATEGORIES.indexOf(b.category))

  const note = (tool: KitchenTool) => (tool.owned ? undefined : t('tools.notOwned'))

  return (
    <div className="space-y-5">
      {pendingSuggestions.length > 0 && (
        <div className="rounded-[22px] bg-brand-50/70 p-3.5 dark:bg-brand-900/20">
          <p className="mb-3 flex items-center gap-1.5 text-[13px] font-semibold text-brand-800 dark:text-brand-200">
            <SparklesIcon className="h-4 w-4" />
            {t('editor.toolsSuggested')}
          </p>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
            {pendingSuggestions.map((tool) => (
              <ToolTile key={tool.id} tool={tool} selected={false} onToggle={() => onToggle(tool.id)} note={note(tool)} />
            ))}
          </div>
        </div>
      )}

      <div className="no-scrollbar bleed flex gap-2 overflow-x-auto pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
        <button type="button" onClick={() => setActiveCategory('mine')} className={chipClass(activeCategory === 'mine')}>
          {t('tools.myKitchen')}
        </button>
        {categories.map((category) => {
          const { icon: Icon } = TOOL_CATEGORY_META[category]
          return (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              className={chipClass(activeCategory === category)}
            >
              <Icon className="h-4 w-4" />
              {toolCategoryLabel(category, t)}
            </button>
          )
        })}
      </div>

      {visible.length === 0 ? (
        <p className="rounded-2xl bg-zinc-900/[0.03] p-4 text-sm text-zinc-500 dark:bg-white/[0.04] dark:text-zinc-400">
          {t('tools.myKitchenEmpty')}
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
          {visible.map((tool) => (
            <ToolTile
              key={tool.id}
              tool={tool}
              selected={selected.has(tool.id)}
              onToggle={() => onToggle(tool.id)}
              note={note(tool)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
