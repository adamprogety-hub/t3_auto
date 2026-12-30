"use client";

import { useEffect, useRef, useState } from "react";
import { Consent, DraftPreview, Field, buildDraft, replyError, ReplyField, Submit } from "../folio/Inquiry";
import { ChoiceMenu } from "../folio/ChoiceMenu";
import { Icon } from "../folio/Ui";
import { InlineView, useInlineView } from "../folio/InlineView";
import { Requisites } from "../folio/CompanyDetails";
import { offices, type OfficeSelection } from "../folio/offices";

import { channels } from "../folio/channels";

const sectorItems = [
  { label: "Выберите отрасль", value: "" },
  { label: "Нефтехимия и нефтегаз", value: "Нефтехимия и нефтегаз (РСУ / ПАЗ)" },
  { label: "Металлургия и добыча", value: "Металлургия и добыча полезных ископаемых" },
  { label: "Инфраструктура и КИИ", value: "Инфраструктура и КИИ (аэропорты, энергетика)" },
  { label: "Машиностроение и автопром", value: "Машиностроение и автопром (СТЗ, РТК)" },
  { label: "Газораспределение", value: "Газораспределение и телемеханика (ШГРП, ЗОКИИ)" },
  { label: "Пищевая промышленность", value: "Пищевая промышленность (ректификация, линии)" },
  { label: "Другой объект", value: "Другой промышленный объект" },
]

const stageItems = [
  { label: "Выберите стадию", value: "" },
  { label: "Тендер или смета", value: "Тендер или оценка сметы" },
  { label: "Проектирование", value: "Проектирование (разделы АТХ, АСУТП, ПАЗ)" },
  { label: "Сборка по проекту", value: "Сборка шкафов управления по готовому проекту" },
  { label: "Импортозамещение / ретрофит", value: "Срочное импортозамещение / ретрофит" },
  { label: "Пусконаладка и шефмонтаж", value: "Пусконаладочные работы (ПНР) и шефмонтаж" },
  { label: "Внедрение SCADA / MES", value: "Внедрение SCADA / MES («КАСКАД Цифра»)" },
]

const contactLinks = [
  { href: channels.phone, label: "+7 (960) 821-81-70" },
  { href: "tel:+79951317090", label: "+7 (995) 131-70-90" },
  { href: channels.email, label: "aleksey.ivanov@t3-auto.com" },
  { href: channels.telegram, label: "@t3_auto" },
] as const

function ContactLines() {
  const [notice, setNotice] = useState<{ href: string; success: boolean } | null>(null)
  const links = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!notice) return
    const id = window.setTimeout(() => setNotice(null), notice.success ? 1800 : 5000)
    return () => window.clearTimeout(id)
  }, [notice])

  async function copy(href: string) {
    try {
      await navigator.clipboard.writeText(href.replace(/^(tel|mailto):/, ""))
      setNotice({ href, success: true })
    } catch {
      const field = links.current?.querySelector<HTMLSpanElement>('a[href="' + href + '"] span')
      if (field) window.getSelection()?.selectAllChildren(field)
      setNotice({ href, success: false })
    }
  }

  return (
    <div className="contactLines" ref={links}>
      {contactLinks.map(({ href, label }) => (
        <div className="contactLine" key={href}>
          <a href={href} {...(href.startsWith("https:") && { target: "_blank", rel: "noopener noreferrer" })}>
            {href === channels.telegram && <small>Telegram</small>}<span>{label}</span>
          </a>
          <button type="button" className="copyContact" aria-label={'Скопировать ' + label}
            title={'Скопировать ' + label} data-copied={(notice?.href === href && notice.success) || undefined}
            onClick={() => copy(href)}>
            {notice?.href === href && notice.success ? 'Готово' : 'Копировать'}
          </button>
        </div>
      ))}
      <span role="status" className={notice && !notice.success ? 'copyHint' : 'sr-only'}>
        {notice && (notice.success ? "Скопировано" : "Скопируйте контакт вручную через меню ссылки")}
      </span>
    </div>
  )
}

function ContactCard({ show, expanded, officeIndex: office, selectOffice: setOffice }: OfficeSelection & { show: () => void; expanded: boolean }) {
  return (
    <div className="contactSide">
      <div className="representative">
        <h3>Алексей Иванов</h3>
        <span>Дирекция филиала «Волга»</span>
        <span>Пн–Пт, 9:00–18:00 МСК</span>
      </div>
      <ContactLines />
      <div className="officeChoices" role="group" aria-label="Офисы Т3">
        {offices.map(({ title: city }, index) => (
          <button key={city} type="button" aria-pressed={office === index} onClick={() => setOffice(index)}>{city}</button>
        ))}
      </div>
      <div className="branchInfo">
        <p aria-live="polite"><span key={office}>{offices[office].address}</span></p>
        <button type="button" onClick={show} aria-expanded={expanded} aria-controls="contacts-details">Реквизиты<Icon name="plus" size={17} /></button>
      </div>
    </div>
  )
}

