import { gsap } from 'gsap'

const detailNames: Record<string, string> = {
  'about-details': 'Кейсы',
  'vendors-details': 'Сертификаты',
  'contacts-details': 'Реквизиты',
}

// Move one translucent selection between links. Read layout at most once per frame.
export function followNavigation(header: HTMLElement, openMobile: () => void) {
  const links = header.querySelector<HTMLElement>('.islandLinks')!
  const lens = links.querySelector<HTMLElement>('.navLens')!
  const hero = document.getElementById('top')!
  const more = links.querySelector<HTMLElement>('.moreToggle')!
  const capsule = header.querySelector<HTMLButtonElement>('.islandCapsule')!
  const label = capsule.querySelector<HTMLElement>('#island-section')!
  const menuToggle = header.querySelector<HTMLButtonElement>('.islandToggle')!
  const anchors = new Map(Array.from(links.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'),
    anchor => [anchor.hash.slice(1), anchor] as const))
  // Document order also covers sections listed under «Ещё» and the gaps between blocks.
  const sections = Array.from(document.querySelectorAll<HTMLElement>('main [id], .siteFoot'))
    .filter(el => anchors.has(el.id) || el.id === 'start' || el.matches('.siteFoot'))
    .reverse()
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const narrow = matchMedia('(max-width: 760px)')
  const listeners = new AbortController()
  const { signal } = listeners
  let frame = 0
  let current: HTMLElement | null = null
  let hover: HTMLElement | null = null
  let keyboard: HTMLElement | null = null
  let shown: HTMLElement | null = null

  let compact = false
  let turningPoint = 0
  let hoverTimer = 0

  function setCompact(next: boolean) {
    if (compact === next) return
    clearTimeout(hoverTimer)
    compact = next
    header.toggleAttribute('data-compact', next)
    if (next && hover) {
      hover = null
      move()
    }
  }

  function reveal() {
    turningPoint = Math.max(0, scrollY)
    setCompact(false)
  }
  capsule.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse' && !narrow.matches && !capsule.matches(':focus-visible')) {
      hoverTimer = window.setTimeout(reveal, 160)
    }
  }, { signal })
  capsule.addEventListener('pointerleave', () => clearTimeout(hoverTimer), { signal })
  capsule.addEventListener('pointerdown', () => clearTimeout(hoverTimer), { signal })
  capsule.addEventListener('click', event => {
    reveal()
    if (narrow.matches) openMobile()
    if (event.detail === 0) {
      const item = narrow.matches ? menuToggle : current?.closest('.moreLinks') ? more : current
      const target = item ?? links.querySelector('a')
      target?.focus({ preventScroll: true })
    }
  }, { signal })

  function move(force = false) {
    const active = current?.closest('.moreLinks') ? more : current
    const next = narrow.matches ? null : (hover ?? keyboard ?? active)
    if (!force && shown === next) return
    const prev = shown
    shown = next
    gsap.killTweensOf(lens)
    if (!next) {
      gsap.to(lens, {
        opacity: 0,
        scale: 0.87,
        duration: motion.matches ? 0 : 0.19,
        ease: 'power2.out',
      })
      return
    }
    const x = next.offsetLeft
    const width = next.offsetWidth
    if (!prev || force || motion.matches) {
      gsap.set(lens, { x, width, opacity: 1, scale: 1 })
      if (!prev && !motion.matches && !force) {
        gsap.from(lens, { scale: .9, opacity: 0, duration: .26, ease: 'power3.out' })
      }
      return
    }

    // Set the new layout width once, then interpolate from the live visual
    // bounds. This also handles a rapid change of direction mid-flight.
    const before = lens.getBoundingClientRect()
    const left = links.getBoundingClientRect().left
    gsap.fromTo(lens,
      { width, x: before.left - left + (before.width - width) / 2, scaleX: before.width / width },
      { x, scaleX: 1, scaleY: 1, opacity: 1, duration: .36, ease: 'power3.out' },
    )
  }
  function track() {
    frame = 0
    const line = innerHeight * 0.34
    const section = sections.find(el => el.getBoundingClientRect().top <= line)
    const page = section ? anchors.get(section.id) ?? null : null
    const detail = section?.querySelector<HTMLElement>('.inlineView')
    const detailName = detail && detail.getBoundingClientRect().top <= line ? detailNames[detail.id] : null
    const name = detailName ?? page?.textContent ?? (section?.id === 'start' ? 'Начать проект' : 'Разделы сайта')
    if (label.textContent !== name) {
      label.textContent = name
      if (compact && !motion.matches) {
        gsap.fromTo(label, { opacity: 0, y: 3 }, { opacity: 1, y: 0, duration: .24, overwrite: true })
      }
    }
    const y = Math.max(0, scrollY)
    header.classList.toggle('onPaper', hero.getBoundingClientRect().bottom < 48)
    header.classList.toggle('docked', y > 45)

    // Ignore tiny trackpad reversals and never fold an open menu or focused links.
    if (!section || y <= 45 || header.matches('[data-open]') || more.matches('[aria-expanded=true]') ||
        (!compact && header.querySelector(':focus-visible'))) {
      reveal()
    } else if (compact) {
      turningPoint = Math.max(turningPoint, y)
      if (turningPoint - y >= 32 && !capsule.matches(':focus-visible')) reveal()
    } else {
      turningPoint = Math.min(turningPoint, y)
      if (y - turningPoint >= 64) {
        setCompact(true)
        turningPoint = y
      }
    }
    if (current === page) return
    current?.removeAttribute('aria-current')
    current = page
    current?.setAttribute('aria-current', 'location')
    move()
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(track)
  }
  const linkFor = (target: EventTarget | null) =>
    target instanceof Element && links.contains(target) ? target.closest<HTMLElement>('.islandLinks > :is(a,button)') : null
  links.addEventListener(
    'pointerover',
    (e) => {
      if (e.pointerType === 'touch' || narrow.matches) return
      const item = linkFor(e.target)
      if (item) {
        hover = item
        move()
      }
    },
    { signal },
  )
  links.addEventListener(
    'pointerleave',
    () => {
      hover = null
      move()
    },
    { signal },
  )
  links.addEventListener(
    'focusin',
    (e) => {
      const item = linkFor(e.target)
      if (item?.matches(':focus-visible')) {
        keyboard = item
        move()
      }
    },
    { signal },
  )
  links.addEventListener(
    'focusout',
    () => {
      keyboard = null
      move()
    },
    { signal },
  )
  window.addEventListener('scroll', queue, { passive: true, signal })
  const refresh = () => {
    if (narrow.matches) hover = null
    queue()
    move(true)
  }
  const observer = new ResizeObserver(refresh)
  observer.observe(links)
  const measure = new ResizeObserver(() => {
    header.style.setProperty('--capsule-half', capsule.offsetWidth / 2 + 'px')
  })
  measure.observe(capsule)
  const layout = new ResizeObserver(queue)
  layout.observe(document.querySelector('main')!)
  motion.addEventListener('change', refresh)
  narrow.addEventListener('change', refresh)
  window.addEventListener('resize', queue, { passive: true, signal })
  track()
  return () => {
    listeners.abort()
    observer.disconnect()
    measure.disconnect()
    layout.disconnect()
    clearTimeout(hoverTimer)
    motion.removeEventListener('change', refresh)
    narrow.removeEventListener('change', refresh)
    cancelAnimationFrame(frame)
    gsap.killTweensOf([lens, label])
  }
}
