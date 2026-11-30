import { useState, useEffect } from 'react'
import {
  Activity, Camera, Home, MessageSquare, Apple, Bell, LogOut,
  MapPin, Stethoscope, Clock, Menu, X, Sparkles, Moon, Heart, Flame,
  Sun, Plus, Zap, BookOpen, Globe, Eye, ShieldAlert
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

const NAV_SECTIONS = [
  {
    label: 'CLINICAL',
    items: [
      { key: 'dashboard', icon: Home, label: 'Readiness & Radar' },
      { key: 'health-hub', icon: Heart, label: 'Health Clinic Hub' },
      { key: 'scan', icon: Camera, label: 'AI Diagnostic Scan' },
      { key: 'symptom-checker', icon: Stethoscope, label: 'Symptom Radar' },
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
  {
    label: 'MANAGEMENT',
    items: [
      { key: 'admin-portal', icon: ShieldAlert, label: 'Admin Portal', badge: 'PORTAL' },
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
              <div className="sidebar-user-name">{user?.name || 'Member'}</div>
              <div className="sidebar-user-email">{user?.email || 'Active session'}</div>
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

          <div className="sidebar-version">ŌURA BIO-SYSTEM v3.0</div>
        </div>
      </aside>

      {/* ─── Main Content ─── */}
      <main className="main-content" style={{ paddingBottom: '6rem' }}>
        <button
          className="mobile-menu-btn"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          <span>Menu</span>
        </button>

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
