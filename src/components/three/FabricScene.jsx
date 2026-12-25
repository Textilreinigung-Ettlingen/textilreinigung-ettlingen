import { useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import FabricPlane from './FabricPlane'

export default function FabricScene() {
  const pointerRef = useRef({ x: 0, y: 0 })
  function handlePointerMove(e) {
    const { innerWidth, innerHeight } = window
    pointerRef.current = {
      x: (e.clientX / innerWidth) * 2 - 1,
      y: (e.clientY / innerHeight) * 2 - 1,
    }
  }

  return (
    <div className="absolute inset-0" onPointerMove={handlePointerMove} aria-hidden="true">
      <Canvas
        dpr={[1, 1.75]}
        gl={{ alpha: true, antialias: true }}
        camera={{ position: [0, 0, 5.2], fov: 38 }}
      >
        <FabricPlane pointerRef={pointerRef} />
      </Canvas>
    </div>
  )
}
