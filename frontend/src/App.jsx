import { useState, useEffect } from 'react'
import {
  Activity, Camera, Home, MessageSquare, Apple, Bell, LogOut,
  MapPin, Stethoscope, Clock, Menu, X, Sparkles, Moon, Heart, Flame,
  Sun, Plus, Zap, BookOpen, Globe, Eye, ShieldAlert, ChevronDown, HelpCircle
} from 'lucide-react'
import Dashboard from './pages/Dashboard'
import Diagnostics from './pages/Diagnostics'
import Chatbot from './components/Chatbot'
import Login from './pages/Login'
import History from './pages/History'
import Appointments from './pages/Appointments'
import SymptomChecker from './pages/SymptomChecker'
import Reminders from './pages/Reminders'
import DietTips from './pages/DietTips'
import LandingPage from './pages/LandingPage'
import VisionTests from './pages/VisionTests'
import HealthClinicHub from './pages/HealthClinicHub'
import AdminPortal from './pages/AdminPortal'
import TelemetryDrawer from './components/TelemetryDrawer'
import DrGlanceLogo from './components/DrGlanceLogo'
import { API_BASE, fetchWithRetry } from './config/api'

const NAV_SECTIONS = [
  {
    label: 'CLINICAL',
    items: [
      { key: 'dashboard', icon: Home, label: 'Readiness & Radar' },
      { key: 'scan', icon: Camera, label: 'AI Diagnostic Scan' },
      { key: 'symptom-checker', icon: Stethoscope, label: 'Symptom Radar' },
      { key: 'health-hub', icon: Heart, label: 'Health Clinic Hub' },
      { key: 'vision-tests', icon: Eye, label: 'Vision Testing Suite' },
    ]
  },
  {
    label: 'BIOMETRICS',
    items: [
      { key: 'history', icon: Clock, label: 'Scan History' },
      { key: 'reminders', icon: Bell, label: 'Care Reminders' },
      { key: 'diet-tips', icon: BookOpen, label: 'Learning Hub' },
    ]
  },
  {
    label: 'NETWORK',
    items: [
      { key: 'appointments', icon: MapPin, label: 'Verified Clinics' },
    ]
  },
]

