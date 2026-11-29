import { useLayoutEffect, useRef, useState } from 'react'

export interface DailyBarDatum {
  key: string
  label: string
  /** Etiqueta larga para tooltip y lectores de pantalla. */
  fullLabel: string
  value: number
  highlight?: boolean
}

/**
 * Columnas de kcal por día con línea de objetivo. Columnas en gris de baja intensidad y el
 * día destacado (hoy) en el color de acento. Tooltip al pasar o tocar cada columna.
 */
export function DailyBarChart({
  data,
  goal,
  unit,
  goalLabel,
  onSelect,
}: {
  data: DailyBarDatum[]
  goal: number
  unit: string
  goalLabel: string
  onSelect?: (key: string) => void
}) {
  const [hover, setHover] = useState<number | null>(null)
  // El viewBox sigue al ancho real del contenedor: el texto mantiene su tamaño en cualquier pantalla.
  const containerRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ width: 320, height: 150 })
  useLayoutEffect(() => {
    const el = containerRef.current
    if (!el) return
    // El SVG va en posición absoluta: su tamaño no influye en el del contenedor (sin bucles).
    const update = () =>
      setSize({ width: Math.max(240, Math.round(el.clientWidth)), height: Math.max(150, Math.round(el.clientHeight)) })
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  const { width, height } = size
  const top = 14
  const bottom = 22
  const plotH = height - top - bottom
  const rawMax = Math.max(goal * 1.15, ...data.map((d) => d.value), 1)
  const step = rawMax > 2500 ? 1000 : 500
  const max = Math.ceil(rawMax / step) * step
  const band = width / data.length
  const barW = Math.min(24, band * 0.56)
  const y = (v: number) => top + plotH - (v / max) * plotH
  const ticks = Array.from({ length: Math.floor(max / step) + 1 }, (_, i) => i * step)
  const r = 4

  const active = hover !== null ? data[hover] : null

  return (
    <div className="flex flex-1 flex-col">
    <div className="relative min-h-[150px] flex-1" ref={containerRef}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="absolute inset-0 block overflow-visible" role="img" aria-label={goalLabel}>
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={0} x2={width} y1={y(tick)} y2={y(tick)} stroke="var(--chart-grid)" strokeWidth={1} />
          </g>
        ))}
        {data.map((d, i) => {
          const h = Math.max(0, y(0) - y(d.value))
          const x = i * band + (band - barW) / 2
          const yTop = y(d.value)
          const path =
            h > r
              ? `M${x},${y(0)} V${yTop + r} Q${x},${yTop} ${x + r},${yTop} H${x + barW - r} Q${x + barW},${yTop} ${x + barW},${yTop + r} V${y(0)} Z`
              : `M${x},${y(0)} V${y(0) - h} H${x + barW} V${y(0)} Z`
          const dim = hover !== null && hover !== i
          return (
            <g key={d.key}>
              {h > 0 && (
                <path
                  d={path}
                  className={d.highlight ? 'fill-brand-500' : 'fill-zinc-300 dark:fill-zinc-600'}
                  opacity={dim ? 0.45 : 1}
                />
              )}
              <text
                x={i * band + band / 2}
                y={height - 6}
                textAnchor="middle"
                className={`text-[10px] ${d.highlight ? 'fill-zinc-900 font-bold dark:fill-white' : 'fill-zinc-500 dark:fill-zinc-400'}`}
              >
                {d.label}
              </text>
              <rect
                x={i * band}
                y={0}
                width={band}
                height={height}
                fill="transparent"
                onPointerEnter={() => setHover(i)}
                onPointerLeave={() => setHover(null)}
                onClick={() => onSelect?.(d.key)}
                style={{ cursor: onSelect ? 'pointer' : 'default' }}
              >
                <title>{`${d.fullLabel}: ${Math.round(d.value)} ${unit}`}</title>
              </rect>
            </g>
          )
        })}
        <line x1={0} x2={width} y1={y(goal)} y2={y(goal)} stroke="var(--chart-axis)" strokeWidth={1.5} />
        <line x1={0} x2={width} y1={y(0)} y2={y(0)} stroke="var(--chart-axis)" strokeWidth={1} />
      </svg>
      {active && hover !== null && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[calc(100%+8px)] rounded-xl bg-zinc-900 px-2.5 py-1.5 text-center text-white shadow-lg dark:bg-white dark:text-zinc-900"
          style={{ left: `${((hover + 0.5) / data.length) * 100}%`, top: y(active.value) }}
        >
          <p className="whitespace-nowrap text-[11px] font-medium opacity-70">{active.fullLabel}</p>
          <p className="whitespace-nowrap text-[13px] font-bold tabular-nums">
            {Math.round(active.value).toLocaleString()} {unit}
          </p>
        </div>
      )}
    </div>
      <p className="mt-2 flex items-center gap-2 text-[11.5px] font-medium text-zinc-500 dark:text-zinc-400">
        <span className="h-px w-4" style={{ background: 'var(--chart-axis)', height: 2 }} aria-hidden="true" />
        {goalLabel}
      </p>
      <table className="sr-only">
        <tbody>
          {data.map((d) => (
            <tr key={d.key}>
              <th>{d.fullLabel}</th>
              <td>
                {Math.round(d.value)} {unit}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
