import { useState, useEffect } from 'react'
import {
  Activity, Camera, Home, MessageSquare, Apple, Bell, LogOut,
  MapPin, Stethoscope, Clock, Menu, X, Sparkles, Moon, Heart, Flame,
  Sun, Plus, Zap, BookOpen, Globe, Eye, ShieldAlert, ChevronDown, HelpCircle, Settings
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
import DemoGuideModal from './components/DemoGuideModal'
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
  const [initialAuthView, setInitialAuthView] = useState(() => {
    if (typeof window !== 'undefined' && window.location.hash === '#demo') return 'demo'
    if (typeof window !== 'undefined' && window.location.hash === '#register') return 'register'
    return 'signin'
  })
  const [viewMode, setViewMode] = useState(() => {
    // If URL contains hash #login, #demo, #register, #portal, or #scan
    if (typeof window !== 'undefined') {
      const hash = window.location.hash
      if (hash === '#login' || hash === '#signin' || hash === '#demo' || hash === '#register') return 'login'
      if (hash === '#portal' || hash === '#scan') return 'portal'
    }
    return 'landing'
  })
  const [demoGuideOpen, setDemoGuideOpen] = useState(false)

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
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)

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

  // Listen to hash routes (#login, #demo, #portal, #landing)
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash
      if (hash === '#demo') {
        setInitialAuthView('demo')
        setViewMode('login')
      } else if (hash === '#register') {
        setInitialAuthView('register')
        setViewMode('login')
      } else if (hash === '#login' || hash === '#signin') {
        setInitialAuthView('signin')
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
    if (userData?.is_demo) {
      setDemoGuideOpen(true)
    }
  }

  const handleOpenDemoClinic = () => {
    if (user) {
      setActiveTab('dashboard')
      setViewMode('portal')
      setDemoGuideOpen(true)
      return
    }
    setInitialAuthView('demo')
    setViewMode('login')
    window.scrollTo({ top: 0, behavior: 'smooth' })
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
    return (
      <Login
        onLogin={handleLogin}
        onBackToLanding={() => setViewMode('landing')}
        initialView={initialAuthView}
      />
    )
  }

  // If user is viewing the Corporate Landing Page
  if (viewMode === 'landing') {
    return (
      <LandingPage
        onLaunchPortal={handleLaunchPortal}
        onOpenLogin={() => { setInitialAuthView('signin'); setViewMode('login'); }}
        onOpenDemoUser={handleOpenDemoClinic}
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
            borderRadius: '999px',
            background: '#fff4eb',
            border: '1px solid #fad7b8',
            color: '#d26415',
            fontSize: '0.75rem',
            fontWeight: 700,
            cursor: 'pointer',
            margin: '0 0 0.75rem',
            transition: 'all 0.15s ease',
          }}
          title="Return to the Corporate Platform Overview"
        >
          <Globe size={13} color="#e97a26" />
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

        {/* Botanical Maple Leaf Illustration tucked into Sidebar */}
        <div style={{ pointerEvents: 'none', opacity: 0.75, padding: '0.75rem 0 0.25rem', display: 'flex', justifyContent: 'flex-end' }}>
          <svg width="46" height="46" viewBox="0 0 64 64" fill="none">
            <path d="M36 12 C32 22 24 24 14 22 C20 30 22 36 16 46 C26 42 32 44 40 52 C40 42 44 36 54 32 C44 28 40 22 36 12 Z" fill="#e97a26" fillOpacity="0.85" />
            <path d="M36 22 L28 46" stroke="#c2410c" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </div>

        {/* Sidebar Footer */}
        <div className="sidebar-footer" style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
          {/* Engine Telemetry */}
          <div
            className="nav-item"
            onClick={() => setTelemetryOpen(true)}
            style={{
              background: '#fff7f0',
              borderColor: '#f7d8bc',
              color: '#c2410c',
              cursor: 'pointer',
            }}
          >
            <Zap size={16} className="nav-icon" style={{ color: '#e97a26' }} />
            <span className="nav-label" style={{ fontWeight: 700, fontSize: '0.82rem' }}>Engine Telemetry</span>
          </div>

          {/* Help & Support */}
          <div
            className="nav-item"
            onClick={() => setActiveTab('symptom-checker')}
            style={{ cursor: 'pointer' }}
          >
            <HelpCircle size={16} className="nav-icon" />
            <span className="nav-label" style={{ fontSize: '0.82rem' }}>Help &amp; Support</span>
          </div>

          {/* Quick Admin Portal Pill - Strictly restricted to tisabiswal29@gmail.com */}
          {(user?.role === 'admin' && user?.email?.toLowerCase() === 'tisabiswal29@gmail.com') && (
            <div
              className="nav-item"
              onClick={() => setActiveTab('admin-portal')}
              style={{
                background: activeTab === 'admin-portal' ? '#fee2e2' : '#fff5f5',
                borderColor: '#fecaca',
                color: '#b91c1c',
                cursor: 'pointer',
              }}
            >
              <ShieldAlert size={16} className="nav-icon" style={{ color: '#dc2626' }} />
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
            style={{ color: '#c2410c', cursor: 'pointer' }}
          >
            <LogOut size={16} className="nav-icon" style={{ color: '#e05a47' }} />
            <span className="nav-label">Sign Out</span>
          </div>

          <div className="sidebar-version">DR.GLANCE &bull; v3.2</div>
        </div>
      </aside>

      {/* ─── Main Content ─── */}
      <main className={`main-content page-theme-${activeTab}`} style={{ paddingBottom: '6.5rem' }}>
        {/* Autumn Maple Sprig Top-Right Accent matching Reference UI */}
        <div style={{
          position: 'fixed', top: 0, right: 90, width: 220, height: 85,
          pointerEvents: 'none', zIndex: 0, opacity: 0.72
        }}>
          <svg viewBox="0 0 220 85" width="100%" height="100%" fill="none">
            <path d="M10 0 Q 90 42 200 18" stroke="#c2653b" strokeWidth="1.8" opacity="0.55" />
            <ellipse cx="45" cy="22" rx="14" ry="7" transform="rotate(-18 45 22)" fill="#e97a26" fillOpacity="0.82" />
            <ellipse cx="82" cy="14" rx="12" ry="6" transform="rotate(15 82 14)" fill="#f59e0b" fillOpacity="0.85" />
            <ellipse cx="118" cy="36" rx="15" ry="7" transform="rotate(-24 118 36)" fill="#d97706" fillOpacity="0.8" />
            <ellipse cx="155" cy="18" rx="11" ry="5" transform="rotate(20 155 18)" fill="#e97a26" fillOpacity="0.85" />
            <ellipse cx="185" cy="28" rx="13" ry="6" transform="rotate(-15 185 28)" fill="#f59e0b" fillOpacity="0.78" />
          </svg>
        </div>

        {/* Soft Warm Peach Organic Hills Along Bottom Edge matching Reference UI */}
        <div style={{
          position: 'fixed', bottom: 0, left: 0, right: 0, height: 150,
          pointerEvents: 'none', zIndex: 0, opacity: 0.85
        }}>
          <svg viewBox="0 0 1440 150" width="100%" height="100%" preserveAspectRatio="none">
            <path d="M0,95 C260,30 520,130 820,80 C1120,30 1280,95 1440,60 L1440,150 L0,150 Z" fill="#fae5d2" fillOpacity="0.65" />
            <path d="M0,120 C360,60 720,145 1080,90 C1260,65 1380,105 1440,115 L1440,150 L0,150 Z" fill="#f7d6b9" fillOpacity="0.55" />
          </svg>
        </div>

        {/* Minimal Floating Header Bar matching Reference Screenshot */}
        <header className="page-top-nav-bar" style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '0.25rem 0 0.85rem',
          marginBottom: '0.75rem',
          position: 'relative',
          zIndex: 15,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              className="mobile-menu-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
              <span>Menu</span>
            </button>
          </div>

          {/* Right: Demo Guide Pill + Bell Icon + User Profile Dropdown Capsule */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', position: 'relative' }}>
            <button
              type="button"
              onClick={() => setDemoGuideOpen(true)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                padding: '0.45rem 0.95rem',
                borderRadius: '999px',
                background: '#fff3e8',
                border: '1px solid #f7dec4',
                color: '#c25e14',
                fontSize: '0.8rem',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 2px 10px rgba(233, 122, 38, 0.1)'
              }}
              title="Open interactive step-by-step Demo User Guide"
            >
              <BookOpen size={15} color="#e97a26" />
              <span>Demo Guide</span>
            </button>

            <div
              onClick={() => setActiveTab('reminders')}
              style={{
                position: 'relative',
                cursor: 'pointer',
                width: 38,
                height: 38,
                borderRadius: '50%',
                background: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid #f0e2d2',
                boxShadow: '0 2px 10px rgba(175, 115, 65, 0.08)',
              }}
              title="Care Reminders & Alerts"
            >
              <Bell size={17} color="#57534e" />
              <span style={{
                position: 'absolute', top: 8, right: 9, width: 7, height: 7,
                borderRadius: '50%', background: '#e97a26', border: '1.5px solid #ffffff'
              }} />
            </div>

            <div
              onClick={() => setProfileMenuOpen(!profileMenuOpen)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.6rem',
                cursor: 'pointer',
                padding: '0.3rem 0.85rem 0.3rem 0.35rem',
                borderRadius: '999px',
                background: '#ffffff',
                border: '1px solid #f0e2d2',
                boxShadow: '0 2px 10px rgba(175, 115, 65, 0.08)',
              }}
            >
              <div style={{
                width: 30,
                height: 30,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #fb923c, #e97a26)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '0.78rem',
                color: '#ffffff'
              }}>
                {user?.name ? user.name[0].toUpperCase() : 'T'}
              </div>
              <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#1c1917' }}>
                {user?.name || 'Tisa Biswal'}
              </span>
              <ChevronDown size={14} color="#78716c" />
            </div>

            {profileMenuOpen && (
              <div style={{
                position: 'absolute', top: '48px', right: 0, width: 220,
                background: '#ffffff', border: '1px solid #f0e2d2', borderRadius: '16px',
                boxShadow: '0 14px 36px rgba(140, 85, 45, 0.16)', padding: '0.5rem', zIndex: 99
              }}>
                <div style={{ padding: '0.5rem 0.75rem', borderBottom: '1px solid #f5ece2', marginBottom: '0.35rem' }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#1c1917' }}>{user?.name || 'Tisa Biswal'}</div>
                  <div style={{ fontSize: '0.7rem', color: '#78716c', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.email}</div>
                </div>
                <button
                  type="button"
                  onClick={() => { setActiveTab('reminders'); setProfileMenuOpen(false); }}
                  style={{ width: '100%', textAlign: 'left', padding: '0.5rem 0.75rem', borderRadius: '10px', background: 'transparent', border: 'none', color: '#44403c', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}
                >
                  Care Reminders
                </button>
                {(user?.role === 'admin' && user?.email?.toLowerCase() === 'tisabiswal29@gmail.com') && (
                  <button
                    type="button"
                    onClick={() => { setActiveTab('admin-portal'); setProfileMenuOpen(false); }}
                    style={{ width: '100%', textAlign: 'left', padding: '0.5rem 0.75rem', borderRadius: '10px', background: '#fff5f5', border: 'none', color: '#dc2626', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}
                  >
                    Admin Registry
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => { setProfileMenuOpen(false); handleLogout(); }}
                  style={{ width: '100%', textAlign: 'left', padding: '0.5rem 0.75rem', borderRadius: '10px', background: 'transparent', border: 'none', color: '#c2410c', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', marginTop: '0.25rem' }}
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </header>

        <div style={{ position: 'relative', zIndex: 2 }}>
          {renderContent()}
        </div>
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

      <DemoGuideModal
        isOpen={demoGuideOpen}
        onClose={() => setDemoGuideOpen(false)}
        theme="warm"
        isAuthenticated={true}
        onNavigateTab={(tab) => setActiveTab(tab)}
      />

      <Chatbot />
    </div>
  )
}

export default App
