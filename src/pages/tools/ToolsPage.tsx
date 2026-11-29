import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../db/database'
import { TOOL_CATEGORY_META } from '../../lib/toolMeta'
import { toolCategoryLabel, toolLabel } from '../../lib/i18n/labels'
import { useI18n } from '../../lib/i18n/context'
import { TOOL_CATEGORIES, type ToolCategory } from '../../types'
import { ToolTile } from '../../components/tools/ToolTile'
import { PageHeader, Segmented } from '../../components/ui'
import { btnPrimary, iconBtn } from '../../components/uiClasses'
import { ArrowRightIcon, CloseIcon, SparklesIcon } from '../../components/icons'
import { KitchenWizard } from './KitchenWizard'

export function ToolsPage() {
  const { t } = useI18n()
  const tools = useLiveQuery(() => db.tools.toArray(), [])
  const [wizard, setWizard] = useState<{ open: boolean; category?: ToolCategory }>({ open: false })
  const [view, setView] = useState<'owned' | 'all'>('owned')

  const ownedCount = tools?.filter((tool) => tool.owned).length ?? 0
  const total = tools?.length ?? 0

  const categories = useMemo(
    () => TOOL_CATEGORIES.filter((category) => (tools ?? []).some((tool) => tool.category === category)),
    [tools],
  )

  if (!tools) return null

  const visible = view === 'owned' ? tools.filter((tool) => tool.owned) : tools

  return (
    <div>
      <PageHeader title={t('tools.title')} subtitle={t('tools.summary', { owned: ownedCount, total })} />

      {ownedCount === 0 ? (
        <div className="card mb-6 overflow-hidden p-5 md:max-w-xl">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600 text-white">
            <SparklesIcon className="h-6 w-6" />
          </div>
          <h2 className="text-[20px] font-extrabold tracking-tight text-zinc-900 dark:text-white">{t('tools.onboardTitle')}</h2>
          <p className="mt-1 text-[14px] text-zinc-500 dark:text-zinc-400">{t('tools.onboardHint')}</p>
          <button onClick={() => setWizard({ open: true })} className={`${btnPrimary} mt-5 w-full`}>
            {t('tools.onboardCta')}
            <ArrowRightIcon className="h-4.5 w-4.5" strokeWidth={2} />
          </button>
        </div>
      ) : (
        <section className="mb-6">
          <div className="no-scrollbar bleed flex gap-2.5 overflow-x-auto pb-1 md:mx-0 md:grid md:grid-cols-5 md:overflow-visible md:px-0">
            {categories.map((category) => {
              const inCategory = tools.filter((tool) => tool.category === category)
              const count = inCategory.filter((tool) => tool.owned).length
              const { icon: Icon, tint } = TOOL_CATEGORY_META[category]
              return (
                <button
                  key={category}
                  onClick={() => setWizard({ open: true, category })}
                  className="tap card flex w-[132px] shrink-0 flex-col items-start gap-3 p-3.5 text-left md:w-auto"
                >
                  <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${tint}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block text-[20px] font-extrabold tabular-nums leading-none text-zinc-900 dark:text-white">
                      {count}
                      <span className="text-[13px] font-semibold text-zinc-400">/{inCategory.length}</span>
                    </span>
                    <span className="mt-1 line-clamp-2 block text-[12px] font-semibold leading-tight text-zinc-500 dark:text-zinc-400">
                      {toolCategoryLabel(category, t)}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
          <button
            onClick={() => setWizard({ open: true })}
            className="tap mt-3 flex w-full items-center justify-between md:w-auto md:min-w-[22rem] md:gap-6 rounded-[20px] bg-zinc-900 px-4 py-3.5 text-left text-white dark:bg-white dark:text-zinc-900"
          >
            <span className="flex items-center gap-2.5 text-[14px] font-semibold">
              <SparklesIcon className="h-4.5 w-4.5" />
              {t('tools.reviewCta')}
            </span>
            <ArrowRightIcon className="h-4.5 w-4.5" strokeWidth={2} />
          </button>
        </section>
      )}

      <div className="mb-4 md:max-w-sm">
        <Segmented
          value={view}
          onChange={setView}
          ariaLabel={t('tools.viewAria')}
          options={[
            { value: 'owned', label: t('tools.viewOwned', { count: ownedCount }) },
            { value: 'all', label: t('tools.viewAll', { count: total }) },
          ]}
        />
      </div>

      {visible.length === 0 ? (
        <p className="py-8 text-center text-sm text-zinc-500 dark:text-zinc-400">{t('tools.myKitchenEmpty')}</p>
      ) : (
        <div className="space-y-6 pb-4">
          {categories.map((category) => {
            const items = visible.filter((tool) => tool.category === category)
            if (items.length === 0) return null
            return (
              <section key={category}>
                <h2 className="eyebrow mb-2.5 px-1">{toolCategoryLabel(category, t)}</h2>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                  {items.map((tool) => (
                    <div key={tool.id} className="relative">
                      <ToolTile tool={tool} selected={tool.owned} onToggle={() => db.tools.update(tool.id, { owned: !tool.owned })} />
                      {tool.custom && (
                        <button
                          onClick={() => {
                            if (confirm(t('tools.confirmRemove', { name: toolLabel(tool, t) }))) db.tools.delete(tool.id)
                          }}
                          aria-label={t('common.remove')}
                          className={`${iconBtn} absolute bottom-2.5 right-2.5 h-7 w-7 text-zinc-400`}
                        >
                          <CloseIcon className="h-3.5 w-3.5" strokeWidth={2.25} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )
          })}
        </div>
      )}

      {wizard.open && (
        <KitchenWizard tools={tools} startCategory={wizard.category} onClose={() => setWizard({ open: false })} />
      )}
    </div>
  )
}
