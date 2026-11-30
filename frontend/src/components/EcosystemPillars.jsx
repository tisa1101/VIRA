import React, { useState } from 'react'
import { Eye, Smile, Sparkles, ArrowRight, Shield, Zap, Layers, Cpu, Smartphone, FileText, CheckCircle2, ChevronRight } from 'lucide-react'

const PILLARS = [
  {
    id: 'pod',
    category: 'HARDWARE STATION',
    name: 'Glance Pod v1',
    subtitle: 'The autonomous contactless kiosk for eyes & oral arches',
    badge: 'CDSCO & CE COMPLIANT PATHWAY',
    badgeColor: '#38bdf8',
    summary: 'A 100% self-service clinical station engineered for waiting rooms, optical retail, dental chains, and corporate wellness centers. Scans both the retina and intraoral arch in 12 seconds flat without requiring a licensed operator.',
    kpis: [
      { label: 'Scan Duration', value: '12s', desc: 'Dual-organ capture' },
      { label: 'Operator Needed', value: 'Zero', desc: '100% self-guided AI' },
      { label: 'Offline Compute', value: 'Edge AI', desc: 'Fully operational offline' }
    ],
    features: [
      'Dual-spectrum optical fundus camera with auto-focus pupil tracking',
      'Contactless intraoral illumination wand with 64MP micro-telemetry',
      'Interactive 21.5" anti-microbial medical-grade touchscreen',
      'Automated multi-language voice and visual patient guidance (12+ languages)'
    ],
    color: '#38bdf8'
  },
  {
    id: 'copilot',
    category: 'CLINICAL AI SUITE',
    name: 'Glance cOpilot',
    subtitle: 'Layer-by-layer diagnostic intelligence for doctors',
    badge: 'DEEP CONVOLUTIONAL VISION',
    badgeColor: '#34d399',
    summary: 'An AI clinical co-pilot built specifically for ophthalmologists, optometrists, and dentists. Automatically demarcates optic cup-to-disc margins, retinal microvascular leaks, enamel demineralization, and periodontal bone-density pockets.',
    kpis: [
      { label: 'Sensitivity', value: '98.4%', desc: 'Caries & Retinopathy' },
      { label: 'Conditions', value: '40+', desc: 'Ocular & Oral verified' },
      { label: 'Grad-CAM', value: '100%', desc: 'Zero black-box logic' }
    ],
    features: [
      'OcularAI: Automated cup-to-disc excavation & retinal microaneurysm mapping',
      'OralAI: ICDAS-calibrated enamel lesion depth & subgingival calculus detection',
      'ProgressionAI: Simulates 6–18 month disease progression if left untreated',
      'One-click insurance ICD-10 and CDT pre-authorization coding export'
    ],
    color: '#34d399'
  },
  {
    id: 'engage',
    category: 'PRACTICE OS',
    name: 'Glance Engage OS',
    subtitle: 'Practice management rebuilt around visual clinical AI',
    badge: '3.2× CASE ACCEPTANCE',
    badgeColor: '#c084fc',
    summary: 'Eliminates patient skepticism by converting raw clinical scans into clear, color-coded diagnostic reports delivered immediately to the patient’s phone via WhatsApp. Documented to boost treatment case acceptance by +38% across practices.',
    kpis: [
      { label: 'Case Acceptance', value: '+38%', desc: 'Documented clinic lift' },
      { label: 'Report Open Rate', value: '96%', desc: 'Direct WhatsApp delivery' },
      { label: 'Chair Time Saved', value: '20m', desc: 'Per clinical exam' }
    ],
    features: [
      'Automated WhatsApp and SMS report delivery with zero app download required',
      'Visual treatment quotes that show patients exactly what needs restoration',
      'Centralized cloud EHR with DICOM & intraoral photo repository',
      'Automated conditional recall scheduler (e.g. recall in 6 weeks for white spots)'
    ],
    color: '#c084fc'
  },
  {
    id: 'care',
    category: 'PATIENT SUPER-APP',
    name: 'Glance Care',
    subtitle: 'Daily ocular moisture & oral biofilm biometrics in their pocket',
    badge: 'B2C COMPANION PORTAL',
    badgeColor: '#f59e0b',
    summary: 'Co-branded to your clinic, Glance Care gives patients their personal Composite Health Score (0–100, Grade A–F), personalized circadian diet tips, habit streak trackers, and 1-tap booking for 15-minute tele-triage video consults.',
    kpis: [
      { label: 'Patient Retention', value: '84%', desc: '6-month active recall' },
      { label: 'Daily Streaks', value: '4.8★', desc: 'App store user rating' },
      { label: 'Tele-Triage', value: '1-Tap', desc: 'Direct doctor video call' }
    ],
    features: [
      'Instant Composite Health Score combining tear film stability & enamel integrity',
      '20-20-20 screen pause reminders & circadian tear-film replenishment alerts',
      'Verified specialist network with ratings, reviews, and 15-minute slot selector',
      'Encrypted digital health passport keeping lifetime scans securely accessible'
    ],
    color: '#f59e0b'
  }
]

