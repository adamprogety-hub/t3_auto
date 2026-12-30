'use client'

import { useState } from 'react'
import { projects } from '../sections/projects'
import { ChoiceMenu } from './ChoiceMenu'
import { Icon } from './Ui'
import { usePager } from './Editorial'

interface CertificateItem {
  id: string;
  title: string;
  docCategory: string;
  regNote: string;
}

const certificates: CertificateItem[] = [
  {
    id: "sro-design",
    title: "Выписка из реестра СРО (Проектирование АСУТП)",
    docCategory: "ВЫПИСКА ИЗ РЕЕСТРА СРО",
    regNote: "Проектирование особо опасных объектов",
  },
  {
    id: "sro-build",
    title: "Выписка из реестра СРО (Строительство, монтаж и ПНР)",
    docCategory: "ВЫПИСКА ИЗ РЕЕСТРА СРО",
    regNote: "Строительно-монтажные и пусконаладочные работы",
  },
  {
    id: "fstek-kii",
    title: "Заключение ФСТЭК России (КИИ Приказ № 239)",
    docCategory: "ЗАКЛЮЧЕНИЕ ФСТЭК РОССИИ",
    regNote: "Безопасность объектов КИИ 2 и 3 категорий",
  },
  {
    id: "iso-9001",
    title: "Сертификат ГОСТ Р ИСО 9001-2015",
    docCategory: "СЕРТИФИКАТ СООТВЕТСТВИЯ",
    regNote: "Система менеджмента качества (СМК)",
  },
  {
    id: "kaskad-cifra",
    title: "Сертификат интегратора платформы «КАСКАД Цифра»",
    docCategory: "СЕРТИФИКАТ ИНТЕГРАТОРА",
    regNote: "Реестр отечественного ПО Минцифры РФ",
  },
  {
    id: "elara-sura",
    title: "Партнерский сертификат АО «ЭЛАРА» (ПТК СУРА)",
    docCategory: "ПАРТНЕРСКИЙ СЕРТИФИКАТ",
    regNote: "Официальный инжиниринговый партнер",
  },
  {
    id: "ecoresource-bazis",
    title: "Сертификат интегратора ПТК БАЗИС (SIL2/SIL3)",
    docCategory: "СЕРТИФИКАТ ИНТЕГРАТОРА",
    regNote: "Системы противоаварийной защиты (ПАЗ)",
  },
  {
    id: "trei-5b",
    title: "Авторизация ЗАО «ТРЭИ ГмбХ» (TREI-5B)",
    docCategory: "СЕРТИФИКАТ АВТОРИЗАЦИИ",
    regNote: "Комплексы промышленной автоматизации",
  },
];


export function Certificates() {
  return (
    <div className="documentList">
      {certificates.map(c => (
        <details key={c.id} name="certificates">
          <summary>{c.title}<Icon name="plus" /></summary>
          <p>{c.regNote}</p>
          <a href={'mailto:info@t3-auto.com?subject='+encodeURIComponent('Запрос документа — '+c.title)+'&body='+encodeURIComponent('Добрый день! Прошу прислать копию документа «'+c.title+'».')}>
            Запросить копию по почте
          </a>
        </details>
      ))}
    </div>
  )
}

const company = 'ООО «Т3 - Автоматизация»'
const records = [
  ['ИНН','9734028824'], ['КПП','773401001'], ['ОГРН','1267700304178'], ['ОКПО','98124031'],
  ['Банк','АО «ТБанк»'], ['БИК','044525974'], ['Расчётный счёт','40702810910001847293'], ['Корр. счёт','30101810145250000974'],
  ['Юридический адрес','123060, г. Москва, вн.тер.г. муниципальный округ Щукино, ул. Расплетина, д. 24, помещ. 1/1'],
  ['Производство','443028, г. Самара, Московское шоссе, 19-й километр'],
  ['Филиалы','Москва, Самара, Челябинск'], ['Директор','Иванов Алексей Николаевич'],
  ['Телефон','+7 (960) 821-81-70'], ['Почта','info@t3-auto.com / aleksey.ivanov@t3-auto.com']
]

export function Requisites() {
  const [status,setStatus] = useState<'idle'|'done'|'manual'>('idle')
  const text = [company,...records.map(row=>row.join(': '))].join('\n')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setStatus('done')
    } catch { setStatus('manual') }
  }
  return (
    <>
      <h2>{company}</h2>
      <button className="pill copyCompany" onClick={copy} aria-live="polite">
        {status==='done'?'Скопировано':'Скопировать реквизиты'}
      </button>
      {status==='manual' && <textarea readOnly aria-label="Реквизиты для копирования" value={text} onFocus={e=>e.target.select()} />}
      <dl className="infoRows">{records.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    </>
  )
}

export function Cases({ projectId }: { projectId: string }) {
  const initial = Math.max(0, projects.findIndex(project => project.id === projectId))
  const {at,setAt,root,swipe,prev,next}=usePager(projects.length,'.projectCover','.projectCover img, .projectStory')
  const order=projects.map((_,i)=>(i+initial)%projects.length)
  const project=projects[order[at]]
  const shot=project.images[0]
  return (
    <div className="caseBrowser" ref={root} {...swipe} onKeyDown={e=>{
      if ((e.target as Element).closest('.choiceTrigger, .choicePosition')) return
      if(e.key==='ArrowRight') next()
      if(e.key==='ArrowLeft') prev()
    }}>
      <h2 aria-label={project.title} className="projectControls">
        <ChoiceMenu label="Выбрать проект" value={String(at)}
          items={order.map((n, i) => ({ value: String(i), label: projects[n].title }))}
          onChange={value => setAt(Number(value))} />
      </h2>
      <div className="projectCover">
        <img key={shot.src} src={shot.src} alt={shot.caption} />
        <span>{project.type}</span>
      </div>
      <div className="projectText">
        <div className="projectStory" aria-live="polite" key={project.id}>
          <span>{project.location}</span>
          <p>{project.details}</p>
          <dl className="infoRows">
            <div><dt>Системы</dt><dd>{project.hardware}</dd></div>
            <div><dt>Результат</dt><dd>{project.result}</dd></div>
          </dl>
        </div>
      </div>
    </div>
  )
}