export function Contacts({ service, clearService, ...selection }: OfficeSelection & { service: string; clearService: () => void }) {
  const [records, show] = useInlineView<boolean>('contacts')
  const [draft, setDraft] = useState<ReturnType<typeof buildDraft> | null>(null)
  const [fileName, setFileName] = useState('')
  const [isAgreed, setIsAgreed] = useState(true)
  const [replyHint, setReplyHint] = useState('')

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    setFileName(event.target.files?.[0]?.name ?? '')
  }

  function prepareEmail(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!isAgreed || draft) return
    const form = event.currentTarget
    const data = new FormData(form)
    const field = (name: string) => String(data.get('contact-' + name) ?? '').trim()
    const reply = field('reply')
    const error = replyError(reply)
    setReplyHint(error)
    if (error) {
      form.querySelector<HTMLInputElement>('#contact-reply')?.focus()
      return
    }
    const message = field('message')
    setDraft(buildDraft('Расчёт проекта АСУ ТП', [
      'Здравствуйте!\n',
      message || 'Хочу обсудить проект автоматизации.',
      service && 'Тема: ' + service,
      field('sector') && 'Отрасль: ' + field('sector'),
      field('stage') && 'Стадия: ' + field('stage'),
      fileName ? 'Файл: ' + fileName : '',
      field('name'),
      'Контакт для ответа: ' + reply,
    ]))
  }

  return (
    <section id="contacts" className="contactSpread spread" aria-labelledby="contacts-title">
      <h2 id="contacts-title">Обсудить проект</h2>
      <div className="contactPanel">
        <ContactCard {...selection} expanded={!!records} show={() => show(records ? null : true)} />
        <form id="project-brief" tabIndex={-1} className="inquiry resourceBody draftForm" onSubmit={prepareEmail}
          aria-label="Заявка на обсуждение проекта" noValidate
          onFocus={event => { if (event.target === event.currentTarget) setDraft(null) }}>
          <div className="draftFields" inert={!!draft}>
            {service && (
              <div className="selectedService">
                <span>{service}</span>
                <button type="button" onClick={clearService} aria-label="Убрать выбранную тему">Убрать</button>
              </div>
            )}
            <div className="fieldGroup">
              <div className="fieldPair">
                <Field title="Ваше имя">
                  <input id="contact-name" name="contact-name" autoComplete="name" placeholder="Например, Анна" />
                </Field>
                <ReplyField id="contact-reply" hint={replyHint} setHint={setReplyHint} />
              </div>
              <Field title="Задача или вопрос">
                <textarea id="contact-message" name="contact-message" rows={3} placeholder="Кратко опишите задачу" />
              </Field>
              <details className="projectOptions">
                <summary>Детали проекта и файл <Icon name="plus" size={20} /></summary>
                <div className="fieldPair">
                  <div className="briefField">
                    <label htmlFor="contact-sector">Отрасль</label>
                    <ChoiceMenu name="contact-sector" label="Отрасль" items={sectorItems} />
                  </div>
                  <div className="briefField">
                    <label htmlFor="contact-stage">Стадия проекта</label>
                    <ChoiceMenu name="contact-stage" label="Стадия проекта" items={stageItems} />
                  </div>
                </div>
                <div className="fileLine">
                  {fileName ? (
                    <button type="button" aria-label={'Убрать файл ' + fileName} onClick={() => setFileName('')}>
                      <span>{fileName}</span>Убрать
                    </button>
                  ) : (
                    <label>
                      Указать файл
                      <input className="sr-only" type="file" onChange={handleFileChange} accept=".pdf,.dwg,.xlsx,.xls,.doc,.docx,.zip,.rar" />
                    </label>
                  )}
                  <small>{fileName ? "Прикрепите этот файл в почтовом приложении." : "В письмо попадёт только имя файла. Прикрепите его в почте."}</small>
                </div>
              </details>
            </div>
            <div className="resourceActions">
              <Consent checked={isAgreed} change={setIsAgreed} />
              <Submit disabled={!isAgreed}>Подготовить письмо</Submit>
            </div>
          </div>
          {draft && <DraftPreview draft={draft} file={fileName} edit={() => setDraft(null)} />}
        </form>
        {records && <InlineView variant="requisites" id="contacts-details">
          <Requisites />
        </InlineView>}
      </div>
    </section>
  )
}
