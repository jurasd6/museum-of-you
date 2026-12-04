import { Color, DoubleSide, MeshStandardMaterial, type Texture } from 'three'
import { MATERIAL_SPECS, type MaterialId, type MaterialSpec } from './palette'
import { createConcreteTexture, createOakTexture, createPlasterTexture, lowTextureQuality } from './textures'

export { MATERIAL_SPECS, LIGHT_SPECS } from './palette'
export type { MaterialId, MaterialSpec } from './palette'
export { FLOOR_TILE_METERS, WALL_TILE_METERS, setTextureQuality } from './textures'

export type Materials = Readonly<Record<MaterialId, MeshStandardMaterial>>

let cache: { materials: Materials; textures: Texture[] } | undefined

function build(id: MaterialId, spec: MaterialSpec, map?: Texture): MeshStandardMaterial {
  const material = new MeshStandardMaterial({
    color: new Color(spec.color),
    roughness: spec.roughness,
    metalness: spec.metalness,
    envMapIntensity: spec.envMapIntensity ?? 0.35,
    ...(spec.emissive !== undefined && { emissive: new Color(spec.emissive), emissiveIntensity: spec.emissiveIntensity ?? 1 }),
    ...(spec.transparent && { transparent: true, opacity: spec.opacity ?? 1, depthWrite: false }),
    ...(map && { map }),
    // Audyt §2: High = map + roughnessMap z tej samej kanwy (jasność → ±roughness), bez dodatkowego VRAM.
    ...(map && !lowTextureQuality() && { roughnessMap: map }),
    ...(spec.vertexColors && { vertexColors: true }),
  })
  material.name = id
  if (id === 'paper' || id === 'glass' || id === 'ceramic' || id === 'tea' || id === 'water' || id === 'waterLow') {
    material.side = DoubleSide
  }
  return material
}

/** Wspólny zestaw materiałów Modern Gallery (jedna instancja na stronę; tekstury tylko w przeglądarce). */
export function getMaterials(): Materials {
  if (cache) return cache.materials
  const concrete = createConcreteTexture()
  const plaster = createPlasterTexture()
  const oak = createOakTexture()
  const textured: Partial<Record<MaterialId, Texture | undefined>> = { floor: concrete, concrete: concrete, wall: plaster, ceiling: plaster, oak }
  const materials = Object.fromEntries(
    (Object.keys(MATERIAL_SPECS) as MaterialId[]).map(id => [id, build(id, MATERIAL_SPECS[id], textured[id])]),
  ) as Record<MaterialId, MeshStandardMaterial>
  const textures: Texture[] = []
  if (concrete) textures.push(concrete)
  if (plaster) textures.push(plaster)
  if (oak) textures.push(oak)
  cache = { materials, textures }
  return materials
}

/** Zwalnia materiały i tekstury (przy odmontowaniu sceny); kolejne `getMaterials()` zbuduje je od nowa. */
export function disposeMaterials(): void {
  if (!cache) return
  for (const m of Object.values(cache.materials)) m.dispose()
  for (const t of cache.textures) t.dispose()
  cache = undefined
}
