import { useEffect, useId, useRef } from 'react'
import { MapPin, X } from 'lucide-react'
import type { MuseumLayout } from '../core/schema'
import { useInputMode } from '../controls/mobile'
import { useTranslation } from '../localization/useTranslation'

export interface MuseumMapProps {
  open: boolean
  layout: MuseumLayout
  currentRoomId?: string | null
  playerPosition?: [number, number, number] | null
  playerHeading?: number
  onTravel: (roomId: string) => void
  onClose: () => void
}

/** Target on-screen size for room labels (~11 px at the map's max SVG height). */
const MAP_SVG_MAX_PX = 380
const MAP_LABEL_MIN_PX = 11

export function mapLabelLayout(
  bounds: { x: number; z: number; width: number; depth: number },
  label: string,
  viewBoxHeight: number,
): {
  fontSize: number
  x: number
  y: number
  outside: boolean
} {
  const cx = bounds.x + bounds.width / 2
  const cz = bounds.z + bounds.depth / 2
  const pxPerUnit = MAP_SVG_MAX_PX / Math.max(viewBoxHeight, 1)
  const minFont = MAP_LABEL_MIN_PX / pxPerUnit
  const fitted = Math.min(
    2.2,
    (bounds.width * 0.82) / Math.max(5, label.length * 0.56),
  )
  const fitsInside =
    fitted >= minFont && bounds.depth >= minFont * 1.35 && bounds.width >= minFont * 3
  if (fitsInside) {
    return { fontSize: Math.max(minFont, fitted), x: cx, y: cz, outside: false }
  }
  // Small rooms: keep a readable size and park the label just outside the footprint.
  const fontSize = Math.max(minFont, Math.min(1.35, fitted * 1.15))
  const offset = bounds.depth / 2 + fontSize * 0.85
  return { fontSize, x: cx, y: cz + offset, outside: true }
}

function computeViewBox(layout: MuseumLayout): {
  minX: number
  minZ: number
  width: number
  height: number
} {
  const boxes = [
    ...(layout.map.rooms.length > 0
      ? layout.map.rooms.map(r => r.bounds)
      : layout.rooms.map(r => r.bounds)),
    ...layout.modules.map(m => m.bounds),
  ]

  if (boxes.length === 0) {
    return { minX: -12, minZ: -12, width: 24, height: 24 }
  }

  let minX = Infinity
  let minZ = Infinity
  let maxX = -Infinity
  let maxZ = -Infinity

  for (const b of boxes) {
    if (b.x < minX) minX = b.x
    if (b.z < minZ) minZ = b.z
    if (b.x + b.width > maxX) maxX = b.x + b.width
    if (b.z + b.depth > maxZ) maxZ = b.z + b.depth
  }

  const padding = 3
  return {
    minX: minX - padding,
    minZ: minZ - padding,
    width: Math.max(10, maxX - minX + padding * 2),
    height: Math.max(10, maxZ - minZ + padding * 2),
  }
}

