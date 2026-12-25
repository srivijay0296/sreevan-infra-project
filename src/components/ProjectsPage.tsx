import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight, Search, X } from 'lucide-react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { projectCategories, projects, type ProjectCategory } from '../data/projects'

export default function ProjectsPage() {
  const [category, setCategory] = useState<ProjectCategory | 'All'>('All')
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const filteredProjects = useMemo(() => projects.filter(project => {
    const matchesCategory = category === 'All' || project.category === category
    const terms = `${project.title} ${project.category} ${project.description}`.toLowerCase()
    return matchesCategory && terms.includes(query.trim().toLowerCase())
  }), [category, query])
  const selectedProject = selectedIndex === null ? null : projects[selectedIndex]

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (selectedProject && !dialog.open) dialog.showModal()
    if (!selectedProject && dialog.open) dialog.close()
  }, [selectedProject])

  const moveSelection = (direction: -1 | 1) => {
    if (selectedIndex === null) return
    setSelectedIndex((selectedIndex + direction + projects.length) % projects.length)
  }

  const closeDialog = () => setSelectedIndex(null)
  const handleDialogClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) closeDialog()
  }
  const handleDialogKeyDown = (event: React.KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === 'ArrowLeft') moveSelection(-1)
    if (event.key === 'ArrowRight') moveSelection(1)
  }

  return (
    <main className="content-page">
      <header className="page-hero">
        <span className="eyebrow">SELECTED WORK</span>
        <h1>Our projects</h1>
        <p>Design concepts and visual references from the supplied images. These are inspiration references, not a record of completed Sreevan projects.</p>
      </header>
      <section className="section projects-section" aria-label="Project gallery">
        <div className="projects-toolbar">
          <div className="project-filters" aria-label="Filter projects by category">
            <button className={category === 'All' ? 'active' : ''} onClick={() => setCategory('All')} aria-pressed={category === 'All'}>All</button>
            {projectCategories.map(item => <button key={item} className={category === item ? 'active' : ''} onClick={() => setCategory(item)} aria-pressed={category === item}>{item}</button>)}
          </div>
          <label className="project-search">
            <Search size={17} aria-hidden="true" />
            <span className="sr-only">Search projects</span>
            <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search projects" />
          </label>
        </div>
        {filteredProjects.length > 0 ? (
          <div className="project-grid">
            {filteredProjects.map(project => {
              const index = projects.indexOf(project)
              return (
                <motion.button className="project-card" key={project.title} onClick={() => setSelectedIndex(index)} aria-label={`View ${project.title}, ${project.category}`} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.45, delay: (index % 3) * 0.07 }}>
                  <img src={project.image} alt={project.alt} loading="lazy" />
                  <span className="project-card-shade" />
                  <span className="project-card-meta"><span>{project.category}</span><ArrowRight size={17} aria-hidden="true" /></span>
                  <span className="project-card-title">{project.title}</span>
                </motion.button>
              )
            })}
          </div>
        ) : <p className="project-empty" role="status">No project references match your search.</p>}
      </section>
      <dialog
        className="project-dialog"
        ref={dialogRef}
        aria-label={selectedProject ? `${selectedProject.title} project reference` : 'Project reference'}
        onCancel={closeDialog}
        onClose={closeDialog}
        onClick={handleDialogClick}
        onKeyDown={handleDialogKeyDown}
      >
        {selectedProject && (
          <div className="project-dialog-content">
            <img className="project-dialog-image" src={selectedProject.image} alt={selectedProject.alt} />
            <div className="project-dialog-info">
              <button className="icon-button project-dialog-close" onClick={closeDialog} aria-label="Close project preview"><X size={20} /></button>
              <span className="eyebrow">{selectedProject.category} · DESIGN REFERENCE</span>
              <h2>{selectedProject.title}</h2>
              <p>{selectedProject.description}</p>
              <p className="project-reference-note">Reference imagery only; this does not indicate a completed company project.</p>
              <div className="project-dialog-actions">
                <button className="icon-button" onClick={() => moveSelection(-1)} aria-label="Previous project"><ChevronLeft size={20} /></button>
                <button className="icon-button" onClick={() => moveSelection(1)} aria-label="Next project"><ChevronRight size={20} /></button>
                <Link className="button primary" to={`/quote?service=${encodeURIComponent(selectedProject.category)}`} onClick={closeDialog}>Enquire about a similar project <ArrowRight size={16} /></Link>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </main>
  )
}
