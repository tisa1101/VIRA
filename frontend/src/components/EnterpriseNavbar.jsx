import React, { useState } from 'react'
import { Eye, Smile, Sparkles, ChevronDown, Menu, X, ArrowRight, Shield, Zap, Stethoscope, Building2, Award, BookOpen, UserCheck } from 'lucide-react'
import DrGlanceLogo from './DrGlanceLogo'

export default function EnterpriseNavbar({ onLaunchPortal, onOpenLogin, onOpenDemoUser, onOpenDemoGuide, onOpenDemoModal, onNavigateSection }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeDropdown, setActiveDropdown] = useState(null)

  const handleScrollTo = (sectionId) => {
    setActiveDropdown(null)
    setMobileMenuOpen(false)
    if (onNavigateSection) {
      onNavigateSection(sectionId)
    } else {
      const el = document.getElementById(sectionId)
      if (el) el.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <header style={{
      position: 'sticky',
      top: 0,
      zIndex: 1000,
      background: 'rgba(9, 10, 15, 0.88)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
      fontFamily: "var(--font-body, 'Plus Jakarta Sans', sans-serif)",
    }}>
      <div style={{
        maxWidth: '1360px',
        margin: '0 auto',
        padding: '0.85rem 1.75rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1.5rem',
      }}>
        {/* Brand Lockup */}
        <div 
          onClick={() => handleScrollTo('hero')}
          style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}
        >
          <DrGlanceLogo size="md" variant="horizontal" theme="dark" glow={true} />
        </div>

        {/* Desktop Navigation Links */}
        <nav className="desktop-nav" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1.75rem',
        }}>
          {/* Products / Ecosystem */}
          <div 
            style={{ position: 'relative' }}
            onMouseEnter={() => setActiveDropdown('products')}
            onMouseLeave={() => setActiveDropdown(null)}
          >
            <button
              type="button"
              style={{
                background: 'transparent',
                border: 'none',
                color: activeDropdown === 'products' ? '#38bdf8' : '#e2e8f0',
                fontSize: '0.88rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.4rem 0',
                transition: 'color 0.2s',
              }}
            >
              <span>Platform Suite</span>
              <ChevronDown size={14} style={{ transform: activeDropdown === 'products' ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
            </button>

            {activeDropdown === 'products' && (
              <div style={{
                position: 'absolute',
                top: '100%',
                left: '-20px',
                width: '340px',
                background: 'rgba(15, 17, 26, 0.98)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '16px',
                padding: '0.85rem',
                boxShadow: '0 20px 50px rgba(0, 0, 0, 0.7)',
                backdropFilter: 'blur(24px)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
              }}>
                <div 
                  onClick={() => handleScrollTo('ecosystem-pod')}
                  style={{ padding: '0.65rem 0.85rem', borderRadius: '10px', cursor: 'pointer', transition: 'background 0.15s' }}
                  className="nav-dropdown-item"
                >
                  <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#ffffff', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <span style={{ color: '#38bdf8' }}>Glance Pod</span>
                    <span style={{ fontSize: '0.65rem', padding: '2px 6px', borderRadius: '4px', background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8' }}>HARDWARE</span>
                  </div>
                  <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginTop: '2px' }}>Autonomous dual fundus & intraoral 12s screening kiosk</div>
                </div>

                <div 
                  onClick={() => handleScrollTo('ecosystem-copilot')}
                  style={{ padding: '0.65rem 0.85rem', borderRadius: '10px', cursor: 'pointer', transition: 'background 0.15s' }}
                  className="nav-dropdown-item"
                >
                  <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#ffffff', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <span style={{ color: '#34d399' }}>Glance cOpilot</span>
                    <span style={{ fontSize: '0.65rem', padding: '2px 6px', borderRadius: '4px', background: 'rgba(52, 211, 153, 0.15)', color: '#34d399' }}>CLINICAL AI</span>
                  </div>
                  <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginTop: '2px' }}>Layer-by-layer Grad-CAM segmentation for eye & dental specialists</div>
                </div>

                <div 
                  onClick={() => handleScrollTo('ecosystem-engage')}
                  style={{ padding: '0.65rem 0.85rem', borderRadius: '10px', cursor: 'pointer', transition: 'background 0.15s' }}
                  className="nav-dropdown-item"
                >
                  <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#ffffff', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <span>Glance Engage OS</span>
                    <span style={{ fontSize: '0.65rem', padding: '2px 6px', borderRadius: '4px', background: 'rgba(255, 255, 255, 0.08)', color: '#cbd5e1' }}>PRACTICE OS</span>
                  </div>
                  <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginTop: '2px' }}>Practice management, +38% case acceptance & WhatsApp reports</div>
                </div>

                <div 
                  onClick={() => handleScrollTo('ecosystem-care')}
                  style={{ padding: '0.65rem 0.85rem', borderRadius: '10px', cursor: 'pointer', transition: 'background 0.15s' }}
                  className="nav-dropdown-item"
                >
                  <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#ffffff', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <span>Glance Care App</span>
                    <span style={{ fontSize: '0.65rem', padding: '2px 6px', borderRadius: '4px', background: 'rgba(168, 85, 247, 0.15)', color: '#c084fc' }}>PATIENT</span>
                  </div>
                  <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginTop: '2px' }}>Longitudinal biometrics dial, habit tracker & 1-tap tele-consults</div>
                </div>
              </div>
            )}
          </div>

          {/* Dual AI Engine */}
          <button
            type="button"
            onClick={() => handleScrollTo('ai-sandbox')}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#e2e8f0',
              fontSize: '0.88rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.4rem 0',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
              <Eye size={14} color="#38bdf8" />
              <Smile size={14} color="#34d399" />
            </span>
            <span>Dual AI Engines</span>
          </button>

          {/* Clinical Validation */}
          <button
            type="button"
            onClick={() => handleScrollTo('clinical-validation')}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#e2e8f0',
              fontSize: '0.88rem',
              fontWeight: 600,
              cursor: 'pointer',
              padding: '0.4rem 0',
            }}
          >
            Clinical Proof
          </button>

          {/* Clinic ROI */}
          <button
            type="button"
            onClick={() => handleScrollTo('roi-calculator')}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#e2e8f0',
              fontSize: '0.88rem',
              fontWeight: 600,
              cursor: 'pointer',
              padding: '0.4rem 0',
            }}
          >
            Clinic ROI
          </button>

          {/* Specialists */}
          <button
            type="button"
            onClick={() => handleScrollTo('specialists-network')}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#e2e8f0',
              fontSize: '0.88rem',
              fontWeight: 600,
              cursor: 'pointer',
              padding: '0.4rem 0',
            }}
          >
            Specialists
          </button>

          {onOpenDemoGuide && (
            <button
              type="button"
              onClick={onOpenDemoGuide}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#fdba74',
                fontSize: '0.88rem',
                fontWeight: 700,
                cursor: 'pointer',
                padding: '0.4rem 0',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
              }}
            >
              <BookOpen size={14} /> Demo Guide
            </button>
          )}
        </nav>

        {/* Right Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
          {/* Direct Link to Demo Clinic User */}
          <a
            href="#demo"
            onClick={(e) => {
              e.preventDefault()
              if (onOpenDemoUser) onOpenDemoUser()
              else if (onOpenLogin) onOpenLogin()
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.42rem',
              padding: '0.52rem 1.05rem',
              borderRadius: '9999px',
              background: 'rgba(233, 122, 38, 0.16)',
              border: '1px solid rgba(251, 146, 60, 0.45)',
              color: '#fdba74',
              fontSize: '0.82rem',
              fontWeight: 700,
              cursor: 'pointer',
              textDecoration: 'none',
              transition: 'all 0.2s ease',
            }}
          >
            <UserCheck size={14} />
            <span>Demo Clinic User</span>
          </a>

          {/* Sign In / OTP Button */}
          <button
            type="button"
            onClick={onOpenLogin || onLaunchPortal}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              padding: '0.52rem 1.15rem',
              borderRadius: '9999px',
              background: 'rgba(56, 189, 248, 0.12)',
              border: '1px solid rgba(56, 189, 248, 0.35)',
              color: '#38bdf8',
              fontSize: '0.84rem',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            <span>Sign In / OTP</span>
          </button>

          {/* Secondary CTA: Launch Full Clinical Portal */}
          <button
            type="button"
            onClick={onLaunchPortal}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.55rem 1.15rem',
              borderRadius: '9999px',
              background: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              color: '#ffffff',
              fontSize: '0.84rem',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
            className="portal-quick-btn"
          >
            <Zap size={14} color="#38bdf8" />
            <span>Launch Clinical Portal</span>
          </button>

          {/* Primary CTA: Book Clinic Demo */}
          <button
            type="button"
            onClick={onOpenDemoModal}
            className="oura-btn"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.55rem 1.25rem',
              borderRadius: '9999px',
              background: 'linear-gradient(135deg, #38bdf8 0%, #34d399 100%)',
              color: '#090a0f',
              fontSize: '0.84rem',
              fontWeight: 800,
              cursor: 'pointer',
              border: 'none',
              boxShadow: '0 0 20px rgba(56, 189, 248, 0.3)',
            }}
          >
            <span>Book Clinic Demo</span>
            <ArrowRight size={14} />
          </button>

          {/* Mobile Menu Hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{
              display: 'none',
              background: 'transparent',
              border: 'none',
              color: '#ffffff',
              cursor: 'pointer',
              padding: '0.35rem',
            }}
            className="mobile-hamburger"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div style={{
          background: 'rgba(9, 10, 15, 0.98)',
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          padding: '1.25rem 1.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
        }}>
          <button 
            type="button"
            onClick={() => handleScrollTo('ecosystem-pod')}
            style={{ textAlign: 'left', background: 'none', border: 'none', color: '#fff', fontSize: '0.95rem', fontWeight: 600 }}
          >
            Platform Suite (Glance Pod, cOpilot, Engage, Care)
          </button>
          <button 
            type="button"
            onClick={() => handleScrollTo('ai-sandbox')}
            style={{ textAlign: 'left', background: 'none', border: 'none', color: '#fff', fontSize: '0.95rem', fontWeight: 600 }}
          >
            Dual Eye & Oral AI Engines
          </button>
          <button 
            type="button"
            onClick={() => handleScrollTo('clinical-validation')}
            style={{ textAlign: 'left', background: 'none', border: 'none', color: '#fff', fontSize: '0.95rem', fontWeight: 600 }}
          >
            Clinical Proof & Metrics
          </button>
          <button 
            type="button"
            onClick={() => handleScrollTo('roi-calculator')}
            style={{ textAlign: 'left', background: 'none', border: 'none', color: '#fff', fontSize: '0.95rem', fontWeight: 600 }}
          >
            Clinic ROI Calculator
          </button>
          <button 
            type="button"
            onClick={() => handleScrollTo('specialists-network')}
            style={{ textAlign: 'left', background: 'none', border: 'none', color: '#fff', fontSize: '0.95rem', fontWeight: 600 }}
          >
            Verified Specialists
          </button>
          <div style={{ paddingTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <a
              href="#demo"
              onClick={(e) => {
                e.preventDefault()
                setMobileMenuOpen(false)
                if (onOpenDemoUser) onOpenDemoUser()
              }}
              style={{
                width: '100%',
                padding: '0.75rem',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #f28a35 0%, #e97a26 100%)',
                color: '#ffffff',
                fontWeight: 800,
                textAlign: 'center',
                textDecoration: 'none',
                boxSizing: 'border-box',
              }}
            >
              Demo Clinic User (Name Only)
            </a>
            {onOpenDemoGuide && (
              <button
                type="button"
                onClick={() => { setMobileMenuOpen(false); onOpenDemoGuide(); }}
                style={{
                  width: '100%',
                  padding: '0.7rem',
                  borderRadius: '12px',
                  background: 'rgba(233, 122, 38, 0.16)',
                  border: '1px solid rgba(251, 146, 60, 0.45)',
                  color: '#fdba74',
                  fontWeight: 700,
                }}
              >
                📖 Open Demo User Guide
              </button>
            )}
            <button
              type="button"
              onClick={onLaunchPortal}
              style={{
                width: '100%',
                padding: '0.75rem',
                borderRadius: '12px',
                background: 'rgba(56, 189, 248, 0.15)',
                border: '1px solid #38bdf8',
                color: '#fff',
                fontWeight: 700,
              }}
            >
              ⚡ Enter Clinical Portal (Instant Access)
            </button>
            <button
              type="button"
              onClick={onOpenDemoModal}
              style={{
                width: '100%',
                padding: '0.75rem',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #38bdf8 0%, #34d399 100%)',
                color: '#090a0f',
                fontWeight: 800,
                border: 'none',
              }}
            >
              Book 15-Min Clinic Demo
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
