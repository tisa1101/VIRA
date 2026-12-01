import React, { useState } from 'react'
import { Eye, Smile, Sparkles, ArrowRight, Shield, Zap, Activity, CheckCircle, Info, ChevronRight, Play, UserCheck, BookOpen } from 'lucide-react'

// Curated high-fidelity dual-organ clinical cases for the live above-the-fold interactive sandbox
const DEMO_CASES = [
  {
    id: 'diabetic-retinopathy',
    category: 'ocular',
    organ: 'EYE · RETINA',
    title: 'Diabetic Retinopathy',
    tag: 'Stage 2 Moderate NPDR',
    confidence: '97.4%',
    severity: 'Moderate Concern',
    severityColor: '#f59e0b',
    heatmapLayer: 'conv2d_deep_features.18',
    image: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=700&q=80',
    clinicalDescription: 'Multiple microaneurysms detected in the macula perifoveal capillary bed, accompanied by distinct hard exudate clusters along the superior temporal vascular arcade.',
    recommendation: 'Priority referral for dilated stereoscopic fundus examination and OCT macula scan within 14 business days.',
    boxCoords: { top: '32%', left: '38%', width: '34%', height: '38%' },
    heatmapGradient: 'radial-gradient(circle at 55% 50%, rgba(239, 68, 68, 0.7) 0%, rgba(245, 158, 11, 0.5) 30%, rgba(56, 189, 248, 0.2) 60%, transparent 80%)'
  },
  {
    id: 'glaucoma-optic-disc',
    category: 'ocular',
    organ: 'EYE · OPTIC NERVE',
    title: 'Glaucoma & Cup-to-Disc',
    tag: 'Vertical C:D Ratio 0.72',
    confidence: '96.8%',
    severity: 'High Priority',
    severityColor: '#ef4444',
    heatmapLayer: 'conv2d_optic_nerve.14',
    image: 'https://images.unsplash.com/photo-1508873696983-2df5293cb32f?auto=format&fit=crop&w=700&q=80',
    clinicalDescription: 'Neuroretinal rim thinning localized to the inferior temporal quadrant. Vertical cup-to-disc ratio measures 0.72 (asymmetric excavation threshold exceeded).',
    recommendation: 'Immediate intraocular tonometry and Humphrey visual field 24-2 perimetry to quantify nerve fiber layer loss.',
    boxCoords: { top: '28%', left: '30%', width: '40%', height: '44%' },
    heatmapGradient: 'radial-gradient(circle at 48% 46%, rgba(239, 68, 68, 0.75) 0%, rgba(168, 85, 247, 0.5) 35%, rgba(56, 189, 248, 0.18) 65%, transparent 85%)'
  },
  {
    id: 'pit-fissure-caries',
    category: 'oral',
    organ: 'MOUTH · ENAMEL',
    title: 'Pit & Fissure Caries',
    tag: 'ICDAS Grade 3 Enamel Breakdown',
    confidence: '98.1%',
    severity: 'Moderate Concern',
    severityColor: '#f59e0b',
    heatmapLayer: 'conv2d_enamel_morph.16',
    image: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=700&q=80',
    clinicalDescription: 'Sub-surface localized demineralization with distinct enamel micro-cavitation along the central groove of mandibular first molar (#46). Dentin engagement initiated.',
    recommendation: 'Conservative micro-invasive biomimetic composite restoration or therapeutic fluoride varnish sealing to halt progression.',
    boxCoords: { top: '35%', left: '35%', width: '32%', height: '32%' },
    heatmapGradient: 'radial-gradient(circle at 50% 50%, rgba(245, 158, 11, 0.75) 0%, rgba(239, 68, 68, 0.45) 35%, rgba(52, 211, 153, 0.2) 65%, transparent 85%)'
  },
  {
    id: 'gingival-inflammation',
    category: 'oral',
    organ: 'MOUTH · PERIODONTAL',
    title: 'Gingival Sulcus Breakdown',
    tag: 'Marginal Erythema & Sulcular Biofilm',
    confidence: '95.9%',
    severity: 'Early Warning',
    severityColor: '#38bdf8',
    heatmapLayer: 'conv2d_gingiva_sulcus.12',
    image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=700&q=80',
    clinicalDescription: 'Localized hyperemic edema and loss of stippling along the free gingival margin. High-density bacterial biofilm accumulation detected at interdental papillae.',
    recommendation: 'Ultrasonic supra-gingival prophylaxis and chlorhexidine therapeutic rinse regimen to restore epithelial attachment.',
    boxCoords: { top: '42%', left: '26%', width: '50%', height: '36%' },
    heatmapGradient: 'radial-gradient(circle at 52% 60%, rgba(56, 189, 248, 0.7) 0%, rgba(52, 211, 153, 0.45) 40%, rgba(139, 92, 246, 0.15) 70%, transparent 85%)'
  }
]

