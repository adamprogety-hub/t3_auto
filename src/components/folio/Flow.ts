import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// Each scene is driven by its own position in the viewport. No scroll interception.
export function pageMotion() {
  gsap.registerPlugin(ScrollTrigger)
  const mm = gsap.matchMedia()
  mm.add('(prefers-reduced-motion:no-preference)', () => {
    // Content enters once. Further scrolls and focus jumps leave text and
    // controls still. Only the background images follow the scroll position.
    const running = new Set<Animation>()
    const entrance = new IntersectionObserver(entries => {
      for (const { target, isIntersecting, boundingClientRect } of entries) {
        if (!isIntersecting) continue
        entrance.unobserve(target)
        if (boundingClientRect.top < innerHeight * .42 || target.matches(':focus-within')) continue
        const title = target.matches('h2')
        const animation = target.animate([
          { opacity: title ? .25 : .65, translate: title ? '0 14px' : '0 18px' },
          { opacity: 1, translate: '0 0' },
        ], { duration: title ? 440 : 530, easing: 'cubic-bezier(.22,.78,.22,1)' })
        running.add(animation)
        animation.onfinish = () => running.delete(animation)
      }
    }, { rootMargin: '0px 0px -24px 0px' })
    const content = [
      'main > section > h2', '.teamIntro h2', '.platformHead h2', '.cabHeader h2',
      '.serviceIndex', '.catalogPhotos', '.teamStats', '.feature', '.platformGrid',
      '.cabInputs', '.cabinetView', '.cabRight', '.resourcePhoto', '.resourceBody',
      '.contactSide', '.questionBanner', '.questionGrid',
    ]
    document.querySelectorAll(content.join(',')).forEach(node => entrance.observe(node))
    for (const [image, section] of [
      ['.imageHalf', '.workflow'], ['.questionPortrait', '.questionBanner'], ['.closing > img', '.closing'],
    ]) {
      gsap.fromTo(image, { scale: 1.055 }, {
        scale: 1, ease: 'sine.out',
        scrollTrigger: { trigger: section, start: 'top bottom', end: 'center 60%', scrub: .22 },
      })
    }
    // Keep the highlight under the pointer. Touch gets the same material at the contact point.
    const surface =
      '.act, .askLink, .heroActions > *, .sceneAction, .stamp, .sectorCaption, .inkAction, .switches button'
    let lit: HTMLElement | null = null
    let frame = 0,
      x = 0,
      y = 0
    const reset = () => {
      cancelAnimationFrame(frame)
      frame = 0
      lit?.removeAttribute('data-light')
      lit = null
    }
    const paint = () => {
      frame = 0
      if (!lit) return
      const box = lit.getBoundingClientRect()
      lit.style.setProperty('--lx', (x - box.left).toFixed(1) + 'px')
      lit.style.setProperty('--ly', (y - box.top).toFixed(1) + 'px')
      lit.dataset.light = 'true'
    }
    const point = (e: PointerEvent) => {
      if (!e.isPrimary || !(e.target instanceof Element)) return
      const next = e.target.closest<HTMLElement>(surface)
      if (lit !== next) {
        reset()
        lit = next
      }
      if (!lit) return
      x = e.clientX
      y = e.clientY
      if (!frame) frame = requestAnimationFrame(paint)
    }
    const up = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') reset()
    }
    const controller = new AbortController()
    const options = { passive: true, signal: controller.signal }
    // A quick tap can finish between two paints. Keep the visual press long
    // enough to register, without holding the click or capturing the pointer.
    const pressTime = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--press-time'))
    let pressed: HTMLElement | null = null
    let releaseTimer = 0
    const release = () => {
      clearTimeout(releaseTimer)
      pressed?.removeAttribute('data-pressed')
      pressed = null
    }
    const press = (event: PointerEvent | KeyboardEvent) => {
      if (!(event.target instanceof Element)) return
      if ('pointerType' in event) {
        if (!event.isPrimary || event.button !== 0) return
      } else if (event.repeat || (event.key !== 'Enter' && event.key !== ' ')) return
      const control = event.target.closest<HTMLElement>('button:enabled, summary, a[href]')
      if (!control || !control.matches('main *, .island *, .siteFoot *, .cookie-banner *, .privacy *')) return
      if ('key' in event && event.key === ' ' && control.matches('a')) return
      release()
      pressed = control
      pressed.setAttribute('data-pressed', '')
      releaseTimer = window.setTimeout(release, pressTime)
    }
    document.addEventListener('pointerdown', press, options)
    document.addEventListener('keydown', press, options)
    document.addEventListener('pointercancel', release, options)
    window.addEventListener('blur', release, options)
    document.addEventListener('pointermove', point, options)
    document.addEventListener('pointerdown', point, options)
    document.addEventListener('pointerup', up, options)
    document.addEventListener('pointercancel', reset, options)
    document.documentElement.addEventListener('pointerleave', reset, options)
    window.addEventListener('blur', reset, options)
    // Expanded answers, file forms and process details change the following sections' offsets.
    // A refresh interrupts native smooth scrolling. Wait for layout and
    // scrolling to settle, especially when following a link from an accordion.
    let pending = 0
    function scheduleRefresh() {
      clearTimeout(pending)
      pending = window.setTimeout(() => {
        pending = 0
        ScrollTrigger.refresh()
      }, 140)
    }
    const resize = new ResizeObserver(scheduleRefresh)
    window.addEventListener('scroll', () => { if (pending) scheduleRefresh() }, options)
    document.addEventListener('click', event => {
      if (!(event.target instanceof Element) || !event.target.closest('a[href^="#"]')) return
      document.querySelectorAll('.faqAnswer').forEach(answer => {
        answer.getAnimations().forEach(animation => animation.finish())
      })
    }, { capture: true, signal: controller.signal })
    resize.observe(document.querySelector('main')!)
    return () => {
      entrance.disconnect()
      running.forEach(animation => animation.cancel())
      resize.disconnect()
      clearTimeout(pending)
      controller.abort()
      release()
      reset()
    }
  })
  // Resolve a direct fragment before enabling smooth in-page links. The first
  // ScrollTrigger refresh can otherwise interrupt a long native anchor scroll.
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  if (location.hash && navigation?.type === 'navigate') {
    document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
  }
  document.documentElement.dataset.pageReady = ''
  return () => {
    delete document.documentElement.dataset.pageReady
    mm.revert()
  }
}
