import { Canvas } from '@react-three/fiber'
import { ContactShadows, Environment, OrbitControls, RoundedBox } from '@react-three/drei'
import { Suspense, useState } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Box, ChevronRight, Download, Mail, Menu, MessageCircle, Move3D, Phone, RotateCcw, X } from 'lucide-react'
import './App.css'

const navItems = [['Home', '/'], ['About', '/about'], ['Services', '/services'], ['Our Projects', '/projects'], ['Contact', '/contact']]

function Header() {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  return (
    <header className="header">
      <Link to="/" className="brand" aria-label="Sreevan Infra Projects home">
        <span className="brand-mark">S</span><span><strong>SREEVAN</strong><small>INFRA PROJECTS</small></span>
      </Link>
      <nav className={open ? 'nav open' : 'nav'} aria-label="Main navigation">
        {navItems.map(([label, path]) => <Link key={path} to={path} className={location.pathname === path ? 'active' : ''} onClick={() => setOpen(false)}>{label}</Link>)}
      </nav>
      <Link to="/quote" className="quote-link">Get a Quote <ArrowRight size={16} /></Link>
      <button className="menu-btn" onClick={() => setOpen(!open)} aria-label="Toggle menu">{open ? <X /> : <Menu />}</button>
    </header>
  )
}

type RoomProps = {
  wallColor: string
  paintingOn: boolean
  floorColor: string
  furniture: string
  selectedWall: string
  setSelectedWall: (wall: string) => void
  lighting: string
  exterior?: boolean
}

function RoomScene({ wallColor, paintingOn, floorColor, furniture, selectedWall, setSelectedWall, lighting, exterior = false }: RoomProps) {
  const paint = paintingOn ? wallColor : '#d9d6cd'
  const furnitureColor = furniture === 'Walnut' ? '#65452f' : furniture === 'Sage' ? '#7b8772' : '#b8a58a'
  const lightColor = lighting === 'Warm' ? '#ffc87a' : lighting === 'Cool' ? '#cfe7ff' : '#ffffff'
  const intensity = lighting === 'Night' ? 0.6 : lighting === 'Evening' ? 1.1 : 1.8
  const wallProps = (name: string) => ({ onClick: (event: any) => { event.stopPropagation(); setSelectedWall(name) } })

  return (
    <>
      <color attach="background" args={[exterior ? '#b9c1c7' : '#0d1119']} />
      <ambientLight intensity={0.45} />
      <directionalLight position={[5, 8, 5]} intensity={intensity} color={lightColor} castShadow />
      {exterior ? (
        <>
          <mesh position={[0, 1.8, 0]} castShadow><boxGeometry args={[6, 3.6, 4]} /><meshStandardMaterial color={paint} roughness={0.78} /></mesh>
          <mesh position={[0, 4.1, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><boxGeometry args={[4.8, 0.18, 4.8]} /><meshStandardMaterial color="#4a4f55" metalness={0.18} roughness={0.55} /></mesh>
          {[-2.1, 2.1].map(x => <mesh key={x} position={[x, 1.8, 2.02]} castShadow><boxGeometry args={[0.18, 3.5, 0.2]} /><meshStandardMaterial color="#d5d0c5" /></mesh>)}
        </>
      ) : (
        <>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[8, 7]} /><meshStandardMaterial color={floorColor} roughness={0.72} /></mesh>
          <mesh position={[0, 3, -3.48]} {...wallProps('Back wall')} receiveShadow><boxGeometry args={[8, 6, 0.12]} /><meshStandardMaterial color={paint} emissive={selectedWall === 'Back wall' ? paint : '#000'} emissiveIntensity={selectedWall === 'Back wall' ? 0.08 : 0} /></mesh>
          <mesh position={[-3.94, 3, 0]} rotation={[0, Math.PI / 2, 0]} {...wallProps('Left wall')} receiveShadow><boxGeometry args={[7, 6, 0.12]} /><meshStandardMaterial color={paint} /></mesh>
          <mesh position={[3.94, 3, 0]} rotation={[0, -Math.PI / 2, 0]} {...wallProps('Right wall')} receiveShadow><boxGeometry args={[7, 6, 0.12]} /><meshStandardMaterial color={paint} /></mesh>
          <mesh position={[0, 5.94, 0]} rotation={[Math.PI / 2, 0, 0]} {...wallProps('Ceiling')} receiveShadow><planeGeometry args={[8, 7]} /><meshStandardMaterial color="#eeeae1" roughness={0.8} /></mesh>
          <RoundedBox args={[4.2, 0.8, 1.5]} radius={0.08} position={[0, 0.45, -1.3]} castShadow><meshStandardMaterial color={furnitureColor} roughness={0.78} /></RoundedBox>
          <RoundedBox args={[3.8, 1.15, 0.42]} radius={0.08} position={[0, 1.05, -1.95]} castShadow><meshStandardMaterial color={furnitureColor} roughness={0.8} /></RoundedBox>
          <RoundedBox args={[1.8, 1.25, 0.12]} radius={0.04} position={[0, 2.3, -3.25]} castShadow><meshStandardMaterial color="#17191d" metalness={0.15} roughness={0.25} /></RoundedBox>
          <mesh position={[0, 0.38, 1]} castShadow><boxGeometry args={[2.2, 0.22, 1.2]} /><meshStandardMaterial color="#9b7950" roughness={0.6} /></mesh>
          <mesh position={[2.7, 1.25, -2.1]} castShadow><boxGeometry args={[0.9, 2.5, 0.65]} /><meshStandardMaterial color="#5b4a3b" roughness={0.74} /></mesh>
        </>
      )}
      <ContactShadows position={[0, -0.01, 0]} opacity={0.45} scale={12} blur={2.5} far={5} />
      <Environment preset="apartment" />
      <OrbitControls makeDefault minDistance={6} maxDistance={15} maxPolarAngle={Math.PI / 2.02} />
    </>
  )
}

function StudioCanvas(props: RoomProps & { exterior?: boolean }) {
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
      <Canvas className="studio-canvas" shadows camera={{ position: [8, 5.8, 9], fov: 42 }} gl={{ preserveDrawingBuffer: true }} dpr={[1, 1.5]}>
        <Suspense fallback={null}><RoomScene {...props} /></Suspense>
      </Canvas>
      <div className="canvas-fallback"><Box size={44} /><span>3D preview</span></div>
      <div className="canvas-actions">
        <button className="icon-button" onClick={capture} title="Download preview"><Download size={18} /></button>
        <button className="icon-button" onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'r' }))} title="Reset view"><RotateCcw size={18} /></button>
        <button className="icon-button" onClick={() => document.querySelector('.canvas-shell')?.requestFullscreen()} title="Fullscreen"><Move3D size={18} /></button>
      </div>
    </div>
  )
}

