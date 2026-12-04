import {
  MuseumConfigSchema,
  MuseumSnapshotSchema,
  type MuseumConfig,
  type MuseumLayout,
  type MuseumSnapshot,
  type ProfileInput,
  type SharePackage,
  type UserProfile,
} from '../core/schema'
import type { Locale } from '../localization'
import { translate, type TranslationKey } from '../localization'
import {
  SLICE_ROOMS,
  buildMvpInputs,
  generateLayout,
  makeConfig,
  seedFromProfile,
} from '../museum/generator'
import {
  MuseumDataError,
  type DataCode,
  type MuseumSettings as StorageSettings,
} from '../profiles'
import { calculateStatistics } from '../statistics'
import {
  MuseumStore,
  exportMuseum,
} from '../storage'
import type { MuseumSettings as AppGraphicsSettings } from './settingsStore'

export interface SavedMuseumSummary {
  profileId: string
  id: string
  updatedAt: number
  name: string
}

export function createLocalKeyId(prefix: string): string {
  const raw =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
  return `${prefix}-${raw}`.slice(0, 64)
}

export function generatePublicSeed(privateSeed: number): number {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const buf = new Uint32Array(1)
    for (let i = 0; i < 16; i++) {
      crypto.getRandomValues(buf)
      const candidate = buf[0]! >>> 0
      if (candidate !== privateSeed) return candidate
    }
  }
  return ((privateSeed ^ 0x9e3779b9) + 1) >>> 0
}

export function toStorageSettings(
  locale: Locale,
  settings: Pick<AppGraphicsSettings, 'graphicsQuality' | 'reducedMotion'>,
): StorageSettings {
  return {
    language: locale,
    quality: settings.graphicsQuality,
    reducedMotion: settings.reducedMotion,
  }
}

export function buildMuseumSnapshot(params: {
  profileId: string
  museumName: string
  fallbackName: string
  answersProfile: ProfileInput
  seed?: number
}): MuseumSnapshot {
  const statistics = calculateStatistics(params.answersProfile)
  const seed = params.seed ?? seedFromProfile(params.answersProfile)
  // Private snapshot: include mvp so Dexie reopen / .museum import keep Time Room installs (R-02 W1 / F-07).
  // Public share packages stay without mvp via configFromSharePackage.
  const config = {
    ...makeConfig(statistics, seed, [...SLICE_ROOMS]),
    mvp: buildMvpInputs(params.answersProfile, statistics, seed),
  }
  const trimmedName = params.museumName.trim().slice(0, 160)
  const name = trimmedName || params.fallbackName

  const profile: UserProfile = {
    schemaVersion: 1,
    id: params.profileId,
    answers: params.answersProfile,
    periods: [],
    habits: [],
    memories: [],
    achievements: [],
  }

  return MuseumSnapshotSchema.parse({
    schemaVersion: 1,
    name,
    profile,
    config,
  })
}

export function configFromSharePackage(pkg: SharePackage): MuseumConfig {
  return MuseumConfigSchema.parse({
    schemaVersion: pkg.schemaVersion,
    generatorVersion: pkg.generatorVersion,
    seed: pkg.seed,
    style: pkg.style,
    rooms: pkg.rooms,
    statistics: pkg.statistics,
  })
}

/** Regenerates layout from a full MuseumConfig (mvp optional — present for private, absent for public share). */
export function layoutFromConfig(config: MuseumConfig): MuseumLayout {
  return generateLayout(config)
}

const ERROR_KEY_BY_CODE: Record<DataCode, TranslationKey> = {
  quota: 'data.error.quota',
  storage: 'data.error.storage',
  unavailable: 'data.error.unavailable',
  'invalid-selection': 'data.error.invalidSelection',
  'invalid-schema': 'data.error.invalidSchema',
  'unsupported-version': 'data.error.unsupportedVersion',
  'invalid-json': 'data.error.invalidJson',
  'invalid-fragment': 'data.error.invalidFragment',
  'url-too-long': 'data.error.urlTooLong',
  'too-large': 'data.error.tooLarge',
}

export function describeDataError(code: DataCode, locale: Locale): string {
  return translate(locale, ERROR_KEY_BY_CODE[code])
}

export function extractDataErrorCode(error: unknown, fallback: DataCode = 'storage'): DataCode {
  if (error instanceof MuseumDataError) return error.code
  return fallback
}

export function openDefaultStore(dbName?: string): MuseumStore | null {
  try {
    return new MuseumStore(dbName)
  } catch {
    return null
  }
}

export async function saveSnapshotWithStore(
  store: MuseumStore | null,
  snapshotId: string,
  snapshot: MuseumSnapshot,
  settings: StorageSettings,
  updatedAt = Date.now(),
): Promise<{ ok: true } | { ok: false; code: DataCode }> {
  if (!store) return { ok: false, code: 'unavailable' }
  return store.save(snapshotId, snapshot, updatedAt, settings)
}

export async function listMuseumsFromStore(
  store: MuseumStore | null,
): Promise<{ items: SavedMuseumSummary[]; errorCode?: DataCode }> {
  if (!store) return { items: [], errorCode: 'unavailable' }
  try {
    const items = await store.listMuseums()
    return { items }
  } catch (error) {
    return { items: [], errorCode: extractDataErrorCode(error, 'storage') }
  }
}

export async function deleteAllFromStore(store: MuseumStore | null): Promise<void> {
  if (!store) return
  const { items } = await listMuseumsFromStore(store)
  const uniqueProfileIds = [...new Set(items.map(item => item.profileId))]
  for (const profileId of uniqueProfileIds) {
    await store.deleteProfile(profileId)
  }
}

export function buildPrivateDownloadBlob(
  snapshot: MuseumSnapshot,
  settings: StorageSettings,
): { filename: string; content: string } {
  const content = exportMuseum(snapshot, settings)
  const slug = snapshot.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48)
  return {
    filename: `${slug || 'museum'}-private.museum`,
    content,
  }
}

export function buildPublicShareDownload(
  content: string,
  label = 'museum-share',
): { filename: string; content: string } {
  const slug = label
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48)
  return {
    filename: `${slug || 'museum'}-public.museum-share.json`,
    content,
  }
}

export function triggerTextDownload(filename: string, content: string): void {
  if (typeof document === 'undefined' || typeof URL === 'undefined') return
  const blob = new Blob([content], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
