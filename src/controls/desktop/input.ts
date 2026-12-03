import type { MovementInput } from '../../core/contracts'

/** Wiązania klawiszy (`KeyboardEvent.code`, niezależne od układu klawiatury). */
export const KEY_BINDINGS = {
  forward: ['KeyW', 'ArrowUp'],
  backward: ['KeyS', 'ArrowDown'],
  strafeLeft: ['KeyA'],
  strafeRight: ['KeyD'],
  turnLeft: ['ArrowLeft'],
  turnRight: ['ArrowRight'],
  sprint: ['ShiftLeft', 'ShiftRight'],
  interact: ['KeyE'],
  home: ['Home', 'KeyR'],
} as const

/** Czułość myszy (rad na piksel) i prędkość obrotu strzałkami (rad/s). */
export const MOUSE_SENSITIVITY = 0.0022
export const ARROW_TURN_RATE = 1.9

const ALL_CODES: ReadonlySet<string> = new Set(Object.values(KEY_BINDINGS).flat())
export const isBoundKey = (code: string): boolean => ALL_CODES.has(code)

export interface InputSample {
  readonly movement: MovementInput
  /** Jednorazowe żądanie powrotu do atrium (Home / R). */
  readonly home: boolean
}

/**
 * Zbiera klawisze i ruch myszy między klatkami; `sample(dt)` zwraca próbkę (osie w [−1,1], kąty w radianach)
 * i zeruje jednorazowe zdarzenia. Czysta logika — bez DOM.
 */
export class InputAccumulator {
  private readonly down = new Set<string>()
  private yaw = 0
  private pitch = 0
  private interactQueued = false
  private homeQueued = false

  constructor(private readonly sensitivity: number = MOUSE_SENSITIVITY) {}

  keyDown(code: string, repeat = false): void {
    if (!isBoundKey(code)) return
    if (!this.down.has(code) && !repeat) {
      if ((KEY_BINDINGS.interact as readonly string[]).includes(code)) this.interactQueued = true
      if ((KEY_BINDINGS.home as readonly string[]).includes(code)) this.homeQueued = true
    }
    this.down.add(code)
  }

  keyUp(code: string): void {
    this.down.delete(code)
  }

  /** Mysz w prawo (dx > 0) obraca w prawo, czyli zmniejsza yaw; mysz w dół obniża wzrok. */
  mouseMove(dx: number, dy: number): void {
    if (!Number.isFinite(dx) || !Number.isFinite(dy)) return
    this.yaw -= dx * this.sensitivity
    this.pitch -= dy * this.sensitivity
  }

  /** Utrata fokusu, ukrycie karty albo otwarcie menu zeruje całe wejście. */
  reset(): void {
    this.down.clear()
    this.yaw = 0
    this.pitch = 0
    this.interactQueued = false
    this.homeQueued = false
  }

  private held(codes: readonly string[]): boolean {
    return codes.some(c => this.down.has(c))
  }

  sample(seconds: number): InputSample {
    const dt = Number.isFinite(seconds) && seconds > 0 ? seconds : 0
    const turn = (this.held(KEY_BINDINGS.turnLeft) ? 1 : 0) - (this.held(KEY_BINDINGS.turnRight) ? 1 : 0)
    const movement: MovementInput = {
      forward: (this.held(KEY_BINDINGS.forward) ? 1 : 0) - (this.held(KEY_BINDINGS.backward) ? 1 : 0),
      strafe: (this.held(KEY_BINDINGS.strafeRight) ? 1 : 0) - (this.held(KEY_BINDINGS.strafeLeft) ? 1 : 0),
      lookYaw: this.yaw + turn * ARROW_TURN_RATE * dt,
      lookPitch: this.pitch,
      sprint: this.held(KEY_BINDINGS.sprint),
      interact: this.interactQueued,
    }
    const home = this.homeQueued
    this.yaw = 0
    this.pitch = 0
    this.interactQueued = false
    this.homeQueued = false
    return { movement, home }
  }
}