const colors = [
  ['Ivory', '#F4F0E6'], ['Cream', '#F2E8C9'], ['Beige', '#CBBCA2'], ['Sand', '#D2B48C'],
  ['Light grey', '#BFC5C9'], ['Charcoal', '#42484D'], ['Sky blue', '#A9D6E5'], ['Navy', '#1D3557'],
  ['Sage', '#9CAF88'], ['Olive', '#767A4B'], ['Peach', '#F7C59F'], ['Terracotta', '#B66A50'],
  ['Lavender', '#B8A1C9'], ['Pastel pink', '#E9C5C5'], ['Brown', '#765D48'], ['White', '#FFFFFF'],
]

function StudioPage({ title, exterior = false }: { title: string; exterior?: boolean; office?: boolean }) {
  const [wallColor, setWallColor] = useState(exterior ? '#D8D5C8' : '#CBBCA2')
  const [paintingOn, setPaintingOn] = useState(true)
  const [floorColor, setFloorColor] = useState('#A67C52')
  const [furniture, setFurniture] = useState('Walnut')
  const [selectedWall, setSelectedWall] = useState(exterior ? 'Exterior wall' : 'Back wall')
  const [lighting, setLighting] = useState('Daylight')
  const [customColor, setCustomColor] = useState(wallColor)
  const [compare, setCompare] = useState(50)

  return (
    <main className="studio-page">
      <div className="studio-head"><div><span className="eyebrow">VISUALIZATION STUDIO</span><h1>{title}</h1></div>
        <button className={paintingOn ? 'paint-toggle on' : 'paint-toggle'} onClick={() => setPaintingOn(!paintingOn)}><span /> PAINTING {paintingOn ? 'ON' : 'OFF'}</button>
      </div>
      <div className="studio-layout">
        <aside className="studio-panel">
          <PanelSection title="Selected surface"><div className="segmented">{(exterior ? ['Exterior wall', 'Pillars', 'Border', 'Gate'] : ['Front wall', 'Left wall', 'Right wall', 'Back wall', 'Ceiling']).map(wall => <button key={wall} className={selectedWall === wall ? 'active' : ''} onClick={() => setSelectedWall(wall)}>{wall}</button>)}</div></PanelSection>
          <PanelSection title="Wall colour"><div className="swatches">{colors.map(([name, value]) => <button key={name} aria-label={name} className={wallColor === value ? 'active' : ''} style={{ background: value }} onClick={() => { setWallColor(value); setCustomColor(value) }}><span>{name}</span></button>)}</div>
            <label className="custom-color">Custom <input type="color" value={customColor} onChange={e => { setCustomColor(e.target.value); setWallColor(e.target.value) }} /><input value={customColor} onChange={e => setCustomColor(e.target.value)} /></label>
          </PanelSection>
          <PanelSection title="Finish"><div className="segmented">{['Matte', 'Satin', 'Gloss', 'Texture'].map(f => <button key={f}>{f}</button>)}</div></PanelSection>
          <PanelSection title="Furniture & materials"><div className="segmented">{['Walnut', 'Sage', 'Ivory'].map(f => <button key={f} className={furniture === f ? 'active' : ''} onClick={() => setFurniture(f)}>{f}</button>)}</div><div className="floor-options">{['#A67C52', '#D1C0A8', '#7A7D73'].map(f => <button key={f} className={floorColor === f ? 'active' : ''} style={{ background: f }} onClick={() => setFloorColor(f)} aria-label="Floor finish" />)}</div></PanelSection>
          <PanelSection title="Lighting"><div className="segmented">{['Daylight', 'Warm', 'Cool', 'Evening', 'Night'].map(l => <button key={l} className={lighting === l ? 'active' : ''} onClick={() => setLighting(l)}>{l}</button>)}</div></PanelSection>
        </aside>
        <section className="visual-area">
          <StudioCanvas wallColor={wallColor} paintingOn={paintingOn} floorColor={floorColor} furniture={furniture} selectedWall={selectedWall} setSelectedWall={setSelectedWall} lighting={lighting} exterior={exterior} />
          <div className="compare"><div className="compare-label"><span>Original</span><span>With colour</span></div><input type="range" min="0" max="100" value={compare} onChange={e => setCompare(Number(e.target.value))} aria-label="Before and after comparison" /></div>
        </section>
      </div>
    </main>
  )
}

