/**
 * Paleta Modern Gallery — docs/design/art-direction-modern-gallery.md §1 / §6.3
 * oraz kontrakt E2-10d `installations-mvp.md` §6.1 (envMapIntensity).
 * Czyste dane (bez Three), żeby test mógł sprawdzić zgodność ze specyfikacją.
 */
export interface MaterialSpec {
  readonly color: string
  readonly roughness: number
  readonly metalness: number
  readonly envMapIntensity?: number
  readonly emissive?: string
  readonly emissiveIntensity?: number
  readonly transparent?: boolean
  readonly opacity?: number
  /** E3-12: dwubarwne modele w jednym materiale (kolor wierzchołków × `color`). */
  readonly vertexColors?: boolean
}

export const MATERIAL_SPECS = {
  /** Jasna ściana galeryjna (`gallery-wall`). */
  wall: { color: '#EDEBE6', roughness: 0.9, metalness: 0, envMapIntensity: 0.35 },
  /** Beton: podłogi sal (`concrete-floor`). */
  floor: { color: '#CFCBC4', roughness: 0.82, metalness: 0.02, envMapIntensity: 0.35 },
  /** Beton: ściany akcentowe i portale (`concrete-accent`). */
  concrete: { color: '#B8B3AA', roughness: 0.82, metalness: 0.02, envMapIntensity: 0.35 },
  /** F-15: emissive na spodzie — hemiGround nie gasi tynku do oliwki. */
  ceiling: {
    color: '#E3E0D9',
    roughness: 0.95,
    metalness: 0,
    envMapIntensity: 0.5,
    emissive: '#E8E5DE',
    emissiveIntensity: 0.14,
  },
  oak: { color: '#B08B5E', roughness: 0.62, metalness: 0, envMapIntensity: 0.55 },
  steel: { color: '#242422', roughness: 0.45, metalness: 0.65, envMapIntensity: 0.7 },
  brass: { color: '#A8844A', roughness: 0.32, metalness: 0.85, envMapIntensity: 0.9 },
  glass: { color: '#E8F0F2', roughness: 0.08, metalness: 0.05, transparent: true, opacity: 0.24, envMapIntensity: 1.1 },
  plinthDark: { color: '#2A2927', roughness: 0.7, metalness: 0.05, envMapIntensity: 0.4 },
  plinthLight: { color: '#E2DFD7', roughness: 0.7, metalness: 0.05, envMapIntensity: 0.35 },
  skylight: { color: '#FFFDF7', roughness: 0.9, metalness: 0, emissive: '#FFFDF7', emissiveIntensity: 0.85, envMapIntensity: 0 },
  /** Powierzchnia informacyjna tabliczki (tekst rysowany w CanvasTexture). */
  plaque: { color: '#F7F6F2', roughness: 0.85, metalness: 0, envMapIntensity: 0.25 },
  // Instalacje (§6.1)
  ceramic: { color: '#F2EFE9', roughness: 0.38, metalness: 0, envMapIntensity: 0.45 },
  tea: { color: '#6E5A3E', roughness: 0.42, metalness: 0, envMapIntensity: 0.4 },
  water: { color: '#9AC2D6', roughness: 0.1, metalness: 0.05, transparent: true, opacity: 0.55, envMapIntensity: 0.85 },
  /** Low: nieprzezroczysta woda — tańsze sortowanie (§6.1). */
  waterLow: { color: '#9AC2D6', roughness: 0.35, metalness: 0.05, envMapIntensity: 0.85 },
  paper: { color: '#F7F6F2', roughness: 0.92, metalness: 0, envMapIntensity: 0.2 },
  step: { color: '#3B3F44', roughness: 0.6, metalness: 0.05, envMapIntensity: 0.3 },
  /** E3-12: odlew gipsowy z ciemną inkrustacją (ślad stopy) — kolory w wierzchołkach. */
  castRelief: { color: '#FFFFFF', roughness: 0.78, metalness: 0, envMapIntensity: 0.3, vertexColors: true },
  /** E3-12: zadrukowana kartka (linie tekstu, ośla ucho) — kolory w wierzchołkach. */
  paperPrinted: { color: '#FFFFFF', roughness: 0.9, metalness: 0, envMapIntensity: 0.2, vertexColors: true },
  screen: { color: '#1C232B', roughness: 0.55, metalness: 0.1, emissive: '#4A7499', emissiveIntensity: 0.08, envMapIntensity: 0.35 },
} as const satisfies Record<string, MaterialSpec>

export type MaterialId = keyof typeof MATERIAL_SPECS

/** Światło (art direction §2 / E2-10d §6.2). */
export const LIGHT_SPECS = {
  hemisphereSky: '#FFFDF8',
  /** F-15: jaśniejszy bounce na spody (sufit), bez oliwkowego zgaszenia. */
  hemisphereGround: '#D9D4CB',
  hemisphereSkyIntensity: 0.65,
  hemisphereGroundIntensity: 0.35,
  sun: '#FFF8EE',
  sunIntensity: 1.1,
  /** Ciepły, ale mniej pomarańczowy niż wcześniej — mniej „kartonu” na dębie. */
  spot: '#FFF0DC',
  /** Bias cienia Directional (§6.2). */
  shadowBias: -0.00015,
  /** Skylight emissive High / Low. */
  skylightEmissiveHigh: 0.85,
  skylightEmissiveLow: 0.55,
} as const
