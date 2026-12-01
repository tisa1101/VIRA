import React, { useState } from 'react'
import {
  X,
  BookOpen,
  UserCheck,
  Camera,
  Eye,
  Stethoscope,
  Bell,
  MapPin,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Activity,
  ShieldCheck
} from 'lucide-react'

const DEMO_STEPS = [
  {
    step: '01',
    tab: 'dashboard',
    title: 'Quick Entry & Readiness Radar',
    badge: 'Start Here',
    color: '#e97a26',
    softBg: '#fff3e8',
    Icon: UserCheck,
    summary: 'Enter any Patient Name in the Demo User tab on Sign Up/Sign In — no email, phone, or password required.',
    howTo: [
      'Click "Demo User" in the Sign Up screen or "Demo Clinic User" on the corporate header.',
      'Type any patient name (e.g., Maya Patel) and click "Enter Demo Clinic".',
      'Review daily readiness score, bio-nourishment tips, and Health Clinic Hub cards.'
    ]
  },
  {
    step: '02',
    tab: 'scan',
    title: '4-Step AI Eye & Oral Scan',
    badge: 'Core AI Engine',
    color: '#0284c7',
    softBg: '#e0f2fe',
    Icon: Camera,
    summary: 'Screen for ocular or oral conditions using neural vision models and Grad-CAM heatmaps.',
    howTo: [
      'Choose Eye Scan (Cataract, Conjunctivitis, Dry Eye) or Oral Scan (Gingivitis, Caries, Ulcers).',
      'Complete the quick Pre-Screening Intake questions tailored to your selected track.',
      'Capture with webcam or upload a clear photo, then click "Run Neural Inference" for instant Grad-CAM results.'
    ]
  },
  {
    step: '03',
    tab: 'vision-tests',
    title: '9-Phase Clinical Vision Suite',
    badge: 'Optics & Rx',
    color: '#7c3aed',
    softBg: '#ede9fe',
    Icon: Eye,
    summary: 'Measure visual acuity and receive an estimated spectacle prescription (SPH / CYL / Axis).',
    howTo: [
      'Open "Vision Tests Suite" from the sidebar or Health Clinic Hub.',
      'Follow the timed Landolt C acuity steps (OS & OD), Duochrome red/green balance, and Rabkin color plates.',
      'Click "Finish & Generate Report" to inspect your full optical refraction estimate and save it to history.'
    ]
  },
  {
    step: '04',
    tab: 'symptom-checker',
    title: 'Smart Symptom Radar & Triage',
    badge: 'Risk Check',
    color: '#16a34a',
    softBg: '#dcfce7',
    Icon: Stethoscope,
    summary: 'Correlate self-reported eye or mouth symptoms into Normal, Needs Attention, or Urgent triage tiers.',
    howTo: [
      'Switch between Eye Symptoms and Mouth Symptoms at the top of Symptom Radar.',
      'Select any active symptom chips (e.g., Blurred Vision, Gingival Bleeding, Photophobia).',
      'Review the highlighted triage card and differential pathology probability matches.'
    ]
  },
  {
    step: '05',
    tab: 'reminders',
    title: 'Care Reminders & Progress Ring',
    badge: 'Daily Habits',
    color: '#d97706',
    softBg: '#fef3c7',
    Icon: Bell,
    summary: 'Stay consistent with hydration, 20-20-20 eye breaks, and oral hygiene goals.',
    howTo: [
      'Click any timeline circle on Care Reminders to mark a daily habit done and update your weekly progress ring.',
      'Use "Add New Reminder" with a custom title, time, and category to schedule new habits.',
      'View the bottom-dock or sidebar "Scan History" anytime to audit past scans and vision exams.'
    ]
  },
  {
    step: '06',
    tab: 'appointments',
    title: 'Verified Clinics & AI Clinical Advisor',
    badge: 'Specialists',
    color: '#e11d48',
    softBg: '#ffe4e6',
    Icon: MapPin,
    summary: 'Browse ophthalmologists, dentists, and optical shops on the interactive map or ask the AI assistant.',
    howTo: [
      'Filter Verified Clinics by Dental (BDS/MDS), Ophthalmology (MS), or Optical & Lens Shops.',
      'Click "Book Video Call" on any clinic card to schedule a simulated tele-consult slot.',
      'Tap the floating orange sparkle button at bottom-right anytime to chat with Dr. Glance AI Advisor.'
    ]
  }
]