function PanelSection({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="panel-section"><h3>{title}</h3>{children}</section>
}

function Home() {
  return (
    <main>
      <section className="hero-section">
        <Canvas className="hero-canvas" shadows camera={{ position: [9, 6.5, 11], fov: 38 }}><Suspense fallback={null}><RoomScene wallColor="#b7a184" paintingOn floorColor="#9b7a57" furniture="Walnut" selectedWall="Back wall" setSelectedWall={() => {}} lighting="Warm" /></Suspense></Canvas>
        <div className="hero-overlay" />
        <motion.div className="hero-content" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1 }}>
          <span className="eyebrow">SREEVAN INFRA PROJECTS</span><h1>YOUR SPACE.<br /><em>YOUR STYLE.</em><br />OUR EXPERTISE.</h1><p>Interior Design <span /> Painting <span /> Fabrication</p>
          <div className="hero-actions"><Link className="button primary" to="/design-studio"><Move3D size={18} /> Explore 3D Designs</Link><Link className="button ghost" to="/services">Explore Services</Link></div>
        </motion.div>
        <div className="hero-side"><span>01</span><i /><span>EXPERIENCE THE FUTURE</span></div>
      </section>
      <section className="intro section"><div><span className="eyebrow">DESIGN. BUILD. TRANSFORM.</span><h2>Spaces that feel<br />entirely <em>yours.</em></h2></div><p>From concept to completion, we bring architecture, colour, craftsmanship and technology together in one considered experience.</p></section>
      <section className="services-grid section">
        {[['01', 'Interior Design', 'Complete homes, refined living spaces and intelligent modular interiors.', '/interior-design', '✦'], ['02', 'Painting', 'Premium finishes and exact colour visualization for every surface.', '/painting-studio', '◒'], ['03', 'Fabrication', 'Custom steel, gates, railings and structural metalwork crafted precisely.', '/fabrication', '◇']].map(([number, title, text, link, icon]) => <Link className="service-card" key={title} to={link}><span className="service-number">{number}</span><span className="service-icon">{icon}</span><h3>{title}</h3><p>{text}</p><span className="card-link">Explore <ChevronRight size={16} /></span></Link>)}
      </section>
      <section className="cta-section section"><div><span className="eyebrow">YOUR VISION, VISUALIZED</span><h2>See it before<br />we build it.</h2></div><Link className="button primary" to="/design-studio">Open Design Studio <ArrowRight size={18} /></Link></section>
    </main>
  )
}

