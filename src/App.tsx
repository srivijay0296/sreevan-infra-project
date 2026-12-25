import { Canvas } from '@react-three/fiber'
import { ContactShadows, Environment, OrbitControls, RoundedBox } from '@react-three/drei'
import { Suspense, useEffect, useRef, useState, type ChangeEvent, type CSSProperties, type ReactNode } from 'react'
import { Link, Route, Routes, useLocation, useSearchParams } from 'react-router-dom'
import { MotionConfig, motion } from 'framer-motion'
import { ArrowRight, Box, ChevronRight, Download, Mail, Menu, MessageCircle, Move3D, Phone, RotateCcw, X } from 'lucide-react'
import { MathUtils, type Group } from 'three'
import { useFrame } from '@react-three/fiber'
import sreevanLogo from './assets/sreevan-logo.webp'
import ProjectsPage from './components/ProjectsPage'
import ServicesPage from './components/ServicesPage'
import { SiteSettingsButton } from './components/SitePreferences'
import { SitePreferencesProvider } from './context/SitePreferencesContext'
import { siteConfig } from './config/siteConfig'
import { useSitePreferences } from './hooks/useSitePreferences'
import './App.css'

const navItems = [['Home', '/'], ['About', '/about'], ['Services', '/services'], ['Our Projects', '/projects'], ['3D Studio', '/design-studio'], ['Contact', '/contact']]

function Header() {
  const location = useLocation()
  const [menu, setMenu] = useState({ path: location.pathname, open: false })
  const open = menu.open && menu.path === location.pathname
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const updateScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', updateScroll, { passive: true })
    return () => window.removeEventListener('scroll', updateScroll)
  }, [])

  return (
    <header className={scrolled ? 'header scrolled' : 'header'}>
      <Link to="/" className="brand" aria-label="Sreevan Infra Projects home">
        <img className="brand-logo" src={sreevanLogo} alt="Sreevan Infra Projects" />
      </Link>
      <motion.nav className={open ? 'nav open' : 'nav'} aria-label="Main navigation" initial={false} animate={open ? { opacity: 1, y: 0 } : undefined}>
        {navItems.map(([label, path]) => <Link key={path} to={path} className={location.pathname === path ? 'active' : ''} onClick={() => setMenu({ path: location.pathname, open: false })}>{label}</Link>)}
      </motion.nav>
      <div className="header-actions"><SiteSettingsButton /><Link to="/quote" className="quote-link">Book Consultation <ArrowRight size={16} /></Link></div>
      <button className="menu-btn" onClick={() => setMenu({ path: location.pathname, open: !open })} aria-label="Toggle menu" aria-expanded={open}>{open ? <X /> : <Menu />}</button>
    </header>
  )
}

type RoomType = 'Living room' | 'Bedroom' | 'Kitchen' | 'Office' | 'Exterior villa'

