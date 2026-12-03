import Dexie, { type Table } from 'dexie'
import { z } from 'zod'
import { key } from '../core/schema/common'
import { checked, fail, localKey, migrateProfile, migrateSnapshot, MuseumDataError, SettingsSchema,
  type DataCode, type MuseumSettings } from '../profiles'
export { exportMuseum, importMuseum, MAX_FILE_BYTES, type MuseumFile } from './files'
export { MuseumDataError, type MuseumSettings, type DataCode } from '../profiles'

const rowSchema = z.strictObject({ profileId: key, id: key, updatedAt: z.int().nonnegative(),
  snapshot: z.unknown(), settings: SettingsSchema.optional() })
type Row = z.infer<typeof rowSchema>
export interface LocalAsset { id: string; bytes: Uint8Array }
function errorCode(e: unknown): DataCode {
  if (e instanceof MuseumDataError) return e.code
  for (let depth = 0; depth < 5 && e && typeof e === 'object'; depth++) {
    if ('name' in e && e.name === 'QuotaExceededError') return 'quota'
    if ('name' in e && (e.name === 'MissingAPIError' || e.name === 'SecurityError')) return 'unavailable'
    e = 'inner' in e ? e.inner : 'cause' in e ? e.cause : undefined
  }
  return 'storage'
}

function readRow(raw: unknown) {
  const row = checked(rowSchema, raw)
  const snapshot = migrateSnapshot(row.snapshot)
  if (snapshot.profile.id !== row.profileId) fail('invalid-schema')
  return { ...row, snapshot, settings: row.settings ?? {} }
}
async function storageRead<T>(op: () => Promise<T>): Promise<T> {
  try { return await op() } catch (e) { return fail(errorCode(e)) }
}

/** One database per origin. All assets and snapshot IDs are namespaced by their owning profile. */
export class MuseumStore {
  private readonly db: Dexie
  private readonly profiles: Table<unknown, string>
  private readonly snapshots: Table<Row, [string, string]>
  private readonly assets: Table<LocalAsset & { profileId: string }, [string, string]>
  constructor(name = 'museum-of-you') {
    if (!globalThis.indexedDB || !globalThis.IDBKeyRange) fail('unavailable')
    this.db = new Dexie(name, { indexedDB: globalThis.indexedDB, IDBKeyRange: globalThis.IDBKeyRange })
    this.db.version(1).stores({ profiles: 'id', snapshots: '[profileId+id], profileId', assets: '[profileId+id], profileId' })
    this.profiles = this.db.table('profiles')
    this.snapshots = this.db.table('snapshots')
    this.assets = this.db.table('assets')
  }
  async save(id: string, raw: unknown, updatedAt: number, settings?: MuseumSettings, assets: readonly LocalAsset[] = []):
    Promise<{ ok: true } | { ok: false; code: DataCode }> {
    try {
      await this.db.transaction('rw', [this.profiles, this.snapshots, this.assets], async () => {
        const snapshot = migrateSnapshot(raw)
        const profileId = snapshot.profile.id
        localKey(id)
        const previous = await this.snapshots.get([profileId, id])
        const row = checked(rowSchema, { profileId, id, updatedAt, snapshot, settings: settings ?? previous?.settings ?? {} })
        await this.profiles.put(snapshot.profile)
        await this.snapshots.put(row)
        for (const asset of assets) {
          if (!(asset.bytes instanceof Uint8Array)) fail('invalid-schema')
          await this.assets.put({ id: localKey(asset.id), profileId, bytes: asset.bytes })
        }
      })
      return { ok: true }
    } catch (e) { return { ok: false, code: errorCode(e) } }
  }
  async load(profileId: string, id: string) {
    const raw = await storageRead(() => this.snapshots.get([profileId, id]))
    return raw === undefined ? undefined : readRow(raw)
  }
  async loadProfile(id: string) {
    const raw = await storageRead(() => this.profiles.get(id))
    return raw === undefined ? undefined : migrateProfile(raw)
  }
  async listMuseums() {
    return (await storageRead(() => this.snapshots.toArray())).map(raw => {
      const { profileId, id, updatedAt, snapshot } = readRow(raw)
      return { profileId, id, updatedAt, name: snapshot.name }
    }).sort((a, b) => b.updatedAt - a.updatedAt)
  }
  async loadAsset(profileId: string, id: string) { return (await storageRead(() => this.assets.get([profileId, id])))?.bytes }
  async deleteProfile(id: string) {
    await storageRead(() => this.db.transaction('rw', [this.profiles, this.snapshots, this.assets], async () => {
      await this.snapshots.where('profileId').equals(id).delete()
      await this.assets.where('profileId').equals(id).delete()
      await this.profiles.delete(id)
    }))
  }
  close() { this.db.close() }
}