function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [viewMode, setViewMode] = useState(() => {
    // If URL contains hash #login, #portal, or #scan
    if (typeof window !== 'undefined') {
      const hash = window.location.hash
      if (hash === '#login' || hash === '#signin') return 'login'
      if (hash === '#portal' || hash === '#scan') return 'portal'
    }
    return 'landing'
  })

  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('drglance_user')
      return saved ? JSON.parse(saved) : null
    } catch (e) {
      return null
    }
  })
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [telemetryOpen, setTelemetryOpen] = useState(false)

  // Keep active user session synced with backend registry (prevents loss on cloud restarts)
  useEffect(() => {
    if (!user?.email) return
    fetchWithRetry(`${API_BASE}/api/auth/sync-session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: user.email,
        name: user.name,
        phone: user.phone
      })
    }, 1, 2000)
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data?.success && data.user_id) {
          const synced = {
            ...user,
            user_id: data.user_id,
            name: data.name || user.name,
            email: data.email || user.email,
            phone: data.phone || user.phone,
            role: data.role || user.role
          }
          if (synced.user_id !== user.user_id || synced.role !== user.role) {
            setUser(synced)
            try { localStorage.setItem('drglance_user', JSON.stringify(synced)) } catch (e) {}
          }
        }
      })
      .catch(() => {})
  }, [user?.email])

  // Listen to hash routes (#login, #portal, #landing)
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash
      if (hash === '#login' || hash === '#signin') {
        setViewMode('login')
      } else if (hash === '#portal' || hash === '#scan') {
        setViewMode('portal')
      } else if (hash === '#landing' || hash === '#home') {
        setViewMode('landing')
      }
    }
    window.addEventListener('hashchange', handleHash)
    return () => window.removeEventListener('hashchange', handleHash)
  }, [])

  const handleLogin = (userData) => {
    try {
      localStorage.setItem('drglance_user', JSON.stringify(userData))
    } catch (e) {}
    setUser(userData)
    setViewMode('portal')
  }

  const handleLogout = () => {
    try {
      localStorage.removeItem('drglance_user')
    } catch (e) {}
    setUser(null)
    setViewMode('login')
  }

  // Seamless 1-Click Launch into Full Clinical Diagnostics Engine
  const handleLaunchPortal = (targetTab = 'dashboard') => {
    if (!user) {
      setViewMode('login')
      return
    }
    if (typeof targetTab === 'string') {
      setActiveTab(targetTab)
    }
    setViewMode('portal')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // If user is accessing the Login page or has no active session
  if (viewMode === 'login' || (!user && viewMode === 'portal')) {
    return <Login onLogin={handleLogin} onBackToLanding={() => setViewMode('landing')} />
  }

  // If user is viewing the Corporate Landing Page
  if (viewMode === 'landing') {
    return (
      <LandingPage
        onLaunchPortal={handleLaunchPortal}
        onOpenLogin={() => setViewMode('login')}
      />
    )
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':      return <Dashboard user={user} setActiveTab={setActiveTab} />
      case 'health-hub':     return <HealthClinicHub user={user} setActiveTab={setActiveTab} />
      case 'scan':           return <Diagnostics user={user} setActiveTab={setActiveTab} />
      case 'history':        return <History user={user} />
      case 'appointments':   return <Appointments user={user} />
      case 'symptom-checker': return <SymptomChecker user={user} setActiveTab={setActiveTab} />
      case 'vision-tests':   return <VisionTests user={user} setActiveTab={setActiveTab} />
      case 'reminders':      return <Reminders user={user} />
      case 'diet-tips':      return <DietTips user={user} />
      case 'admin-portal':   return <AdminPortal user={user} setActiveTab={setActiveTab} />
      default:               return <Dashboard user={user} setActiveTab={setActiveTab} />
    }
  }

  const userInitials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'DT'

  return (
    <div className="app-container">
      {/* ─── ŌURA Sidebar ─── */}
      <aside className={`sidebar ${mobileMenuOpen ? 'sidebar-mobile-open' : ''}`}>
        {/* Brand Emblem */}
        <div className="logo" style={{ padding: '0.25rem 0' }}>
          <DrGlanceLogo size="md" variant="horizontal" />
        </div>

        {/* Corporate Website Switcher Pill */}
        <div
          onClick={() => setViewMode('landing')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.45rem 0.85rem',
            borderRadius: '10px',
            background: 'rgba(56, 189, 248, 0.08)',
            border: '1px solid rgba(56, 189, 248, 0.22)',
            color: '#38bdf8',
            fontSize: '0.76rem',
            fontWeight: 700,
            cursor: 'pointer',
            margin: '0.4rem 0 0.85rem',
            transition: 'all 0.15s ease',
          }}
          title="Return to the Corporate Platform Overview"
        >
          <Globe size={13} color="#38bdf8" />
          <span>← Corporate Website</span>
        </div>

        {/* Navigation Sections */}
        <nav className="nav-links">
          {NAV_SECTIONS.map((section) => (
            <div key={section.label}>
              <div className="nav-section-label">{section.label}</div>
              {section.items.map(({ key, icon: Icon, label }) => (
                <div
                  key={key}
                  className={`nav-item ${activeTab === key ? 'active' : ''}`}
                  onClick={() => {
                    setActiveTab(key)
                    setMobileMenuOpen(false)
                  }}
                >
                  <Icon size={17} className="nav-icon" />
                  <span className="nav-label">{label}</span>
                  {activeTab === key && <span className="nav-active-pill" />}
                </div>
              ))}
            </div>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div className="sidebar-footer" style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          {/* Architecture & Telemetry Trigger (For Trilogy Innovations Reviewers) */}
          {/* Engine Telemetry */}
          <div
            className="nav-item"
            onClick={() => setTelemetryOpen(true)}
            style={{
              background: 'rgba(56, 189, 248, 0.08)',
              borderColor: 'rgba(56, 189, 248, 0.28)',
              color: 'var(--oura-cyan)',
              cursor: 'pointer',
            }}
          >
            <Zap size={16} className="nav-icon" style={{ color: 'var(--oura-cyan)' }} />
            <span className="nav-label" style={{ fontWeight: 700, fontSize: '0.82rem' }}>Engine Telemetry</span>
          </div>

          {/* Help & Support (Matching PDF) */}
          <div
            className="nav-item"
            onClick={() => setActiveTab('symptom-checker')}
            style={{ cursor: 'pointer' }}
          >
            <HelpCircle size={16} className="nav-icon" style={{ color: '#94a3b8' }} />
            <span className="nav-label" style={{ fontSize: '0.82rem' }}>Help &amp; Support</span>
          </div>

          {/* Quick Admin Portal Pill - Strictly restricted to tisabiswal29@gmail.com */}
          {(user?.role === 'admin' && user?.email?.toLowerCase() === 'tisabiswal29@gmail.com') && (
            <div
              className="nav-item"
              onClick={() => setActiveTab('admin-portal')}
              style={{
                background: 'rgba(239, 68, 68, 0.12)',
                borderColor: 'rgba(239, 68, 68, 0.35)',
                color: '#f87171',
                cursor: 'pointer',
              }}
            >
              <ShieldAlert size={16} className="nav-icon" style={{ color: '#ef4444' }} />
              <span className="nav-label" style={{ fontWeight: 800, fontSize: '0.82rem' }}>Admin Registry</span>
            </div>
          )}

          {/* User Profile Capsule */}
          <div className="sidebar-user">
            <div className="sidebar-avatar">{userInitials}</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.name || 'Tisa Biswal'}</div>
              <div className="sidebar-user-email">{user?.email || 'tisabiswal29@gmail.com'}</div>
            </div>
          </div>

          {/* Logout */}
          <div
            className="nav-item"
            onClick={handleLogout}
            style={{ color: 'var(--oura-coral)', cursor: 'pointer' }}
          >
            <LogOut size={16} className="nav-icon" style={{ color: 'var(--oura-coral)' }} />
            <span className="nav-label">Sign Out</span>
          </div>

          <div className="sidebar-version">VIRA BIO-SYSTEM v3.2</div>
        </div>
      </aside>

      {/* ─── Main Content ─── */}
      <main className={`main-content page-theme-${activeTab}`} style={{ paddingBottom: '6rem' }}>
        {/* Universal Top Header Bar matching PDF across all pages */}
        <header className="page-top-nav-bar" style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '0.75rem 1.25rem',
          borderRadius: '16px',
          background: 'rgba(15, 23, 42, 0.45)',
          backdropFilter: 'blur(16px)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          marginBottom: '1.25rem',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              className="mobile-menu-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              style={{ padding: '0.35rem', borderRadius: '8px', background: 'rgba(255, 255, 255, 0.06)', border: 'none', color: '#fff' }}
            >
              {mobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
            <span style={{ fontSize: '0.76rem', fontWeight: 700, letterSpacing: '0.08em', color: '#94a3b8', textTransform: 'uppercase' }}>
              VIRA &bull; Clinical AI Biometrics
            </span>
          </div>

          {/* Right: Bell Icon + User Profile Dropdown Capsule */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div
              style={{
                position: 'relative',
                cursor: 'pointer',
                width: 32,
                height: 32,
                borderRadius: '50%',
                background: 'rgba(255, 255, 255, 0.05)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid rgba(255, 255, 255, 0.08)',
              }}
              title="Notifications"
            >
              <Bell size={15} color="#cbd5e1" />
              <span style={{
                position: 'absolute', top: 6, right: 6, width: 6, height: 6,
                borderRadius: '50%', background: '#38bdf8', boxShadow: '0 0 6px #38bdf8'
              }} />
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.55rem',
              cursor: 'pointer',
              padding: '0.25rem 0.65rem 0.25rem 0.35rem',
              borderRadius: '999px',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}>
              <div style={{
                width: 26,
                height: 26,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #38bdf8, #0284c7)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '0.74rem',
                color: '#0f172a'
              }}>
                {user?.name ? user.name[0] : 'T'}
              </div>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f8fafc' }}>
                {user?.name || 'Tisa Biswal'}
              </span>
              <ChevronDown size={13} color="#94a3b8" />
            </div>
          </div>
        </header>

        {renderContent()}
      </main>

      {/* ─── Floating Bottom Pill Dock (from ŌURA Screenshots) ─── */}
      <div className="floating-bottom-dock">
        <div
          className={`dock-pill-item ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          <Sun size={15} style={{ marginBottom: 2 }} />
          <span>Today</span>
        </div>
        <div
          className={`dock-pill-item ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          <Activity size={15} style={{ marginBottom: 2 }} />
          <span>Vitals</span>
        </div>
        <div
          className={`dock-pill-item ${activeTab === 'symptom-checker' ? 'active' : ''}`}
          onClick={() => setActiveTab('symptom-checker')}
        >
          <Sparkles size={15} style={{ marginBottom: 2 }} />
          <span>My Health</span>
        </div>
        <button
          className="dock-fab-btn"
          onClick={() => setActiveTab('scan')}
          title="Instant AI Clinical Scan"
          aria-label="Instant AI Clinical Scan"
        >
          <Plus size={20} strokeWidth={2.5} />
        </button>
      </div>

      {/* ─── Live Telemetry Drawer (Trilogy Engineering Spec) ─── */}
      <TelemetryDrawer
        isOpen={telemetryOpen}
        onClose={() => setTelemetryOpen(false)}
      />

      <Chatbot />
    </div>
  )
}

export default App
