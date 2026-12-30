'use client'

import { Select } from '@base-ui/react/select'
import { Icon } from './Ui'

type ChoiceProps = {
  label: string
  name?: string
  items: { label: string; value: string }[]
  value?: string
  onChange?: (value: string) => void
}

export function ChoiceMenu({ label, name, items, value, onChange }: ChoiceProps) {
  return (
    <Select.Root<string> name={name} modal={false} items={items}
      value={value} defaultValue={value === undefined ? '' : undefined}
      onValueChange={next => { if (next != null) onChange?.(next) }}>
      <Select.Trigger className="choiceTrigger" aria-label={label} id={name}>
        <Select.Value className="choiceValue" />
        <Icon name="chevron" size={17} />
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner className="choicePosition" alignItemWithTrigger={false}
          sideOffset={7} align="start" collisionPadding={{ top: 76, left: 26, right: 26, bottom: 14 }}>
          <Select.Popup className="choicePopup">
            <Select.List className="choiceList" aria-label={label}>
              {items.map(item => (
                <Select.Item key={item.value} value={item.value} className="choiceOption"
                  data-empty={item.value === '' || undefined}>
                  <Select.ItemText>{item.label}</Select.ItemText>
                </Select.Item>
              ))}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  )
}
