'use client'

import { useState } from 'react'
import { buildDraft, Consent, DraftPreview, Field, replyError, ReplyField, Submit } from '../folio/Inquiry'

function partnerError(value: string) {
  return value.trim().length < 2 ? 'Укажите имя и компанию' : ''
}

export function Cooperation() {
  const [isAgreed, setIsAgreed] = useState(true)
  const [draft, setDraft] = useState<ReturnType<typeof buildDraft> | null>(null)
  const [partnerHint, setPartnerHint] = useState('')
  const [replyHint, setReplyHint] = useState('')

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!isAgreed || draft) return
    const form = event.currentTarget
    const data = new FormData(form)
    const partner = String(data.get('partner')).trim()
    const reply = String(data.get('contact-reply')).trim()
    const proposal = String(data.get('proposal')).trim()
    const nameError = partnerError(partner)
    const contactError = replyError(reply)
    setPartnerHint(nameError)
    setReplyHint(contactError)
    if (nameError || contactError) {
      form.querySelector<HTMLInputElement>(nameError ? '#partner-name' : '#partner-reply')?.focus()
      return
    }
    setDraft(buildDraft('Предложение о сотрудничестве', [
      'Здравствуйте!\n',
      proposal || 'Хотим обсудить сотрудничество с Т3.',
      partner,
      reply,
    ]))
  }

  return (
    <section id="cooperation" className="partnership spread" aria-labelledby="partner-title">
      <h2 id="partner-title">Предложить сотрудничество</h2>
      <p className="partnerIntro">
        Работаем с генподрядчиками, проектными институтами, интеграторами и поставщиками оборудования.
      </p>
      <div className="partnerPanel">
        <div className="resourcePhoto">
          <img src="/studio/partners.webp" alt="" loading="lazy" width={1536} height={1024} />
        </div>
        <form className="resourceBody inquiry draftForm" onSubmit={handleSubmit} noValidate>
          <div className="draftFields" inert={!!draft}>
            <div className="fieldGroup">
              <div className="fieldPair">
                <Field title="Имя и компания">
                  <input required name="partner" id="partner-name" placeholder="Анна, ООО «Вектор»"
                    aria-invalid={!!partnerHint} aria-describedby={partnerHint ? 'partner-error' : undefined}
                    onChange={e => { if (partnerHint) setPartnerHint(partnerError(e.currentTarget.value)) }} />
                  {partnerHint && <small id="partner-error" role="alert">{partnerHint}</small>}
                </Field>
                <ReplyField id="partner-reply" hint={replyHint} setHint={setReplyHint} />
              </div>
              <Field title="Что вы предлагаете?">
                <textarea rows={3} name="proposal" placeholder="Например, можем поставить контроллеры для сборки шкафов." />
              </Field>
            </div>
            <div className="resourceActions">
              <Consent checked={isAgreed} change={setIsAgreed} />
              <Submit disabled={!isAgreed}>Подготовить письмо</Submit>
            </div>
          </div>
          {draft && <DraftPreview draft={draft} edit={() => setDraft(null)} />}
        </form>
      </div>
    </section>
  )
}
