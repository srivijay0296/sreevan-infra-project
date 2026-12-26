import { lazy, Suspense, useEffect, useRef, useState, type ChangeEvent, type CSSProperties } from 'react'
import { Link, Route, Routes, useLocation, useSearchParams } from 'react-router-dom'
import { MotionConfig, motion } from 'framer-motion'
import { ArrowRight, Box, ChevronRight, Mail, Menu, MessageCircle, Phone, X } from 'lucide-react'
import sreevanLogo from './assets/sreevan-logo.webp'
import { SiteSettingsButton } from './components/SitePreferences'
import { SitePreferencesProvider } from './context/SitePreferencesContext'
import { siteConfig } from './config/siteConfig'
import { useSitePreferences } from './hooks/useSitePreferences'
import './App.css'

const ProjectsPage = lazy(() => import('./components/ProjectsPage'))
const ServicesPage = lazy(() => import('./components/ServicesPage'))
const StudioCanvas = lazy(() => import('./components/ThreeVisualization').then(module => ({ default: module.StudioCanvas })))
const ConstructionCanvas = lazy(() => import('./components/ThreeVisualization').then(module => ({ default: module.ConstructionCanvas })))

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
          <Suspense fallback={<div className="canvas-disabled-note"><Box size={28} /><span>Loading 3D studio…</span></div>}>
            <StudioCanvas wallColor={wallColor} paintingOn={paintingOn} floorColor={floorColor} furniture={furniture} roomType={roomType} finish={finish} selectedWall={selectedWall} setSelectedWall={setSelectedWall} lighting={lighting} exterior={exterior || roomType === 'Exterior villa'} resetKey={resetKey} />
          </Suspense>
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
          ? <Suspense fallback={<div className="canvas-disabled-note"><Box size={28} /><span>Loading 3D preview…</span></div>}><ConstructionCanvas stage={stage} /></Suspense>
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
    const configuredNumber = siteConfig.contact.whatsappNumber.replace(/\D/g, '')
    const internationalNumber = configuredNumber
      ? configuredNumber.startsWith('91') ? configuredNumber : `91${configuredNumber}`
      : ''
    const target = internationalNumber ? `https://wa.me/${internationalNumber}` : 'https://wa.me/'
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
  return <main className="content-page"><header className="page-hero"><span className="eyebrow">START A PROJECT</span><h1>Get a quote</h1><p>Tell us what you want to transform.</p></header><section className="section quote-layout"><EnquiryForm /><aside className="contact-card"><h3>Direct contact</h3>{siteConfig.contact.phone ? <a href={`tel:+91${siteConfig.contact.phone}`}><Phone size={17} /> +91 {siteConfig.contact.phone}</a> : <p><Phone size={17} /> Call number not configured</p>}<a href={`https://wa.me/91${siteConfig.contact.whatsappNumber}`} target="_blank" rel="noopener noreferrer"><MessageCircle size={17} /> WhatsApp</a>{siteConfig.contact.social.instagram && <a href={siteConfig.contact.social.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>}{siteConfig.contact.email ? <a href={`mailto:${siteConfig.contact.email}`}><Mail size={17} /> {siteConfig.contact.email}</a> : <p><Mail size={17} /> Email not configured</p>}</aside></section></main>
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
          <div className="footer-contact-links">
            <a href={`tel:+91${siteConfig.contact.phone}`} aria-label={`Call Sreevan at +91 ${siteConfig.contact.phone}`}><Phone size={15} /> +91 {siteConfig.contact.phone}</a>
            <a href={`https://wa.me/91${siteConfig.contact.whatsappNumber}`} target="_blank" rel="noopener noreferrer" aria-label="Chat with Sreevan on WhatsApp"><MessageCircle size={15} /> WhatsApp</a>
            {siteConfig.contact.social.instagram && <a href={siteConfig.contact.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Sreevan on Instagram">Instagram</a>}
          </div>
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
          <Route path="/services" element={<Suspense fallback={<main className="route-loading" role="status">Loading services…</main>}><ServicesPage /></Suspense>} />
          <Route path="/interior-design" element={<SectionPage title="Interior Design" eyebrow="INTERIOR DESIGN" intro="Thoughtful interiors shaped around the way you live and work." cards={['Living room', 'Bedroom', 'Modular kitchen', 'Bathroom', 'Office interiors', 'Commercial interiors']} images={interiorDesignImages} />} />
          <Route path="/fabrication" element={<SectionPage title="Fabrication" eyebrow="CUSTOM METALWORK" intro="Precision fabrication for gates, railings, stairs and architectural structures." cards={['Modern steel gates', 'Decorative gates', 'Metal railings', 'Staircases', 'Steel structures', 'Roofing & frames']} />} />
          <Route path="/about" element={<SectionPage title="About Sreevan" eyebrow="OUR STUDIO" intro="We combine practical construction expertise with modern visual planning." cards={['Design-led planning', 'Premium materials', 'Precision execution', 'Clear communication']} />} />
          <Route path="/projects" element={<Suspense fallback={<main className="route-loading" role="status">Loading projects…</main>}><ProjectsPage /></Suspense>} />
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
