'use client'

import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'

type Destination = { about: string; vendors: 'certificates'; contacts: true }

export function openSection<K extends keyof Destination>(id: K, value: Destination[K]) {
  document.getElementById(id)?.dispatchEvent(new CustomEvent('section:open', { detail: value }))
}

export function resetSection(id: string) {
  document.getElementById(id)?.dispatchEvent(new Event('section:reset'))
}

export function useInlineView<T>(id: string) {
  const [view, setView] = useState<T | null>(null)
  const origin = useRef<HTMLElement | null>(null)
  const external = useRef(false)

  function change(next: T | null) {
    if (next !== null) {
      external.current = false
      origin.current = document.activeElement as HTMLElement | null
    } else if (document.activeElement?.closest('.inlineView')) {
      origin.current?.focus({ preventScroll: true })
      origin.current?.scrollIntoView({ block: 'nearest' })
    }
    setView(next)
  }

  useLayoutEffect(() => {
    const host = document.getElementById(id)!
    const controller = new AbortController()
    const options = { signal: controller.signal }
    host.addEventListener('section:open', e => {
      const next = (e as CustomEvent<T>).detail
      external.current = true
      origin.current = host.querySelector<HTMLElement>('[aria-controls="' + id + '-details"]')
      if (next === view) {
        host.querySelector<HTMLElement>('.inlineView')?.scrollIntoView({ block:'start' })
      } else setView(next)
    }, options)
    host.addEventListener('section:reset', () => setView(null), options)
    if (view !== null) {
      const panel = host.querySelector<HTMLElement>('.inlineView')!
      panel.focus({ preventScroll:true })
      // Keep local triggers visible. A navigation link goes directly to the new content.
      panel.scrollIntoView({ block: external.current || panel.offsetHeight > innerHeight - 130 ? 'start' : 'nearest' })
      host.addEventListener('keydown', e => {
        if (e.key === 'Escape' && !host.querySelector('.choiceTrigger[aria-expanded="true"]')) {
          origin.current?.focus({ preventScroll:true })
          origin.current?.scrollIntoView({ block:'nearest' })
          setView(null)
        }
      }, options)
    }
    return () => controller.abort()
  }, [id, view])
  return [view, change] as const
}

export function InlineView({ id, variant, children }: {
  id: string; variant: string; children: ReactNode
}) {
  return (
    <div id={id} tabIndex={-1} className={'inlineView ' + variant}>
      {children}
    </div>
  )
}
