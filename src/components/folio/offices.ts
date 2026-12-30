export const offices = [
  {
    title: 'Москва',
    address: 'ул. Берзарина, д. 28А, к. 2',
    projectLabel: 'Проект в Шереметьево',
    role: 'Проектирование систем управления',
    copy: 'Готовим технические задания, схемы и рабочую документацию для предприятий по всей России.',
    image: '/studio/office-moscow.webp',
    project: 'sheremetyevo',
    region: 'moscow',
    x: 218, y: 510,
  },
  {
    title: 'Самара',
    address: 'Московское шоссе, 19-й км',
    projectLabel: 'Проект в Тольятти',
    role: 'Сборка шкафов управления',
    copy: 'Собираем и испытываем шкафы для нефтегазовой отрасли и агропромышленного комплекса.',
    image: '/studio/office-samara.webp',
    project: 'tolyatti_block15',
    region: 'r48',
    x: 308, y: 632,
  },
  {
    title: 'Челябинск',
    address: 'Филиал «Урал»',
    projectLabel: 'Проект в Миассе',
    role: 'Автоматизация производств',
    copy: 'Внедряем системы управления для металлургии, энергетики и горнодобывающей отрасли Урала.',
    image: '/studio/office-ural.webp',
    project: 'ural_trucks',
    region: 'r37',
    x: 438, y: 654,
  },
]

export type OfficeSelection = {
  officeIndex: number
  selectOffice: (index: number) => void
}
