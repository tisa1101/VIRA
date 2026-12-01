import React, { useState } from 'react'
import { Eye, Smile, Sparkles, ArrowRight, Shield, Zap, Award, Star, CheckCircle, ChevronDown, ChevronUp, MapPin, Calendar, Clock, Stethoscope } from 'lucide-react'
import EnterpriseNavbar from '../components/EnterpriseNavbar'
import HeroEnterprise from '../components/HeroEnterprise'
import EcosystemPillars from '../components/EcosystemPillars'
import ClinicRoiCalculator from '../components/ClinicRoiCalculator'
import ClinicalValidationSection from '../components/ClinicalValidationSection'
import EnterpriseFooter from '../components/EnterpriseFooter'
import EnterpriseDemoModal from '../components/EnterpriseDemoModal'
import DemoGuideModal from '../components/DemoGuideModal'

const FAQ_ITEMS = [
  {
    q: 'How does DRGLANCE achieve both ocular and oral screening in one device?',
    a: 'The Glance Pod station utilizes a dual-optical aperture architecture. The upper optical system incorporates an infrared fundus camera with automated pupil tracking for non-mydriatic retinal imaging (diabetic retinopathy, glaucoma, cataract). The lower ergonomic module houses an intraoral multi-spectral illumination wand capturing occlusal arches and mucosal tissue in high resolution. Both captures complete within a unified 12-second contactless workflow.'
  },
  {
    q: 'Does DRGLANCE replace the clinical judgment of an eye specialist or dentist?',
    a: 'No. DRGLANCE is engineered as an autonomous decision support and visual triage system (SaMD Class B). It assists clinicians by pre-screening, highlighting anomalous tissue regions using Grad-CAM attention heatmaps, and generating structured plain-language findings. All diagnostic decisions and restorative procedures remain the authority of licensed healthcare professionals.'
  },
  {
    q: 'Can the platform function offline in remote rural camps or during network drops?',
    a: 'Yes. DRGLANCE features a resilient dual-layer neural architecture. While high-resolution cloud inference runs via our secure HTTPS API, every Glance Pod and frontend client carries an embedded client-side Neural Edge Inference fallback. If Internet connectivity drops, inference executes locally in under 650ms.'
  },
  {
    q: 'How does the automated WhatsApp report delivery work for patients?',
    a: 'When a patient completes a checkup at the Glance Pod, the system generates an interactive mobile report. Patients simply confirm their phone number via the touchscreen, and Glance Engage instantly dispatches their visual summary, composite score, and treatment explanations directly to WhatsApp. Patients never have to download or sign into an app in your waiting room.'
  },
  {
    q: 'How does DRGLANCE ensure patient data privacy and HIPAA compliance?',
    a: 'All biometric images and clinical metadata are encrypted both in transit (TLS 1.3) and at rest (AES-256). DRGLANCE adheres strictly to zero-knowledge architecture, RBAC access controls, and de-identification pipelines conforming to HIPAA Privacy Rules and SOC-2 Type II standards.'
  }
]

