import { describe, expect, it } from 'vitest'
import type { MovementInput } from '../core/contracts'
import { buildCollisionGrid, PLAYER_RADIUS } from '../museum/physics'
import {
  EYE_HEIGHT, MAX_FRAME_SECONDS, MAX_PITCH, SPRINT_SPEED, WALK_SPEED, eyePosition, forwardVector, rightVector, returnToAtrium,
  spawnState, stepPlayer, yawToward, type PlayerState,
} from './index'

const idle: MovementInput = { forward: 0, strafe: 0, lookYaw: 0, lookPitch: 0, sprint: false, interact: false }
const hall = buildCollisionGrid({ walkable: [{ x: 0, z: 0, width: 20, depth: 20 }] })
const spawn: PlayerState = { x: 10, z: 10, yaw: 0, pitch: 0 }
const at = (x: number, z: number, yaw = 0): PlayerState => ({ x, z, yaw, pitch: 0 })

describe('wektory i kąty', () => {
  it('yaw 0 patrzy na północ (−Z), dodatni yaw obraca w lewo', () => {
    expect(forwardVector(0)[1]).toBeCloseTo(-1)
    expect(forwardVector(Math.PI / 2)[0]).toBeCloseTo(-1) // lewo = −X
    expect(rightVector(0)[0]).toBeCloseTo(1)
    expect(yawToward(1, 0)).toBeCloseTo(-Math.PI / 2)
    const yaw = yawToward(3, -4)
    expect(forwardVector(yaw)[0]).toBeCloseTo(0.6)
    expect(forwardVector(yaw)[1]).toBeCloseTo(-0.8)
  })
  it('oczy na 1,65 m', () => {
    expect(eyePosition(at(3, 4))).toEqual([3, EYE_HEIGHT, 4])
    expect(EYE_HEIGHT).toBe(1.65)
  })
})

describe('stepPlayer — ruch', () => {
  it('ruch swobodny: W idzie na północ z prędkością marszu', () => {
    const r = stepPlayer(spawn, { ...idle, forward: 1 }, 0.2, hall, spawn)
    expect(r.reset).toBe(false)
    expect(r.state.x).toBeCloseTo(10)
    expect(r.state.z).toBeCloseTo(10 - WALK_SPEED * 0.2)
  })
  it('wstecz i boczny krok (D = w prawo)', () => {
    expect(stepPlayer(spawn, { ...idle, forward: -1 }, 0.2, hall, spawn).state.z).toBeCloseTo(10 + WALK_SPEED * 0.2)
    expect(stepPlayer(spawn, { ...idle, strafe: 1 }, 0.2, hall, spawn).state.x).toBeCloseTo(10 + WALK_SPEED * 0.2)
    expect(stepPlayer(spawn, { ...idle, strafe: -1 }, 0.2, hall, spawn).state.x).toBeCloseTo(10 - WALK_SPEED * 0.2)
  })
  it('sprint jest szybszy od marszu', () => {
    const walk = stepPlayer(spawn, { ...idle, forward: 1 }, 0.2, hall, spawn).state
    const sprint = stepPlayer(spawn, { ...idle, forward: 1, sprint: true }, 0.2, hall, spawn).state
    expect(10 - sprint.z).toBeCloseTo(SPRINT_SPEED * 0.2)
    expect(10 - sprint.z).toBeGreaterThan(10 - walk.z)
  })
  it('przekątna jest znormalizowana (nie szybsza niż prosto)', () => {
    const straight = stepPlayer(spawn, { ...idle, forward: 1 }, 0.3, hall, spawn).state
    const diagonal = stepPlayer(spawn, { ...idle, forward: 1, strafe: 1 }, 0.3, hall, spawn).state
    expect(Math.hypot(diagonal.x - 10, diagonal.z - 10)).toBeCloseTo(Math.hypot(straight.x - 10, straight.z - 10))
    // osie poza [−1, 1] też są ograniczone
    const wild = stepPlayer(spawn, { ...idle, forward: 50 }, 0.2, hall, spawn).state
    expect(10 - wild.z).toBeCloseTo(WALK_SPEED * 0.2)
  })
  it('ruch zgodnie z kierunkiem patrzenia', () => {
    const east = stepPlayer(at(10, 10, -Math.PI / 2), { ...idle, forward: 1 }, 0.2, hall, spawn).state
    expect(east.x).toBeCloseTo(10 + WALK_SPEED * 0.2)
    expect(east.z).toBeCloseTo(10)
  })
  it('obrót stosowany przed ruchem; pitch ograniczony', () => {
    const r = stepPlayer(spawn, { ...idle, forward: 1, lookYaw: -Math.PI / 2 }, 0.2, hall, spawn).state
    expect(r.yaw).toBeCloseTo(-Math.PI / 2)
    expect(r.x).toBeCloseTo(10 + WALK_SPEED * 0.2)
    expect(stepPlayer(spawn, { ...idle, lookPitch: 9 }, 0.1, hall, spawn).state.pitch).toBe(MAX_PITCH)
    expect(stepPlayer(spawn, { ...idle, lookPitch: -9 }, 0.1, hall, spawn).state.pitch).toBe(-MAX_PITCH)
  })
  it('bez ruchu i bez dt stan się nie zmienia; NaN jest ignorowane', () => {
    expect(stepPlayer(spawn, idle, 0.016, hall, spawn).state).toEqual(spawn)
    expect(stepPlayer(spawn, { ...idle, forward: NaN, lookYaw: NaN }, NaN, hall, spawn).state).toEqual(spawn)
  })
})