export function MuseumMap({
  open,
  layout,
  currentRoomId = null,
  playerPosition = null,
  playerHeading = 0,
  onTravel,
  onClose,
}: MuseumMapProps) {
  const { t } = useTranslation()
  const inputMode = useInputMode()
  const titleId = useId()
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    closeButtonRef.current?.focus()
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  if (!open) return null

  const roomById = new Map(layout.rooms.map(room => [room.id, room]))
  const mapRooms =
    layout.map.rooms.length > 0
      ? layout.map.rooms
      : layout.rooms.map(r => ({ roomId: r.id, bounds: r.bounds }))
  const vb = computeViewBox(layout)
  const headingDeg = (-playerHeading * 180) / Math.PI

  const getRoomLabel = (roomId: string) => {
    const spec = roomById.get(roomId)
    return spec ? t(`room.kind.${spec.kind}`) : roomId
  }

  return (
    <div
      data-testid="museum-map-backdrop"
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-testid="museum-map"
        className="flex max-h-[90dvh] w-full max-w-[720px] flex-col overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-hud-border)] bg-[var(--color-hud-bg-solid)] text-[var(--color-hud-text-primary)] shadow-[var(--shadow-hud)]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--color-hud-border)] px-5 py-4">
          <div>
            <h2
              id={titleId}
              className="font-display text-2xl font-medium tracking-[-0.01em]"
            >
              {t('map.title')}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--color-hud-text-secondary)]">
              {t(inputMode === 'touch' ? 'map.hintTouch' : 'map.hint')}
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            data-testid="map-close-btn"
            onClick={onClose}
            aria-label={t('map.close')}
            className="inline-flex min-h-[40px] min-w-[40px] shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-hud-border)] text-[var(--color-hud-text-secondary)] hover:bg-white/10 hover:text-[var(--color-hud-text-primary)]"
          >
            <X size={16} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        {/* Body: SVG floorplan + Rooms list */}
        <div className="grid flex-1 grid-cols-1 gap-4 overflow-y-auto p-5 md:grid-cols-[1fr_220px]">
          <div className="flex items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-hud-border)] bg-black/25 p-3">
            <svg
              data-testid="museum-map-svg"
              viewBox={`${vb.minX} ${vb.minZ} ${vb.width} ${vb.height}`}
              role="img"
              aria-label={t('map.title')}
              className="h-auto max-h-[380px] w-full select-none"
            >
              {/* Architectural modules (connectors & room shells) behind interactive rooms */}
              {layout.modules.map(mod => (
                <rect
                  key={mod.id}
                  x={mod.bounds.x}
                  y={mod.bounds.z}
                  width={mod.bounds.width}
                  height={mod.bounds.depth}
                  fill="rgba(247, 246, 242, 0.03)"
                  stroke="rgba(247, 246, 242, 0.16)"
                  strokeWidth={0.2}
                />
              ))}

              {/* Rooms from MuseumLayout.map.rooms */}
              {mapRooms.map(mapRoom => {
                const { x, z, width, depth } = mapRoom.bounds
                const isCurrent = mapRoom.roomId === currentRoomId
                const label = getRoomLabel(mapRoom.roomId)
                const placement = mapLabelLayout(mapRoom.bounds, label, vb.height)

                return (
                  <g
                    key={mapRoom.roomId}
                    data-testid={`map-room-${mapRoom.roomId}`}
                    role="button"
                    tabIndex={0}
                    aria-label={t('map.travelAction', { room: label })}
                    onClick={() => onTravel(mapRoom.roomId)}
                    onKeyDown={event => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        onTravel(mapRoom.roomId)
                      }
                    }}
                    className="cursor-pointer outline-none"
                  >
                    <rect
                      x={x}
                      y={z}
                      width={width}
                      height={depth}
                      rx={0.5}
                      fill={isCurrent ? 'rgba(247, 246, 242, 0.22)' : 'rgba(247, 246, 242, 0.08)'}
                      stroke={isCurrent ? '#F7F6F2' : 'rgba(247, 246, 242, 0.45)'}
                      strokeWidth={isCurrent ? 0.45 : 0.25}
                    />
                    {placement.outside && (
                      <line
                        x1={x + width / 2}
                        y1={z + depth / 2}
                        x2={placement.x}
                        y2={placement.y - placement.fontSize * 0.35}
                        stroke="rgba(247, 246, 242, 0.45)"
                        strokeWidth={0.12}
                        aria-hidden="true"
                      />
                    )}
                    <text
                      data-testid={`map-room-label-${mapRoom.roomId}`}
                      data-outside={placement.outside ? 'true' : 'false'}
                      x={placement.x}
                      y={placement.y}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#F7F6F2"
                      fontSize={placement.fontSize}
                      fontFamily="Inter Variable, Inter, system-ui, sans-serif"
                      fontWeight={isCurrent ? 600 : 500}
                      paintOrder="stroke"
                      stroke="#111"
                      strokeWidth={placement.fontSize * 0.18}
                      strokeLinejoin="round"
                    >
                      {label}
                    </text>
                  </g>
                )
              })}

              {/* Passages from MuseumLayout.map.passages */}
              {layout.map.passages.map(passage => {
                const [px, pz] = passage.at
                return (
                  <g
                    key={passage.doorId}
                    data-testid={`map-passage-${passage.doorId}`}
                    aria-hidden="true"
                  >
                    <circle
                      cx={px}
                      cy={pz}
                      r={0.85}
                      fill="#141413"
                      stroke="#E3B341"
                      strokeWidth={0.25}
                    />
                  </g>
                )
              })}

              {/* Player position & heading indicator */}
              {playerPosition && (
                <g
                  data-testid="map-player-marker"
                  transform={`translate(${playerPosition[0]}, ${playerPosition[2]}) rotate(${headingDeg})`}
                  aria-label={t('map.playerMarker')}
                >
                  <polygon
                    points="0,-1.8 1.15,1.25 0,0.65 -1.15,1.25"
                    fill="#E3B341"
                    stroke="#141413"
                    strokeWidth={0.25}
                  />
                </g>
              )}
            </svg>
          </div>

          {/* Accessible room directory */}
          <aside className="space-y-2">
            <h3 className="text-xs font-semibold tracking-[0.06em] text-[var(--color-hud-text-secondary)] uppercase">
              {t('map.roomsListTitle')}
            </h3>
            <ul className="space-y-1.5">
              {mapRooms.map(mapRoom => {
                const isCurrent = mapRoom.roomId === currentRoomId
                const label = getRoomLabel(mapRoom.roomId)
                return (
                  <li key={mapRoom.roomId}>
                    <button
                      type="button"
                      data-testid={`map-list-room-${mapRoom.roomId}`}
                      onClick={() => onTravel(mapRoom.roomId)}
                      aria-current={isCurrent ? 'location' : undefined}
                      className={`flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--radius-sm)] border px-3 py-2 text-left text-sm font-medium ${
                        isCurrent
                          ? 'border-[var(--color-hud-text-primary)] bg-white/15 text-[var(--color-hud-text-primary)]'
                          : 'border-[var(--color-hud-border)] text-[var(--color-hud-text-secondary)] hover:bg-white/10 hover:text-[var(--color-hud-text-primary)]'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <MapPin size={14} strokeWidth={1.5} aria-hidden="true" />
                        <span>{label}</span>
                      </span>
                      {isCurrent && (
                        <span className="rounded-[var(--radius-xs)] bg-[var(--color-hud-text-primary)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--color-hud-bg-solid)]">
                          {t('map.playerMarker')}
                        </span>
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>
          </aside>
        </div>
      </div>
    </div>
  )
}
