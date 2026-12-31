'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { offers } from '../folio/offers'
import { openSection } from '../folio/InlineView'
import { Icon } from '../folio/Ui'
import { settle, useFlick } from '../folio/Motion'
import { GlassMark } from '../folio/GlassMark'
import { Controller } from '../folio/Controller'

export function Controls({
  prev,
  next,
  subject,
}: {
  prev: () => void
  next: () => void
  subject: string
}) {
  return (
    <div className="switches">
      <button onClick={prev} aria-label={'Назад · ' + subject}>
        <Icon name="right" />
      </button>
      <button onClick={next} aria-label={'Дальше · ' + subject}>
        <Icon name="right" />
      </button>
    </div>
  )
}
const interval = 7000

export function Hero({ select }: { select: (id: typeof offers[number]['service']) => void }) {
  const area = useRef<HTMLElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(0)
  const [paused, setPaused] = useState(false)
  const [visible, setVisible] = useState(false)
  const [choosing, setChoosing] = useState(false)
  const progress = useRef<HTMLSpanElement>(null)
  const clock = useRef<Animation | null>(null)
  const playing = visible && !paused && !choosing
  const offer = offers[at]
  const step = (delta: number) => setAt(i => (i + delta + offers.length) % offers.length)
  const swipe = useFlick(frame, step, '.controlUnit', .2)

  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setPaused(motion.matches)
    sync()
    motion.addEventListener('change', sync)
    return () => motion.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    let inView = false
    const sync = () => setVisible(inView && !document.hidden)
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= .35
      sync()
    }, { threshold: .35 })
    observer.observe(area.current!)
    document.addEventListener('visibilitychange', sync)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])

  // One clock for the visible fill and slide change, including pause/resume.
  useEffect(() => {
    const animation = progress.current!.animate(
      [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
      { duration: interval, fill: 'both' },
    )
    animation.pause()
    animation.onfinish = () => setAt(i => (i + 1) % offers.length)
    clock.current = animation
    return () => {
      animation.onfinish = null
      animation.cancel()
      clock.current = null
    }
  }, [at])

  useEffect(() => {
    if (playing) clock.current?.play()
    else clock.current?.pause()
  }, [at, playing])

  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const section = area.current!
    const mm = gsap.matchMedia()
    mm.add(
      '(prefers-reduced-motion: no-preference)',
      () => {
        const enter = gsap.timeline({ defaults: { ease: 'power3.out' } })
        enter
          .from(
            '.mastTitle span',
            {
              yPercent: 18,
              opacity: 0,
              duration: 0.6,
              stagger: 0.075,
              clearProps: 'transform,opacity',
            },
            0,
          )
          .from(
            '.glassMark svg',
            { opacity: 0, y: 18, duration: 1, clearProps: 'transform,opacity' },
            0.1,
          )
          .from(
            '.controlUnit',
            { xPercent: 2, opacity: 0.6, duration: 0.95, clearProps: 'transform,opacity' },
            0,
          )
          .from(
            '.mastLead, .heroActions > *',
            {
              y: 14,
              opacity: 0,
              stagger: 0.065,
              duration: 0.65,
              clearProps: 'transform,opacity',
            },
            0.16,
          )
          .from(
            '.stamp',
            {
              scale: 0.96,
              opacity: 0,
              duration: 0.56,
              ease: settle,
              clearProps: 'transform,opacity',
            },
            0.25,
          )

        // Keep links and the service picker in the page flow throughout the exit.
        gsap.timeline({
          defaults: { ease: 'none', duration: 1 },
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.25,
          },
        })
          .to('.heroVisual', { yPercent: 8, scale: 1.07, transformOrigin: '55% 55%' }, 0)
          .to('.glassMark', { yPercent: 19 }, 0)
      },
      section,
    )
    return () => mm.revert()
  }, [])
  return (
    <section id="top" className="mast" ref={area} aria-label="Автоматизация производства">
      <div className="mastFrame" data-product={offer.service ?? 'drive'} ref={frame} {...swipe}>
        <GlassMark />
        <Controller at={at} />
        <div className="mastCopy">
          <div aria-live={paused ? 'polite' : 'off'} aria-atomic="true">
            <div key={at} className="offerCopy">
              <h1 className="mastTitle">
                <span>{offer.headline[0]}</span> <span>{offer.headline[1]}</span>
              </h1>
              <p className="mastLead">{offer.lead}</p>
            </div>
          </div>
          <div className="heroActions"
            onPointerEnter={event => { if (event.pointerType === 'mouse') setChoosing(true) }}
            onPointerLeave={event => setChoosing(!!event.currentTarget.querySelector(':focus-visible'))}
            onFocus={event => { if (event.target.matches(':focus-visible')) setChoosing(true) }}
            onBlur={event => setChoosing(matchMedia('(hover:hover)').matches && event.currentTarget.matches(':hover'))}>
            <a className="primaryAction" href="#configurator" onClick={() => select(offer.service)}>
              Подобрать решение <Icon name="diagonal" />
            </a>
            <button
              type="button"
              className="viewCases"
              onClick={() => openSection('about', '')}
              aria-label="Наши кейсы — посмотреть проекты Т3"
            >
              Наши кейсы
            </button>
          </div>
        </div>
        <div className="stamp" role="group" aria-label="Предложения Т3"
          onKeyDown={event => {
            if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
            event.preventDefault()
            step(event.key === 'ArrowRight' ? 1 : -1)
          }}>
          <button type="button" className="stampItem" onClick={() => setPaused(!paused)}
            aria-label={offer.label + `, ${at + 1} из ${offers.length}` + (paused ? ' — продолжить показ' : ' — пауза')}
            title={paused ? 'Продолжить показ' : 'Приостановить показ'}>
            <span className="stampCover">
              <img key={at} alt="" draggable="false" src={offer.image} />
            </span>
            <span className="stampText">
              <span className="stampName" key={at}>{offer.label}</span>
              <span className="stampSteps" aria-hidden="true">
                {offers.map((slide, i) => (
                  <i key={slide.label} data-on={i === at || undefined}>
                    {i === at && <span ref={progress} />}
                  </i>
                ))}
                <span className="stampMode">{paused ? 'Продолжить' : 'Пауза'}</span>
              </span>
            </span>
          </button>
          <Controls prev={() => step(-1)} next={() => step(1)} subject="Предложения Т3" />
        </div>
      </div>
    </section>
  )
}
