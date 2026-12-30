'use client'

import { InlineView, useInlineView } from '../folio/InlineView'
import { Icon } from '../folio/Ui'
import { Cases } from '../folio/CompanyDetails'
import { useRef } from 'react'
import { useFlick, useSwap } from '../folio/Motion'
import { offices, type OfficeSelection } from '../folio/offices'
import { RegionMap } from '../folio/RegionMap'

// Western part of the DAO-Tech atlas. Pins indicate cities, not street addresses.
const map = { left: 100, top: 380, width: 460, height: 400 }

function OfficeMap({ at, select }: { at: number; select: (i: number) => void }) {
  return (
    <div className="officeMap" role="group" aria-label="Выберите город">
      <RegionMap points={offices.map(({region}, index) => ({region, index}))} active={at} select={select}
        viewBox={[map.left, map.top, map.width, map.height].join(' ')} />
      {offices.map((office, i) => (
        <button key={office.title} type="button" className="officePin"
          aria-controls="office-description office-project" aria-pressed={i === at} onClick={() => select(i)}
          style={{
            left: (office.x - map.left) * 100 / map.width + '%',
            top: (office.y - map.top) * 100 / map.height + '%',
          }}>
          <span>{office.title}</span>
        </button>
      ))}
    </div>
  )
}

export function WhyUs({ officeIndex: at, selectOffice: setAt }: OfficeSelection) {
  const root = useRef<HTMLDivElement>(null)
  const offset = (delta: number) => (at + delta + offices.length) % offices.length
  const swipe = useFlick(root, delta => setAt(offset(delta)), '.sceneCaption')
  useSwap(root, at, offices.length, '.profileText > *, .sceneCaption')
  const office = offices[at]
  const [project, show] = useInlineView<string>('about')
  // A local preview follows the office without scrolling back to the cases on every change.
  const projectId = project || office.project
  return (
    <section className="editorial" id="about" aria-labelledby="team-title">
      <div className="teamIntro">
        <h2 id="team-title"><span>Инженерный</span> <span>центр Т3</span></h2>
      </div>
      <dl className="teamStats">
        <div><dt>Инженеров</dt><dd>50</dd></div>
        <div><dt>Объектов сдано</dt><dd>50+</dd></div>
        <div><dt>Поддержка</dt><dd>24/7</dd></div>
      </dl>
      <div ref={root} className="feature" {...swipe} onKeyDown={event => {
        if ((event.target as Element).closest('.portraitLink')) return
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
        event.preventDefault()
        const index = offset(event.key === 'ArrowLeft' ? -1 : 1)
        setAt(index)
        if ((event.target as Element).closest('.officePin')) {
          root.current?.querySelectorAll<HTMLButtonElement>('.officePin')[index]?.focus({ preventScroll: true })
        }
      }}>
        <button type="button" className="teamFilm" id="office-project" aria-controls="about-details" aria-expanded={project !== null}
          onClick={() => show(project === null ? '' : null)}
          aria-label={office.role + '. ' + office.projectLabel}>
          {offices.map((item, i) => (
            <img key={item.title} loading="lazy" src={item.image} alt="" draggable="false"
              data-project={item.project} data-visible={i === at || undefined} />
          ))}
          <span className="sceneCaption" key={office.title}>{office.role}</span>
          <span className="sceneAction">{office.projectLabel}<Icon name="plus" size={18} /></span>
        </button>
        <div className="profiles">
          <OfficeMap at={at} select={setAt} />
          <div className="profileText" id="office-description" aria-live="polite" aria-atomic="true">
            <h3>{office.title}</h3>
            <p>
              {offices.map((item, i) => (
                <span key={item.title} aria-hidden={i !== at}>{item.copy}</span>
              ))}
            </p>
          </div>
          <div className="officeActions">
            <a className="portraitLink" href="#contacts">Контакты офиса</a>
          </div>
        </div>
      </div>
      {project !== null && <InlineView variant="cases" id="about-details">
        <Cases key={projectId} projectId={projectId} />
      </InlineView>}
    </section>
  )
}
