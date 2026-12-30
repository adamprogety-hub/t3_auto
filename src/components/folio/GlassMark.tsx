'use client'

import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { logoPath } from '../ui/logo'

export function GlassMark() {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const layer = ref.current!
    const hero = layer.closest<HTMLElement>('.mastFrame')!
    const face = layer.querySelector<HTMLElement>('.glassFace')!
    const glint = layer.querySelector<SVGRadialGradientElement>('#mark-light')!
    const sheen = layer.querySelector<SVGLinearGradientElement>('#mark-sheen')!
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion:no-preference)', () => {
      const cursor = { x: 0, y: 0 }
      const paint = () => {
        const { x, y } = cursor
        face.style.transform = `perspective(1200px) translate3d(${-x * 3}%,${-y * 2.4}%,0) rotateY(${x * 10}deg) rotateX(${-y * 8}deg)`
        glint.setAttribute('cx', String(320 + x * 465))
        glint.setAttribute('cy', String(140 + y * 330))
        sheen.setAttribute('gradientTransform', `translate(${x * 325 + y * 120} 0)`)
      }
      const follow = (x: number, y: number) => {
        gsap.to(cursor, { x, y, duration:.65, ease:'power3.out', overwrite:true, onUpdate:paint })
      }
      let releaseTimer: number | undefined
      const move = (event: PointerEvent) => {
        clearTimeout(releaseTimer)
        const rect = hero.getBoundingClientRect()
        follow(2 * (event.clientX - rect.left) / rect.width - 1, 2 * (event.clientY - rect.top) / rect.height - 1)
      }
      const reset = () => follow(0, 0)
      const release = (event: PointerEvent) => {
        if (event.pointerType === 'touch') {
          clearTimeout(releaseTimer)
          releaseTimer = window.setTimeout(reset, 320)
        } else if (event.type === 'pointerleave') reset()
      }
      const controller = new AbortController()
      const options = { signal:controller.signal, passive:true }
      hero.addEventListener('pointermove', move, options)
      hero.addEventListener('pointerdown', move, options)
      hero.addEventListener('pointerup', release, options)
      hero.addEventListener('pointercancel', reset, options)
      hero.addEventListener('pointerleave', release, options)
      window.addEventListener('blur', reset, options)
      return () => {
        clearTimeout(releaseTimer)
        controller.abort()
        gsap.killTweensOf(cursor)
        Object.assign(cursor, {x:0, y:0})
        paint()
      }
    })
    return () => mm.revert()
  }, [])

  return (
    <div ref={ref} className="glassMark" aria-hidden="true">
      <div className="glassFace">
        <svg viewBox="0 0 813 536" fill="none" strokeLinejoin="round">
          <defs>
            <path id="glass-logo" d={logoPath} />
            <linearGradient id="mark-glass" x1="0" x2=".24" y1="0" y2="1">
              <stop stopColor="#f2f2f2" stopOpacity=".25" />
              <stop offset=".14" stopColor="#f2f2f2" stopOpacity=".08" />
              <stop offset=".47" stopColor="#f2f2f2" stopOpacity=".24" />
              <stop offset=".72" stopColor="#151515" stopOpacity=".18" />
              <stop offset="1" stopColor="#f2f2f2" stopOpacity=".29" />
            </linearGradient>
            <linearGradient id="mark-rim" x1="0" x2=".93" y1="0" y2=".84">
              <stop stopColor="white" stopOpacity=".83" />
              <stop offset=".22" stopColor="#f2f2f2" stopOpacity=".16" />
              <stop offset=".38" stopColor="white" stopOpacity=".74" />
              <stop offset=".58" stopColor="#f2f2f2" stopOpacity=".18" />
              <stop offset=".76" stopColor="white" stopOpacity=".68" />
              <stop offset="1" stopColor="#f2f2f2" stopOpacity=".2" />
            </linearGradient>
            <linearGradient id="mark-sheen" gradientUnits="userSpaceOnUse" x1="70" y1="100" x2="545" y2="330" spreadMethod="reflect">
              <stop stopColor="#fff" stopOpacity=".015" />
              <stop offset=".43" stopColor="#f2f2f2" stopOpacity=".03" />
              <stop offset=".6" stopColor="#f2f2f2" stopOpacity=".11" />
              <stop offset=".62" stopColor="#fff" stopOpacity=".06" />
              <stop offset="1" stopColor="#151515" stopOpacity=".08" />
            </linearGradient>
            <radialGradient id="mark-light" gradientUnits="userSpaceOnUse" cx="320" cy="140" r="220">
              <stop stopColor="white" stopOpacity=".72" />
              <stop offset="1" stopColor="#f2f2f2" stopOpacity="0" />
            </radialGradient>
          </defs>
          <use href="#glass-logo" fill="url(#mark-glass)" stroke="url(#mark-rim)" strokeWidth="2.4" />
          <use href="#glass-logo" fill="url(#mark-sheen)" stroke="url(#mark-light)" strokeWidth="3" />
        </svg>
      </div>
    </div>
  )
}
