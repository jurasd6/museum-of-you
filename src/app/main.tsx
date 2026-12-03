import { createRoot } from 'react-dom/client'
import { Canvas } from '@react-three/fiber'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <main className="h-dvh w-full">
    <Canvas frameloop="demand" camera={{ position: [2, 2, 3] }}>
      <color attach="background" args={['#eeeae1']} />
      <mesh>
        <boxGeometry />
        <meshNormalMaterial />
      </mesh>
    </Canvas>
  </main>,
)
