import { Suspense, useRef, useState, type ReactNode } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, Environment, OrbitControls, RoundedBox } from '@react-three/drei'
import { Box, Download, Move3D, RotateCcw } from 'lucide-react'
import type { Group } from 'three'
import { useSitePreferences } from '../hooks/useSitePreferences'

export type RoomType = 'Living room' | 'Bedroom' | 'Kitchen' | 'Office' | 'Exterior villa'

export type RoomProps = {
  wallColor: string
  paintingOn: boolean
  floorColor: string
  furniture: string
  roomType: RoomType
  finish: string
  selectedWall: string
  setSelectedWall: (wall: string) => void
  lighting: string
  exterior?: boolean
}

function RoomScene({ wallColor, paintingOn, floorColor, furniture, roomType, finish, selectedWall, setSelectedWall, lighting, exterior = false }: RoomProps) {
  const paint = paintingOn ? wallColor : '#d9d6cd'
  const furnitureColor = furniture === 'Walnut' ? '#65452f' : furniture === 'Sage' ? '#7b8772' : '#b8a58a'
  const lightColor = lighting === 'Warm' ? '#ffc87a' : lighting === 'Cool' ? '#cfe7ff' : '#ffffff'
  const intensity = lighting === 'Night' ? 0.6 : lighting === 'Evening' ? 1.1 : 1.8
  const isExterior = exterior || roomType === 'Exterior villa'
  const wallRoughness = finish === 'Gloss' ? 0.2 : finish === 'Satin' ? 0.45 : finish === 'Texture' ? 1 : 0.82
  const wallProps = (name: string) => ({
    onClick: (event: { stopPropagation: () => void }) => {
      event.stopPropagation()
      setSelectedWall(name)
    },
  })

  return (
    <>
      <color attach="background" args={[isExterior ? '#b9c1c7' : '#0d1119']} />
      <ambientLight intensity={0.45} />
      <directionalLight position={[5, 8, 5]} intensity={intensity} color={lightColor} castShadow />
      {isExterior ? (
        <>
          <mesh position={[0, 0.18, 0]} castShadow><boxGeometry args={[7.2, 0.36, 5.2]} /><meshStandardMaterial color="#898478" roughness={0.9} /></mesh>
          <mesh position={[0, 2.15, 0]} castShadow><boxGeometry args={[6.2, 3.6, 4.2]} /><meshStandardMaterial color={paint} roughness={wallRoughness} /></mesh>
          <mesh position={[0, 4.12, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[3.5, 1.45, 4]} /><meshStandardMaterial color="#45494d" metalness={0.12} roughness={0.62} /></mesh>
          <mesh position={[-1.55, 2.1, 2.13]}><boxGeometry args={[1.05, 1.6, 0.035]} /><meshStandardMaterial color="#263943" metalness={0.25} roughness={0.2} /></mesh>
          <mesh position={[1.4, 2.28, 2.13]}><boxGeometry args={[1.1, 1.95, 0.035]} /><meshStandardMaterial color="#263943" metalness={0.25} roughness={0.2} /></mesh>
          <mesh position={[0, 1.26, 2.16]}><boxGeometry args={[0.95, 2.15, 0.1]} /><meshStandardMaterial color="#684b35" roughness={0.72} /></mesh>
        </>
      ) : (
        <>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[8, 7]} /><meshStandardMaterial color={floorColor} roughness={0.72} /></mesh>
          <mesh position={[0, 3, -3.48]} {...wallProps('Back wall')} receiveShadow><boxGeometry args={[8, 6, 0.12]} /><meshStandardMaterial color={paint} roughness={wallRoughness} emissive={selectedWall === 'Back wall' ? paint : '#000'} emissiveIntensity={selectedWall === 'Back wall' ? 0.08 : 0} /></mesh>
          <mesh position={[-3.94, 3, 0]} rotation={[0, Math.PI / 2, 0]} {...wallProps('Left wall')} receiveShadow><boxGeometry args={[7, 6, 0.12]} /><meshStandardMaterial color={paint} roughness={wallRoughness} /></mesh>
          <mesh position={[3.94, 3, 0]} rotation={[0, -Math.PI / 2, 0]} {...wallProps('Right wall')} receiveShadow><boxGeometry args={[7, 6, 0.12]} /><meshStandardMaterial color={paint} roughness={wallRoughness} /></mesh>
          <mesh position={[0, 5.94, 0]} rotation={[Math.PI / 2, 0, 0]} {...wallProps('Ceiling')} receiveShadow><planeGeometry args={[8, 7]} /><meshStandardMaterial color="#eeeae1" roughness={0.8} /></mesh>
          {roomType === 'Bedroom' ? (
            <>
              <RoundedBox args={[3.8, 0.35, 2.5]} radius={0.08} position={[0, 0.42, -1.1]} castShadow><meshStandardMaterial color={furnitureColor} roughness={0.78} /></RoundedBox>
              <RoundedBox args={[3.65, 0.28, 2.3]} radius={0.12} position={[0, 0.72, -1.1]} castShadow><meshStandardMaterial color="#ded6ca" roughness={0.9} /></RoundedBox>
              <mesh position={[0, 1.48, -2.15]} castShadow><boxGeometry args={[3.8, 1.55, 0.22]} /><meshStandardMaterial color={furnitureColor} /></mesh>
              {[-0.72, 0.72].map(x => <mesh key={x} position={[x, 1.02, -1.85]} castShadow><boxGeometry args={[1.15, 0.28, 0.76]} /><meshStandardMaterial color="#f2eee6" /></mesh>)}
              {[-2.5, 2.5].map(x => <mesh key={x} position={[x, 0.5, -1.1]} castShadow><boxGeometry args={[0.8, 0.9, 0.8]} /><meshStandardMaterial color={furnitureColor} /></mesh>)}
            </>
          ) : roomType === 'Kitchen' ? (
            <>
              <mesh position={[0, 1.2, -2.5]} castShadow><boxGeometry args={[5.8, 1.6, 0.7]} /><meshStandardMaterial color={furnitureColor} /></mesh>
              <mesh position={[0, 2.08, -2.5]} castShadow><boxGeometry args={[5.9, 0.16, 0.78]} /><meshStandardMaterial color="#d6d0c6" roughness={0.25} /></mesh>
              <mesh position={[0, 1.15, 0.15]} castShadow><boxGeometry args={[3.2, 1.55, 1.5]} /><meshStandardMaterial color={furnitureColor} /></mesh>
              <mesh position={[0, 1.98, 0.15]} castShadow><boxGeometry args={[3.35, 0.15, 1.62]} /><meshStandardMaterial color="#d6d0c6" roughness={0.25} /></mesh>
              {[-1.15, 1.15].map(x => <mesh key={x} position={[x, 0.45, 1.45]} castShadow><cylinderGeometry args={[0.07, 0.07, 0.8, 12]} /><meshStandardMaterial color="#4b5052" metalness={0.65} /></mesh>)}
            </>
          ) : roomType === 'Office' ? (
            <>
              <mesh position={[0, 1.15, -1.55]} castShadow><boxGeometry args={[3.6, 0.2, 1.2]} /><meshStandardMaterial color={furnitureColor} /></mesh>
              <mesh position={[0, 1.8, -2.05]} castShadow><boxGeometry args={[1.45, 1.1, 0.12]} /><meshStandardMaterial color="#17191d" metalness={0.15} roughness={0.25} /></mesh>
              {[-1.45, 1.45].map(x => <mesh key={x} position={[x, 0.52, -1.55]} castShadow><boxGeometry args={[0.12, 1.05, 0.12]} /><meshStandardMaterial color="#584333" /></mesh>)}
              <RoundedBox args={[1.15, 0.65, 0.9]} radius={0.1} position={[0, 0.42, 0.3]} castShadow><meshStandardMaterial color="#737b7c" /></RoundedBox>
            </>
          ) : (
            <>
              <RoundedBox args={[4.2, 0.8, 1.5]} radius={0.08} position={[0, 0.45, -1.3]} castShadow><meshStandardMaterial color={furnitureColor} roughness={0.78} /></RoundedBox>
              <RoundedBox args={[3.8, 1.15, 0.42]} radius={0.08} position={[0, 1.05, -1.95]} castShadow><meshStandardMaterial color={furnitureColor} roughness={0.8} /></RoundedBox>
              <RoundedBox args={[1.8, 1.25, 0.12]} radius={0.04} position={[0, 2.3, -3.25]} castShadow><meshStandardMaterial color="#17191d" metalness={0.15} roughness={0.25} /></RoundedBox>
              <mesh position={[0, 0.38, 1]} castShadow><boxGeometry args={[2.2, 0.22, 1.2]} /><meshStandardMaterial color="#9b7950" roughness={0.6} /></mesh>
              <mesh position={[2.7, 1.25, -2.1]} castShadow><boxGeometry args={[0.9, 2.5, 0.65]} /><meshStandardMaterial color="#5b4a3b" roughness={0.74} /></mesh>
            </>
          )}
        </>
      )}
      <ContactShadows position={[0, -0.01, 0]} opacity={0.45} scale={12} blur={2.5} far={5} />
      <Environment preset="apartment" />
      <OrbitControls makeDefault minDistance={6} maxDistance={15} maxPolarAngle={Math.PI / 2.02} />
    </>
  )
}

