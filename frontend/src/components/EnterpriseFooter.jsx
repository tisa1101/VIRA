import React from 'react'
import { Shield, Sparkles, Eye, Smile, Heart, ExternalLink } from 'lucide-react'
import DrGlanceLogo from './DrGlanceLogo'

export default function EnterpriseFooter({ onLaunchPortal, onOpenDemoModal, onNavigateSection }) {
  const handleScrollTo = (sectionId) => {
    if (onNavigateSection) {
      onNavigateSection(sectionId)
    } else {
      const el = document.getElementById(sectionId)
      if (el) el.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <footer style={{
      background: '#06070a',
      borderTop: '1px solid rgba(255, 255, 255, 0.08)',
      padding: '4.5rem 1.75rem 2.5rem',
      color: '#94a3b8',
      fontFamily: "var(--font-body, 'Plus Jakarta Sans', sans-serif)",
    }}>
      <div style={{ maxWidth: '1360px', margin: '0 auto' }}>
        
        {/* Top 5-Column Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1.4fr 1fr 1fr 1fr 1fr',
          gap: '3rem',
          marginBottom: '3.5rem',
        }} className="footer-columns-grid">
          
          {/* Col 1: Brand & Tagline */}
          <div>
            <div style={{ marginBottom: '1.25rem' }}>
              <DrGlanceLogo size="md" variant="horizontal" theme="dark" glow={false} />
            </div>

            <p style={{ fontSize: '0.86rem', lineHeight: 1.6, color: '#94a3b8', marginBottom: '1.5rem' }}>
              The world’s first dual-engine clinical AI platform uniting ocular microvasculature and intraoral biofilm screening into an autonomous diagnostic loop.
            </p>

            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <span style={{
                fontSize: '0.72rem',
                padding: '4px 8px',
                borderRadius: '6px',
                background: 'rgba(56, 189, 248, 0.1)',
                border: '1px solid rgba(56, 189, 248, 0.25)',
                color: '#38bdf8',
                fontWeight: 700,
              }}>
                HIPAA READY
              </span>
              <span style={{
                fontSize: '0.72rem',
                padding: '4px 8px',
                borderRadius: '6px',
                background: 'rgba(52, 211, 153, 0.1)',
                border: '1px solid rgba(52, 211, 153, 0.25)',
                color: '#34d399',
                fontWeight: 700,
              }}>
                SOC-2 TYPE II
              </span>
              <span style={{
                fontSize: '0.72rem',
                padding: '4px 8px',
                borderRadius: '6px',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: '#cbd5e1',
                fontWeight: 700,
              }}>
                ISO 13485
              </span>
            </div>
          </div>

          {/* Col 2: Platform Suite */}
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#ffffff', marginBottom: '1.1rem' }}>
              Platform Suite
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.84rem' }}>
              <li>
                <button type="button" onClick={() => handleScrollTo('ecosystem-pod')} style={{ background: 'none', border: 'none', color: '#94a3b8', padding: 0, cursor: 'pointer', textAlign: 'left' }}>
                  Glance Pod (Hardware Kiosk)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleScrollTo('ecosystem-copilot')} style={{ background: 'none', border: 'none', color: '#94a3b8', padding: 0, cursor: 'pointer', textAlign: 'left' }}>
                  Glance cOpilot (Clinician AI)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleScrollTo('ecosystem-engage')} style={{ background: 'none', border: 'none', color: '#94a3b8', padding: 0, cursor: 'pointer', textAlign: 'left' }}>
                  Glance Engage OS (Practice OS)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleScrollTo('ecosystem-care')} style={{ background: 'none', border: 'none', color: '#94a3b8', padding: 0, cursor: 'pointer', textAlign: 'left' }}>
                  Glance Care (Patient App)
                </button>
              </li>
              <li>
                <span style={{ color: '#64748b' }}>Glance Developer SDK</span>
              </li>
            </ul>
          </div>

          {/* Col 3: Clinical Solutions */}
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#ffffff', marginBottom: '1.1rem' }}>
              Solutions
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.84rem' }}>
              <li><span style={{ color: '#94a3b8' }}>For Dental Practices</span></li>
              <li><span style={{ color: '#94a3b8' }}>For Eye &amp; Optometry Clinics</span></li>
              <li><span style={{ color: '#94a3b8' }}>For Hospital Outpatient Networks</span></li>
              <li><span style={{ color: '#94a3b8' }}>For Insurers &amp; Pre-Auth</span></li>
              <li><span style={{ color: '#94a3b8' }}>Public Health Screening Camps</span></li>
            </ul>
          </div>

          {/* Col 4: Science & Evidence */}
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#ffffff', marginBottom: '1.1rem' }}>
              Clinical Evidence
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.84rem' }}>
              <li>
                <button type="button" onClick={() => handleScrollTo('clinical-validation')} style={{ background: 'none', border: 'none', color: '#94a3b8', padding: 0, cursor: 'pointer', textAlign: 'left' }}>
                  Sensitivity &amp; Specificity Tables
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleScrollTo('ai-sandbox')} style={{ background: 'none', border: 'none', color: '#94a3b8', padding: 0, cursor: 'pointer', textAlign: 'left' }}>
                  Grad-CAM Attention Mapping
                </button>
              </li>
              <li><span style={{ color: '#94a3b8' }}>Fitzpatrick I–VI Dataset</span></li>
              <li><span style={{ color: '#94a3b8' }}>Consensus Panel Studies</span></li>
              <li>
                <button type="button" onClick={() => handleScrollTo('specialists-network')} style={{ background: 'none', border: 'none', color: '#94a3b8', padding: 0, cursor: 'pointer', textAlign: 'left' }}>
                  Verified Specialist Network
                </button>
              </li>
            </ul>
          </div>

          {/* Col 5: Actions */}
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#ffffff', marginBottom: '1.1rem' }}>
              Access
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <button
                type="button"
                onClick={onLaunchPortal}
                style={{
                  padding: '0.65rem 1rem',
                  borderRadius: '10px',
                  background: 'rgba(56, 189, 248, 0.15)',
                  border: '1px solid #38bdf8',
                  color: '#ffffff',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                ⚡ Enter Clinical Portal
              </button>

              <button
                type="button"
                onClick={onOpenDemoModal}
                style={{
                  padding: '0.65rem 1rem',
                  borderRadius: '10px',
                  background: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  color: '#ffffff',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                Book 15-Min Demo
              </button>
            </div>
          </div>

        </div>

        {/* Regulatory Disclaimer */}
        <div style={{
          padding: '1.25rem 1.5rem',
          borderRadius: '14px',
          background: 'rgba(255, 255, 255, 0.02)',
          border: '1px solid rgba(255, 255, 255, 0.06)',
          fontSize: '0.75rem',
          lineHeight: 1.6,
          color: '#64748b',
          marginBottom: '2rem',
        }}>
          <strong style={{ color: '#94a3b8' }}>CLINICAL REGULATORY DISCLAIMER:</strong> DRGLANCE AI provides autonomous, predictive biometric screening and triage decision support. It is engineered to assist healthcare facilities in identifying potential pathological risk indicators early and is not intended to replace definitive physical examination, prescription, or clinical diagnosis by a licensed ophthalmologist, optometrist, or dental surgeon.
        </div>

        {/* Bottom Bar */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderTop: '1px solid rgba(255, 255, 255, 0.06)',
          paddingTop: '1.5rem',
          fontSize: '0.76rem',
          color: '#64748b',
          flexWrap: 'wrap',
          gap: '1rem',
        }}>
          <div>
            © {new Date().getFullYear()} DRGLANCE Clinical AI Technologies. All rights reserved.
          </div>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <span>Security Architecture</span>
            <span>Privacy Governance</span>
            <span>Clinical Terms</span>
          </div>
        </div>

      </div>
    </footer>
  )
}
