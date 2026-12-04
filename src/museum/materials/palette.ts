/**
 * Paleta Modern Gallery — wartości z docs/design/art-direction-modern-gallery.md §1 i §6.3.
 * Czyste dane (bez Three), żeby test mógł sprawdzić zgodność ze specyfikacją.
 */
export interface MaterialSpec {
  readonly color: string
  readonly roughness: number
  readonly metalness: number
  readonly emissive?: string
  readonly emissiveIntensity?: number
  readonly transparent?: boolean
  readonly opacity?: number
}

export const MATERIAL_SPECS = {
  /** Jasna ściana galeryjna. */
  wall: { color: '#EDEBE6', roughness: 0.9, metalness: 0 },
  /** Beton: podłogi sal. */
  floor: { color: '#CFCBC4', roughness: 0.82, metalness: 0.02 },
  /** Beton: ściany akcentowe i portale. */
  concrete: { color: '#B8B3AA', roughness: 0.82, metalness: 0.02 },
  ceiling: { color: '#E3E0D9', roughness: 0.95, metalness: 0 },
  oak: { color: '#B08B5E', roughness: 0.62, metalness: 0 },
  steel: { color: '#242422', roughness: 0.45, metalness: 0.65 },
  brass: { color: '#A8844A', roughness: 0.32, metalness: 0.85 },
  glass: { color: '#E8F0F2', roughness: 0.08, metalness: 0.05, transparent: true, opacity: 0.24 },
  plinthDark: { color: '#2A2927', roughness: 0.7, metalness: 0.05 },
  plinthLight: { color: '#E2DFD7', roughness: 0.7, metalness: 0.05 },
  skylight: { color: '#FFFDF7', roughness: 0.9, metalness: 0, emissive: '#FFFDF7', emissiveIntensity: 0.85 },
  /** Powierzchnia informacyjna tabliczki (tekst rysowany w CanvasTexture). */
  plaque: { color: '#F7F6F2', roughness: 0.85, metalness: 0 },
  // Instalacje (§6.3): ceramika, herbata (bursztyn — czytelny na grafitowej tablicy), woda, papier, ślad kroku.
  ceramic: { color: '#F2EFE9', roughness: 0.35, metalness: 0 },
  tea: { color: '#C08A3E', roughness: 0.4, metalness: 0 },
  water: { color: '#9AC2D6', roughness: 0.25, metalness: 0 },
  paper: { color: '#F7F6F2', roughness: 0.9, metalness: 0 },
  step: { color: '#3B3F44', roughness: 0.6, metalness: 0.05 },
  screen: { color: '#1C232B', roughness: 0.55, metalness: 0.1, emissive: '#4A7499', emissiveIntensity: 0.08 },
} as const satisfies Record<string, MaterialSpec>

export type MaterialId = keyof typeof MATERIAL_SPECS

/** Światło (art direction §2). */
export const LIGHT_SPECS = {
  hemisphereSky: '#FFFDF8',
  hemisphereGround: '#C8C2B8',
  hemisphereSkyIntensity: 0.65,
  hemisphereGroundIntensity: 0.35,
  sun: '#FFF8EE',
  sunIntensity: 1.1,
  spot: '#FFE6C7',
} as const
