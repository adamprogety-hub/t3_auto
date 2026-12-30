import { phosphor } from './phosphor'

type IconName = keyof typeof phosphor | 'plus'

export function Icon({ name, size }: { name: IconName; size?: number }) {
  return (
    <svg className="symbol" data-symbol={name} aria-hidden="true" focusable="false"
      width={size} height={size} viewBox="0 0 256 256" fill="currentColor"
      stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      {name === 'plus' ? (
        <g strokeWidth="17">
          <path d="M40 128h176" />
          <path className="crossbar" d="M128 40v176" />
        </g>
      ) : <path d={phosphor[name]} strokeWidth="5" />}
    </svg>
  )
}