export default function HeroEnterprise({ onLaunchPortal, onOpenDemoUser, onOpenDemoGuide, onOpenDemoModal }) {
  const [activeCaseId, setActiveCaseId] = useState(DEMO_CASES[0].id)
  const [viewMode, setViewMode] = useState('heatmap') // 'heatmap' | 'original' | 'bounding'

  const currentCase = DEMO_CASES.find(c => c.id === activeCaseId) || DEMO_CASES[0]

  return (
    <section id="hero" style={{
      position: 'relative',
      padding: '4.5rem 1.75rem 5rem',
      background: 'radial-gradient(ellipse 70% 50% at 50% 0%, rgba(56, 189, 248, 0.12) 0%, transparent 70%), #090a0f',
      overflow: 'hidden',
    }}>
      {/* Background Grid Accent */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.02) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
        pointerEvents: 'none',
      }} />

      <div style={{
        maxWidth: '1360px',
        margin: '0 auto',
        display: 'grid',
        gridTemplateColumns: 'minmax(340px, 1.05fr) minmax(360px, 1.15fr)',
        gap: '3.5rem',
        alignItems: 'center',
        position: 'relative',
        zIndex: 1,
      }} className="hero-grid-layout">
        
        {/* ── Left Column: Value Proposition & High-Conviction Copy ── */}
        <div>
          {/* Regulatory & Feature Pill */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.55rem',
            padding: '0.4rem 0.95rem',
            borderRadius: '9999px',
            background: 'rgba(56, 189, 248, 0.1)',
            border: '1px solid rgba(56, 189, 248, 0.3)',
            color: '#38bdf8',
            fontSize: '0.74rem',
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            marginBottom: '1.25rem',
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#34d399', boxShadow: '0 0 8px #34d399' }} />
            <span>DUAL-ENGINE CLINICAL AI · RETINA &amp; ORAL TISSUE · ISO 13485 &amp; HIPAA</span>
          </div>

          {/* Main H1 Headline */}
          <h1 style={{
            fontFamily: "var(--font-serif, 'Newsreader', serif)",
            fontSize: 'clamp(2.6rem, 4.4vw, 3.8rem)',
            fontWeight: 400,
            lineHeight: 1.12,
            letterSpacing: '-0.025em',
            color: '#ffffff',
            marginBottom: '1.35rem',
          }}>
            Clinical AI for Eyes &amp; Teeth.{' '}
            <span style={{
              fontStyle: 'italic',
              background: 'linear-gradient(135deg, #38bdf8 0%, #34d399 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              At a single glance.
            </span>
          </h1>

          {/* Subheadline (50/50 Equal Weight) */}
          <p style={{
            fontSize: '1.05rem',
            lineHeight: 1.65,
            color: '#94a3b8',
            marginBottom: '2.25rem',
            maxWidth: '560px',
            fontWeight: 400,
          }}>
            The first autonomous diagnostic platform uniting <strong style={{ color: '#ffffff', fontWeight: 600 }}>retinal microvasculature</strong> and <strong style={{ color: '#ffffff', fontWeight: 600 }}>oral biofilm tissue</strong>. Detect 40+ ocular and oral pathologies in under 12 seconds with explainable Grad-CAM heatmaps.
          </p>

          {/* Dual CTAs */}
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '2.5rem' }}>
            <button
              type="button"
              onClick={onOpenDemoModal}
              className="oura-btn"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.65rem',
                padding: '0.85rem 1.75rem',
                borderRadius: '9999px',
                background: 'linear-gradient(135deg, #38bdf8 0%, #34d399 100%)',
                color: '#090a0f',
                fontSize: '0.94rem',
                fontWeight: 800,
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 0 30px rgba(56, 189, 248, 0.35)',
              }}
            >
              <span>Deploy in Your Clinic</span>
              <ArrowRight size={16} />
            </button>

            <button
              type="button"
              onClick={onLaunchPortal}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.65rem',
                padding: '0.85rem 1.65rem',
                borderRadius: '9999px',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                color: '#ffffff',
                fontSize: '0.94rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
              className="oura-btn-secondary"
            >
              <Zap size={16} color="#38bdf8" />
              <span>Launch Clinical Portal</span>
            </button>

            <a
              href="#demo"
              onClick={(e) => {
                e.preventDefault()
                if (onOpenDemoUser) onOpenDemoUser()
                else if (onLaunchPortal) onLaunchPortal()
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.55rem',
                padding: '0.85rem 1.55rem',
                borderRadius: '9999px',
                background: 'linear-gradient(135deg, #f28a35 0%, #e97a26 100%)',
                color: '#ffffff',
                fontSize: '0.92rem',
                fontWeight: 800,
                textDecoration: 'none',
                boxShadow: '0 8px 24px rgba(233, 122, 38, 0.35)',
                cursor: 'pointer',
              }}
            >
              <UserCheck size={16} />
              <span>Demo Clinic User</span>
            </a>

            {onOpenDemoGuide && (
              <button
                type="button"
                onClick={onOpenDemoGuide}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  padding: '0.7rem 1.15rem',
                  borderRadius: '9999px',
                  background: 'rgba(233, 122, 38, 0.12)',
                  border: '1px solid rgba(251, 146, 60, 0.35)',
                  color: '#fdba74',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <BookOpen size={15} />
                <span>How to Use (Demo Guide)</span>
              </button>
            )}
          </div>

          {/* Quick Metrics Ticker */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '1.25rem',
            paddingTop: '1.5rem',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          }}>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#38bdf8', fontFamily: "var(--font-mono, monospace)" }}>
                &lt;650ms
              </div>
              <div style={{ fontSize: '0.74rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: '2px' }}>
                Neural Inference
              </div>
            </div>

            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#34d399', fontFamily: "var(--font-mono, monospace)" }}>
                40+
              </div>
              <div style={{ fontSize: '0.74rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: '2px' }}>
                Eye &amp; Oral Pathologies
              </div>
            </div>

            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#c084fc', fontFamily: "var(--font-mono, monospace)" }}>
                98.4%
              </div>
              <div style={{ fontSize: '0.74rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: '2px' }}>
                Grad-CAM Agreement
              </div>
            </div>
          </div>
        </div>

        {/* ── Right Column: Above-The-Fold Interactive AI Demo Viewer (scanO Winning Pattern) ── */}
        <div style={{
          background: 'rgba(18, 20, 28, 0.95)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          borderRadius: '24px',
          padding: '1.75rem',
          boxShadow: '0 25px 70px rgba(0, 0, 0, 0.75)',
          backdropFilter: 'blur(30px)',
          position: 'relative',
        }}>
          {/* Demo Sandbox Top Bar */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '1rem',
            borderBottom: '1px solid rgba(255, 255, 255, 0.07)',
            paddingBottom: '0.85rem',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.72rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#38bdf8', fontWeight: 800 }}>
                INTERACTIVE AI LAB · TAP A CONDITION
              </span>
            </div>
            <div style={{
              fontSize: '0.68rem',
              padding: '3px 8px',
              borderRadius: '9999px',
              background: 'rgba(52, 211, 153, 0.12)',
              border: '1px solid rgba(52, 211, 153, 0.3)',
              color: '#34d399',
              fontWeight: 700,
            }}>
              LIVE NEURAL FEED
            </div>
          </div>

          {/* Condition Switcher Pills (Balanced 2 Eye + 2 Oral) */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '0.45rem',
            marginBottom: '1rem',
          }}>
            {DEMO_CASES.map((item) => {
              const active = item.id === activeCaseId
              const isEye = item.category === 'ocular'
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveCaseId(item.id)}
                  style={{
                    padding: '0.55rem 0.75rem',
                    borderRadius: '12px',
                    border: active
                      ? (isEye ? '1.5px solid #38bdf8' : '1.5px solid #34d399')
                      : '1px solid rgba(255, 255, 255, 0.08)',
                    background: active
                      ? (isEye ? 'rgba(56, 189, 248, 0.16)' : 'rgba(52, 211, 153, 0.16)')
                      : 'rgba(255, 255, 255, 0.03)',
                    color: active ? '#ffffff' : '#94a3b8',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: isEye ? '#38bdf8' : '#34d399' }}>
                    {item.organ}
                  </div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#ffffff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {item.title}
                  </div>
                </button>
              )
            })}
          </div>

          {/* Live Viewport with Image, Bounding Box, and Heatmap Overlay */}
          <div style={{
            position: 'relative',
            height: '240px',
            borderRadius: '16px',
            overflow: 'hidden',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            background: '#090a0f',
            marginBottom: '1rem',
          }}>
            {/* Base Image */}
            <img 
              src={currentCase.image}
              alt={currentCase.title}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                filter: viewMode === 'heatmap' ? 'brightness(0.75) contrast(1.15)' : 'none',
              }}
            />

            {/* Grad-CAM Heatmap Layer */}
            {viewMode === 'heatmap' && (
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: currentCase.heatmapGradient,
                mixBlendMode: 'screen',
                pointerEvents: 'none',
              }} />
            )}

            {/* Bounding Box Indicator */}
            {(viewMode === 'bounding' || viewMode === 'heatmap') && (
              <div style={{
                position: 'absolute',
                top: currentCase.boxCoords.top,
                left: currentCase.boxCoords.left,
                width: currentCase.boxCoords.width,
                height: currentCase.boxCoords.height,
                border: '2px solid #eab308',
                borderRadius: '8px',
                boxShadow: '0 0 16px rgba(234, 179, 8, 0.5)',
                pointerEvents: 'none',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'flex-start',
              }}>
                <span style={{
                  background: '#eab308',
                  color: '#090a0f',
                  fontSize: '0.62rem',
                  fontWeight: 800,
                  padding: '2px 6px',
                  borderRadius: '4px',
                  margin: '-10px 0 0 -2px',
                }}>
                  {currentCase.tag} · {currentCase.confidence}
                </span>
              </div>
            )}

            {/* Top Telemetry Overlay */}
            <div style={{
              position: 'absolute',
              top: '10px',
              left: '10px',
              padding: '4px 10px',
              borderRadius: '9999px',
              background: 'rgba(9, 10, 15, 0.85)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              fontSize: '0.68rem',
              fontWeight: 700,
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
            }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: currentCase.severityColor }} />
              <span>{currentCase.organ}</span>
              <span style={{ color: '#94a3b8' }}>·</span>
              <span style={{ color: '#38bdf8' }}>{currentCase.confidence} CONFIDENCE</span>
            </div>

            {/* View Mode Switcher Toggle */}
            <div style={{
              position: 'absolute',
              bottom: '10px',
              right: '10px',
              display: 'flex',
              background: 'rgba(9, 10, 15, 0.88)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '9999px',
              padding: '2px',
            }}>
              {[
                { id: 'heatmap', label: 'Grad-CAM' },
                { id: 'bounding', label: 'B-Box' },
                { id: 'original', label: 'Original' },
              ].map(mode => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setViewMode(mode.id)}
                  style={{
                    padding: '3px 9px',
                    borderRadius: '9999px',
                    border: 'none',
                    fontSize: '0.66rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    background: viewMode === mode.id ? '#ffffff' : 'transparent',
                    color: viewMode === mode.id ? '#090a0f' : '#94a3b8',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>

          {/* Clinical Findings & Synthesis Card */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.02)',
            border: '1px solid rgba(255, 255, 255, 0.06)',
            borderRadius: '14px',
            padding: '1rem',
            marginBottom: '1rem',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#ffffff' }}>
                {currentCase.title}
              </span>
              <span style={{
                fontSize: '0.68rem',
                fontWeight: 700,
                color: currentCase.severityColor,
                padding: '2px 8px',
                borderRadius: '6px',
                background: 'rgba(255, 255, 255, 0.05)',
              }}>
                {currentCase.severity}
              </span>
            </div>

            <p style={{ fontSize: '0.76rem', color: '#94a3b8', lineHeight: 1.5, margin: 0 }}>
              {currentCase.clinicalDescription}
            </p>
          </div>

          {/* Bottom Action Footer */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.72rem', color: '#64748b' }}>
              Model: <code style={{ color: '#38bdf8' }}>{currentCase.heatmapLayer}</code>
            </span>

            <button
              type="button"
              onClick={onLaunchPortal}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#38bdf8',
                fontSize: '0.78rem',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: '0.3rem',
                cursor: 'pointer',
              }}
            >
              <span>Test with Your Own Scan</span>
              <ArrowRight size={13} />
            </button>
          </div>
        </div>

      </div>
    </section>
  )
}