type RoomProps = {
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
  const wallProps = (name: string) => ({ onClick: (event: any) => { event.stopPropagation(); setSelectedWall(name) } })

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

function StudioCanvas(props: RoomProps & { exterior?: boolean; resetKey: number }) {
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

const colors = [
  ['Ivory', '#F4F0E6'], ['Cream', '#F2E8C9'], ['Beige', '#CBBCA2'], ['Sand', '#D2B48C'],
  ['Light grey', '#BFC5C9'], ['Charcoal', '#42484D'], ['Sky blue', '#A9D6E5'], ['Navy', '#1D3557'],
  ['Sage', '#9CAF88'], ['Olive', '#767A4B'], ['Peach', '#F7C59F'], ['Terracotta', '#B66A50'],
  ['Lavender', '#B8A1C9'], ['Pastel pink', '#E9C5C5'], ['Brown', '#765D48'], ['White', '#FFFFFF'],
]

type SavedStudioDesign = {
  roomType: RoomType
  wallColor: string
  floorColor: string
  furniture: string
  finish: string
  lighting: string
  paintingOn: boolean
}

function readSavedStudioDesign(defaultRoom: RoomType): SavedStudioDesign {
  const defaults: SavedStudioDesign = { roomType: defaultRoom, wallColor: defaultRoom === 'Exterior villa' ? '#D8D5C8' : '#CBBCA2', floorColor: '#A67C52', furniture: 'Walnut', finish: 'Matte', lighting: 'Daylight', paintingOn: true }
  try {
    const saved = localStorage.getItem('sreevan-saved-design')
    if (!saved) return defaults
    const value: unknown = JSON.parse(saved)
    if (typeof value !== 'object' || value === null) return defaults
    const design = value as Partial<SavedStudioDesign>
    const roomTypes: RoomType[] = ['Living room', 'Bedroom', 'Kitchen', 'Office', 'Exterior villa']
    const finishes = ['Matte', 'Satin', 'Gloss', 'Texture']
    return {
      roomType: roomTypes.includes(design.roomType as RoomType) ? design.roomType! : defaultRoom,
      wallColor: typeof design.wallColor === 'string' && /^#[0-9a-f]{6}$/i.test(design.wallColor) ? design.wallColor : defaults.wallColor,
      floorColor: typeof design.floorColor === 'string' && /^#[0-9a-f]{6}$/i.test(design.floorColor) ? design.floorColor : defaults.floorColor,
      furniture: ['Walnut', 'Sage', 'Ivory'].includes(design.furniture ?? '') ? design.furniture! : defaults.furniture,
      finish: finishes.includes(design.finish ?? '') ? design.finish! : defaults.finish,
      lighting: ['Daylight', 'Warm', 'Cool', 'Evening', 'Night'].includes(design.lighting ?? '') ? design.lighting! : defaults.lighting,
      paintingOn: typeof design.paintingOn === 'boolean' ? design.paintingOn : defaults.paintingOn,
    }
  } catch (error) {
    console.error('Could not load the saved design.', error)
    return defaults
  }
}

function StudioPage({ title, exterior = false, office = false }: { title: string; exterior?: boolean; office?: boolean }) {
  const initialRoom: RoomType = exterior ? 'Exterior villa' : office ? 'Office' : 'Living room'
  const [savedDesign] = useState(() => readSavedStudioDesign(initialRoom))
  const [roomType, setRoomType] = useState<RoomType>(savedDesign.roomType)
  const [wallColor, setWallColor] = useState(savedDesign.wallColor)
  const [paintingOn, setPaintingOn] = useState(savedDesign.paintingOn)
  const [floorColor, setFloorColor] = useState(savedDesign.floorColor)
  const [furniture, setFurniture] = useState(savedDesign.furniture)
  const [selectedWall, setSelectedWall] = useState(savedDesign.roomType === 'Exterior villa' ? 'Exterior wall' : 'Back wall')
  const [lighting, setLighting] = useState(savedDesign.lighting)
  const [finish, setFinish] = useState(savedDesign.finish)
  const [customColor, setCustomColor] = useState(wallColor)
  const [resetKey, setResetKey] = useState(0)
  const [saveMessage, setSaveMessage] = useState('')
  const updateCustomColor = (event: ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value
    setCustomColor(value)
    if (/^#[0-9a-f]{6}$/i.test(value)) setWallColor(value)
  }
  const saveDesign = () => {
    try {
      localStorage.setItem('sreevan-saved-design', JSON.stringify({ roomType, wallColor, floorColor, furniture, finish, lighting, paintingOn }))
      setSaveMessage('Design saved on this device.')
    } catch (error) {
      console.error('Could not save the design.', error)
      setSaveMessage('Could not save the design on this device.')
    }
  }
  const resetDesign = () => {
    setRoomType(initialRoom)
    setWallColor(exterior ? '#D8D5C8' : '#CBBCA2')
    setCustomColor(exterior ? '#D8D5C8' : '#CBBCA2')
    setFloorColor('#A67C52')
    setFurniture('Walnut')
    setFinish('Matte')
    setLighting('Daylight')
    setPaintingOn(true)
    setSelectedWall(initialRoom === 'Exterior villa' ? 'Exterior wall' : 'Back wall')
    setResetKey(value => value + 1)
    try {
      localStorage.removeItem('sreevan-saved-design')
      setSaveMessage('Design reset to defaults.')
    } catch (error) {
      console.error('Could not clear the saved design.', error)
      setSaveMessage('Design reset, but the saved settings could not be cleared.')
    }
  }

  return (
    <main className="studio-page">
      <div className="studio-head"><div><span className="eyebrow">VISUALIZATION STUDIO</span><h1>{title}</h1></div>
        <div className="studio-head-actions"><button className="studio-action" onClick={saveDesign}>Save design</button><button className="studio-action" onClick={resetDesign}>Reset design</button><button className={paintingOn ? 'paint-toggle on' : 'paint-toggle'} onClick={() => setPaintingOn(!paintingOn)}><span /> PAINTING {paintingOn ? 'ON' : 'OFF'}</button></div>
      </div>
      <div className="studio-layout">
        <aside className="studio-panel">
          <PanelSection title="Room type"><div className="segmented">{(['Living room', 'Bedroom', 'Kitchen', 'Office', 'Exterior villa'] as RoomType[]).map(room => <button key={room} className={roomType === room ? 'active' : ''} onClick={() => { setRoomType(room); setSelectedWall(room === 'Exterior villa' ? 'Exterior wall' : 'Back wall') }}>{room}</button>)}</div></PanelSection>
          <PanelSection title="Selected surface"><div className="segmented">{(roomType === 'Exterior villa' ? ['Exterior wall', 'Pillars', 'Border', 'Gate'] : ['Front wall', 'Left wall', 'Right wall', 'Back wall', 'Ceiling']).map(wall => <button key={wall} className={selectedWall === wall ? 'active' : ''} onClick={() => setSelectedWall(wall)}>{wall}</button>)}</div></PanelSection>
          <PanelSection title="Wall colour"><div className="swatches">{colors.map(([name, value]) => <button key={name} aria-label={name} className={wallColor === value ? 'active' : ''} style={{ background: value }} onClick={() => { setWallColor(value); setCustomColor(value) }}><span>{name}</span></button>)}</div>
            <label className="custom-color">Custom <input type="color" value={customColor} onChange={updateCustomColor} /><input value={customColor} onChange={updateCustomColor} aria-label="Custom wall colour hex value" /></label>
          </PanelSection>
          <PanelSection title="Finish"><div className="segmented">{['Matte', 'Satin', 'Gloss', 'Texture'].map(f => <button key={f} className={finish === f ? 'active' : ''} onClick={() => setFinish(f)}>{f}</button>)}</div></PanelSection>
          <PanelSection title="Furniture & materials"><div className="segmented">{['Walnut', 'Sage', 'Ivory'].map(f => <button key={f} className={furniture === f ? 'active' : ''} onClick={() => setFurniture(f)}>{f}</button>)}</div><div className="floor-options">{['#A67C52', '#D1C0A8', '#7A7D73'].map(f => <button key={f} className={floorColor === f ? 'active' : ''} style={{ background: f }} onClick={() => setFloorColor(f)} aria-label="Floor finish" />)}</div></PanelSection>
          <PanelSection title="Lighting"><div className="segmented">{['Daylight', 'Warm', 'Cool', 'Evening', 'Night'].map(l => <button key={l} className={lighting === l ? 'active' : ''} onClick={() => setLighting(l)}>{l}</button>)}</div></PanelSection>
          <p className="studio-save-message" role="status" aria-live="polite">{saveMessage}</p>
        </aside>
        <section className="visual-area">
          <StudioCanvas wallColor={wallColor} paintingOn={paintingOn} floorColor={floorColor} furniture={furniture} roomType={roomType} finish={finish} selectedWall={selectedWall} setSelectedWall={setSelectedWall} lighting={lighting} exterior={exterior || roomType === 'Exterior villa'} resetKey={resetKey} />
        </section>
      </div>
    </main>
  )
}

function PanelSection({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="panel-section"><h3>{title}</h3>{children}</section>
}

const buildStages = [
  'Ground foundation',
  'Structural columns',
  'Building framework',
  'Walls',
  'Windows and doors',
  'Exterior finishing',
  'Complete building',
]

function AnimatedBuildPart({ stage, currentStage, rise = 1.5, children }: { stage: number; currentStage: number; rise?: number; children: ReactNode }) {
  const part = useRef<Group>(null)

  useFrame((_, delta) => {
    if (!part.current) return
    const target = currentStage >= stage ? 1 : 0
    const scale = MathUtils.damp(part.current.scale.y, target, 5, delta)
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
      <mesh position={[0, -0.1, 0]} receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[20, 18]} />
        <meshStandardMaterial color="#9b988e" roughness={0.92} />
      </mesh>
      <AnimatedBuildPart stage={1} currentStage={stage} rise={0.8}>
        <mesh position={[0, 0.35, 0]} castShadow receiveShadow><boxGeometry args={[7.8, 0.7, 5.8]} /><meshStandardMaterial color="#a7a49b" roughness={0.88} /></mesh>
      </AnimatedBuildPart>
      <AnimatedBuildPart stage={2} currentStage={stage} rise={1.4}>
        {[-3.25, 3.25].flatMap(x => [-2.25, 2.25].map(z => <mesh key={`${x}-${z}`} position={[x, 1.65, z]} castShadow><boxGeometry args={[0.32, 2.6, 0.32]} /><meshStandardMaterial color="#c9a86a" roughness={0.55} /></mesh>))}
      </AnimatedBuildPart>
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
      <AnimatedBuildPart stage={6} currentStage={stage} rise={2.8}>
        {[-2.9, 2.9].map(x => <mesh key={x} position={[x, 4.05, 2.79]}><boxGeometry args={[0.18, 2.1, 0.04]} /><meshStandardMaterial color="#c9a86a" metalness={0.12} roughness={0.5} /></mesh>)}
      </AnimatedBuildPart>
      <AnimatedBuildPart stage={7} currentStage={stage} rise={3}>
        <mesh position={[0, 5.55, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[4.7, 1.25, 4]} /><meshStandardMaterial color="#45494d" roughness={0.62} /></mesh>
      </AnimatedBuildPart>
      <ContactShadows position={[0, 0.01, 0]} opacity={0.36} scale={15} blur={2.7} far={7} />
      <Environment preset="city" />
      <OrbitControls makeDefault autoRotate autoRotateSpeed={0.4} enableDamping minDistance={8} maxDistance={18} maxPolarAngle={Math.PI / 2.05} />
    </>
  )
}

function ConstructionShowcase() {
  const [stage, setStage] = useState(1)
  const { preferences } = useSitePreferences()
  const canvasHost = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(typeof IntersectionObserver === 'undefined')
  const stageName = buildStages[stage - 1]

  useEffect(() => {
    const element = canvasHost.current
    if (!element || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) setInView(true)
    }, { rootMargin: '160px' })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <section className="construction-section section" aria-labelledby="construction-title">
      <div className="construction-copy">
        <span className="eyebrow">FROM THE GROUND UP</span>
        <h2 id="construction-title">See how a space<br />comes <em>together.</em></h2>
        <p>Explore a simple interactive building sequence. Drag to rotate the model or select a stage to reveal its construction.</p>
        <div className="construction-stage"><span>STAGE {String(stage).padStart(2, '0')} / 07</span><strong>{stageName}</strong></div>
        <label className="construction-range">Construction stage
          <input type="range" min="1" max={buildStages.length} step="1" value={stage} onChange={event => setStage(Number(event.target.value))} aria-valuetext={`${stage}: ${stageName}`} />
        </label>
        <ol className="construction-steps">{buildStages.map((name, index) => <li key={name} className={stage === index + 1 ? 'active' : ''}><button onClick={() => setStage(index + 1)} aria-current={stage === index + 1 ? 'step' : undefined}>{name}</button></li>)}</ol>
      </div>
      <div className="construction-canvas" ref={canvasHost}>
        {preferences.effects3D && inView
          ? <Canvas fallback={<div className="canvas-disabled-note"><Box size={28} /><span>3D preview is not available in this browser.</span></div>} shadows camera={{ position: [11, 8, 12], fov: 38 }} dpr={[1, 1.25]}><Suspense fallback={null}><VillaConstructionScene stage={stage} /></Suspense></Canvas>
          : <div className="canvas-disabled-note"><Box size={28} /><span>{preferences.effects3D ? 'Interactive building preview loads as you scroll.' : '3D preview is turned off in display settings.'}</span></div>}
      </div>
    </section>
  )
}

function Home() {
  const { preferences } = useSitePreferences()
  const reduceMotion = preferences.motion === 'reduced'

  return (
    <main>
      <section className="hero-section">
        {siteConfig.hero.video && <video className="hero-video" autoPlay={preferences.motion !== 'reduced'} muted loop playsInline poster={preferences.heroImage} aria-hidden="true"><source src={siteConfig.hero.video} type="video/mp4" /></video>}
        <img className="hero-image" src={preferences.heroImage} alt="" fetchPriority="high" />
        <div className="hero-overlay" />
        <motion.div className="hero-content" initial={reduceMotion ? false : { opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 1 }}>
          <span className="eyebrow">{siteConfig.name}</span><h1>{siteConfig.hero.title}</h1><h2>{siteConfig.hero.subtitle}</h2><p>{siteConfig.hero.description}</p>
          <div className="hero-actions"><Link className="button primary" to="/projects">Explore Projects <ArrowRight size={18} /></Link><Link className="button ghost" to="/services">Our Services</Link><Link className="button text-button" to="/quote">Book Consultation</Link></div>
        </motion.div>
        <div className="hero-side"><span>01</span><i /><span>EXPERIENCE THE FUTURE</span></div>
        <a className="scroll-cue" href="#intro"><span /> Scroll to explore</a>
      </section>
      <section className="intro section" id="intro"><div><span className="eyebrow">DESIGN. BUILD. TRANSFORM.</span><h2>Spaces that feel<br />entirely <em>yours.</em></h2></div><p>From concept to completion, we bring architecture, colour, craftsmanship and technology together in one considered experience.</p></section>
      <section className="services-grid section">
        {[['01', 'Interior Design', 'Complete homes, refined living spaces and intelligent modular interiors.', '/interior-design', '✦'], ['02', 'Painting', 'Premium finishes and exact colour visualization for every surface.', '/painting-studio', '◒'], ['03', 'Fabrication', 'Custom steel, gates, railings and structural metalwork crafted precisely.', '/fabrication', '◇']].map(([number, title, text, link, icon]) => <Link className="service-card" key={title} to={link}><span className="service-number">{number}</span><span className="service-icon">{icon}</span><h3>{title}</h3><p>{text}</p><span className="card-link">Explore <ChevronRight size={16} /></span></Link>)}
      </section>
      <section className="showcase section" aria-labelledby="showcase-title">
        <div className="showcase-heading">
          <span className="eyebrow">DESIGNED FOR EVERYDAY LIVING</span>
          <h2 id="showcase-title">Spaces made to<br />feel like <em>home.</em></h2>
        </div>
        <div className="showcase-grid">
          <article className="showcase-card">
            <img src="/images/living-room-design.webp" alt="Warm modern living room with a custom TV unit and layered ceiling lighting" loading="lazy" />
            <div className="showcase-copy"><span>01 / LIVING ROOM</span><h3>Comfort, with a considered point of view.</h3></div>
          </article>
          <article className="showcase-card">
            <img src="/images/modular-kitchen.webp" alt="Contemporary modular kitchen with an island counter and integrated storage" loading="lazy" />
            <div className="showcase-copy"><span>02 / MODULAR KITCHEN</span><h3>Beautifully planned for the way you cook.</h3></div>
          </article>
          <article className="showcase-card">
            <img src="/images/exterior-painting.webp" alt="Exterior home painting in progress on a detached house" loading="lazy" />
            <div className="showcase-copy"><span>03 / EXTERIOR DESIGN</span><h3>A fresh finish, from the outside in.</h3></div>
          </article>
        </div>
      </section>
      <ConstructionShowcase />
      <section className="cta-section section"><div><span className="eyebrow">YOUR VISION, VISUALIZED</span><h2>See it before<br />we build it.</h2></div><Link className="button primary" to="/design-studio">Open Design Studio <ArrowRight size={18} /></Link></section>
    </main>
  )
}

type DetailCardImage = { src: string; alt: string }

const interiorDesignImages: DetailCardImage[] = [
  { src: '/images/living-room-design.webp', alt: 'Warm modern living room with a custom TV unit' },
  { src: '/images/bedroom-design.webp', alt: 'Contemporary bedroom with a padded headboard' },
  { src: '/images/modular-kitchen.webp', alt: 'Modular kitchen with an island counter and integrated storage' },
  { src: '/images/bathroom-design.webp', alt: 'Bathroom design inspiration from the supplied interior reference' },
  { src: '/images/office-interior.webp', alt: 'Contemporary interior foyer with lounge seating' },
  { src: '/images/commercial-interior.webp', alt: 'Spacious contemporary interior with layered ceiling lighting' },
]

function SectionPage({ title, eyebrow, intro, cards, images }: { title: string; eyebrow: string; intro: string; cards: string[]; images?: DetailCardImage[] }) {
  return <main className="content-page"><header className="page-hero"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{intro}</p></header><section className="section detail-grid">{cards.map((card, i) => {
    const image = images?.[i]
    return <article className={image ? 'detail-card detail-card-with-image' : 'detail-card'} key={card}>
      {image && <img className="detail-card-image" src={image.src} alt={image.alt} loading="lazy" />}
      <div className="detail-card-content"><span>0{i + 1}</span><h2>{card}</h2><Link to="/quote">Enquire <ArrowRight size={16} /></Link></div>
    </article>
  })}</section></main>
}

function EnquiryForm() {
  const [searchParams] = useSearchParams()
  const requestedService = searchParams.get('service')
  const availableServices = ['Residential Construction', 'Commercial Construction', 'Interior Design', 'Exterior Design', 'Interior Painting', 'Exterior Painting', 'Modular Kitchen', 'False Ceiling', 'Flooring', 'Renovation', 'Office Interior', 'Factory Construction', 'Workshop Fabrication', 'Architectural Visualization', 'Fabrication']
  const [form, setForm] = useState({
    name: '',
    mobile: '',
    email: '',
    location: '',
    service: requestedService && availableServices.includes(requestedService) ? requestedService : 'Interior Design',
    propertyType: 'Residential',
    area: '',
    budget: '',
    message: '',
  })
  const update = (key: string, value: string) => setForm(prev => ({ ...prev, [key]: value }))
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const text = `Hello ${siteConfig.name},\nName: ${form.name}\nMobile: ${form.mobile}\nEmail: ${form.email}\nLocation: ${form.location}\nService: ${form.service}\nProperty type: ${form.propertyType}\nApproximate area: ${form.area}\nBudget: ${form.budget}\nProject: ${form.message}`
    const number = siteConfig.contact.whatsappNumber.replace(/\D/g, '')
    const target = number ? `https://wa.me/${number}` : 'https://wa.me/'
    window.open(`${target}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer')
  }
  return <form className="enquiry-form" onSubmit={submit}>
    <div className="form-grid">
      <label>Name<input required autoComplete="name" value={form.name} onChange={e => update('name', e.target.value)} /></label>
      <label>Phone number<input required type="tel" autoComplete="tel" value={form.mobile} onChange={e => update('mobile', e.target.value)} /></label>
      <label>Email<input required type="email" autoComplete="email" value={form.email} onChange={e => update('email', e.target.value)} /></label>
      <label>Location<input required autoComplete="address-level2" value={form.location} onChange={e => update('location', e.target.value)} /></label>
      <label>Required service<select value={form.service} onChange={e => update('service', e.target.value)}>{availableServices.map(service => <option key={service}>{service}</option>)}</select></label>
      <label>Property type<select value={form.propertyType} onChange={e => update('propertyType', e.target.value)}>{['Residential', 'Commercial', 'Office', 'Factory', 'Other'].map(type => <option key={type}>{type}</option>)}</select></label>
      <label>Approximate area<input value={form.area} onChange={e => update('area', e.target.value)} placeholder="e.g. 1,200 sq ft" /></label>
      <label>Approximate budget<input value={form.budget} onChange={e => update('budget', e.target.value)} /></label>
    </div>
    <label>Project description<textarea rows={5} value={form.message} onChange={e => update('message', e.target.value)} /></label>
    {!siteConfig.contact.whatsappNumber && <p className="form-note">No business WhatsApp number is configured. WhatsApp will ask you to choose a recipient.</p>}
    <button className="button primary" type="submit"><MessageCircle size={18} /> Request quotation on WhatsApp</button>
  </form>
}

function QuotePage() {
  return <main className="content-page"><header className="page-hero"><span className="eyebrow">START A PROJECT</span><h1>Get a quote</h1><p>Tell us what you want to transform.</p></header><section className="section quote-layout"><EnquiryForm /><aside className="contact-card"><h3>Direct contact</h3>{siteConfig.contact.phone ? <a href={`tel:${siteConfig.contact.phone}`}><Phone size={17} /> {siteConfig.contact.phone}</a> : <p><Phone size={17} /> Call number not configured</p>}{siteConfig.contact.email ? <a href={`mailto:${siteConfig.contact.email}`}><Mail size={17} /> {siteConfig.contact.email}</a> : <p><Mail size={17} /> Email not configured</p>}</aside></section></main>
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main section">
        <div className="footer-about">
          <Link to="/" className="footer-brand" aria-label="Sreevan Infra Projects home">
            <img src={sreevanLogo} alt="Sreevan Infra Projects" />
          </Link>
          <p>Interior design, painting and fabrication—thoughtfully planned and crafted for your space.</p>
        </div>
        <nav className="footer-links" aria-label="Footer navigation">
          <h2>Explore</h2>
          {navItems.map(([label, path]) => <Link key={path} to={path}>{label}</Link>)}
        </nav>
        <div className="footer-services">
          <h2>Our services</h2>
          <Link to="/interior-design">Interior Design</Link>
          <Link to="/painting-studio">Painting</Link>
          <Link to="/fabrication">Fabrication</Link>
          <Link to="/design-studio">3D Design Studio</Link>
        </div>
        <div className="footer-cta">
          <span className="eyebrow">HAVE A PROJECT IN MIND?</span>
          <Link className="button primary" to="/quote">Let's talk <ArrowRight size={17} /></Link>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© Sreevan Infra Projects</span>
        <span>Designed around your vision.</span>
      </div>
    </footer>
  )
}

function PageMetadata() {
  const { pathname } = useLocation()

  useEffect(() => {
    const pageTitles: Record<string, string> = {
      '/': 'Home',
      '/about': 'About',
      '/services': 'Services',
      '/projects': 'Projects',
      '/design-studio': '3D Design Studio',
      '/interior-design': 'Interior Design',
      '/painting-studio': 'Painting Studio',
      '/exterior-painting': 'Exterior Painting',
      '/office-interior': 'Office Interior',
      '/fabrication': 'Fabrication',
      '/contact': 'Contact',
      '/quote': 'Request a Quote',
    }
    const page = pageTitles[pathname] ?? pageTitles['/']
    document.title = `${page} | ${siteConfig.name}`
    document.querySelector('meta[name="description"]')?.setAttribute('content', `${siteConfig.name} — ${page.toLowerCase()}, construction, painting and architectural design.`)
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', `${page} | ${siteConfig.name}`)
  }, [pathname])

  return null
}

function ScrollToTop() {
  const { pathname } = useLocation()
  const { preferences } = useSitePreferences()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: preferences.motion === 'reduced' ? 'auto' : 'smooth' })
  }, [pathname, preferences.motion])

  return null
}

function AppContent() {
  const { preferences } = useSitePreferences()

  return (
    <MotionConfig reducedMotion={preferences.motion === 'reduced' ? 'always' : 'user'}>
      <div className="app" data-theme={preferences.theme} data-motion={preferences.motion} data-parallax={preferences.parallax} style={{ '--gold': siteConfig.colors.accent, '--navy': siteConfig.colors.primary } as CSSProperties}>
        <PageMetadata />
        <ScrollToTop />
        <Header />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/design-studio" element={<StudioPage title="Interactive Interior Studio" />} />
          <Route path="/painting-studio" element={<StudioPage title="Painting Visualization Studio" />} />
          <Route path="/exterior-painting" element={<StudioPage title="Exterior Painting Studio" exterior />} />
          <Route path="/office-interior" element={<StudioPage title="Office Interior Studio" office />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/interior-design" element={<SectionPage title="Interior Design" eyebrow="INTERIOR DESIGN" intro="Thoughtful interiors shaped around the way you live and work." cards={['Living room', 'Bedroom', 'Modular kitchen', 'Bathroom', 'Office interiors', 'Commercial interiors']} images={interiorDesignImages} />} />
          <Route path="/fabrication" element={<SectionPage title="Fabrication" eyebrow="CUSTOM METALWORK" intro="Precision fabrication for gates, railings, stairs and architectural structures." cards={['Modern steel gates', 'Decorative gates', 'Metal railings', 'Staircases', 'Steel structures', 'Roofing & frames']} />} />
          <Route path="/about" element={<SectionPage title="About Sreevan" eyebrow="OUR STUDIO" intro="We combine practical construction expertise with modern visual planning." cards={['Design-led planning', 'Premium materials', 'Precision execution', 'Clear communication']} />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/contact" element={<QuotePage />} />
          <Route path="/quote" element={<QuotePage />} />
          <Route path="*" element={<Home />} />
        </Routes>
        <Footer />
      </div>
    </MotionConfig>
  )
}

function App() {
  return <SitePreferencesProvider><AppContent /></SitePreferencesProvider>
}

export default App
