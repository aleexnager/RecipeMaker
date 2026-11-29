/**
 * Barra de progreso de un valor frente a su objetivo (p.ej. proteínas consumidas / objetivo).
 * El hueco usa un tono claro de la misma gama que el relleno; al pasarse del objetivo el relleno
 * cambia a ámbar, y siempre va acompañado de la cifra en texto (nunca solo color).
 */
export function Meter({ value, max, over, height = 8 }: { value: number; max: number; over?: boolean; height?: number }) {
  const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0
  return (
    <div
      className={`w-full overflow-hidden rounded-full ${over ? 'bg-amber-100 dark:bg-amber-900/40' : 'bg-brand-100 dark:bg-brand-900/40'}`}
      style={{ height }}
      role="meter"
      aria-valuemin={0}
      aria-valuemax={Math.round(max)}
      aria-valuenow={Math.round(value)}
    >
      <div
        className={`h-full rounded-full transition-[width] duration-300 ${over ? 'bg-amber-500' : 'bg-brand-500'}`}
        style={{ width: `${ratio * 100}%` }}
      />
    </div>
  )
}
