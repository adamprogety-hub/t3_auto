'use client'

import { useState, useEffect, type ReactNode } from 'react'
import { Icon } from '../folio/Ui'
import { Sheet } from '../folio/Sheet'

export function openPrivacyModal() {
  window.dispatchEvent(new Event('open-privacy'))
}

export function openCookiePolicy() {
  window.dispatchEvent(new CustomEvent('open-privacy', { detail: 'cookies' }))
}

export function closeHeaderModal() {
  window.dispatchEvent(new Event('close-privacy'))
}

export function PrivacyModal() {
  const [view, setView] = useState<'overview' | 'cookies' | null>(null)
  useEffect(() => {
    const open = (event: Event) => setView(event instanceof CustomEvent && event.detail === 'cookies' ? 'cookies' : 'overview')
    const close = () => setView(null)
    window.addEventListener('open-privacy', open)
    window.addEventListener('close-privacy', close)
    return () => {
      window.removeEventListener('open-privacy', open)
      window.removeEventListener('close-privacy', close)
    }
  }, [])
  return view && (
    <Sheet title="Политика конфиденциальности и защиты данных" close={closeHeaderModal} variant="privacy">
      <PrivacyPolicyView cookies={view === 'cookies'} />
    </Sheet>
  )
}

function PolicySection({ title, expanded, children }: {
  title: string; expanded?: boolean; children: ReactNode
}) {
  async function reveal(node: HTMLDetailsElement) {
    if (!node.open) return
    // Wait for the disclosure to expand before measuring its final position.
    if (!expanded) await Promise.allSettled(node.getAnimations({ subtree: true }).map(animation => animation.finished))
    if (!node.isConnected || !node.open) return
    const scroller = node.closest<HTMLElement>('.sheetBody')!
    if (node.offsetTop + node.offsetHeight > scroller.scrollTop + scroller.clientHeight) {
      scroller.scrollTo({
        top: node.offsetTop - 8,
        behavior: expanded || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      })
    }
  }

  return (
    <details open={expanded} onToggle={event => reveal(event.currentTarget)}>
      <summary>
        <span>{title}</span>
        <Icon name="chevron" />
      </summary>
      <div className="policyText">{children}</div>
    </details>
  )
}

function PrivacyPolicyView({ cookies }: { cookies: boolean }) {
  return (
    <div className="privacyCopy">
      <p className="policyIntro">
        Порядок обработки информации, защиты коммерческой тайны и режима неразглашения (NDA) при разработке и внедрении систем АСУТП.
      </p>
      <PolicySection title="Общие положения и статус оператора">
        <p>
          Настоящая Политика определяет порядок обработки и защиты информации пользователей сайта{" "}
          <strong>ООО «Т3 - Автоматизация»</strong> («Оператор»), оставляющих заявки на расчет стоимости, скачивающих инженерные материалы или передающих технические задания.
        </p>
        <p>
          Оператор ставит важнейшей целью соблюдение прав и свобод человека при обработке его персональных данных, включая защиту прав на неприкосновенность частной жизни, коммерческую тайну и безопасность информации на объектах критической информационной инфраструктуры (КИИ).
        </p>
        <div className="operatorData">
          <span>ИНН: 9734028824</span>
          <span>ОГРН: 1267700304178</span>
          <span>Москва / Самара</span>
        </div>
      </PolicySection>
      <PolicySection title="Категории обрабатываемых данных">
        <div className="dataTypes">
          <div>
            <span>Контактные лица</span>
            <p>
              Номер мобильного или рабочего телефона, адрес электронной почты (e-mail), имя, должность и предприятие.
            </p>
          </div>
          <div>
            <span>Инженерные данные</span>
            <p>
              Схемы Э3, опросные листы, спецификации КИПиА, алгоритмы работы оборудования и файлы ТЗ, прикрепляемые к заявке.
            </p>
          </div>
          <div>
            <span>Реквизиты контрагента</span>
            <p>
              Карточка предприятия, ИНН, КПП, банковские счета для оформления коммерческих предложений и договоров.
            </p>
          </div>
          <div>
            <span>Параметры сессии</span>
            <p>
              Технические данные сессии для сохранения расчётов калькулятора, выбранного языка и темы оформления.
            </p>
          </div>
        </div>
      </PolicySection>
      <PolicySection title="Файлы cookie и рекомендательные технологии" expanded={cookies}>
        <p>
          На сайте используются сессионные файлы cookie и алгоритмические модули для обеспечения корректной работы сервисов и инженерных расчетов:
        </p>
        <div className="dataTypes">
          <div>
            <span>Файлы cookie</span>
            <p>
              Используются только технические и сессионные куки (сохранение языка, темы оформления, шагов конфигуратора шкафов). Мы не применяем маркетинговые трекеры и не передаем cookie третьим лицам.
            </p>
          </div>
          <div>
            <span>Рекомендательные алгоритмы</span>
            <p>
              Применяются при расчете спецификаций для подбора оптимальных типоразмеров шкафов и совместимых отечественных контроллеров (ПТК) на основе параметров ТЗ. Алгоритмы не используют профилирование, а результаты носят рекомендательный характер и проверяются инженерами Т3.
            </p>
          </div>
        </div>
      </PolicySection>
      <PolicySection title="Цели обработки и защита информации (NDA)">
        <p>
          Обработка данных осуществляется исключительно для подготовки сметной документации, расчета стоимости шкафов управления, подбора оборудования и выполнения пусконаладочных работ (ПНР).
        </p>
        <div className="ndaCopy">
          <strong>
            Соглашение о неразглашении (NDA):
          </strong>
          Все передаваемые технологические схемы, алгоритмы работы установок и исходные коды считаются конфиденциальной информацией и защищены от передачи третьим лицам. До передачи рабочей документации по запросу заказчика оформляется двустороннее соглашение NDA.
        </div>
      </PolicySection>
      <PolicySection title="Хранение данных и отзыв согласия">
        <p>
          Безопасность персональных данных обеспечивается правовыми, организационными и техническими мерами защиты (включая протокол шифрования SSL/TLS). Серверная инфраструктура и базы данных локализованы на территории Российской Федерации.
        </p>
        <p>
          Срок обработки является неограниченным до момента достижения целей обработки или отзыва согласия. Пользователь может в любой момент отозвать свое согласие, направив обращение на контактный email:{" "}
          <a href="mailto:info@t3-auto.com">info@t3-auto.com</a>{" "}
          или{" "}
          <a href="mailto:aleksey.ivanov@t3-auto.com">aleksey.ivanov@t3-auto.com</a>{" "}
          с пометкой «Отзыв согласия на обработку персональных данных».
        </p>
      </PolicySection>
    </div>
  )
}
