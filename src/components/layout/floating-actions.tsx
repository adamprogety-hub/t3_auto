"use client";

import { useLayoutEffect, useRef } from "react";
import { Icon } from "../folio/Ui";
import { channels } from "../folio/channels";
import { MailFilledIcon, PhoneFilledIcon, TelegramIcon } from "../ui/brand-icons";

export function FloatingActions() {
  const slot = useRef<HTMLDivElement>(null)
  const actions = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const target = slot.current!
    const bar = actions.current!
    const brief = document.getElementById("project-brief")
    const configurator = document.getElementById("configurator")
    const topLink = bar.querySelector<HTMLAnchorElement>(".quickTop")!
    const reduce = matchMedia("(prefers-reduced-motion: reduce)")
    const group = bar.querySelector<HTMLElement>(".quickLinks")!
    const links = Array.from(group.querySelectorAll("a"))
    links.splice(2, 0, topLink) // Visual order in the closing fan.
    const mobile = matchMedia("(max-width: 760px), (pointer: coarse)")
    const hover = matchMedia("(hover:hover)")
    const toggle = bar.querySelector("button")!
    const events = new AbortController()
    const { signal } = events
    let flights: Animation[] = []
    let frame = 0
    let turningPoint = window.scrollY
    let expanded = false
    let automatic = false
    let fan = false
    let idle = 0
    let check = 0

    function expand(open: boolean, auto = false) {
      turningPoint = Math.max(0, window.scrollY)
      automatic = open && auto
      expanded = open
      if (!open) bar.removeAttribute("data-moving")
      bar.toggleAttribute("data-expanded", open)
      group.inert = !open && !fan
      bar.removeAttribute("data-obstructed")
      if (!open && !fan) checkSpaceSoon()
      toggle.setAttribute("aria-expanded", String(open))
      toggle.setAttribute("aria-label", open ? "Скрыть быстрые действия" : "Связь — показать быстрые действия")
    }

    // Only the contact links fly out of the collapsed button. The arrow
    // starts from its own position above the toggle.
    function move(next: boolean, overForm: boolean) {
      const animate = !reduce.matches && bar.hasAttribute("data-visible") && !overForm && window.scrollY > 152
      const interrupted = flights.some(flight => flight.playState === "running")
      const fromButton = !fan && !expanded && !interrupted
      const origin = toggle.getBoundingClientRect()
      const before = animate ? links.map(link => fromButton && link !== topLink ? origin : link.getBoundingClientRect()) : []
      flights.forEach(flight => flight.cancel())
      const transferFocus = next && document.activeElement === toggle
      fan = next
      bar.toggleAttribute("data-moving", !fan)
      bar.toggleAttribute("data-fan", fan)
      expand(!fan && !overForm, true)
      if (transferFocus) links[0].focus({ preventScroll: true })
      if (!animate) return
      const after = links.map(link => link.getBoundingClientRect())
      flights = links.map((link, index) => {
        const a = before[index], b = after[index]
        // A jump via a hash link can put the old position several viewports away.
        const local = a.bottom > 0 && a.top < innerHeight
        const x = local ? a.left - b.left + (a.width - b.width) / 2 : 0
        const y = local ? a.top - b.top + (a.height - b.height) / 2 : 12
        const folded = fromButton && link !== topLink
        const scale = folded ? .52 : Math.min(1.1, a.height / b.height)
        const lift = Math.min(38, Math.abs(x) * .1)
        return link.animate([
          { transform: `translate(${x}px, ${y}px) scale(${scale})`, opacity: folded || !local ? 0 : 1 },
          { transform: `translate(${x * .45}px, ${y * .45 - lift}px) scale(${.55 + scale * .45})`, opacity: 1, offset: .55 },
          { transform: "none", opacity: 1 },
        ], {
          duration: fan ? 570 : 410, delay: interrupted ? 0 : (fan ? index : links.length - 1 - index) * 24,
          easing: "cubic-bezier(.23,.72,.24,1)", fill: "backwards",
        })
      })
    }

    const busy = () => !!bar.querySelector(":focus-visible") || (hover.matches && bar.matches(":hover"))

    // Only hit-test after scrolling has settled. The folded button may sit on
    // top of a calculation, a form field or an accordion's disclosure button.
    function checkSpace() {
      if (mobile.matches || fan || expanded || busy() || !bar.hasAttribute("data-visible")) return
      const { right, top, height } = toggle.getBoundingClientRect()
      const arrow = topLink.getBoundingClientRect()
      const protectedContent = "button,a,input,textarea,summary,label,h2,h3,p,th,td,dt,dd,.serviceFacts,.signalRow,.cabOption,.projectTotal,.projectMenu,.projectPreparation,.footBase,.fileLine"
      const covers = (x: number, y: number) =>
        document.elementsFromPoint(x, y).some(el => !bar.contains(el) && el.closest(protectedContent))
      const covered = [5, height / 2, height - 5].some(offset =>
        [right - 10, right - 54, right - 98].some(x => covers(x, top + offset)) ||
        covers(arrow.left + arrow.width / 2, arrow.top + offset)
      )
      bar.toggleAttribute("data-obstructed", covered)
    }
    function checkSpaceSoon() {
      clearTimeout(check)
      if (!mobile.matches) check = window.setTimeout(checkSpace, 320)
    }
    function onIdle() {
      if (!fan && automatic && !busy()) expand(false)
    }

    function update() {
      frame = 0
      const rect = target.getBoundingClientRect()
      const y = Math.max(0, window.scrollY)
      const dock = rect.bottom + (fan ? -12 : 16) <= innerHeight && rect.bottom > 0
      // On phones the dock stays available throughout the contact form.
      const bounds = !mobile.matches && !dock && brief?.getBoundingClientRect()
      const overForm = !!bounds && bounds.top < innerHeight && bounds.bottom > innerHeight - 90 &&
        !bar.querySelector(":focus-visible")
      // Leave the numeric controls and totals clear while the user scrolls up.
      const panel = configurator?.getBoundingClientRect()
      const overConfig = panel && panel.top < innerHeight && panel.bottom > innerHeight - 150
      const visible = y > 152 && !overForm
      // The configurator keeps a narrow right gutter for the two round controls.
      bar.toggleAttribute("data-compact", !!overConfig && mobile.matches)
      if (dock !== fan) {
        move(dock, overForm)
      } else if (!visible || fan || (overConfig && (!expanded || automatic) && !busy())) {
        if (expanded) expand(false)
        turningPoint = y
      } else if (!bar.querySelector("a:focus-visible")) {
        // Ignore small reversals on a trackpad and Safari's elastic scroll.
        if (expanded) {
          turningPoint = Math.min(turningPoint, y)
          if (y - turningPoint > 24) {
            expand(false)
          }
        } else {
          turningPoint = Math.max(turningPoint, y)
          if (turningPoint - y > 40) {
            expand(true, true)
          }
        }
      }
      bar.toggleAttribute("data-visible", visible)
      if (!visible || mobile.matches) bar.removeAttribute("data-obstructed")
      clearTimeout(idle)
      if (!expanded && !fan) checkSpaceSoon()
      if (automatic) idle = window.setTimeout(onIdle, 2600)
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    toggle.addEventListener("click", () => expand(!expanded), { signal })
    document.addEventListener("keydown", event => {
      if (event.key !== "Escape" || !expanded) return
      if (bar.contains(document.activeElement)) toggle.focus({ preventScroll: true })
      expand(false)
    }, { signal })
    function outside(event: Event) {
      if (expanded && !bar.contains(event.target as Node)) {
        expand(false)
      }
    }
    bar.addEventListener("focusout", checkSpaceSoon, { signal })
    document.addEventListener("pointerdown", outside, { signal, passive: true })
    document.addEventListener("focusin", outside, { signal })
    bar.addEventListener("pointerleave", () => {
      if (!expanded) checkSpaceSoon()
      if (automatic) {
        clearTimeout(idle)
        idle = window.setTimeout(onIdle, 900)
      }
    }, { signal })
    mobile.addEventListener("change", schedule, { signal })
    reduce.addEventListener("change", () => flights.forEach(flight => flight.cancel()), { signal })
    group.inert = true
    update()
    const resize = new ResizeObserver(schedule)
    resize.observe(document.body)
    window.addEventListener("scroll", schedule, { passive: true, signal })
    window.addEventListener("resize", schedule, { signal })
    return () => {
      events.abort()
      resize.disconnect()
      clearTimeout(idle)
      clearTimeout(check)
      cancelAnimationFrame(frame)
      flights.forEach(flight => flight.cancel())
    }
  }, [])

  return (
    <div className="fanSlot" ref={slot}>
      <nav className="quickDock" aria-label="Быстрые действия" ref={actions}>
        <button type="button" className="quickToggle" aria-expanded="false"
          aria-controls="quick-links" aria-label="Связь — показать быстрые действия">
          <span>Связь</span>
          <Icon name="plus" size={22} />
        </button>
        <div className="quickLinks" id="quick-links">
          <a href={channels.phone} aria-label="Позвонить в Т3" title="Позвонить">
            <span><PhoneFilledIcon className="quickPhone" /><b>Позвонить</b></span>
          </a>
          <a href={channels.email} aria-label="Написать на почту" title="Написать на почту">
            <span><MailFilledIcon className="quickMail" /><b>Почта</b></span>
          </a>
          <a href={channels.telegram} target="_blank" rel="noopener noreferrer" aria-label="Написать в Telegram">
            <span><TelegramIcon className="quickTelegram" /><b>Telegram</b></span>
          </a>
          <a href={channels.max} target="_blank" rel="noopener noreferrer" aria-label="Открыть MAX">
            <span><img src="/studio/max-mark.png" width={23} height={23} alt="" /><b>MAX</b></span>
          </a>
        </div>
        <a href="#top" className="quickTop" aria-label="Наверх"><span><Icon name="up" size={22} /></span></a>
      </nav>
    </div>
  )
}
