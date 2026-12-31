'use client'

import { useRef, useState } from 'react'
import { focusSection } from '../folio/Editorial'
import { revealDetails } from '../folio/Motion'
import { ChoiceMenu } from '../folio/ChoiceMenu'
import { configurations, type ProjectMode } from '../folio/configurations'
import { DirectionTabs } from '../folio/DirectionTabs'
import { services, type ServiceId } from '../folio/services'
import { Icon } from '../folio/Ui'

const signals = [
  { id: 'DI', name: 'Дискретные входы', capacity: 16, initial: 32 },
  { id: 'DO', name: 'Дискретные выходы', capacity: 16, initial: 16 },
  { id: 'AI', name: 'Аналоговые входы', capacity: 8, initial: 8 },
  { id: 'AO', name: 'Аналоговые выходы', capacity: 8, initial: 4 },
] as const
const defaults = signals.map(signal => String(signal.initial))
const reserves = ['0%', '10%', '20%', '30%']
const maxCount = 9999

function Options({ title, options, value, select }: {
  title: string; options: string[]; value: string; select: (option: string) => void
}) {
  return (
    <div className="cabOption">
      <span>{title}</span>
      <div role="group" aria-label={title}>
        {options.map(option => (
          <button type="button" key={option} aria-pressed={option === value} onClick={() => select(option)}>
            {option}
          </button>
        ))}
      </div>
    </div>
  )
}

type Request = (subject: string) => void
type ModeProps = { active: boolean; request: Request }

