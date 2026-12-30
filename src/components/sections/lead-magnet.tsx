'use client'

import { useEffect, useRef, useState } from 'react'
import { Consent, isEmail, isPhone, Submit } from '../folio/Inquiry'
import { Icon } from '../folio/Ui'

const MATERIALS = [
  { id: 'oprosnik', title: 'Опросный лист для шкафа управления', format: 'XLSX', size: '9 КБ',
    desc: 'Расчёт каналов ввода-вывода и резерва.',
    file: '/docs/oprosnyj-list-shu-acengine.xlsx', fileName: 'Опросный_лист_АСУТП_Т3_Автоматизация.xlsx' },
  { id: 'checklist', title: 'Чек-лист аудита схем Э3', format: 'PDF', size: '276 КБ',
    desc: 'Проверка электрических схем перед сборкой.',
    file: '/docs/chek-list-audit-skhem-e3-acengine.pdf', fileName: 'Чек-лист_аудита_Э3_Т3.pdf' },
  { id: 'bundle', title: 'Полный комплект', format: 'ZIP', size: '187 КБ',
    desc: 'Опросный лист Excel и чек-лист в PDF и Word.',
    file: '/docs/materialy-acengine-oprosnik-i-chek-list.zip', fileName: 'Комплект_документации_Т3_Автоматизация.zip' },
]

type Material = typeof MATERIALS[number]
type Channel = 'phone' | 'email'

export function LeadMagnet() {
  const panel = useRef<HTMLDivElement>(null)
  const contactField = useRef<HTMLInputElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [selected, setSelected] = useState<Material | null>(null)
  const [channel, setChannel] = useState<Channel>('phone')
  const [entries, setEntries] = useState({ phone: '', email: '' })
  const [touched, setTouched] = useState(false)
  const [downloaded, setDownloaded] = useState(false)
  const [agreed, setAgreed] = useState(true)
  const phone = channel === 'phone'
  const value = entries[channel]
  const valid = phone ? isPhone(value) : isEmail(value)
  const error = touched && !valid

  useEffect(() => {
    if (!selected || !panel.current) return
    const node = panel.current
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const frame = requestAnimationFrame(() => {
      // The inner form has its final height even while the wrapper opens.
      const bottom = node.getBoundingClientRect().top + node.scrollHeight
      const extra = bottom + 76 - window.innerHeight
      if (extra > 0) window.scrollBy({ top: extra, behavior: reduced ? 'instant' : 'smooth' })
    })
    return () => cancelAnimationFrame(frame)
  }, [selected])

  function selectFile(item: Material | null) {
    setSelected(item)
    setTouched(false)
    setDownloaded(false)
  }

  function download(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selected || !agreed) return
    if (!valid) {
      setTouched(true)
      contactField.current?.focus()
      return
    }
    const link = document.createElement('a')
    link.href = selected.file
    link.download = selected.fileName
    document.body.appendChild(link)
    link.click()
    link.remove()
    setDownloaded(true)
  }

  return (
    <section id="lead-magnet" className="resources spread" aria-labelledby="materials-title"
      onKeyDown={event => {
        if (event.key !== 'Escape' || !selected) return
        selectFile(null)
        trigger.current?.focus()
      }}>
      <h2 id="materials-title">Материалы для проектировщика</h2>
      <div className="materialsPanel">
        <div className="resourcePhoto">
          <img alt="" src="/studio/documents.webp" width={1536} height={1024} loading="lazy" />
        </div>
        <div className="resourceBody materialIndex" role="group" aria-label="Выбор документа">
          {MATERIALS.map(item => (
            <button type="button" key={item.id} aria-expanded={selected === item}
              aria-controls="material-download"
              onClick={event => {
                trigger.current = event.currentTarget
                selectFile(selected === item ? null : item)
                if (event.detail === 0 && selected !== item) {
                  requestAnimationFrame(() => contactField.current?.focus({ preventScroll: true }))
                }
              }}>
              <span className="fileCopy">
                <small>{item.format} · {item.size}</small>
                <strong id={'file-' + item.id}>{item.title}</strong>
                <span className="fileUse">{item.desc}</span>
              </span>
              <span className="fileToggle"><Icon name="plus" size={20} /></span>
            </button>
          ))}
        </div>
        <div id="material-download" className="downloadSlot" inert={!selected}>
          <div className="downloadClip">
            <div className="downloadPanel" ref={panel}>
              <form className="inquiry" noValidate onSubmit={download}
                aria-labelledby={selected ? 'file-' + selected.id : undefined}>
                <div className="deliveryFields">
                  <div className="channelSwitch" role="group" aria-label="Способ связи">
                    {(['phone', 'email'] as const).map(method => (
                      <button key={method} type="button" aria-pressed={channel === method}
                        onClick={() => {
                          if (method !== channel) {
                            setChannel(method)
                            setTouched(false)
                            setDownloaded(false)
                          }
                          requestAnimationFrame(() => contactField.current?.focus())
                        }}>
                        {method === 'phone' ? 'Телефон' : 'Почта'}
                      </button>
                    ))}
                  </div>
                  <input required ref={contactField} aria-label={phone ? 'Телефон' : 'Электронная почта'}
                    type={phone ? 'tel' : 'email'} autoComplete={phone ? 'tel' : 'email'} value={value}
                    placeholder={phone ? '+7 (000) 000-00-00' : 'mail@example.ru'}
                    onBlur={() => setTouched(!!value)} aria-invalid={error}
                    aria-describedby={error ? 'material-error' : undefined}
                    onChange={event => {
                      setDownloaded(false)
                      setEntries({ ...entries, [channel]: event.target.value })
                    }} />
                  {error && <small role="alert" id="material-error">
                    {phone ? 'Укажите номер с кодом страны' : 'Проверьте адрес почты'}
                  </small>}
                </div>
                <div className="resourceActions">
                  <Consent checked={agreed} change={setAgreed} />
                  <Submit disabled={!agreed}>{downloaded ? 'Скачать ещё раз' : 'Скачать ' + (selected?.format ?? 'файл')}</Submit>
                </div>
                <span className="sr-only" role="status">{downloaded && selected ? 'Запрошена загрузка файла «' + selected.title + '»' : ''}</span>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
