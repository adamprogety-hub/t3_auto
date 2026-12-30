'use client'

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { Icon } from '../folio/Ui'
import { focusSection } from '../folio/Editorial'

const faqs = [
  {
    q: "Как проходит замена импортной АСУ ТП?",
    a: "Изучаем сигналы и алгоритмы действующей системы. Подбираем замену для Siemens, Schneider или Yokogawa, собираем шкафы и проверяем их на стенде. С производством согласуем, когда и в каком порядке переключать оборудование.",
  },
  {
    q: "Как подбираете решения для объектов КИИ?",
    a: "Уточняем категорию объекта и требования вместе со службой информационной безопасности заказчика. Проверяем записи в реестрах и сертификаты для выбранного оборудования и ПО.",
  },
  {
    q: "Работаете с генподрядчиками?",
    a: "Да. На этапе тендера помогаем составить смету и спецификацию. Можем взять на себя весь раздел АСУ ТП от технического задания до сдачи объекта.",
  },
  {
    q: "Где собирают и проверяют шкафы?",
    a: "В Самаре, на 19-м километре Московского шоссе. Отдел технического контроля проверяет каждый этап сборки. До отгрузки вам доступны фото и протоколы испытаний. Электронный паспорт открывается по QR-коду на шкафу.",
  },
  {
    q: "Передаёте ли вы исходный код и схемы?",
    a: "Передаём рабочее ПО, карты регистров, таблицы адресации, руководство оператора и принципиальные схемы Э3. Условия передачи исходного кода ПЛК и SCADA фиксируем в договоре.",
  },
  {
    q: "Что входит в пусконаладку?",
    a: "Инженеры проверяют монтаж и кабельные линии, настраивают датчики и приводы, испытывают алгоритмы управления и защиты. По итогам оформляют протоколы и обучают дежурную смену.",
  },
  {
    q: "Какой срок гарантии на шкафы и системы?",
    a: "От 12 до 24 месяцев с момента ввода шкафа или системы в эксплуатацию. Схемы, конфигурации и документацию храним в архиве проекта.",
  },
  {
    q: "Внедряете роботов и машинное зрение?",
    a: "Да. Встраиваем роботов для сварки, окраски и укладки продукции. Системы машинного зрения проверяют геометрию изделий и помогают отбраковывать детали прямо на конвейере.",
  },
];

export function FAQ() {
  const [expanded, setExpanded] = useState<number | null>(null)
  const list = useRef<HTMLDivElement>(null)

  // Wait for both rows to settle before measuring the selected question.
  useEffect(() => {
    if (expanded === null) return
    const row = list.current?.children[expanded]
    if (!row) return
    let cancelled = false
    const start = window.scrollY
    const frame = requestAnimationFrame(async () => {
      const transitions = list.current?.querySelectorAll('.faqAnswer') ?? []
      await Promise.allSettled(Array.from(transitions).flatMap(answer =>
        answer.getAnimations().map(animation => animation.finished)
      ))
      if (cancelled || Math.abs(window.scrollY - start) > 4) return
      const { top, bottom } = row.getBoundingClientRect()
      const clearance = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
      const offset = Math.min(top - clearance - 8, Math.max(0, bottom + 76 - innerHeight))
      if (offset) window.scrollBy({
        top: offset, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      })
    })
    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
    }
  }, [expanded])

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key === 'Escape') {
      setExpanded(null)
      return
    }
    const last = faqs.length - 1
    const destinations: Record<string, number> = {
      ArrowUp: index === 0 ? last : index - 1,
      ArrowDown: index === last ? 0 : index + 1,
      Home: 0,
      End: last,
    }
    const next = destinations[event.key]
    if (next === undefined || event.altKey || event.metaKey || event.ctrlKey) return
    event.preventDefault()
    const button = list.current?.children[next]?.querySelector('button')
    button?.focus({ preventScroll: true })
    button?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  }

  return (
    <section className="questions spread" id="faq" aria-labelledby="questions-title">
      <h2 id="questions-title">Частые вопросы</h2>
      <div className="faqPanel" style={{ '--question-count': faqs.length } as CSSProperties}>
        <div className="questionGrid" ref={list}>
          {faqs.map(({ q, a }, index) => {
            const open = expanded === index
            return (
              <div className="questionRow" key={q}>
                <h3>
                  <button className="questionTile" type="button" aria-expanded={open} aria-controls={'answer-' + index}
                    onClick={() => setExpanded(open ? null : index)}
                    onKeyDown={event => navigate(event, index)}>
                    {q}<Icon name="plus" />
                  </button>
                </h3>
                <div id={'answer-' + index} className="faqAnswer" aria-hidden={!open}>
                  <div><p>{a}</p></div>
                </div>
              </div>
            )
          })}
        </div>
        <div className="questionBanner">
          <img className="questionPortrait" draggable="false" alt="Инженер рядом со шкафом автоматизации"
            src="/studio/faq-day.webp" width={1122} height={1402} loading="lazy" />
          <button type="button" className="askLink act" onClick={() => {
            focusSection('project-brief')
            requestAnimationFrame(() => {
              const message = document.getElementById('contact-message')
              message?.focus({ preventScroll: true })
              message?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
            })
          }}>Задать вопрос</button>
        </div>
      </div>
    </section>
  )
}