function CountRow({ id, label, short, min, max, value, update }: {
  id: string; label: string; short?: string; min: number; max: number
  value: string; update: (entry: string) => void
}) {
  const count = Number(value)
  const invalid = !validCount(value, min, max)
  const step = (delta: number) => update(String(Math.max(min, Math.min(max, count + delta))))
  return (
    <div className="signalRow">
      <label htmlFor={'channel-' + id}>{label}{short && <small>{short}</small>}</label>
      <div className="counter">
        <button type="button" aria-label={'Уменьшить ' + (short ?? label)} disabled={invalid || count <= min}
          onClick={() => step(-1)}><span aria-hidden="true">−</span></button>
        <input id={'channel-' + id} value={value} inputMode="numeric" autoComplete="off"
          data-long={max > 9999 || undefined}
          aria-invalid={invalid} aria-describedby={invalid ? 'error-' + id : undefined}
          onKeyDown={event => {
            if (invalid || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return
            event.preventDefault()
            step(event.key === 'ArrowUp' ? 1 : -1)
          }}
          onChange={event => update(event.target.value)}
          onFocus={event => event.target.select()} onBlur={() => {
            if (!invalid) update(String(count))
          }} />
        <button type="button" aria-label={'Увеличить ' + (short ?? label)} disabled={invalid || count >= max}
          onClick={() => step(1)}><Icon name="plus" /></button>
      </div>
      {invalid && <p role="alert" id={'error-' + id}>Введите целое число от {min} до {max}.</p>}
    </div>
  )
}

function validCount(value: string, min: number, max: number) {
  return /^\d*$/.test(value) && Number(value) >= min && Number(value) <= max
}

function Cabinet({ active, request }: ModeProps) {
  const [values, setValues] = useState(defaults)
  const [reserve, setReserve] = useState('20%')
  const [power, setPower] = useState('380 В')
  const [rating, setRating] = useState('IP54')

  const breakdown = useRef<HTMLDetailsElement>(null)
  if (!active) return null

  function reset() {
    if (breakdown.current) breakdown.current.open = false
    setValues(defaults)
    setReserve('20%')
    setPower('380 В')
    setRating('IP54')
  }
  function update(index: number, entry: string) {
    setValues(prev => prev.map((v, i) => i === index ? entry : v))
  }

  // Do not truncate a pasted value or silently calculate with part of it.
  const invalid = values.map(value => !validCount(value, 0, maxCount))
  const valid = !invalid.some(Boolean)

  // Rounded independently because a spare discrete input cannot cover an analog output.
  const groups = signals.map(({ id, capacity }, i) => {
    const count = invalid[i] ? 0 : Number(values[i])
    const spare = Math.ceil(count * parseInt(reserve, 10) / 100)
    return { id, count, capacity, spare, modules: Math.ceil((count + spare) / capacity) }
  })
  const total = groups.reduce((sum, group) => sum + group.count, 0)
  const spare = groups.reduce((sum, group) => sum + group.spare, 0)
  const channels = total + spare
  // Reserve is added to the requested count. Display its share of the resulting total.
  const workingShare = channels ? 100 * total / channels : 0
  const modules = groups.reduce((sum, group) => sum + group.modules, 0)
  function discuss() {
    if (!valid || !total) return
    const counts = groups.map(g => g.id + ' ' + g.count).join(', ')
    request(['Шкаф управления', rating, power, counts, 'резерв ' + reserve,
      'каналов ' + channels + ' (в резерве ' + spare + ')', 'модулей ≈ ' + modules].join(' · '))
    focusSection('project-brief')
  }

  return (
    <div className="cabinetSetup">
      <div className="cabinetView">
        <div className="cabPhoto">
          <img alt="Пример компоновки шкафа управления" src="/configurator/cabinet.webp" loading="lazy" />
        </div>
        <div className="cabOptions">
          <Options title="Питание" options={['220 В', '380 В']} value={power} select={setPower} />
          <Options title="Защита" options={['IP54', 'IP65']} value={rating} select={setRating} />
        </div>
      </div>
      <div className="cabInputs">
        <div className="signalHead">
          <h3>Сигналы</h3>
          <button type="button" onClick={reset} aria-label="Сбросить параметры шкафа">Сбросить</button>
        </div>
        {signals.map(({ name, id }, i) => (
          <CountRow key={id} id={id} label={name} short={id} min={0} max={maxCount}
            value={values[i]} update={entry => update(i, entry)} />
        ))}
        <Options title="Резерв каналов" options={reserves} value={reserve} select={setReserve} />
      </div>
      <div className="cabRight">
        <div className="cabEstimate">
          <div className="cabReadings">
            <dl data-wide={channels > 9999 || undefined} aria-live="polite" aria-atomic="true" aria-label="Предварительный расчёт">
              <div className="capacityDial">
                <dt>Каналы</dt>
                <dd>
                  <svg viewBox="0 0 100 100" aria-hidden="true" data-empty={!valid || !channels || undefined}>
                    <circle cx="50" cy="50" r="45" />
                    <circle cx="50" cy="50" r="45" pathLength="100" strokeDasharray="100"
                      strokeDashoffset={valid ? 100 - workingShare : 100} />
                  </svg>
                  <span key={channels}>{valid ? channels : '—'}</span>
                </dd>
              </div>
              <div className="workingCount"><dt>Рабочие</dt><dd><span key={total}>{valid ? total : '—'}</span></dd></div>
              <div className="reserveCount"><dt>В резерве</dt><dd><span key={spare}>{valid ? spare : '—'}</span></dd></div>
              <div className="moduleCount"><dt>Модули</dt><dd><span key={modules}>{valid ? modules : '—'}</span></dd></div>
            </dl>
            <button type="button" className="act" disabled={!valid || !total} onClick={discuss}>
              Обсудить конфигурацию
            </button>
          </div>
          {valid && total > 0 ? (
            <details ref={breakdown} onToggle={event => revealDetails(event.currentTarget, 78)}>
              <summary>Расчёт по типам сигналов <Icon name="plus" size={20} /></summary>
              <div className="cabBreakdown">
                <table aria-label="Расчёт каналов и модулей">
                  <thead><tr><th scope="col">Тип</th><th scope="col">Сигналы</th><th scope="col">Резерв</th><th scope="col">Модули</th></tr></thead>
                  <tbody>{groups.map(group => (
                    <tr key={group.id}>
                      <th scope="row">{group.id}</th>
                      <td>{group.count}</td>
                      <td>+{group.spare}</td>
                      <td>{group.modules} × {group.capacity}</td>
                    </tr>
                  ))}</tbody>
                </table>
                <div className="cabExplanation">
                  <h4>Как считаем модули</h4>
                  <p>{spare ? <>Для каждого типа сигналов отдельно рассчитываем резерв ({reserve}) и округляем его вверх до целого канала.</> : 'Вы выбрали расчёт без резервных каналов.'}</p>
                  <p>Для предварительного расчёта берём по 16 каналов на модуль DI или DO и по 8 на AI или AO. В таблице указано число модулей × каналов в каждом.</p>
                </div>
              </div>
            </details>
          ) : <p role="status">{valid ? 'Укажите хотя бы один сигнал для расчёта.' : 'Проверьте количество сигналов.'}</p>}
        </div>
      </div>
    </div>
  )
}

const format = new Intl.NumberFormat('ru-RU', { useGrouping: 'always' })
const modes = Object.entries(configurations)

function ProjectSetup({ mode, id, active, request }: ModeProps & { mode: ProjectMode; id: string }) {
  const initialCounts = () => mode.fields.map(field => String(field.initial))
  const initialChoices = () => mode.choices.map(choice => choice.options[0])
  const [values, setValues] = useState(initialCounts)
  const [choices, setChoices] = useState(initialChoices)
  const preparation = useRef<HTMLDetailsElement>(null)
  const [option, setOption] = useState('Да')
  if (!active) return null

  function reset() {
    if (preparation.current) preparation.current.open = false
    setValues(initialCounts())
    setChoices(initialChoices())
    setOption('Да')
  }

  const valid = mode.fields.every(({ min, max }, i) => validCount(values[i], min, max))
  const factors = values.slice(0, mode.factors).map(Number)
  const total = valid ? factors.reduce((n, count) => n * count, 1) : 0
  function discuss() {
    if (!valid) return
    request([
      mode.title,
      ...mode.choices.map(({ label }, i) => label + ': ' + choices[i]),
      ...mode.fields.map(({ label }, i) => label + ': ' + Number(values[i])),
      mode.option + ': ' + option.toLowerCase(),
      mode.unit + ': ' + total,
    ].join(' · '))
    focusSection('project-brief')
  }

  return (
    <div className="cabinetSetup projectSetup">
      <div className="cabinetView projectView">
        <div className="cabPhoto">
          <img src={mode.image} alt={mode.alt} loading="lazy" />
        </div>
        <div className="cabOptions">
          {mode.choices.map(({ label, options }, i) => (
            <div className="projectMenu" key={label}>
              <label htmlFor={'config-' + id + '-' + i}>{label}</label>
              <ChoiceMenu name={'config-' + id + '-' + i} label={label}
                items={options.map(value => ({ value, label: value }))} value={choices[i]}
                onChange={next => setChoices(prev => prev.map((v, j) => i === j ? next : v))} />
            </div>
          ))}
        </div>
      </div>
      <div className="cabInputs">
        <div className="signalHead">
          <h3>{mode.title}</h3>
          <button type="button" onClick={reset} aria-label={'Сбросить параметры направления «' + mode.title + '»'}>Сбросить</button>
        </div>
        {mode.fields.map(({ label, min, max }, i) => (
          <CountRow key={label} id={id + '-' + i} label={label} min={min} max={max}
            value={values[i]} update={entry => setValues(prev => prev.map((v, j) => i === j ? entry : v))} />
        ))}
        <Options title={mode.option} options={['Да', 'Нет']} value={option} select={setOption} />
      </div>
      <div className="cabRight cabEstimate">
        <div className="cabReadings">
          <div className="projectTotal" role="status" aria-atomic="true">
            <div>
              <strong key={total}>{valid ? format.format(total) : '—'}</strong>
              <span>{mode.unit}</span>
            </div>
            {valid ? <div>
              <b>{factors.map(n => format.format(n)).join(' × ')}</b>
              <span>{mode.formula}</span>
            </div> : <span>Проверьте параметры проекта.</span>}
          </div>
          <button type="button" className="act" disabled={!valid} onClick={discuss}>
            Обсудить конфигурацию
          </button>
        </div>
        <details ref={preparation} onToggle={event => revealDetails(event.currentTarget, 78)}>
          <summary>Что подготовить к обсуждению <Icon name="plus" size={20} /></summary>
          <ul className="projectPreparation">
            {mode.prepare(choices[0], choices[1], option === 'Да').map(line => <li key={line}>{line}</li>)}
          </ul>
        </details>
      </div>
    </div>
  )
}

export function Configurator({ request, direction, configure }: {
  request: Request; direction: ServiceId; configure: (id: ServiceId) => void
}) {
  const at = services.findIndex(item => item.id === direction)
  return (
    <section className="configurator alloy" id="configurator" aria-labelledby="configurator-title">
      <header className="cabHeader">
        <h2 id="configurator-title">Конфигуратор проекта</h2>
        <DirectionTabs configuration at={at} select={i => configure(services[i].id)} />
      </header>
      <div id="configuration" role="tabpanel" aria-labelledby={'config-tab-' + direction}>
        {/* Keep per-direction edits while rendering controls only for the active tab. */}
        <Cabinet active={direction === 'cabinet'} request={request} />
        {modes.map(([id, mode]) => (
          <ProjectSetup key={id} id={id} mode={mode} active={id === direction} request={request} />
        ))}
      </div>
    </section>
  )
}