export function StudioCanvas(props: RoomProps & { exterior?: boolean; resetKey: number }) {
  const { preferences } = useSitePreferences()
  const [viewResetKey, setViewResetKey] = useState(0)
  const capture = () => {
    const canvas = document.querySelector<HTMLCanvasElement>('.studio-canvas canvas')
    if (!canvas) return
    const link = document.createElement('a')
    link.download = 'sreevan-design-preview.png'
    link.href = canvas.toDataURL('image/png')
    link.click()
  }
  return (
    <div className="canvas-shell">
      <img className="studio-fallback-image" src="/images/living-room-design.webp" alt="" />
      {preferences.effects3D && <Canvas key={`${props.resetKey}-${viewResetKey}`} fallback={<div className="canvas-disabled-note"><Box size={28} /><span>3D preview is not available in this browser.</span></div>} className="studio-canvas" shadows camera={{ position: [8, 5.8, 9], fov: 42 }} gl={{ preserveDrawingBuffer: true }} dpr={[1, 1.5]}>
        <Suspense fallback={null}><RoomScene {...props} /></Suspense>
      </Canvas>}
      {!preferences.effects3D && <div className="canvas-disabled-note"><Box size={28} /><span>3D preview is turned off in display settings.</span></div>}
      {preferences.effects3D && <div className="canvas-actions">
        <button className="icon-button" onClick={capture} title="Download preview" aria-label="Download preview"><Download size={18} /></button>
        <button className="icon-button" onClick={() => setViewResetKey(value => value + 1)} title="Reset view" aria-label="Reset view"><RotateCcw size={18} /></button>
        <button className="icon-button" onClick={() => document.querySelector('.canvas-shell')?.requestFullscreen()} title="Fullscreen" aria-label="Fullscreen"><Move3D size={18} /></button>
      </div>}
    </div>
  )
}

