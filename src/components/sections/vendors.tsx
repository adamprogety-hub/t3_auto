'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import { Discuss, usePager } from '../folio/Editorial'
import { RegionMap } from '../folio/RegionMap'
import { InlineView, useInlineView } from '../folio/InlineView'
import { revealDetails } from '../folio/Motion'
import { Icon } from '../folio/Ui'
import { Controls } from './hero'
import { Certificates } from '../folio/CompanyDetails'

interface VendorItem {
  name: string;
  solution: string;
  description: string;
  cities: { name: string; x: number; y: number; region: string }[];
  image: string;
  specs: string[];
}

const VENDORS: VendorItem[] = [
  {
    name: "ООО «Сибком Цифра»",
    solution: "КАСКАД Цифра",
    description: "Объединяет панели операторов и ситуационные центры. Работает на Linux и поддерживает «Эльбрус».",
    cities: [
      { name: 'Уфа', x: 477, y: 701, region: 'r27' },
      { name: 'Самара', x: 320, y: 739, region: 'r48' },
    ],
    image: "/studio/kaskad.webp",
    specs: [
      "3 сертифицированных программиста в штате Т3",
      "Запись № 678216 в реестре российского ПО Минцифры",
      "Независимый аудит ФСТЭК (КИИ 2 и 3 категорий)",
      "Внедрения на предприятиях АВТОВАЗа, ТМК, «Северстали», ММК и «Норникеля»",
    ],
  },
  {
    name: "АО «ЭЛАРА»",
    solution: "ПТК «СУРА»",
    description: "Помогает управлять распределёнными объектами. Подходит для задач, где важна отказоустойчивость.",
    cities: [
      { name: 'Чебоксары', x: 267, y: 490, region: 'r72' },
    ],
    image: "/studio/sura.webp",
    specs: [
      "3 обученных программиста",
      "Отказоустойчивые распределённые системы управления",
      "Оборудование из реестра Минпромторга РФ",
      "Прямая связь с инженерами завода",
    ],
  },
  {
    name: "АО «Экоресурс»",
    solution: "ПТК «БАЗИС»",
    description: "Управляет технологическими процессами и обеспечивает противоаварийную защиту на химических производствах.",
    cities: [
      { name: 'Воронеж', x: 108, y: 575, region: 'r50' },
    ],
    image: "/studio/bazis.webp",
    specs: [
      "2 обученных программиста в штате",
      "В линейке БАЗИС-100, 21, 35, 14, РИТМ, БАРС и ПВ",
      "АСУ ТП для опасных химических производств",
      "Сертификация противоаварийной защиты по SIL 2 и SIL 3",
    ],
  },
  {
    name: "IEK Group",
    solution: "Приводы и модули",
    description: "Приводы регулируют скорость электродвигателей, а модули связывают полевые устройства с системой управления.",
    cities: [
      { name: 'Санкт-Петербург', x: 178, y: 321, region: 'r47' },
    ],
    image: "/studio/drives.webp",
    specs: [
      "3 сертифицированных программиста",
      "Комплексная диспетчеризация инженерных систем",
      "Высокая доступность складских запасов в РФ",
      "Широкая линейка приводов и модулей ввода-вывода",
    ],
  },
  {
    name: "АО «ТРЕИ»",
    solution: "TREI-5B",
    description: "Модульная система для управления и противоаварийной защиты объектов добычи и переработки нефти и газа.",
    cities: [
      { name: 'Пенза', x: 175, y: 659, region: 'r53' },
    ],
    image: "/studio/trei.webp",
    specs: [
      "Опыт внедрения сложных РСУ и ПАЗ",
      "Модульная отказоустойчивая архитектура",
      "Применение на объектах добычи и переработки нефти и газа",
      "Соответствие требованиям промышленной безопасности",
    ],
  },
  {
    name: "НПЦ «ИНКОМСИСТЕМ»",
    solution: "ПТК «АБАК»",
    description: "Контролирует работу трубопроводов и объединяет автоматику с системами пожаротушения.",
    cities: [
      { name: 'Казань', x: 453, y: 598, region: 'r42' },
    ],
    image: "/studio/abak.webp",
    specs: [
      "ПТК АБАК для критических технологических процессов",
      "Интеграция с системами пожаротушения АСПСиПТ",
      "Решения для объектов трубопроводного транспорта",
      "Высокая надёжность в тяжёлых условиях эксплуатации",
    ],
  },
  {
    name: "SEDMAX",
    solution: "ОИК «Диспетчер»",
    description: "Собирает показания приборов учёта и помогает анализировать энергопотребление предприятия.",
    cities: [
      { name: 'Вологда', x: 342, y: 407, region: 'r20' },
    ],
    image: "/studio/sedmax.webp",
    specs: [
      "ОИК «Диспетчер», интеграция с оборудованием EKF",
      "Комплексный учёт и телемеханика энергохозяйств",
      "Разработка ПО, шефмонтаж и пусконаладка",
      "Аналитика энергоэффективности предприятий",
    ],
  },
  {
    name: "НПП «ТИК»",
    solution: "Вибромониторинг",
    description: "Отслеживает вибрацию турбин, компрессоров и насосов, чтобы выявить отклонения в работе оборудования.",
    cities: [
      { name: 'Пермь', x: 465, y: 506, region: 'r55' },
    ],
    image: "/studio/vibration.webp",
    specs: [
      "Прямое импортозамещение систем Bently Nevada 3500",
      "Мониторинг турбоагрегатов, компрессоров и насосов",
      "Импортозамещение серии К15 и вибромониторинг",
      "Защита критического вращающегося оборудования",
    ],
  },
];

