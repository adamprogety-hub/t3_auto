import type { services } from './services'

type Offer = {
  label: string
  headline: [string, string]
  lead: string
  image: string
  service?: typeof services[number]['id']
}

export const offers: Offer[] = [
  {
    label: 'Автоматизация',
    headline: ['Автоматизация', 'производства'],
    lead: 'Проектируем системы управления. Собираем шкафы в Самаре и запускаем оборудование по всей России.',
    image: '/images/hero/manipulator.webp',
  },
  {
    label: 'Шкафы управления',
    headline: ['Шкафы', 'управления'],
    lead: 'Следите за сборкой онлайн. После испытаний паспорт шкафа доступен по QR-коду.',
    image: '/images/hero/cabinet.webp',
    service: 'cabinet',
  },
  {
    label: 'Системы РСУ и ПАЗ',
    headline: ['Российские', 'контроллеры'],
    lead: 'Переносим системы управления и противоаварийной защиты на российские платформы.',
    image: '/studio/t3-control.webp',
    service: 'retrofit',
  },
  {
    label: 'SCADA и MES',
    headline: ['Единая', 'диспетчерская'],
    lead: 'Оператор видит все линии на одном экране и следит за работой оборудования в реальном времени.',
    image: '/images/hero/terminal.webp',
    service: 'scada',
  },
  {
    label: 'Запуск и сервис',
    headline: ['Запуск', 'и поддержка'],
    lead: 'Настраиваем оборудование на объекте и обучаем вашу команду. После запуска остаёмся на связи 24/7.',
    image: '/images/hero/connector.webp',
    service: 'pnr_vfd',
  },
]
