'use client'

import { useState, useRef, useEffect } from 'react'
import { LogoMark } from '@/components/ui/logo'
import { Icon } from '../folio/Ui'
import { followNavigation } from '../folio/navigation'
import { openSection } from '../folio/InlineView'

const links = [
  ['services', 'Решения'],
  ['configurator', 'Конфигуратор'],
  ['about', 'Компания'],
] as const

export function Navbar() {
  const [menu, toggle] = useState(false)
  const [more, expand] = useState(false)
  const head = useRef<HTMLDivElement>(null)
  const nav = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (nav.current) nav.current.scrollTop = 0
  }, [menu, more])

  useEffect(() => {
    const el = head.current!
    const detach = followNavigation(el, () => toggle(true))
    const mobile = matchMedia('(max-width:760px)')
    const collapse = () => {
      toggle(false)
      expand(false)
    }
    const close = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      const secondary = el.querySelector<HTMLButtonElement>('.moreToggle[aria-expanded=true]')
      if (secondary) {
        expand(false)
        secondary.focus()
        return
      }
      el.querySelector<HTMLButtonElement>('.islandToggle[aria-expanded=true]')?.focus()
      collapse()
    }
    const outside = (e: Event) => {
      if (!el.contains(e.target as Node)) collapse()
    }
    mobile.addEventListener('change', collapse)
    window.addEventListener('focusin', outside)
    window.addEventListener('keydown', close)
    window.addEventListener('pointerdown', outside)
    return () => {
      detach()
      mobile.removeEventListener('change', collapse)
      window.removeEventListener('focusin', outside)
      window.removeEventListener('keydown', close)
      window.removeEventListener('pointerdown', outside)
    }
  }, [])
  return (
    <div
      ref={head}
      className="island"
      data-open={menu || undefined}
      data-more={more || undefined}
      role="navigation"
      aria-label="Основное меню"
      onClick={(e) => {
        if ((e.target as Element).closest('a,button:not([aria-expanded],.islandCapsule)')) {
          toggle(false)
          expand(false)
        }
      }}
    >
      <button type="button" className="islandCapsule" aria-controls="nav"
        aria-label="Развернуть навигацию" aria-describedby="island-section">
        <span className="capsuleMark"><LogoMark /></span>
        <span id="island-section" />
        <Icon name="chevron" size={16} />
      </button>
      <a className="emblem" href="#top" aria-label="Т3 Автоматизация, на главную">
        <LogoMark />
        <span className="brandName">Т3 Автоматизация</span>
      </a>
      <button
        aria-controls="nav"
        aria-expanded={menu}
        className="islandToggle"
        aria-label={menu ? 'Закрыть меню' : 'Открыть меню'}
        onClick={() => {
          expand(false)
          toggle(!menu)
        }}
      >
        <Icon name="chevron" size={20} />
      </button>
      <div ref={nav} id="nav" className="islandLinks">
        {links.map(([href, t]) => (
          <a key={href} href={'#' + href}>
            {t}
          </a>
        ))}
        <button onClick={() => openSection('about', '')}>Кейсы</button>
        <button className="moreToggle" aria-expanded={more} aria-controls="moreLinks" onClick={() => expand(!more)}>
          <span>Ещё</span><span className="backLabel">Назад</span>
          <Icon name="chevron" />
        </button>
        <div id="moreLinks" className="moreLinks">
          <a href="#problems">Задачи</a>
          <a href="#process">Этапы</a>
          <a href="#vendors">Платформы</a>
          <a href="#faq">Вопросы</a>
          <a href="#cooperation">Партнёрам</a>
          <a href="#lead-magnet">Материалы</a>
          <button onClick={() => openSection('vendors', 'certificates')}>Сертификаты</button>
          <button onClick={() => openSection('contacts', true)}>Реквизиты</button>
          <a href="#contacts">Контакты</a>
        </div>
        <i className="navLens" aria-hidden="true" />
      </div>
      <a className="navBrief" href="#contacts">
        Обсудить проект
      </a>
    </div>
  )
}