export default function LandingPage({ onLaunchPortal, onOpenLogin, onOpenDemoUser }) {
  const [demoModalOpen, setDemoModalOpen] = useState(false)
  const [demoGuideOpen, setDemoGuideOpen] = useState(false)
  const [openFaq, setOpenFaq] = useState(0)

  const handleNavigateSection = (sectionId) => {
    const el = document.getElementById(sectionId)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      width: '100%',
      background: '#090a0f',
      color: '#ffffff',
      fontFamily: "var(--font-body, 'Plus Jakarta Sans', sans-serif)",
      overflowX: 'hidden',
    }}>
      {/* ── 1. Global Sticky Enterprise Header ── */}
      <EnterpriseNavbar
        onLaunchPortal={onLaunchPortal}
        onOpenLogin={onOpenLogin}
        onOpenDemoUser={onOpenDemoUser}
        onOpenDemoGuide={() => setDemoGuideOpen(true)}
        onOpenDemoModal={() => setDemoModalOpen(true)}
        onNavigateSection={handleNavigateSection}
      />

      {/* ── 2. Hero Section with Above-the-Fold Interactive AI Demo Sandbox ── */}
      <HeroEnterprise
        onLaunchPortal={onLaunchPortal}
        onOpenDemoUser={onOpenDemoUser}
        onOpenDemoGuide={() => setDemoGuideOpen(true)}
        onOpenDemoModal={() => setDemoModalOpen(true)}
      />

      {/* ── 3. Continuous Enterprise Credibility Marquee Strip ── */}
      <div style={{
        background: 'rgba(255, 255, 255, 0.02)',
        borderTop: '1px solid rgba(255, 255, 255, 0.06)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
        padding: '0.9rem 0',
        overflow: 'hidden',
        whiteSpace: 'nowrap',
      }}>
        <div style={{
          display: 'inline-flex',
          gap: '3rem',
          fontSize: '0.76rem',
          fontWeight: 700,
          color: '#94a3b8',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          animation: 'marquee 35s linear infinite',
        }}>
          <span>● 98.4% GRAD-CAM INTERPRETABILITY</span>
          <span style={{ color: '#38bdf8' }}>● DUAL OCULAR &amp; ORAL NEURAL ENGINES</span>
          <span>● &lt;650MS INFERENCE LATENCY</span>
          <span style={{ color: '#34d399' }}>● 1.8M+ MULTI-CENTER TRAINING SCANS</span>
          <span>● ZERO-DOWNTIME NEURAL EDGE FALLBACK</span>
          <span style={{ color: '#c084fc' }}>● HIPAA &amp; SOC-2 READY ARCHITECTURE</span>
          <span>● 40+ VALIDATED PATHOLOGIES</span>
          <span style={{ color: '#f59e0b' }}>● 3.2× CASE ACCEPTANCE ACCELERATION</span>
          <span>● 98.4% GRAD-CAM INTERPRETABILITY</span>
          <span style={{ color: '#38bdf8' }}>● DUAL OCULAR &amp; ORAL NEURAL ENGINES</span>
          <span>● &lt;650MS INFERENCE LATENCY</span>
        </div>
      </div>

      {/* ── 4. 4-Pillar Product Ecosystem Showcase (Pod, cOpilot, Engage, Care) ── */}
      <div id="ecosystem-pod">
        <EcosystemPillars
          onLaunchPortal={onLaunchPortal}
          onOpenDemoModal={() => setDemoModalOpen(true)}
        />
      </div>

      {/* ── 5. Clinical Validation & Diagnostic Proof (50/50 Eye & Mouth Balance) ── */}
      <ClinicalValidationSection />

      {/* ── 6. Interactive Clinic ROI & Growth Calculator ── */}
      <ClinicRoiCalculator
        onOpenDemoModal={() => setDemoModalOpen(true)}
      />

      {/* ── 7. Verified Specialist Network Spotlight ── */}
      <section id="specialists-network" style={{
        padding: '5rem 1.75rem',
        background: '#090a0f',
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
      }}>
        <div style={{ maxWidth: '1360px', margin: '0 auto' }}>
          
          <div style={{ textAlign: 'center', maxWidth: '750px', margin: '0 auto 3.5rem' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              padding: '0.35rem 0.85rem',
              borderRadius: '9999px',
              background: 'rgba(56, 189, 248, 0.1)',
              border: '1px solid rgba(56, 189, 248, 0.25)',
              color: '#38bdf8',
              fontSize: '0.72rem',
              fontWeight: 800,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              marginBottom: '0.85rem',
            }}>
              <Stethoscope size={13} />
              <span>CONSULTING SPECIALIST NETWORK</span>
            </div>

            <h2 style={{
              fontFamily: "var(--font-serif, 'Newsreader', serif)",
              fontSize: 'clamp(2.1rem, 3.5vw, 3rem)',
              fontWeight: 400,
              color: '#ffffff',
              lineHeight: 1.2,
              marginBottom: '0.85rem',
            }}>
              Connected with{' '}
              <span style={{ fontStyle: 'italic', color: '#38bdf8' }}>Credentialed Specialists</span>
            </h2>

            <p style={{ fontSize: '0.98rem', color: '#94a3b8', lineHeight: 1.6 }}>
              Every AI screening report directly integrates with board-certified ophthalmologists and dental surgeons for immediate 1-tap tele-consultations.
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '1.75rem',
          }} className="doctors-spotlight-grid">
            {[
              {
                name: 'Dr. Azad Sampada',
                degrees: 'MS (Ophthalmology)',
                specialty: 'Retinal Microvasculature & Glaucoma',
                organ: 'EYE SPECIALIST',
                organColor: '#38bdf8',
                experience: '8 yrs clinical practice',
                rating: '4.9',
                reviews: '34 reviews',
                badge: 'Apex Eye Institute'
              },
              {
                name: 'Dr. Charusila Raval',
                degrees: 'BDS, MDS (Periodontics)',
                specialty: 'Enamel Restoration & Sulcular Biofilm',
                organ: 'DENTAL SPECIALIST',
                organColor: '#34d399',
                experience: '6 yrs clinical practice',
                rating: '4.8',
                reviews: '28 reviews',
                badge: 'SmileCare Advanced'
              },
              {
                name: 'Dr. Ryana Aginambrola',
                degrees: 'BDS, MDS (Oral Pathology)',
                specialty: 'Soft Tissue Dysplasia & Mucosal Screening',
                organ: 'ORAL PATHOLOGIST',
                organColor: '#c084fc',
                experience: '9 yrs clinical practice',
                rating: '4.9',
                reviews: '41 reviews',
                badge: 'National Oral Hospital'
              }
            ].map((doc, idx) => (
              <div key={idx} style={{
                background: 'rgba(18, 20, 28, 0.95)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '22px',
                padding: '2rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'transform 0.2s ease, border-color 0.2s ease',
              }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                    <span style={{
                      fontSize: '0.68rem',
                      fontWeight: 800,
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      padding: '3px 8px',
                      borderRadius: '6px',
                      background: `${doc.organColor}15`,
                      color: doc.organColor,
                      border: `1px solid ${doc.organColor}35`,
                    }}>
                      {doc.organ}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.78rem', fontWeight: 700, color: '#f59e0b' }}>
                      <Star size={13} fill="#f59e0b" color="#f59e0b" />
                      {doc.rating} ({doc.reviews})
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#ffffff', marginBottom: '0.25rem' }}>
                    {doc.name}
                  </h3>
                  <div style={{ fontSize: '0.82rem', color: '#38bdf8', fontWeight: 600, marginBottom: '0.65rem' }}>
                    {doc.degrees}
                  </div>

                  <div style={{ fontSize: '0.82rem', color: '#e2e8f0', marginBottom: '0.35rem' }}>
                    {doc.specialty}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    {doc.experience} · {doc.badge}
                  </div>
                </div>

                <div style={{ marginTop: '1.75rem', paddingTop: '1.25rem', borderTop: '1px solid rgba(255, 255, 255, 0.06)' }}>
                  <button
                    type="button"
                    onClick={onLaunchPortal}
                    style={{
                      width: '100%',
                      padding: '0.65rem',
                      borderRadius: '10px',
                      background: 'rgba(255, 255, 255, 0.04)',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      color: '#ffffff',
                      fontSize: '0.82rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.4rem',
                    }}
                  >
                    <span>Book 15-Min Tele-Consult</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ── 8. Enterprise FAQ Accordion ── */}
      <section style={{
        padding: '5rem 1.75rem',
        background: 'rgba(255, 255, 255, 0.01)',
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
      }}>
        <div style={{ maxWidth: '880px', margin: '0 auto' }}>
          
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h2 style={{
              fontFamily: "var(--font-serif, 'Newsreader', serif)",
              fontSize: 'clamp(2rem, 3.2vw, 2.75rem)',
              fontWeight: 400,
              color: '#ffffff',
              marginBottom: '0.75rem',
            }}>
              Frequently Asked Questions
            </h2>
            <p style={{ fontSize: '0.96rem', color: '#94a3b8' }}>
              Everything clinic directors, clinicians, and researchers need to know about DRGLANCE.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx
              return (
                <div
                  key={idx}
                  style={{
                    borderRadius: '16px',
                    background: 'rgba(18, 20, 28, 0.85)',
                    border: isOpen ? '1px solid rgba(56, 189, 248, 0.4)' : '1px solid rgba(255, 255, 255, 0.08)',
                    overflow: 'hidden',
                    transition: 'border-color 0.2s ease',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    style={{
                      width: '100%',
                      padding: '1.25rem 1.5rem',
                      background: 'none',
                      border: 'none',
                      color: '#ffffff',
                      textAlign: 'left',
                      fontSize: '0.96rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '1rem',
                    }}
                  >
                    <span>{item.q}</span>
                    {isOpen ? <ChevronUp size={18} color="#38bdf8" /> : <ChevronDown size={18} color="#94a3b8" />}
                  </button>

                  {isOpen && (
                    <div style={{
                      padding: '0 1.5rem 1.35rem',
                      fontSize: '0.88rem',
                      color: '#94a3b8',
                      lineHeight: 1.65,
                      borderTop: '1px solid rgba(255, 255, 255, 0.04)',
                      paddingTop: '0.85rem',
                    }}>
                      {item.a}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

        </div>
      </section>

      {/* ── 9. High-Impact Dark Conversion Banner ── */}
      <section style={{
        padding: '5.5rem 1.75rem',
        background: 'radial-gradient(ellipse 70% 60% at 50% 50%, rgba(56, 189, 248, 0.15) 0%, transparent 70%), #06070a',
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        textAlign: 'center',
      }}>
        <div style={{ maxWidth: '820px', margin: '0 auto' }}>
          
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            padding: '0.35rem 0.95rem',
            borderRadius: '9999px',
            background: 'rgba(56, 189, 248, 0.12)',
            border: '1px solid rgba(56, 189, 248, 0.3)',
            color: '#38bdf8',
            fontSize: '0.74rem',
            fontWeight: 800,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            marginBottom: '1.25rem',
          }}>
            <Sparkles size={13} />
            <span>DEPLOY IN YOUR CLINIC THIS QUARTER</span>
          </div>

          <h2 style={{
            fontFamily: "var(--font-serif, 'Newsreader', serif)",
            fontSize: 'clamp(2.4rem, 4vw, 3.4rem)',
            fontWeight: 400,
            color: '#ffffff',
            lineHeight: 1.15,
            marginBottom: '1.25rem',
          }}>
            Ready to upgrade your practice to{' '}
            <span style={{ fontStyle: 'italic', color: '#38bdf8' }}>Autonomous Clinical AI?</span>
          </h2>

          <p style={{ fontSize: '1.05rem', color: '#94a3b8', lineHeight: 1.6, marginBottom: '2.5rem' }}>
            Join leading ophthalmic and dental centers already boosting case acceptance by +38% with contactless 12-second screening.
          </p>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setDemoModalOpen(true)}
              className="oura-btn"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.6rem',
                padding: '0.9rem 2rem',
                borderRadius: '9999px',
                background: 'linear-gradient(135deg, #38bdf8 0%, #34d399 100%)',
                color: '#090a0f',
                fontSize: '0.96rem',
                fontWeight: 800,
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 0 35px rgba(56, 189, 248, 0.4)',
              }}
            >
              <span>Schedule 15-Min Technical Walkthrough</span>
              <ArrowRight size={16} />
            </button>

            <button
              type="button"
              onClick={onLaunchPortal}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.6rem',
                padding: '0.9rem 1.85rem',
                borderRadius: '9999px',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.18)',
                color: '#ffffff',
                fontSize: '0.96rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              <Zap size={16} color="#38bdf8" />
              <span>Launch Clinical Diagnostics Portal</span>
            </button>
          </div>

        </div>
      </section>

      {/* ── 10. Enterprise Compliance Footer ── */}
      <EnterpriseFooter
        onLaunchPortal={onLaunchPortal}
        onOpenDemoModal={() => setDemoModalOpen(true)}
        onNavigateSection={handleNavigateSection}
      />

      {/* ── 11. Modal: Enterprise Demo Walkthrough & User Guide ── */}
      <EnterpriseDemoModal
        isOpen={demoModalOpen}
        onClose={() => setDemoModalOpen(false)}
        onLaunchPortal={onLaunchPortal}
      />
      <DemoGuideModal
        isOpen={demoGuideOpen}
        onClose={() => setDemoGuideOpen(false)}
        theme="dark"
        isAuthenticated={false}
        onStartDemoLogin={onOpenDemoUser}
      />
    </div>
  )
}