function SectionPage({ title, eyebrow, intro, cards }: { title: string; eyebrow: string; intro: string; cards: string[] }) {
  return <main className="content-page"><header className="page-hero"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{intro}</p></header><section className="section detail-grid">{cards.map((card, i) => <article className="detail-card" key={card}><span>0{i + 1}</span><h2>{card}</h2><Link to="/quote">Enquire <ArrowRight size={16} /></Link></article>)}</section></main>
}

function EnquiryForm() {
  const [form, setForm] = useState({ name: '', mobile: '', email: '', location: '', service: 'Interior Design', room: 'Living room', budget: '', message: '' })
  const update = (key: string, value: string) => setForm(prev => ({ ...prev, [key]: value }))
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const text = `Hello Sreevan Infra Projects,\nName: ${form.name}\nMobile: ${form.mobile}\nEmail: ${form.email}\nLocation: ${form.location}\nService: ${form.service}\nRoom: ${form.room}\nBudget: ${form.budget}\nProject: ${form.message}`
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer')
  }
  return <form className="enquiry-form" onSubmit={submit}><div className="form-grid">{[['name', 'Customer name', 'text'], ['mobile', 'Mobile number', 'tel'], ['email', 'Email address', 'email'], ['location', 'Project location', 'text'], ['budget', 'Approximate budget', 'text']].map(([key, label, type]) => <label key={key}>{label}<input required={key !== 'budget'} type={type} value={form[key as keyof typeof form]} onChange={e => update(key, e.target.value)} /></label>)}
    <label>Selected service<select value={form.service} onChange={e => update('service', e.target.value)}><option>Interior Design</option><option>Painting</option><option>Fabrication</option></select></label><label>Room type<select value={form.room} onChange={e => update('room', e.target.value)}><option>Living room</option><option>Bedroom</option><option>Modular kitchen</option><option>Bathroom</option><option>Office</option><option>Exterior</option><option>Fabrication</option></select></label></div><label>Project description<textarea rows={5} value={form.message} onChange={e => update('message', e.target.value)} /></label><button className="button primary" type="submit"><MessageCircle size={18} /> Send WhatsApp Enquiry</button></form>
}

function QuotePage() {
  return <main className="content-page"><header className="page-hero"><span className="eyebrow">START A PROJECT</span><h1>Get a quote</h1><p>Tell us what you want to transform.</p></header><section className="section quote-layout"><EnquiryForm /><aside className="contact-card"><h3>Direct contact</h3><p><Phone size={17} /> Call or WhatsApp</p><p><Mail size={17} /> Enquiry form included</p></aside></section></main>
}

function App() {
  return <AnimatePresence mode="wait"><div className="app"><Header /><Routes><Route path="/" element={<Home />} /><Route path="/design-studio" element={<StudioPage title="Interactive Interior Studio" />} /><Route path="/painting-studio" element={<StudioPage title="Painting Visualization Studio" />} /><Route path="/exterior-painting" element={<StudioPage title="Exterior Painting Studio" exterior />} /><Route path="/office-interior" element={<StudioPage title="Office Interior Studio" office />} /><Route path="/services" element={<SectionPage title="Our services" eyebrow="WHAT WE CREATE" intro="Three disciplines. One complete transformation." cards={['Interior Design', 'Painting', 'Fabrication']} />} /><Route path="/interior-design" element={<SectionPage title="Interior Design" eyebrow="INTERIOR DESIGN" intro="Thoughtful interiors shaped around the way you live and work." cards={['Living room', 'Bedroom', 'Modular kitchen', 'Bathroom', 'Office interiors', 'Commercial interiors']} />} /><Route path="/fabrication" element={<SectionPage title="Fabrication" eyebrow="CUSTOM METALWORK" intro="Precision fabrication for gates, railings, stairs and architectural structures." cards={['Modern steel gates', 'Decorative gates', 'Metal railings', 'Staircases', 'Steel structures', 'Roofing & frames']} />} /><Route path="/about" element={<SectionPage title="About Sreevan" eyebrow="OUR STUDIO" intro="We combine practical construction expertise with modern visual planning." cards={['Design-led planning', 'Premium materials', 'Precision execution', 'Clear communication']} />} /><Route path="/projects" element={<SectionPage title="Our projects" eyebrow="SELECTED WORK" intro="Design concepts shown for visualization. Actual project photography can be added as work is completed." cards={['Modern living interior', 'Premium bedroom', 'Office workspace', 'Exterior refresh', 'Custom fabrication gate']} />} /><Route path="/contact" element={<QuotePage />} /><Route path="/quote" element={<QuotePage />} /><Route path="*" element={<Home />} /></Routes></div></AnimatePresence>
}

export default App