// Label positions in atlas coordinates, offset from the small adjacent regions.
const pins = VENDORS.flatMap((vendor, index) => vendor.cities.map(city => ({ ...city, index })))
const location = (vendor: VendorItem) => vendor.cities.map(city => city.name).join(', ')

export function Vendors({ request }: { request: (subject: string) => void }) {
  const { at, setAt, root, swipe, prev, next } = usePager(VENDORS.length, '.platformPhoto img', '.platformPhoto img, .platformCopy')
  const [open, setOpen] = useInlineView<'certificates'>('vendors')
  const [selected, setSelected] = useState(false)
  const [preview, setPreview] = useState<number | null>(null)
  const list = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement | null>(null)
  const current = VENDORS[at]
  const lit = selected ? at : preview

  // Keep the mobile strip in sync with selections on the map and swipes on the card.
  useLayoutEffect(() => {
    const rail = list.current!
    if (!selected || rail.scrollWidth <= rail.clientWidth) return
    const item = rail.children[at].getBoundingClientRect()
    const frame = rail.getBoundingClientRect()
    rail.scrollBy({
      left: item.left + item.width / 2 - frame.left - frame.width / 2,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }, [at, selected])

  function select(index: number, source?: HTMLButtonElement) {
    if (selected && at === index && source?.closest('.platformIndex')) {
      close(source)
      return
    }
    trigger.current = source ?? list.current!.querySelectorAll('button')[index]
    setAt(index)
    setSelected(true)
    setPreview(null)
    requestAnimationFrame(() => {
      root.current?.focus({ preventScroll: true })
      root.current?.scrollIntoView({ block: 'nearest' })
    })
  }

  function close(target = trigger.current) {
    setSelected(false)
    setPreview(null)
    requestAnimationFrame(() => {
      target?.focus({ preventScroll: true })
      target?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    })
  }

  function choice(index: number) {
    return {
      'aria-pressed': selected && index === at,
      'aria-controls': selected ? 'platform-details' : undefined,
      'data-lit': index === lit || undefined,
      onMouseEnter: () => setPreview(index),
      onMouseLeave: () => setPreview(null),
      onClick: (e: React.MouseEvent<HTMLButtonElement>) => select(index, e.currentTarget),
    }
  }

  return (
    <section className="platforms" id="vendors" aria-labelledby="platforms-title">
      <div className="platformHead">
        <h2 id="platforms-title">Российские платформы</h2>
      </div>
      <div className="platformGrid" onKeyDownCapture={event => {
        // Escape from the map should leave the independent certificate list open.
        if (selected && event.key === 'Escape') {
          event.stopPropagation()
          close()
        }
      }} onKeyDown={event => {
        const target = event.target as HTMLElement
        if (target.closest('.platformIndex')) {
          const index = Array.from(list.current!.children).indexOf(target)
          const dir = target.matches(':dir(rtl)') ? -1 : 1
          const keys: Record<string, number> = {
            ArrowUp: index - 1, ArrowDown: index + 1, ArrowLeft: index - dir, ArrowRight: index + dir,
            Home: 0, End: VENDORS.length - 1,
          }
          if (!Object.hasOwn(keys, event.key)) return
          event.preventDefault()
          const i = (keys[event.key] + VENDORS.length) % VENDORS.length
          list.current!.querySelectorAll('button')[i].focus()
          return
        }
        if (!selected || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return
        event.preventDefault()
        if (event.key === 'ArrowLeft') prev()
        else next()
      }}>
        <div ref={list} className="platformIndex" role="group" aria-label="Выбрать платформу">
          {VENDORS.map((vendor, index) => (
            <button type="button" key={vendor.name} {...choice(index)} aria-label={[vendor.solution, vendor.name, location(vendor)].join(', ')}>
              <img src={vendor.image} alt="" draggable="false" loading="lazy" />
              <span>{vendor.solution}<small>{location(vendor)}</small></span>
              <Icon name="plus" size={18} />
            </button>
          ))}
        </div>
        <div className="platformStage">
          <div className="platformCanvas">
            <div className="platformMap" role="group" aria-label="Платформы по городам">
              <RegionMap points={pins} active={lit} viewBox="0 0 1530 850" select={select} preview={setPreview} />
              {pins.map(city => (
                <button type="button" key={city.name} {...choice(city.index)} className="platformPin"
                  aria-label={city.name + ' — ' + VENDORS[city.index].name}
                  style={{left: city.x * 100 / 1530 + '%', top: city.y * 100 / 850 + '%'}}>
                  <span>{city.name}</span>
                </button>
              ))}
            </div>
          </div>
          {selected && (
            <div className="platformDetails" id="platform-details" ref={root} {...swipe} tabIndex={-1}
              role="region" aria-labelledby="platform-name">
              <div className="platformPhoto">
                <img key={current.image} src={current.image} alt="" draggable="false" />
                <button type="button" onClick={() => close()} aria-label="Закрыть карточку">
                  <Icon name="plus" size={24} />
                </button>
              </div>
              <div className="platformCopy" aria-live="polite" aria-atomic="true">
                <small>{current.name} · {location(current)}</small>
                <h3 id="platform-name">{current.solution}</h3>
                <p>{current.description}</p>
                <details onToggle={event => revealDetails(event.currentTarget, 86, root.current ?? event.currentTarget)}>
                  <summary>Особенности <Icon name="plus" size={18} /></summary>
                  <ul>{current.specs.map(line => <li key={line}>{line}</li>)}</ul>
                </details>
              </div>
              <div className="platformActions">
                <Discuss onClick={() => request(current.solution + ' · ' + current.name)} />
                <Controls prev={prev} next={next} subject="Платформы" />
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="vendorDocuments">
        <h3>
          <button type="button" className="certificatesLink" aria-expanded={!!open} aria-controls="vendors-details"
            onClick={() => setOpen(open ? null : 'certificates')}>
            Сертификаты и допуски <Icon name="plus" size={20} />
          </button>
        </h3>
        {open === 'certificates' && <InlineView variant="certificates" id="vendors-details">
          <Certificates />
        </InlineView>}
      </div>
    </section>
  )
}
