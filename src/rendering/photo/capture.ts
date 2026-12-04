import {
  PerspectiveCamera,
  Vector2,
  type Camera,
  type Scene,
  type WebGLRenderer,
} from 'three'
import {
  aspectRatio,
  capturePixelSize,
  type CaptureAspect,
  type ShotAspect,
} from './photo-shots'
import type { WorldCameraPose } from './shot-world'

export type CaptureMime = 'image/png' | 'image/jpeg'

export interface CaptureOptions {
  /** Proporcje pliku wynikowego (canvas WebGL — bez HTML HUD Frontendu). */
  readonly aspect: CaptureAspect
  readonly format?: CaptureMime
  /** Jakość JPEG 0…1 (domyślnie 0.92). Ignorowane dla PNG. */
  readonly quality?: number
  /** Dłuższa krawędź w px (domyślnie 1920). */
  readonly longEdge?: number
}

export interface CaptureResult {
  readonly blob: Blob
  readonly width: number
  readonly height: number
  readonly mimeType: CaptureMime
}

export interface CameraSnapshot {
  readonly position: readonly [number, number, number]
  readonly quaternion: readonly [number, number, number, number]
  readonly fov: number
  readonly aspect: number
}

/** Ustawia PerspectiveCamera wg world pose (lookAt). */
export function applyWorldPose(
  camera: PerspectiveCamera,
  pose: WorldCameraPose,
  aspect?: CaptureAspect | ShotAspect,
): void {
  camera.position.set(pose.position[0], pose.position[1], pose.position[2])
  camera.lookAt(pose.lookAt[0], pose.lookAt[1], pose.lookAt[2])
  camera.fov = pose.fov
  camera.aspect = aspectRatio(aspect ?? pose.aspect)
  camera.updateProjectionMatrix()
}

export function snapshotCamera(camera: PerspectiveCamera): CameraSnapshot {
  return {
    position: [camera.position.x, camera.position.y, camera.position.z],
    quaternion: [camera.quaternion.x, camera.quaternion.y, camera.quaternion.z, camera.quaternion.w],
    fov: camera.fov,
    aspect: camera.aspect,
  }
}

export function restoreCamera(camera: PerspectiveCamera, snap: CameraSnapshot): void {
  camera.position.set(snap.position[0], snap.position[1], snap.position[2])
  camera.quaternion.set(snap.quaternion[0], snap.quaternion[1], snap.quaternion[2], snap.quaternion[3])
  camera.fov = snap.fov
  camera.aspect = snap.aspect
  camera.updateProjectionMatrix()
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: CaptureMime, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      blob => (blob ? resolve(blob) : reject(new Error('capture: toBlob returned null'))),
      mime,
      mime === 'image/jpeg' ? quality : undefined,
    )
  })
}

/**
 * Jednorazowy render + PNG/JPEG z `gl.domElement`.
 * Przywraca rozmiar renderera. Bez DOM HUD — tylko WebGL (Frontend chowa nakładki przed wywołaniem).
 */
export async function captureFrame(
  gl: WebGLRenderer,
  scene: Scene,
  camera: Camera,
  options: CaptureOptions,
): Promise<CaptureResult> {
  const mime: CaptureMime = options.format ?? 'image/png'
  const quality = options.quality ?? 0.92
  const { width, height } = capturePixelSize(options.aspect, options.longEdge ?? 1920)

  const prevSize = new Vector2()
  gl.getSize(prevSize)
  const prevPixelRatio = gl.getPixelRatio()
  const perspective = camera instanceof PerspectiveCamera ? camera : null
  const prevAspect = perspective?.aspect

  try {
    gl.setPixelRatio(1)
    gl.setSize(width, height, false)
    if (perspective) {
      perspective.aspect = width / height
      perspective.updateProjectionMatrix()
    }
    gl.render(scene, camera)
    const blob = await canvasToBlob(gl.domElement, mime, quality)
    return { blob, width, height, mimeType: mime }
  } finally {
    gl.setPixelRatio(prevPixelRatio)
    gl.setSize(prevSize.x, prevSize.y, false)
    if (perspective && prevAspect !== undefined) {
      perspective.aspect = prevAspect
      perspective.updateProjectionMatrix()
    }
  }
}
