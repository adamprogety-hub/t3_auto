'use client'

import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { settle } from '../folio/Motion'
import { InlineView, useInlineView } from '../folio/InlineView'
import { Icon } from '../folio/Ui'
import { Discuss } from '../folio/Editorial'
import type { Stage } from '../folio/stages'

interface ProblemItem {
  title: string
  task: string
  image: string
  description: string
  solution: string
  systems: string
  stage: Stage
}

const sectors: ProblemItem[] = [
  {
    title: 'Импортозамещение',
    task: 'Замена РСУ и ПАЗ',
    image: '/studio/retrofit.webp',
    description: 'Для действующей системы всё сложнее закупать запасные модули и продлевать лицензии. Важно спланировать замену с учётом графика производства.',
    solution: 'Проверяем совместимость полевых приборов с новыми контроллерами. Готовим план поэтапного перехода на «БАЗИС», «СУРА» или TREI.',
    systems: 'Контроллеры РСУ и ПАЗ, модули ввода-вывода и искрозащиты',
    stage: 'Обследование',
  },
  {
    title: 'Безопасность КИИ',
    task: 'Выбор оборудования и ПО',
    image: '/studio/infrastructure.webp',
    description: 'Для объекта критической информационной инфраструктуры нужно подобрать оборудование и ПО с учётом требований к защите информации.',
    solution: 'Уточняем требования вместе со службой информационной безопасности заказчика. Проверяем реестровые записи и сертификаты для выбранных компонентов.',
    systems: 'Серверы SCADA, рабочие места операторов, шлюзы телемеханики',
    stage: 'Проектирование',
  },
  {
    title: 'Генподряд',
    task: 'Инженеры АСУ ТП для проекта',
    image: '/studio/contract.webp',
    description: 'У генподрядчика нет своей команды автоматизации. Схемы, программы и пусконаладку нужно увязать с общим графиком строительства.',
    solution: 'Берём на себя раздел АСУ ТП от технического задания до сдачи. Согласуем с генподрядчиком границы работ, сроки и порядок приёмки.',
    systems: 'Разделы АТХ, АСУ ТП и ПАЗ, программы ПЛК и операторских панелей',
    stage: 'Проектирование',
  },
  {
    title: 'Сборка шкафов',
    task: 'Контроль сборки и документация',
    image: '/studio/assembly.webp',
    description: 'Заказчику важно видеть ход сборки до поставки, а после запуска быстро находить актуальные схемы каждого шкафа.',
    solution: 'Фиксируем этапы сборки на фото и открываем заказчику доступ к статусу работ. QR-код на шкафу ведёт к электронному паспорту и схемам.',
    systems: 'Шкафы управления, учёта электроэнергии и анализа газов и жидкостей',
    stage: 'Производство',
  },
  {
    title: 'Диспетчеризация',
    task: 'Единый центр управления',
    image: '/studio/controlroom.webp',
    description: 'Объекты передают данные в разные системы. Диспетчеру приходится переключаться между экранами, чтобы увидеть связь между событиями.',
    solution: 'Объединяем сигналы площадок на платформе «КАСКАД Цифра», настраиваем обмен по OPC UA, общие тренды и архив событий.',
    systems: 'SCADA, базы данных реального времени, интеграция с MES и ERP',
    stage: 'Разработка ПО',
  },
  {
    title: 'Сдача объекта',
    task: 'Испытания и приёмка',
    image: '/studio/approval.webp',
    description: 'Перед приёмкой нужно подтвердить работу системы под нагрузкой и собрать протоколы испытаний. Пропуски в документации могут задержать запуск.',
    solution: 'Проводим комплексное опробование, оформляем протоколы пусконаладки и проверяем комплект исполнительной документации перед сдачей.',
    systems: 'Протоколы ПНР, акты опробования, документы о поверке приборов',
    stage: 'Пусконаладка',
  },
]

const firstSector = 3
const cycle = (index: number) => ((index % sectors.length) + sectors.length) % sectors.length
function fanPose(i: number, at: number, spread = 1) {
  const step = cycle(i - at + sectors.length / 2) - sectors.length / 2
  const distance = Math.abs(step)
  const angle = step * 28 * spread
  const radians = (angle * Math.PI) / 180
  const x = 1.96 * Math.sin(radians) + Math.sign(step) * 0.105 * Math.max(0, distance - 1) * spread
  const y = 1.96 * (1 - Math.cos(radians)) + 0.035 * distance * spread
  return {
    x,
    y,
    angle,
    zIndex: Math.round(100 - distance * 24),
    opacity: Math.min(1, Math.max(0, (2.75 - distance) * 2.5)),
  }
}

