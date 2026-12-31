import { useLayoutEffect, useRef, type RefObject } from 'react'
import { gsap } from 'gsap'

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// Measure once the intrinsic height has settled. A second toggle or a
// manual scroll takes priority over our automatic adjustment.
export async function revealDetails(panel: HTMLDetailsElement, bottomGap: number, end: HTMLElement = panel) {
  if (!panel.open) return
  const start = window.scrollY
  // Some engines omit ::details-content from getAnimations(). The content
  // fade runs for the same duration, including in those engines.
  if (!reduced()) {
    await new Promise<void>(resolve => requestAnimationFrame(() => resolve()))
    await Promise.allSettled(panel.getAnimations({ subtree: true }).map(animation => animation.finished))
  }
  if (!panel.isConnected || !panel.open || Math.abs(window.scrollY - start) > 4) return
  const box = end.getBoundingClientRect()
  const top = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
  const dock = document.querySelector('.quickDock')?.getBoundingClientRect()
  const bottom = dock && dock.left < box.right && dock.top > 0 ? Math.min(dock.top - 12, innerHeight) : innerHeight
  const extra = Math.min(box.bottom - Math.min(innerHeight - bottomGap, bottom), panel.getBoundingClientRect().top - top - 8)
  if (extra > 0) window.scrollBy({ top: extra, behavior: reduced() ? 'instant' : 'smooth' })
}

// Unit step response of a lightly underdamped spring, sampled by GSAP.
export const settle = (t: number) =>
  t >= 1 ? 1 : 1 - Math.exp(-7.35 * t) * (Math.cos(9.3 * t) + (7.35 / 9.3) * Math.sin(9.3 * t))

export function useSwap(
  root: RefObject<HTMLElement | null>,
  at: number,
  count: number,
  selector: string,
) {
  const prior = useRef(at)
  useLayoutEffect(() => {
    const delta = at - prior.current
    prior.current = at
    if (!selector || !delta || reduced() || !root.current) return
    const direction = Math.sign(delta) * (Math.abs(delta) > count / 2 ? -1 : 1)
    const nodes = root.current.querySelectorAll<HTMLElement>(selector)
    const ctx = gsap.context(() => {
      nodes.forEach((node, i) => {
        const photo = node.tagName === 'IMG'
        gsap.fromTo(
          node,
          { x: direction * (photo ? 0 : 8), scale: photo ? 1.025 : 1, opacity: photo ? 0.55 : 0.1 },
          {
            x: 0,
            scale: 1,
            opacity: 1,
            duration: photo ? 0.42 : 0.3,
            ease: 'power3.out',
            delay: Math.min(i, 3) * 0.02,
            clearProps: 'opacity,transform',
          },
        )
      })
    }, root)
    return () => ctx.revert()
  }, [root, at, count, selector])
}

// Take the pointer only on horizontal intent, leaving normal page scroll intact.
export function useFlick(
  root: RefObject<HTMLElement | null>,
  step: (delta: number) => void,
  selector: string,
  strength = 0.46,
) {
  const pointer = useRef<{
    id: number
    x: number
    y: number
    time: number
    pos: number
    velocity: number
    moving: boolean
    node: HTMLElement
    limit: number
  } | null>(null)
  const block = useRef(false)
  function finish(e: React.PointerEvent, cancel = false) {
    const drag = pointer.current
    if (!drag || drag.id !== e.pointerId) return
    pointer.current = null
    if (!drag.moving) return
    const dx = e.clientX - drag.x
    const velocity = e.timeStamp - drag.time < 90 ? drag.velocity : 0
    const distance = dx + velocity * 75
    const advance = !cancel && Math.abs(dx) > 12 && Math.abs(distance) > Math.min(drag.limit * 0.44, 70)
    const node = drag.node
    const from = node.style.translate
    node.style.removeProperty('translate')
    if (from && !reduced() && node.animate) {
      node.animate([{ translate: from }, { translate: '0px 0px' }], {
        duration: 380,
        easing: 'cubic-bezier(.2,1.13,.3,1)',
      })
    }
    if (advance) step(-Math.sign(distance))
  }
  return {
    onPointerDown(e: React.PointerEvent) {
      if (!e.isPrimary || e.button !== 0) return
      block.current = false
      if ((e.target as Element).closest('.switches, .caseIndex, a, .act, summary, .portraitLink, .choiceTrigger, .choicePosition'))
        return
      const node = root.current?.querySelector<HTMLElement>(selector)
      if (!node) return
      pointer.current = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        time: e.timeStamp,
        pos: e.clientX,
        velocity: 0,
        moving: false,
        node,
        limit: Math.min(Math.max(node.offsetWidth * 0.32, 76), 200),
      }
    },
    onPointerMove(e: React.PointerEvent) {
      const drag = pointer.current
      if (!drag || drag.id !== e.pointerId) return
      const dx = e.clientX - drag.x
      if (!drag.moving) {
        if (Math.abs(e.clientY - drag.y) > Math.max(7, Math.abs(dx))) {
          pointer.current = null
          return
        }
        if (Math.abs(dx) < 7) return
        e.currentTarget.setPointerCapture?.(drag.id)
        block.current = drag.moving = true
      }
      drag.velocity = Math.max(
        -1.6,
        Math.min(1.6, (e.clientX - drag.pos) / Math.max(e.timeStamp - drag.time, 12)),
      )
      drag.time = e.timeStamp
      drag.pos = e.clientX
      if (!reduced())
        drag.node.style.translate = drag.limit * Math.tanh((dx * strength) / drag.limit) + 'px 0px'
    },
    onPointerUp: (e: React.PointerEvent) => finish(e),
    onPointerCancel: (e: React.PointerEvent) => finish(e, true),
    onLostPointerCapture(e: React.PointerEvent) {
      // Ignore the original touch target losing implicit capture to this slider.
      if (e.target === e.currentTarget) finish(e, true)
    },
    onPointerLeave(e: React.PointerEvent) {
      if (!pointer.current?.moving) finish(e, true)
    },
    onClickCapture(e: React.MouseEvent) {
      if (block.current && e.detail) {
        e.preventDefault()
        e.stopPropagation()
      }
      block.current = false
    },
  }
}
