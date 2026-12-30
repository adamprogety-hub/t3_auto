'use client'

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Icon } from '../folio/Ui'
import { openCookiePolicy } from '../modals/header-modals'

const storageKey = 'acengine_cookie_consent'

export function CookieConsent() {
  const [visible, setVisible] = useState(false)
  const banner = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    try {
      if (localStorage.getItem(storageKey)) return
    } catch {
      // The visitor can still choose for this page when storage is disabled.
    }
    const timer = window.setTimeout(() => setVisible(true), 200)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    const node = banner.current
    if (!node || !visible) return
    // Keep the hero controls clear even when the notice wraps or text is enlarged.
    const observer = new ResizeObserver(() => {
      document.body.style.setProperty('--cookie-height', node.offsetHeight + 'px')
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [visible])

  function choose(choice: 'essential_only' | 'accepted') {
    try {
      localStorage.setItem(storageKey, choice)
    } catch {
      // Storage may be unavailable in private browsing.
    }
    setVisible(false)
  }

  return (
    <AnimatePresence onExitComplete={() => document.body.style.removeProperty('--cookie-height')}>
      {visible && (
        <motion.aside className="cookie-banner" ref={banner} aria-label="Использование cookie" aria-live="polite"
          initial={{ opacity: 0, y: reduced ? 0 : 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduced ? 0 : 10 }}
          transition={{ duration: reduced ? 0 : .28, ease: [.22, .77, .24, 1] }}>
          <div className="cookieIntro">
            <p>
              Используем cookie и рекомендательные технологии.{' '}
              <button type="button" className="cookiePolicy" onClick={openCookiePolicy} aria-haspopup="dialog"
                aria-label="Подробнее о cookie — политика конфиденциальности">Подробнее</button>
            </p>
            <button type="button" className="cookieDismiss" onClick={() => choose('essential_only')}
              aria-label="Закрыть уведомление и оставить базовые cookie" title="Оставить только базовые cookie">
              <Icon name="chevron" />
            </button>
          </div>
          <div className="cookieChoices">
            <button type="button" onClick={() => choose('essential_only')}>Только базовые</button>
            <button type="button" onClick={() => choose('accepted')}>Принять все</button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
