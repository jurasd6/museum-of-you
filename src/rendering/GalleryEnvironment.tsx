import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import { PMREMGenerator } from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

/**
 * `scene.environment` z RoomEnvironment (three/examples) — refleksy na brass/steel/glass.
 * Bez HDR / drei; dispose przy odmontowaniu.
 */
export function GalleryEnvironment() {
  const { gl, scene } = useThree()

  useEffect(() => {
    const pmrem = new PMREMGenerator(gl)
    const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = envMap
    scene.environmentIntensity = 0.4 // E3-08: 1.15 wybielało ściany/podłogę (envMapIntensity materiałów nie działa przy scene.environment)

    return () => {
      scene.environment = null
      scene.environmentIntensity = 1
      envMap.dispose()
      pmrem.dispose()
    }
  }, [gl, scene])

  return null
}
