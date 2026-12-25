import { useState } from 'react'
import { ArrowRight, ChevronDown } from 'lucide-react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { services } from '../data/services'

export default function ServicesPage() {
  const [expanded, setExpanded] = useState<string | null>(null)

  return (
    <main className="content-page">
      <header className="page-hero">
        <span className="eyebrow">WHAT WE CREATE</span>
        <h1>Our services</h1>
        <p>Construction, interiors, finishing and fabrication—planned around your space and the way you use it.</p>
      </header>
      <section className="section services-page-grid" aria-label="Available services">
        {services.map(service => {
          const isExpanded = expanded === service.title
          return (
            <motion.article className="service-detail-card" key={service.title} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.4 }}>
              <img src={service.image} alt={service.alt} loading="lazy" />
              <div className="service-detail-copy">
                <h2>{service.title}</h2>
                <p>{service.description}</p>
                {isExpanded && <p className="service-benefit">{service.benefit}</p>}
                <div className="service-detail-actions">
                  <button className="service-details-toggle" aria-expanded={isExpanded} onClick={() => setExpanded(isExpanded ? null : service.title)}>
                    {isExpanded ? 'Hide details' : 'View details'} <ChevronDown size={15} aria-hidden="true" />
                  </button>
                  <Link to={`/quote?service=${encodeURIComponent(service.title)}`}>Request quotation <ArrowRight size={15} aria-hidden="true" /></Link>
                </div>
              </div>
            </motion.article>
          )
        })}
      </section>
    </main>
  )
}
