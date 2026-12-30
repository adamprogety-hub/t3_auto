import regions from './office-regions.json'

const shapes = Object.entries(regions)

export function RegionMap({ viewBox, points, active, select, preview }: {
  viewBox: string
  points: readonly {region: string; index: number}[]
  active: number | null
  select: (index: number) => void
  preview?: (index: number | null) => void
}) {
  return (
    <svg viewBox={viewBox} preserveAspectRatio="none" aria-hidden="true" focusable="false" className="regionAtlas">
      {shapes.map(([name, path]) => {
        const point = points.find(city => city.region === name)
        return point ? (
          <path key={name} d={path} data-region={name} data-current={point.index === active || undefined}
            onMouseEnter={() => preview?.(point.index)} onMouseLeave={() => preview?.(null)}
            onClick={() => select(point.index)} />
        ) : <path key={name} d={path} />
      })}
    </svg>
  )
}
