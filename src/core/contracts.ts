import type { Exhibit, LifeStatistics, MuseumConfig, MuseumLayout, ProfileInput, Room, Statistic } from './schema'

export type CalculateStatistics = (input: ProfileInput) => LifeStatistics
export type MakeConfig = (statistics: LifeStatistics, seed: number, rooms: Room['kind'][]) => MuseumConfig
export type GenerateLayout = (config: MuseumConfig) => MuseumLayout
export type ValidateLayout = (layout: MuseumLayout) => readonly string[]

export interface ExhibitDefinition {
  type: Exhibit['type']
  select: (statistics: LifeStatistics) => readonly Statistic[]
  measure: (statistic: Statistic) => Pick<Exhibit, 'size' | 'scale'> & {
    clearance: number
    mount: Exhibit['space']['mount']
  }
}

export interface MovementInput {
  forward: number
  strafe: number
  lookYaw: number
  lookPitch: number
  sprint: boolean
  interact: boolean
}
export type XZ = readonly [x: number, z: number]
export type MovePlayer = (collision: MuseumLayout['collision'], from: XZ, delta: XZ, radius: number) => XZ
