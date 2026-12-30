'use client'

import { type CSSProperties, useLayoutEffect, useRef, useState } from 'react'
import { revealDetails } from '../folio/Motion'
import { Icon } from '../folio/Ui'
import { focusSection, usePager } from '../folio/Editorial'
import { steps, type Stage } from '../folio/stages'
import { Problems } from './problems'

type Topic = { stage: Stage; task: string }

// Stack the alternatives in one grid cell. The longest text sets its natural height.
function StageLines({ at, field }: { at: number; field: 'title' | 'description' | 'deliverable' }) {
  return steps.map((step, index) => (
    <span key={step.stage} aria-hidden={index !== at}>{step[field]}</span>
  ))
}

function StageIndex({ at, select }: { at: number; select: (i: number) => void }) {
  const rail = useRef<HTMLDivElement>(null)

  // Keep the selected step in view without scrolling the whole page on a swipe.
  useLayoutEffect(() => {
    const track = rail.current!
    const active = track.querySelector<HTMLButtonElement>('[aria-pressed=true]')!
    function center(animate: boolean) {
      if (track.scrollWidth <= track.clientWidth) return
      const item = active.getBoundingClientRect()
      const frame = track.getBoundingClientRect()
      track.scrollBy({
        left: item.left + item.width / 2 - frame.left - frame.width / 2,
        behavior: animate && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant',
      })
    }
    center(true)
    const resize = () => center(false)
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [at])

  return (
    <div ref={rail} className="stageRail">
      <div className="caseIndex" role="group" aria-label="Выбрать этап работы"
        style={{ '--stage': at, '--count': steps.length } as CSSProperties}
        onKeyDown={event => {
          const direction = event.currentTarget.matches(':dir(rtl)') ? -1 : 1
          const keys: Record<string, number> = {
            ArrowLeft: at - direction, ArrowRight: at + direction, Home: 0, End: steps.length - 1,
          }
          if (!Object.hasOwn(keys, event.key)) return
          event.preventDefault()
          const index = (keys[event.key] + steps.length) % steps.length
          select(index)
          event.currentTarget.querySelectorAll('button')[index].focus({ preventScroll: true })
        }}>
        {steps.map((item, index) => (
          <button type="button" key={item.stage} aria-pressed={index === at} aria-controls="stage-content"
            onClick={() => select(index)} tabIndex={index === at ? 0 : -1}>
            {item.stage}
          </button>
        ))}
      </div>
    </div>
  )
}

export function ProjectWorkflow({ request }: { request: (subject: string) => void }) {
  const { at, setAt, root, swipe, prev, next } = usePager(steps.length, '.imageHalf', '.stageIntro, .stepResult, .stepText ul')
  const [topic, setTopic] = useState<Topic | null>(null)
  const shot = steps[at]

  function discuss() {
    request(topic?.stage === shot.stage ? topic.task : shot.title)
    focusSection('project-brief')
  }

  function openStage(stage: Stage, task: string) {
    setTopic({ stage, task })
    setAt(steps.findIndex(item => item.stage === stage))
    focusSection('process')
  }

  return (
    <>
      <Problems openStage={openStage} request={request} />
      <section className="workflow alloy" id="process" tabIndex={-1} aria-label="Этапы работы"
        onKeyDown={event => {
          if (event.defaultPrevented || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return
          event.preventDefault()
          if ((event.key === 'ArrowLeft') !== event.currentTarget.matches(':dir(rtl)')) prev()
          else next()
        }}>
        <StageIndex at={at} select={setAt} />
        <div ref={root} className="stepText" id="stage-content" {...swipe}>
          <div className="stagePhoto">
            <div className="imageHalf">
              {steps.map((step, index) => (
                <img key={step.stage} data-visible={index === at || undefined} alt="" src={step.photo} loading="lazy" draggable="false" />
              ))}
            </div>
          </div>
          <div className="stageCopy">
            <div aria-live="polite" aria-atomic="true">
              <div className="stageIntro">
                <h2><StageLines at={at} field="title" /></h2>
                <p><StageLines at={at} field="description" /></p>
              </div>
              <div className="stepResult">
                <small>Результат</small>
                <strong><StageLines at={at} field="deliverable" /></strong>
              </div>
            </div>
            <button type="button" onClick={discuss} className="act">Обсудить этап</button>
          </div>
          <details onToggle={event => revealDetails(event.currentTarget, 16)}>
            <summary>Состав работ <Icon name="plus" size={20} /></summary>
            <ul>{shot.details.map(line => <li key={line}>{line}</li>)}</ul>
          </details>
        </div>
      </section>
    </>
  )
}