export default function DemoGuideModal({
  isOpen,
  onClose,
  theme = 'warm',
  isAuthenticated = false,
  onNavigateTab,
  onStartDemoLogin
}) {
  const [activeIndex, setActiveIndex] = useState(0)

  if (!isOpen) return null

  const isDark = theme === 'dark'
  const current = DEMO_STEPS[activeIndex]
  const StepIcon = current.Icon

  const surfaceBg = isDark ? '#0f172a' : '#ffffff'
  const secondaryBg = isDark ? 'rgba(255, 255, 255, 0.04)' : '#fdf8f3'
  const borderCol = isDark ? 'rgba(255, 255, 255, 0.12)' : '#f0e2d2'
  const headingCol = isDark ? '#f8fafc' : '#1c1917'
  const mutedCol = isDark ? '#94a3b8' : '#78716c'
  const bodyCol = isDark ? '#cbd5e1' : '#44403c'

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 10000,
        background: isDark ? 'rgba(5, 8, 16, 0.84)' : 'rgba(28, 25, 23, 0.48)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.25rem'
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '860px',
          maxHeight: '90vh',
          overflowY: 'auto',
          background: surfaceBg,
          border: `1px solid ${borderCol}`,
          borderRadius: '26px',
          boxShadow: isDark
            ? '0 28px 80px rgba(0, 0, 0, 0.8)'
            : '0 28px 80px rgba(145, 92, 48, 0.22)',
          padding: '1.75rem 2rem',
          fontFamily: "var(--font-body, 'Plus Jakarta Sans', sans-serif)",
          color: headingCol
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '1rem',
            paddingBottom: '1.15rem',
            borderBottom: `1px solid ${borderCol}`,
            marginBottom: '1.35rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: '14px',
                background: isDark ? 'rgba(56, 189, 248, 0.14)' : '#fff3e8',
                border: `1px solid ${isDark ? 'rgba(56, 189, 248, 0.3)' : '#f7dec4'}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <BookOpen size={22} color={isDark ? '#38bdf8' : '#e97a26'} />
            </div>
            <div>
              <div
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  color: isDark ? '#38bdf8' : '#e97a26'
                }}
              >
                DR.GLANCE INTERACTIVE WALKTHROUGH
              </div>
              <h2 style={{ margin: '0.15rem 0 0', fontSize: '1.45rem', fontWeight: 800, color: headingCol }}>
                Demo Clinic User Guide (How to Use)
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Demo Guide"
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              background: secondaryBg,
              border: `1px solid ${borderCol}`,
              color: mutedCol,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Layout: Step Selector Grid + Active Step Detail */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(240px, 0.95fr) minmax(0, 1.35fr)',
            gap: '1.35rem',
            alignItems: 'start'
          }}
        >
          {/* Left Step Selector */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            {DEMO_STEPS.map((item, idx) => {
              const IconComp = item.Icon
              const active = idx === activeIndex
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  style={{
                    textAlign: 'left',
                    padding: '0.78rem 0.95rem',
                    borderRadius: '16px',
                    border: active
                      ? `1.5px solid ${isDark ? '#38bdf8' : '#e97a26'}`
                      : `1px solid ${borderCol}`,
                    background: active
                      ? (isDark ? 'rgba(56, 189, 248, 0.12)' : '#fff3e8')
                      : secondaryBg,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    transition: 'all 0.18s ease'
                  }}
                >
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: '10px',
                      background: isDark ? `${item.color}26` : item.softBg,
                      color: item.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    <IconComp size={17} />
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: '0.68rem', fontWeight: 700, color: active ? (isDark ? '#38bdf8' : '#e97a26') : mutedCol }}>
                      STEP {item.step} · {item.badge}
                    </div>
                    <div
                      style={{
                        fontSize: '0.86rem',
                        fontWeight: 700,
                        color: headingCol,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}
                    >
                      {item.title}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>

          {/* Right Detail Panel */}
          <div
            style={{
              background: secondaryBg,
              border: `1px solid ${borderCol}`,
              borderRadius: '20px',
              padding: '1.45rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.9rem', gap: '0.75rem', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: '12px',
                    background: isDark ? `${current.color}26` : current.softBg,
                    color: current.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <StepIcon size={22} />
                </div>
                <div>
                  <span style={{ fontSize: '0.72rem', fontWeight: 800, color: current.color, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    Step {current.step} · {current.badge}
                  </span>
                  <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: headingCol }}>
                    {current.title}
                  </h3>
                </div>
              </div>
            </div>

            <p style={{ margin: '0 0 1.1rem', fontSize: '0.88rem', lineHeight: 1.55, color: bodyCol }}>
              {current.summary}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1.35rem' }}>
              {current.howTo.map((line, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.65rem',
                    padding: '0.7rem 0.9rem',
                    borderRadius: '12px',
                    background: isDark ? 'rgba(15, 23, 42, 0.7)' : '#ffffff',
                    border: `1px solid ${borderCol}`
                  }}
                >
                  <CheckCircle2 size={16} color={isDark ? '#34d399' : '#16a34a'} style={{ marginTop: '2px', flexShrink: 0 }} />
                  <span style={{ fontSize: '0.83rem', lineHeight: 1.45, color: bodyCol }}>{line}</span>
                </div>
              ))}
            </div>

            {/* Footer Action Controls */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', paddingTop: '0.85rem', borderTop: `1px solid ${borderCol}` }}>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  type="button"
                  disabled={activeIndex === 0}
                  onClick={() => setActiveIndex(i => Math.max(0, i - 1))}
                  style={{
                    padding: '0.5rem 0.9rem',
                    borderRadius: '999px',
                    border: `1px solid ${borderCol}`,
                    background: 'transparent',
                    color: activeIndex === 0 ? mutedCol : headingCol,
                    opacity: activeIndex === 0 ? 0.45 : 1,
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    cursor: activeIndex === 0 ? 'not-allowed' : 'pointer'
                  }}
                >
                  ← Previous
                </button>
                <button
                  type="button"
                  disabled={activeIndex === DEMO_STEPS.length - 1}
                  onClick={() => setActiveIndex(i => Math.min(DEMO_STEPS.length - 1, i + 1))}
                  style={{
                    padding: '0.5rem 0.9rem',
                    borderRadius: '999px',
                    border: `1px solid ${borderCol}`,
                    background: 'transparent',
                    color: activeIndex === DEMO_STEPS.length - 1 ? mutedCol : headingCol,
                    opacity: activeIndex === DEMO_STEPS.length - 1 ? 0.45 : 1,
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    cursor: activeIndex === DEMO_STEPS.length - 1 ? 'not-allowed' : 'pointer'
                  }}
                >
                  Next Step →
                </button>
              </div>

              {isAuthenticated && onNavigateTab ? (
                <button
                  type="button"
                  onClick={() => {
                    onNavigateTab(current.tab)
                    onClose()
                  }}
                  style={{
                    padding: '0.6rem 1.25rem',
                    borderRadius: '999px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #f28a35 0%, #e97a26 100%)',
                    color: '#ffffff',
                    fontWeight: 700,
                    fontSize: '0.84rem',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    boxShadow: '0 8px 20px rgba(233, 122, 38, 0.28)'
                  }}
                >
                  <Sparkles size={15} />
                  <span>Open This Feature</span>
                  <ArrowRight size={15} />
                </button>
              ) : onStartDemoLogin ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose()
                    onStartDemoLogin()
                  }}
                  style={{
                    padding: '0.6rem 1.25rem',
                    borderRadius: '999px',
                    border: 'none',
                    background: isDark
                      ? 'linear-gradient(135deg, #38bdf8 0%, #34d399 100%)'
                      : 'linear-gradient(135deg, #f28a35 0%, #e97a26 100%)',
                    color: isDark ? '#090a0f' : '#ffffff',
                    fontWeight: 800,
                    fontSize: '0.84rem',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem'
                  }}
                >
                  <Activity size={15} />
                  <span>Try Demo Clinic User Now</span>
                  <ArrowRight size={15} />
                </button>
              ) : null}
            </div>
          </div>
        </div>

        {/* Bottom Safety Callout */}
        <div
          style={{
            marginTop: '1.15rem',
            padding: '0.75rem 1rem',
            borderRadius: '14px',
            background: isDark ? 'rgba(52, 211, 153, 0.08)' : '#f0fdf4',
            border: `1px solid ${isDark ? 'rgba(52, 211, 153, 0.25)' : '#bbf7d0'}`,
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
            fontSize: '0.78rem',
            color: isDark ? '#6ee7b7' : '#166534'
          }}
        >
          <ShieldCheck size={16} style={{ flexShrink: 0 }} />
          <span>
            <strong>Demo Clinic Mode:</strong> Demo sessions only require a Patient Name. Scans and vision test scores created during your session are saved to your temporary demo profile so you can test the complete workflow.
          </span>
        </div>
      </div>
    </div>
  )
}