function position(i: number, at: number, spread = 1) {
  const { x, y, angle, zIndex, opacity } = fanPose(i, at, spread)
  return {
    transform:
      'translate3d(' +
      (100 * x - 50).toFixed(3) +
      '%,' +
      ((100 * y) / 1.2).toFixed(3) +
      '%,0) rotate(' +
      angle.toFixed(3) +
      'deg)',
    zIndex,
    opacity,
  }
}

export function Problems({ openStage, request }: {
  openStage: (stage: Stage, task: string) => void
  request: (subject: string) => void
}) {
  const [detail, show] = useInlineView<ProblemItem>('problems')
  const root = useRef<HTMLElement>(null)
  const deck = useRef<HTMLDivElement>(null)
  const cursor = useRef({ at: firstSector, spread: 1 })
  const destination = useRef(firstSector)
  const [front, setFront] = useState(firstSector)
  const dragging = useRef<{
    id: number
    x: number
    y: number
    start: number
    moved: boolean
    lastX: number
    when: number
    speed: number
  } | null>(null)
  const skipClick = useRef(false)
  const reduced = useRef(false)
  function draw() {
    const children = deck.current?.children
    if (!children) return
    const { at, spread } = cursor.current
    sectors.forEach((_, i) =>
      Object.assign((children[i] as HTMLElement).style, position(i, at, spread)),
    )
  }
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const state = cursor.current
    const mm = gsap.matchMedia()
    mm.add(
      {
        reduce: '(prefers-reduced-motion: reduce)',
        normal: '(prefers-reduced-motion: no-preference)',
      },
      ({ conditions }) => {
        reduced.current = !!conditions?.reduce
        if (!reduced.current) {
          gsap.fromTo(
            state,
            { spread: 0.13 },
            {
              spread: 1,
              ease: 'sine.out',
              onUpdate: draw,
              scrollTrigger: {
                trigger: deck.current,
                start: 'top 99%',
                end: 'top 59%',
                scrub: 0.24,
              },
            },
          )
        } else {
          state.spread = 1
          draw()
        }
      },
      root.current!.parentElement!,
    )
    return () => {
      mm.revert()
      gsap.killTweensOf(state)
    }
  }, [])
  function go(to: number, focus = false) {
    const state = cursor.current
    destination.current = to
    const index = cycle(to)
    setFront(index)
    if (detail && detail !== sectors[index]) show(null)
    gsap.killTweensOf(state, 'at')
    if (reduced.current) {
      state.at = to
      state.spread = 1
      draw()
    } else {
      gsap.to(state, { at: to, duration: 0.68, ease: settle, onUpdate: draw })
    }
    if (focus) (deck.current?.children[index] as HTMLElement)?.focus({ preventScroll: true })
  }
  function choose(index: number) {
    const delta = cycle(index - destination.current)
    if (delta) go(destination.current + (delta > sectors.length / 2 ? delta - sectors.length : delta))
  }
  function reveal(index: number) {
    choose(index)
    show(detail === sectors[index] ? null : sectors[index])
  }
  function pointerDown(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0) return
    skipClick.current = false
    dragging.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      start: cursor.current.at,
      lastX: e.clientX,
      when: e.timeStamp,
      speed: 0,
      moved: false,
    }
  }
  function pointerMove(e: PointerEvent<HTMLDivElement>) {
    const drag = dragging.current
    if (!drag || drag.id !== e.pointerId) return
    const dx = e.clientX - drag.x
    if (!drag.moved) {
      if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(e.clientY - drag.y)) return
      e.currentTarget.setPointerCapture?.(e.pointerId)
      gsap.killTweensOf(cursor.current, 'at')
      drag.moved = skipClick.current = true
      e.currentTarget.dataset.drag = 'true'
    }
    const width = (e.currentTarget.firstElementChild as HTMLElement).offsetWidth || 300
    const dT = Math.max(e.timeStamp - drag.when, 12)
    drag.speed = Math.max(-2, Math.min(2, (e.clientX - drag.lastX) / dT))
    drag.when = e.timeStamp
    drag.lastX = e.clientX
    cursor.current.at = drag.start - dx / (width * 0.79)
    if (!reduced.current) draw()
  }
  function pointerEnd(e: PointerEvent<HTMLDivElement>, cancel = false) {
    const drag = dragging.current
    if (!drag || drag.id !== e.pointerId) return
    dragging.current = null
    delete e.currentTarget.dataset.drag
    if (!drag.moved) return
    const dx = e.clientX - drag.x
    const width = (e.currentTarget.firstElementChild as HTMLElement).offsetWidth || 300
    const momentum =
      e.timeStamp - drag.when < 90 && !reduced.current
        ? Math.max(-0.71, Math.min(0.71, (drag.speed * 80) / (width * 0.79)))
        : 0
    let to = Math.round(cursor.current.at - momentum)
    if (to === destination.current && Math.abs(dx) > 40) to -= Math.sign(dx)
    go(cancel ? destination.current : to)
  }
  return (
    <div className="production" id="problems">
      <section
        className="industries"
        ref={root}
        aria-labelledby="industriesTitle"
        aria-roledescription="Карусель"
        onKeyDown={(e) => {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
          e.preventDefault()
          const rail = (e.target as HTMLElement).closest('.sectorIndex')
          if (rail) {
            const index = Array.from(rail.children).indexOf(e.target as HTMLElement)
            const next = index + (e.key === 'ArrowRight' ? 1 : -1)
            const button = rail.children[cycle(next)] as HTMLButtonElement
            choose(cycle(next))
            button.focus()
            return
          }
          go(
            destination.current + (e.key === 'ArrowRight' ? 1 : -1),
            deck.current?.contains(e.target as Node),
          )
        }}
      >
        <h2 id="industriesTitle">
          Какие задачи решаем
        </h2>

        <div
          className="sectorDeck"
          ref={deck}
          onPointerDown={pointerDown}
          onPointerMove={pointerMove}
          onPointerUp={pointerEnd}
          onPointerCancel={(e) => pointerEnd(e, true)}
          onPointerLeave={(e) => {
            if (!dragging.current?.moved) pointerEnd(e, true)
          }}
          onLostPointerCapture={event => {
            // Touch capture moves from the tapped child to the deck on the first drag.
            // Only a loss by the deck itself interrupts the swipe.
            if (event.target === event.currentTarget) pointerEnd(event, true)
          }}
        >
          {sectors.map(({ title, task }, i) => (
            <button
              key={title}
              className="sectorCard"
              aria-expanded={detail === sectors[i]} aria-controls="problems-details"
              aria-current={front === i ? 'true' : undefined}
              aria-label={'Подробнее — ' + title + ', ' + task}
              tabIndex={front === i ? 0 : -1}
              style={position(i, firstSector)}
              onClick={(e) => {
                if (skipClick.current && e.detail !== 0) return
                reveal(i)
              }}
            >
              <span className="sectorTile">
                <span className="sectorPhoto"><img src={sectors[i].image} alt="" draggable="false" loading="lazy" /></span>
                <span className="sectorCaption">
                  <span>
                    <strong>{title}</strong>
                    <span>{task}</span>
                  </span>
                  <i><Icon name="plus" /></i>
                </span>
              </span>
            </button>
          ))}
        </div>
        <div className="sectorIndex" role="group" aria-label="Выбрать задачу">
          {sectors.map((sector, i) => (
            <button key={sector.title} aria-pressed={i === front} tabIndex={i === front ? 0 : -1}
              onClick={() => i === front ? reveal(i) : choose(i)}>
              {sector.title}
            </button>
          ))}
        </div>
        <span className="sectorLive" aria-live="polite">
          {sectors[front].title}, {front + 1} из {sectors.length}
        </span>
      </section>
      {detail && <InlineView id="problems-details" variant="taskSheet">
        <h2>{detail.task}</h2>
        <div className="serviceDetailGrid">
          <p>{detail.description}</p>
          <div>
            <dl className="infoRows">
              <div><dt>Решение Т3</dt><dd>{detail.solution}</dd></div>
              <div><dt>В проекте</dt><dd>{detail.systems}</dd></div>
            </dl>
            <div className="taskActions">
              <button className="toStage" onClick={() => {
                show(null)
                openStage(detail.stage, detail.title + ' — ' + detail.task)
              }}>
                <span><small>Перейти к этапу</small>{detail.stage}</span>
              </button>
              <Discuss onClick={() => { show(null); request(detail.title + ' — ' + detail.task) }} />
            </div>
          </div>
        </div>
      </InlineView>}
    </div>
  )
}