describe('stepPlayer — kolizje', () => {
  it('zatrzymuje się na ścianie granicy siatki (promień 0,45 m)', () => {
    let s = at(10, 3)
    for (let i = 0; i < 100; i++) s = stepPlayer(s, { ...idle, forward: 1 }, 0.1, hall, spawn).state
    expect(s.z).toBeGreaterThanOrEqual(PLAYER_RADIUS - 1e-6)
    expect(s.z).toBeLessThan(PLAYER_RADIUS + 0.01)
  })
  it('kolizja z bryłą: eksponat blokuje, ślizg wzdłuż niej', () => {
    const grid = buildCollisionGrid({ walkable: [{ x: 0, z: 0, width: 20, depth: 20 }], solids: [{ x: 8, z: 4, width: 4, depth: 1 }] })
    let s = at(10, 10)
    for (let i = 0; i < 100; i++) s = stepPlayer(s, { ...idle, forward: 1 }, 0.1, grid, spawn).state
    expect(s.z).toBeCloseTo(5 + PLAYER_RADIUS, 2) // zatrzymany przed bryłą (z = 5 to jej południowa krawędź)
    const slide = stepPlayer(s, { ...idle, forward: 1, strafe: 1 }, 0.2, grid, spawn).state
    expect(slide.x).toBeGreaterThan(s.x)
    expect(slide.z).toBeCloseTo(s.z, 2)
  })
  it('brak tunelowania przez cienką ścianę przy sprincie i długiej klatce', () => {
    const grid = buildCollisionGrid({ walkable: [{ x: 0, z: 0, width: 20, depth: 20 }], solids: [{ x: 0, z: 6, width: 20, depth: 0.3 }] })
    let s = at(10, 12)
    for (let i = 0; i < 30; i++) s = stepPlayer(s, { ...idle, forward: 1, sprint: true }, 10, grid, spawn).state // dt 10 s → skrócone do MAX
    expect(MAX_FRAME_SECONDS).toBeLessThan(10)
    expect(s.z).toBeGreaterThan(6.3)
  })
  it('przejście przez otwór drzwi 3,2 m, ale nie przez ścianę obok', () => {
    const walls = [{ x: 0, z: 9.85, width: 8.4, depth: 0.3 }, { x: 11.6, z: 9.85, width: 8.4, depth: 0.3 }]
    const grid = buildCollisionGrid({ walkable: [{ x: 0, z: 0, width: 20, depth: 20 }], solids: walls })
    let s = at(10, 14)
    for (let i = 0; i < 80; i++) s = stepPlayer(s, { ...idle, forward: 1 }, 0.1, grid, spawn).state
    expect(s.z).toBeLessThan(5)
    let t = at(3, 14)
    for (let i = 0; i < 80; i++) t = stepPlayer(t, { ...idle, forward: 1 }, 0.1, grid, spawn).state
    expect(t.z).toBeGreaterThan(10.3)
  })
  it('zablokowany start → reset do spawnu (D-020)', () => {
    const grid = buildCollisionGrid({ walkable: [{ x: 0, z: 0, width: 20, depth: 20 }], solids: [{ x: 4, z: 4, width: 6, depth: 6 }] })
    const stuck = at(7, 7, 1)
    const r = stepPlayer(stuck, { ...idle, forward: 1 }, 0.1, grid, spawn)
    expect(r.reset).toBe(true)
    expect(r.state).toEqual({ x: 10, z: 10, yaw: 0, pitch: 0 })
    expect(stepPlayer(at(-5, 3), idle, 0.1, grid, spawn).reset).toBe(true) // poza siatką
    expect(stepPlayer(spawn, { ...idle, forward: 1 }, 0.1, grid, spawn).reset).toBe(false)
  })
})

describe('powrót do atrium', () => {
  const layout = {
    spawn: [12, 0, 20] as [number, number, number],
    modules: [{ bounds: { x: 0, z: 0, width: 24, depth: 24 } }, { bounds: { x: 6, z: -14, width: 12, depth: 14 } }],
    doors: [{ bounds: { x: 10.4, z: -0.15, width: 3.2, depth: 0.3 } }],
  } as unknown as Parameters<typeof spawnState>[0]
  it('spawn w XZ, twarzą do środka atrium (północ)', () => {
    const s = spawnState(layout)
    expect([s.x, s.z]).toEqual([12, 20])
    expect(s.yaw).toBeCloseTo(0)
    expect(s.pitch).toBe(0)
    expect(returnToAtrium(layout)).toEqual(s)
  })
  it('spawn w środku modułu → patrzy na najbliższe drzwi; bez drzwi na północ', () => {
    const centre = { ...layout, spawn: [12, 0, 12] as [number, number, number] }
    expect(spawnState(centre).yaw).toBeCloseTo(0) // drzwi na północy
    expect(spawnState({ ...centre, doors: [] }).yaw).toBe(0)
  })
})
