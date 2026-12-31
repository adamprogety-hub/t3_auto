import type { KeyboardEvent } from 'react'
import { services } from './services'

export function DirectionTabs({ at, select, configuration = false }: {
  at: number; select: (index: number) => void; configuration?: boolean
}) {
  const panel = configuration ? 'configuration' : 'service-overview'
  const prefix = configuration ? 'config-tab' : 'tab'
  function navigate(event: KeyboardEvent<HTMLButtonElement>, i: number) {
    const forward = event.currentTarget.matches(':dir(rtl)') ? -1 : 1
    const keys: Record<string, number> = {
      ArrowLeft: i - forward, ArrowRight: i + forward, Home: 0, End: services.length - 1,
    }
    if (!Object.hasOwn(keys, event.key)) return
    event.preventDefault()
    const next = (keys[event.key] + services.length) % services.length
    select(next)
    event.currentTarget.parentElement?.querySelectorAll('button')[next]?.focus({ preventScroll: true })
  }

  return (
    <div className={configuration ? 'directionTabs configTabs' : 'directionTabs serviceIndex'}
      role="tablist" aria-label={configuration ? 'Направление проекта' : 'Направления работы'}
      style={{ gridTemplateColumns: `repeat(${services.length}, minmax(0, 1fr))` }}>
      <span className="serviceSelection" aria-hidden="true" style={{ translate: `calc(${at * 100}% * var(--direction, 1)) 0` }} />
      {services.map((item, i) => {
        const label = configuration && item.id === 'plc_hmi' ? 'Автоматизация' : item.short
        return (
          <button key={item.id} id={`${prefix}-${item.id}`} type="button" role="tab"
            aria-label={label} aria-selected={i === at} tabIndex={i === at ? 0 : -1}
            aria-controls={panel} onClick={() => select(i)} onKeyDown={event => navigate(event, i)}>
            <span>{label}</span>
            <span className="compactName">{configuration && item.id === 'plc_hmi' ? 'Проект' : item.compact}</span>
          </button>
        )
      })}
    </div>
  )
}
