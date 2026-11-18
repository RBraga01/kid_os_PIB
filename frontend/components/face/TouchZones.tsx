'use client'

import { type PointerEvent, useCallback } from 'react'

export type ZoneName =
  | 'nose'
  | 'eyeL'
  | 'eyeR'
  | 'forehead'
  | 'mouth'
  | 'cheekL'
  | 'cheekR'

export interface TouchZonesProps {
  onZone: (zone: ZoneName) => void
  onZoneHold?: (zone: ZoneName) => void
  holdDurationMs?: number
  showZones?: boolean
}

export default function TouchZones({
  onZone,
  onZoneHold,
  holdDurationMs = 2000,
  showZones = false,
}: TouchZonesProps) {
  const fill = showZones ? 'oklch(60% 0.15 260 / 0.15)' : 'transparent'

  const tap = useCallback(
    (zone: ZoneName) =>
      (e: PointerEvent<SVGElement>) => {
        e.stopPropagation()
        onZone(zone)
        if (onZoneHold) {
          const target = e.currentTarget
          const timer = setTimeout(() => onZoneHold(zone), holdDurationMs)
          const cancel = () => clearTimeout(timer)
          target.addEventListener('pointerup', cancel, { once: true })
          target.addEventListener('pointerleave', cancel, { once: true })
          target.addEventListener('pointercancel', cancel, { once: true })
        }
      },
    [onZone, onZoneHold, holdDurationMs],
  )

  return (
    <g data-testid="touch-zones" aria-hidden="true">
      <rect
        x={312}
        y={80}
        width={400}
        height={90}
        fill={fill}
        pointerEvents="all"
        onPointerDown={tap('forehead')}
        data-zone="forehead"
      />
      <ellipse
        cx={334}
        cy={226}
        rx={90}
        ry={70}
        fill={fill}
        pointerEvents="all"
        onPointerDown={tap('eyeL')}
        data-zone="eyeL"
      />
      <ellipse
        cx={690}
        cy={226}
        rx={90}
        ry={70}
        fill={fill}
        pointerEvents="all"
        onPointerDown={tap('eyeR')}
        data-zone="eyeR"
      />
      <ellipse
        cx={148}
        cy={330}
        rx={100}
        ry={80}
        fill={fill}
        pointerEvents="all"
        onPointerDown={tap('cheekL')}
        data-zone="cheekL"
      />
      <ellipse
        cx={876}
        cy={330}
        rx={100}
        ry={80}
        fill={fill}
        pointerEvents="all"
        onPointerDown={tap('cheekR')}
        data-zone="cheekR"
      />
      <ellipse
        cx={512}
        cy={330}
        rx={55}
        ry={45}
        fill={fill}
        pointerEvents="all"
        onPointerDown={tap('nose')}
        data-zone="nose"
      />
      <rect
        x={362}
        y={420}
        width={300}
        height={80}
        rx={40}
        fill={fill}
        pointerEvents="all"
        onPointerDown={tap('mouth')}
        data-zone="mouth"
      />
    </g>
  )
}
