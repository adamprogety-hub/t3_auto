'use client'

import { useLayoutEffect, useRef } from 'react'
import { offers } from './offers'
import { gsap } from 'gsap'

export function Controller({ at }: { at: number }) {
  const visual = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const unit = visual.current!
    const frame = unit.closest<HTMLElement>('.mastFrame')!
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion:no-preference)', () => {
      const pan = gsap.quickTo(unit, 'xPercent', {duration: .95, ease:'power3.out'})
      const lift = gsap.quickTo(unit, 'yPercent', {duration: .95, ease:'power3.out'})
      const move = (e: PointerEvent) => {
        const {left, top, width, height} = frame.getBoundingClientRect()
        const x = (e.clientX - left) / width
        const y = (e.clientY - top) / height
        pan((x - .5) * 3)
        lift((y - .5) * 2)
      }
      const reset = () => { pan(0); lift(0) }
      const release = (e: PointerEvent) => { if (e.pointerType === 'touch') reset() }
      const events = new AbortController()
      const options = {signal:events.signal, passive:true}
      frame.addEventListener('pointermove', move, options)
      frame.addEventListener('pointerdown', move, options)
      frame.addEventListener('pointerleave', reset, options)
      frame.addEventListener('pointerup', release, options)
      frame.addEventListener('pointercancel', reset, options)
      window.addEventListener('blur', reset, options)
      return () => events.abort()
    })
    return () => media.revert()
  }, [])
  return (
    <div className="heroVisual" aria-hidden="true">
      <div className="controlUnit">
        <div className="controlSurface" ref={visual}>
          {offers.map((offer, i) => (
            <img className="heroProduct" key={offer.label} data-active={at === i}
              data-offer={offer.service ?? 'drive'} src={offer.image} alt="" draggable="false"
              width={1254} height={1254} fetchPriority={i === 0 ? 'high' : 'low'} />
          ))}
        </div>
      </div>
    </div>
  )
}