function AnimatedBuildPart({ stage, currentStage, rise = 1.5, children }: { stage: number; currentStage: number; rise?: number; children: ReactNode }) {
  const part = useRef<Group>(null)
  useFrame((_, delta) => {
    if (!part.current) return
    const target = currentStage >= stage ? 1 : 0
    const scale = part.current.scale.y + (target - part.current.scale.y) * (1 - Math.exp(-5 * delta))
    part.current.scale.y = scale
    part.current.position.y = (1 - scale) * rise
    part.current.visible = target > 0 || scale > 0.01
  })
  return <group ref={part} scale={[1, 0.001, 1]} visible={false}>{children}</group>
}

function VillaConstructionScene({ stage }: { stage: number }) {
  return (
    <>
      <color attach="background" args={['#111720']} />
      <ambientLight intensity={0.75} />
      <directionalLight position={[5, 10, 7]} intensity={2.1} castShadow />
      <mesh position={[0, -0.1, 0]} receiveShadow rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[20, 18]} /><meshStandardMaterial color="#9b988e" roughness={0.92} /></mesh>
      <AnimatedBuildPart stage={1} currentStage={stage} rise={0.8}><mesh position={[0, 0.35, 0]} castShadow receiveShadow><boxGeometry args={[7.8, 0.7, 5.8]} /><meshStandardMaterial color="#a7a49b" roughness={0.88} /></mesh></AnimatedBuildPart>
      <AnimatedBuildPart stage={2} currentStage={stage} rise={1.4}>{[-3.25, 3.25].flatMap(x => [-2.25, 2.25].map(z => <mesh key={`${x}-${z}`} position={[x, 1.65, z]} castShadow><boxGeometry args={[0.32, 2.6, 0.32]} /><meshStandardMaterial color="#c9a86a" roughness={0.55} /></mesh>))}</AnimatedBuildPart>
      <AnimatedBuildPart stage={3} currentStage={stage} rise={2}>
        <mesh position={[0, 2.95, 0]} castShadow><boxGeometry args={[7.3, 0.24, 5.3]} /><meshStandardMaterial color="#c9c5b9" roughness={0.74} /></mesh>
        <mesh position={[0, 5.15, 0]} castShadow><boxGeometry args={[7.3, 0.24, 5.3]} /><meshStandardMaterial color="#c9c5b9" roughness={0.74} /></mesh>
        {[-3.25, 3.25].map(x => <mesh key={x} position={[x, 4.05, 0]} castShadow><boxGeometry args={[0.32, 2.3, 0.32]} /><meshStandardMaterial color="#c9a86a" roughness={0.55} /></mesh>)}
      </AnimatedBuildPart>
      <AnimatedBuildPart stage={4} currentStage={stage} rise={2.6}>
        <mesh position={[0, 4.05, -2.65]} castShadow><boxGeometry args={[6.9, 2.1, 0.2]} /><meshStandardMaterial color="#e4e0d6" roughness={0.82} /></mesh>
        <mesh position={[-3.45, 4.05, 0]} castShadow><boxGeometry args={[0.2, 2.1, 5.3]} /><meshStandardMaterial color="#e4e0d6" roughness={0.82} /></mesh>
        <mesh position={[3.45, 4.05, 0]} castShadow><boxGeometry args={[0.2, 2.1, 5.3]} /><meshStandardMaterial color="#e4e0d6" roughness={0.82} /></mesh>
        <mesh position={[0, 4.05, 2.65]} castShadow><boxGeometry args={[1.3, 2.1, 0.2]} /><meshStandardMaterial color="#e4e0d6" roughness={0.82} /></mesh>
        <mesh position={[-2.5, 4.05, 2.65]} castShadow><boxGeometry args={[1.8, 2.1, 0.2]} /><meshStandardMaterial color="#e4e0d6" roughness={0.82} /></mesh>
        <mesh position={[2.5, 4.05, 2.65]} castShadow><boxGeometry args={[1.8, 2.1, 0.2]} /><meshStandardMaterial color="#e4e0d6" roughness={0.82} /></mesh>
      </AnimatedBuildPart>
      <AnimatedBuildPart stage={5} currentStage={stage} rise={2.8}>
        {[-2.5, 2.5].map(x => <mesh key={x} position={[x, 4.12, 2.76]}><boxGeometry args={[1.45, 1.45, 0.04]} /><meshStandardMaterial color="#314852" metalness={0.26} roughness={0.2} /></mesh>)}
        <mesh position={[0, 4.02, 2.76]}><boxGeometry args={[0.95, 1.95, 0.08]} /><meshStandardMaterial color="#614b38" roughness={0.68} /></mesh>
      </AnimatedBuildPart>
      <AnimatedBuildPart stage={6} currentStage={stage} rise={2.8}>{[-2.9, 2.9].map(x => <mesh key={x} position={[x, 4.05, 2.79]}><boxGeometry args={[0.18, 2.1, 0.04]} /><meshStandardMaterial color="#c9a86a" metalness={0.12} roughness={0.5} /></mesh>)}</AnimatedBuildPart>
      <AnimatedBuildPart stage={7} currentStage={stage} rise={3}><mesh position={[0, 5.55, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[4.7, 1.25, 4]} /><meshStandardMaterial color="#45494d" roughness={0.62} /></mesh></AnimatedBuildPart>
      <ContactShadows position={[0, 0.01, 0]} opacity={0.36} scale={15} blur={2.7} far={7} />
      <Environment preset="city" />
      <OrbitControls makeDefault autoRotate autoRotateSpeed={0.4} enableDamping minDistance={8} maxDistance={18} maxPolarAngle={Math.PI / 2.05} />
    </>
  )
}

export function ConstructionCanvas({ stage }: { stage: number }) {
  return <Canvas fallback={<div className="canvas-disabled-note"><Box size={28} /><span>3D preview is not available in this browser.</span></div>} shadows camera={{ position: [11, 8, 12], fov: 38 }} dpr={[1, 1.25]}>
    <Suspense fallback={null}><VillaConstructionScene stage={stage} /></Suspense>
  </Canvas>
}
