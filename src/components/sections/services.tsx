'use client'

import { useRef, useState } from 'react'
import { Hero } from './hero'
import { DirectionTabs } from '../folio/DirectionTabs'
import { services, type ServiceId } from '../folio/services'
import { Discuss } from '../folio/Editorial'
import { useFlick, useSwap } from '../folio/Motion'
import { Icon } from '../folio/Ui'

export function Services({ request, configure }: {
  request: (service: string) => void; configure: (id: ServiceId) => void
}) {
  const [at, setAt] = useState(0)
  const [expanded, setExpanded] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const spec = useRef<HTMLDivElement>(null)
  const item = services[at]

  function select(index: number) {
    if (at === index) return
    setExpanded(false)
    setAt(index)
  }
  const swipe = useFlick(root, delta => select((at + delta + services.length) % services.length), '.serviceArt', .22)
  useSwap(root, at, services.length, '.serviceSummary, .serviceFacts > div')

  function toggleDetails(trigger: HTMLButtonElement) {
    setExpanded(!expanded)
    if (expanded || !spec.current) return
    // The clipped inner grid retains its intrinsic size even when collapsed.
    // Reveal only the missing part, keeping the disclosure within reach.
    const missing = spec.current.getBoundingClientRect().bottom + 24 - innerHeight
    const clearance = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
    const distance = Math.min(missing, trigger.getBoundingClientRect().top - clearance - 12)
    if (distance > 0) window.scrollBy({
      top: distance, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }

  return (
    <>
      <Hero select={id => {
        const direction = id ?? 'plc_hmi'
        select(services.findIndex(s => s.id === direction))
        configure(direction)
      }} />
      <section className="gallery alloy" id="services" aria-labelledby="services-title"
        onKeyDown={event => {
          if (event.key === 'Escape' && expanded) setExpanded(false)
        }}>
        <h2 id="services-title">Услуги и решения Т3</h2>
        <DirectionTabs at={at} select={select} />
        <div className="catalogPhotos" role="tabpanel" id="service-overview"
          aria-labelledby={`tab-${item.id}`} data-service={item.id} ref={root}>
          <div className="serviceStage" {...swipe}>
            <div className="serviceArt" aria-hidden="true">
              {services.map((service, i) => (
                <img key={service.id} data-cover={service.id} data-active={i === at}
                  alt="" loading="lazy" src={service.cover} draggable="false" />
              ))}
            </div>
            <div className="serviceCopy">
              <div className="serviceSummary">
                <h3>{item.title}</h3>
                <p>{item.intro}</p>
              </div>
              <div className="serviceActions">
                {item.id === 'cabinet'
                  ? <a className="act" href="#configurator" onClick={() => configure(item.id)}>Подобрать шкаф</a>
                  : <Discuss onClick={() => request(item.short)} />}
              </div>
            </div>
            <div className="serviceBar">
              <dl className="serviceFacts">
                {item.highlights.map(([name, value]) => (
                  <div key={name}><dt>{name}</dt><dd>{value}</dd></div>
                ))}
              </dl>
              <button className="product" type="button" aria-controls="service-details" aria-expanded={expanded}
                onClick={event => toggleDetails(event.currentTarget)}>
                Подробнее <Icon name="plus" size={18} />
              </button>
            </div>
          </div>
          <div className="serviceDetails" id="service-details" inert={!expanded}>
            <div>
              <div ref={spec} className="serviceSpec">
                <div>
                  <p>{item.description}</p>
                  <a className="specConfigure" href="#configurator" onClick={() => configure(item.id)}>
                    Открыть конфигуратор <Icon name="diagonal" size={16} />
                  </a>
                </div>
                <dl className="infoRows">
                  {item.specs.map(spec => (
                    <div key={spec.label}><dt>{spec.label}</dt><dd>{spec.value}</dd></div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
