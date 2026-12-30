'use client'

import { useRef, useState } from 'react'
import { focusSection } from '../folio/Editorial'
import { revealDetails } from '../folio/Motion'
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

export function Configurator({ request }: { request: (subject: string) => void }) {
  const [values, setValues] = useState(defaults)
  const [reserve, setReserve] = useState('20%')
  const [power, setPower] = useState('380 В')
  const [rating, setRating] = useState('IP54')

  const breakdown = useRef<HTMLDetailsElement>(null)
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
  const invalid = values.map(value => !/^\d*$/.test(value) || Number(value) > maxCount)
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
    <section className="configurator alloy" id="configurator" aria-labelledby="configurator-title">
      <header className="cabHeader">
        <h2 id="configurator-title">Подбор шкафа управления</h2>
      </header>
      <div className="cabinetSetup">
        <div className="cabinetView">
          <div className="cabPhoto">
            <img alt="Пример компоновки шкафа управления" src="/studio/cabinet-open.webp" loading="lazy" />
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
            <div className="signalRow" key={id}>
              <label htmlFor={'channel-' + id}>{name} <small>{id}</small></label>
              <div className="counter">
                <button type="button" aria-label={'Уменьшить ' + id} disabled={!groups[i].count}
                  onClick={() => update(i, String(groups[i].count - 1))}><span aria-hidden="true">−</span></button>
                <input id={'channel-' + id} value={values[i]} inputMode="numeric" autoComplete="off"
                  aria-invalid={invalid[i]} aria-describedby={invalid[i] ? 'error-' + id : undefined}
                  onKeyDown={event => {
                    if (invalid[i] || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return
                    event.preventDefault()
                    update(i, String(Math.max(0, Math.min(maxCount, groups[i].count + (event.key === 'ArrowUp' ? 1 : -1)))))
                  }}
                  onChange={event => update(i, event.target.value)}
                  onFocus={event => event.target.select()} onBlur={() => {
                    if (!invalid[i]) update(i, String(groups[i].count))
                  }} />
                <button type="button" aria-label={'Увеличить ' + id} disabled={invalid[i] || groups[i].count >= maxCount}
                  onClick={() => update(i, String(groups[i].count + 1))}><Icon name="plus" /></button>
              </div>
              {invalid[i] && <p role="alert" id={'error-' + id}>Введите целое число от 0 до 9999.</p>}
            </div>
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
    </section>
  )
}