export default function EcosystemPillars({ onLaunchPortal, onOpenDemoModal }) {
  const [activeTab, setActiveTab] = useState('pod')

  const activePillar = PILLARS.find(p => p.id === activeTab) || PILLARS[0]

  return (
    <section id="ecosystem" style={{
      padding: '5rem 1.75rem',
      background: '#090a0f',
      borderTop: '1px solid rgba(255, 255, 255, 0.08)',
      position: 'relative',
    }}>
      <div style={{ maxWidth: '1360px', margin: '0 auto' }}>
        
        {/* Section Header */}
        <div style={{ textAlign: 'center', maxWidth: '780px', margin: '0 auto 3.5rem' }}>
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
            <Layers size={13} />
            <span>THE CONNECTED MEDICAL AI STACK</span>
          </div>

          <h2 style={{
            fontFamily: "var(--font-serif, 'Newsreader', serif)",
            fontSize: 'clamp(2.2rem, 3.8vw, 3.2rem)',
            fontWeight: 400,
            color: '#ffffff',
            lineHeight: 1.18,
            marginBottom: '1rem',
          }}>
            One Unified Architecture.{' '}
            <span style={{ fontStyle: 'italic', color: '#38bdf8' }}>Four Interlocking Pillars.</span>
          </h2>

          <p style={{ fontSize: '1rem', color: '#94a3b8', lineHeight: 1.6 }}>
            Hardware, clinical AI, practice OS, and consumer care working as a synchronized closed loop across ophthalmology and dentistry.
          </p>
        </div>

        {/* Pillar Switcher Navigation Bar */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '0.75rem',
          marginBottom: '2.5rem',
        }} className="pillar-tabs-grid">
          {PILLARS.map(p => {
            const active = p.id === activeTab
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setActiveTab(p.id)}
                style={{
                  padding: '1.1rem 1.25rem',
                  borderRadius: '18px',
                  border: active
                    ? `1.5px solid ${p.color}`
                    : '1px solid rgba(255, 255, 255, 0.08)',
                  background: active
                    ? 'rgba(255, 255, 255, 0.06)'
                    : 'rgba(255, 255, 255, 0.02)',
                  textAlign: 'left',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  boxShadow: active ? `0 10px 30px ${p.color}25` : 'none',
                }}
              >
                <div style={{ fontSize: '0.68rem', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: p.color, marginBottom: '0.3rem' }}>
                  {p.category}
                </div>
                <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#ffffff' }}>
                  {p.name}
                </div>
              </button>
            )
          })}
        </div>

        {/* Active Pillar Full Showcase Card */}
        <div style={{
          background: 'rgba(18, 20, 28, 0.95)',
          border: `1px solid ${activePillar.color}35`,
          borderRadius: '28px',
          padding: '2.5rem 3rem',
          boxShadow: `0 20px 60px rgba(0, 0, 0, 0.7), 0 0 40px ${activePillar.color}15`,
          backdropFilter: 'blur(30px)',
          display: 'grid',
          gridTemplateColumns: '1.2fr 1fr',
          gap: '3rem',
          alignItems: 'center',
        }} className="pillar-detail-grid">
          
          {/* Left: Deep Feature Narrative */}
          <div>
            <div style={{
              display: 'inline-block',
              padding: '0.35rem 0.85rem',
              borderRadius: '9999px',
              background: `${activePillar.badgeColor}15`,
              border: `1px solid ${activePillar.badgeColor}40`,
              color: activePillar.badgeColor,
              fontSize: '0.72rem',
              fontWeight: 800,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              marginBottom: '1rem',
            }}>
              {activePillar.badge}
            </div>

            <h3 style={{
              fontFamily: "var(--font-serif, 'Newsreader', serif)",
              fontSize: '2.4rem',
              fontWeight: 400,
              color: '#ffffff',
              lineHeight: 1.2,
              marginBottom: '0.6rem',
            }}>
              {activePillar.name}
            </h3>

            <div style={{ fontSize: '1.05rem', color: activePillar.color, fontWeight: 600, marginBottom: '1.25rem' }}>
              {activePillar.subtitle}
            </div>

            <p style={{ fontSize: '0.96rem', color: '#94a3b8', lineHeight: 1.65, marginBottom: '2rem' }}>
              {activePillar.summary}
            </p>

            {/* Checklist */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2.25rem' }}>
              {activePillar.features.map((feat, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                  <CheckCircle2 size={16} color={activePillar.color} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span style={{ fontSize: '0.9rem', color: '#e2e8f0', lineHeight: 1.45 }}>{feat}</span>
                </div>
              ))}
            </div>

            {/* CTAs */}
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={onOpenDemoModal}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.75rem 1.5rem',
                  borderRadius: '9999px',
                  background: activePillar.color,
                  color: '#090a0f',
                  fontSize: '0.88rem',
                  fontWeight: 800,
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                <span>Request {activePillar.name} Specs</span>
                <ArrowRight size={15} />
              </button>

              <button
                type="button"
                onClick={onLaunchPortal}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.75rem 1.4rem',
                  borderRadius: '9999px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  color: '#ffffff',
                  fontSize: '0.88rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <span>Live Interactive Demo</span>
                <ChevronRight size={15} />
              </button>
            </div>
          </div>

          {/* Right: Key Performance Metrics Panel */}
          <div style={{
            background: 'rgba(9, 10, 15, 0.75)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '22px',
            padding: '2rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.5rem',
          }}>
            <div style={{
              fontSize: '0.75rem',
              fontWeight: 800,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: '#94a3b8',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              paddingBottom: '0.75rem',
            }}>
              VERIFIED CLINICAL &amp; OPERATIONAL OUTCOMES
            </div>

            {activePillar.kpis.map((kpi, idx) => (
              <div key={idx} style={{
                padding: '1.25rem',
                borderRadius: '16px',
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
              }}>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: activePillar.color, fontFamily: "var(--font-mono, monospace)" }}>
                  {kpi.value}
                </div>
                <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#ffffff', marginTop: '2px' }}>
                  {kpi.label}
                </div>
                <div style={{ fontSize: '0.76rem', color: '#94a3b8', marginTop: '2px' }}>
                  {kpi.desc}
                </div>
              </div>
            ))}
          </div>

        </div>

      </div>
    </section>
  )
}
