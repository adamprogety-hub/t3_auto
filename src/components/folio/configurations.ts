import type { ServiceId } from './services'

type Field = { label: string; initial: number; min: number; max: number }
type Choice = { label: string; options: string[] }

export type ProjectMode = {
  title: string
  image: string
  alt: string
  fields: [Field, Field, Field]
  choices: [Choice, Choice]
  option: string
  unit: string
  formula: string
  factors: 2 | 3
  prepare: (system: string, task: string, extra: boolean) => string[]
}

export const configurations = {
  plc_hmi: {
    title: 'Автоматизация производства',
    image: '/configurator/automation.webp',
    alt: 'Промышленный робот перекладывает шестерню на роликовый конвейер',
    choices: [
      { label: 'Объект', options: ['Действующий', 'Новый'] },
      { label: 'Задача', options: ['Проектирование', 'Аудит', 'Разработка ТЗ', 'Под ключ'] },
    ],
    fields: [
      { label: 'Линии', initial: 2, min: 1, max: 999 },
      { label: 'Механизмов на линию', initial: 8, min: 1, max: 9999 },
      { label: 'Операторских панелей всего', initial: 2, min: 0, max: 9999 },
    ],
    option: 'Выезд на объект',
    unit: 'Всего механизмов',
    formula: 'Линии × механизмы на линии',
    factors: 2,
    prepare: (site, task, visit) => [
      site === 'Новый' ? 'План объекта и схему будущих линий.' : 'Схемы действующих линий и список оборудования.',
      task === 'Аудит' ? 'Примеры сбоев и журнал простоев.' : 'Описание операций, которые нужно автоматизировать.',
      visit ? 'Адрес площадки и удобные даты для выезда.' : 'Фотографии оборудования и шкафов управления.',
    ],
  },
  retrofit: {
    title: 'Системы РСУ и ПАЗ',
    image: '/configurator/redundancy.webp',
    alt: 'Пара резервирующих друг друга контроллеров и модули ввода и вывода',
    choices: [
      { label: 'Система', options: ['РСУ и ПАЗ', 'РСУ', 'ПАЗ'] },
      { label: 'Задача', options: ['Замена', 'Расширение', 'Новая система'] },
    ],
    fields: [
      { label: 'Узлы управления', initial: 4, min: 1, max: 999 },
      { label: 'Сигналов на узел', initial: 128, min: 1, max: 9999 },
      { label: 'Рабочих мест всего', initial: 2, min: 0, max: 9999 },
    ],
    option: 'Поэтапный ввод',
    unit: 'Всего сигналов',
    formula: 'Узлы × сигналы на узел',
    factors: 2,
    prepare: (system, task, staged) => [
      task === 'Новая система' ? 'Проектную схему узлов управления.' : 'Перечень установленных контроллеров и модулей.',
      system === 'РСУ' ? 'Список сигналов и контуров регулирования.' : 'Список сигналов и описание действующих или проектных блокировок.',
      staged ? 'Порядок ввода участков и допустимые окна остановки.' : 'Плановую дату запуска системы.',
    ],
  },
  scada: {
    title: 'SCADA и MES',
    image: '/configurator/scada.webp',
    alt: 'Рабочее место оператора с мнемосхемой процесса и графиками параметров',
    choices: [
      { label: 'Система', options: ['SCADA', 'MES', 'SCADA и MES'] },
      { label: 'Интеграция', options: ['OPC UA', 'Modbus TCP', 'ERP', 'Уточнить'] },
    ],
    fields: [
      { label: 'Площадки', initial: 3, min: 1, max: 999 },
      { label: 'Тегов на площадку', initial: 1500, min: 1, max: 999999 },
      { label: 'Рабочих мест всего', initial: 6, min: 1, max: 9999 },
    ],
    option: 'Архив данных',
    unit: 'Всего тегов',
    formula: 'Площадки × теги на площадку',
    factors: 2,
    prepare: (system, integration, archive) => [
      system === 'MES' ? 'Пример маршрутной карты или производственного задания.' : 'Список тегов с примерами значений и единицами измерения.',
      integration === 'Уточнить' ? 'Список систем, с которыми нужно обмениваться данными.' : 'Описание данных для обмена через ' + integration + '.',
      archive ? 'Глубину архива и частоту записи данных.' : 'Примеры нужных экранов и отчётов.',
    ],
  },
  pnr_vfd: {
    title: 'Запуск и сервис',
    image: '/configurator/service.webp',
    alt: 'Ноутбук с программой диагностики, подключённый к контроллеру',
    choices: [
      { label: 'Работы', options: ['Пусконаладка', 'Шефмонтаж', 'Диагностика', 'Обслуживание'] },
      { label: 'Объект', options: ['Шкафы', 'Приводы', 'АСУ ТП', 'Линии'] },
    ],
    fields: [
      { label: 'Выезды', initial: 2, min: 1, max: 365 },
      { label: 'Дней на выезд', initial: 3, min: 1, max: 365 },
      { label: 'Инженеров на выезд', initial: 2, min: 1, max: 999 },
    ],
    option: 'Обучение персонала',
    unit: 'Человеко-дни',
    formula: 'Выезды × дни × инженеры',
    factors: 3,
    prepare: (task, equipment, training) => [
      task === 'Диагностика' ? 'Описание сбоя и журнал событий.' : 'Адрес площадки, даты выезда и график работы.',
      equipment === 'Линии' ? 'План линий и перечень узлов для проверки.' : 'Модели оборудования и актуальные схемы подключения.',
      training ? 'Количество участников обучения и их задачи.' : 'Контакт ответственного за работы на площадке.',
    ],
  },
} satisfies Record<Exclude<ServiceId, 'cabinet'>, ProjectMode>
