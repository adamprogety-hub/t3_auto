'use client'

import { useState, useRef, type ReactNode } from 'react'
import { FloatingActions } from '../layout/floating-actions'
import { resetSection } from './InlineView'
import { useFlick, useSwap } from './Motion'

type Start = () => void

export function Action({ children, click }: { children: ReactNode; click: Start }) {
  return (
    <button className="act" onClick={click}>{children}</button>
  )
}

export function focusSection(id: string) {
  if (id === 'project-brief') resetSection('contacts')
  requestAnimationFrame(() => {
    const target = document.getElementById(id)
    target?.focus({ preventScroll: true })
    target?.scrollIntoView({ block: 'start', behavior: 'instant' })
  })
}

export function Discuss({ onClick }: { onClick: Start }) {
  return <Action click={() => {
    onClick()
    focusSection('project-brief')
  }}>Обсудить задачу</Action>
}

export function usePager(length: number, selector: string, swap?: string) {
  const [at, setAt] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const step = (n: number) => setAt((i) => (i + length + n) % length)
  const swipe = useFlick(root, step, selector)
  useSwap(root, at, length, swap ?? '')
  return { at, setAt, prev: () => step(-1), next: () => step(1), swipe, root }
}

export function Closing() {
  return (
    <section className="closing" id="start" aria-labelledby="closing-title">
      <img alt="" src="/studio/horizon.webp" loading="lazy" />
      <h2 id="closing-title">Что вы хотите автоматизировать?</h2>
      <Action click={() => focusSection('project-brief')}>Начать проект</Action>
      <FloatingActions />
    </section>
  )
}
