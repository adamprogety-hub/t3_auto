import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { channels } from './channels'
import { openPrivacyModal } from '../ui/privacy-modal'

export function Field({ title, children }: { title: string; children: ReactNode }) {
  return (
    <label className="briefField">
      <span>{title}</span>
      {children}
    </label>
  )
}

export function Consent({ checked, change }: { checked: boolean; change: (value: boolean) => void }) {
  return (
    <div className="consentLine">
      <label>
        <input type="checkbox" required checked={checked} onChange={e => change(e.target.checked)} />
        Согласен на обработку данных
      </label>
      <button type="button" onClick={openPrivacyModal}>Политика конфиденциальности</button>
    </div>
  )
}

export function Submit({ children, disabled = false }: {
  children: ReactNode; disabled?: boolean
}) {
  return (
    <button type="submit" className="briefSubmit" disabled={disabled}>
      {children}
    </button>
  )
}

const recipient = channels.email.slice('mailto:'.length)

export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

export function isTelegram(value: string) {
  return /^(?:@|(?:https?:\/\/)?t\.me\/)[a-z0-9_]{3,32}\/?$/i.test(value.trim())
}

export function isPhone(value: string) {
  return /^\+?[\d\s()–-]+$/.test(value.trim()) && /^\d{10,15}$/.test(value.replace(/\D/g,''))
}

export function replyError(value: string) {
  if (isEmail(value) || isPhone(value) || isTelegram(value)) return ''
  if (!value.trim()) return 'Укажите, как с вами связаться'
  if (value.includes('@') && !value.trim().startsWith('@')) return 'Проверьте адрес почты'
  if (/^\+?\d/.test(value.trim())) return 'Укажите номер с кодом страны'
  return 'Для Telegram укажите @username'
}

export function ReplyField({ id, hint, setHint }: {
  id: string; hint: string; setHint: (value: string) => void
}) {
  const hintId = useId()
  return (
    <Field title="Контакт для ответа">
      <input id={id} name="contact-reply" placeholder="Почта, телефон, Telegram" required
        autoCapitalize="none" spellCheck={false} aria-invalid={!!hint} aria-describedby={hint ? hintId : undefined}
        onChange={event => { if (hint) setHint(replyError(event.currentTarget.value)) }} />
      {hint && <small id={hintId} role="alert">{hint}</small>}
    </Field>
  )
}

export function buildDraft(subject: string, lines: string[]) {
  const body = lines.filter(Boolean).join('\n')
  const href = 'mailto:' + recipient + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body)
  return { href, body }
}

export function DraftPreview({ draft, edit, file }: {
  draft: ReturnType<typeof buildDraft>; edit: () => void; file?: string
}) {
  const text = useRef<HTMLTextAreaElement>(null)
  const [message, setMessage] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    const title = heading.current
    title?.focus({ preventScroll: true })
    const preview = title?.parentElement
    if (preview) {
      const room = (window.visualViewport?.height ?? window.innerHeight) - 180
      preview.scrollIntoView({ block: preview.offsetHeight > room ? 'start' : 'nearest', behavior: 'instant' })
    }
  }, [])
  async function copy() {
    try {
      await navigator.clipboard.writeText(draft.body)
      setMessage('Текст скопирован')
    } catch {
      text.current?.select()
      setMessage('Скопируйте выделенный текст')
    }
  }
  return (
    <div className="draftPreview prepared">
      <h3 tabIndex={-1} ref={heading}>Черновик письма</h3>
      <p><span>Кому</span> {recipient}</p>
      <textarea ref={text} value={draft.body} readOnly aria-label="Текст письма" rows={3} />
      {file && <small className="draftAttachment">Прикрепите файл «{file}» в почтовом приложении.</small>}
      <div>
        <a className="act" href={draft.href}>Открыть в почте</a>
        <button type="button" className="copyDraft" onClick={copy}>Скопировать текст</button>
        <button type="button" onClick={event => {
          const field = event.currentTarget.form?.querySelector<HTMLInputElement>('.briefField input')
          edit()
          requestAnimationFrame(() => field?.focus())
        }}>Изменить</button>
        <span role="status">{message}</span>
      </div>
    </div>
  )
}
