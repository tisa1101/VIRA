import React, { useState, useEffect, useRef } from 'react'
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Check,
  Plus,
  Trash2,
  Droplets,
  Eye,
  Sparkles,
  Stethoscope,
  Pencil,
  Mail,
  SlidersHorizontal,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Send
} from 'lucide-react'
import { API_BASE, fetchWithRetry } from '../config/api'

const WEEK_QUOTES = [
  'A reminder that every situation in life is temporary. So when life is good, make sure you enjoy and receive it fully. When life is not so good, remember that it will not last forever and better days are on the way.',
  'Consistency in small daily rituals — hydration, 20-20-20 eye rests, and mindful hygiene — compounds into decades of resilient vision and oral wellness.'
]

const SUBTITLE_MAP = {
  diet: 'Keep your eyes and mouth hydrated',
  hydration: 'Keep your eyes and mouth hydrated',
  eye: 'Look 20 ft away for 20 sec, every 20 min',
  oral: 'Maintain good oral hygiene',
  checkup: 'Routine clinical screening & prevention'
}

const CATEGORY_VISUALS = {
  diet: {
    bg: '#e0f2fe',
    iconColor: '#0284c7',
    label: 'Hydration & Diet',
    Icon: Droplets
  },
  hydration: {
    bg: '#e0f2fe',
    iconColor: '#0284c7',
    label: 'Hydration',
    Icon: Droplets
  },
  eye: {
    bg: '#ede9fe',
    iconColor: '#6d28d9',
    label: 'Eye Care',
    Icon: Eye
  },
  oral: {
    bg: '#dcfce7',
    iconColor: '#15803d',
    label: 'Oral Hygiene',
    Icon: Sparkles
  },
  checkup: {
    bg: '#ffedd5',
    iconColor: '#c2410c',
    label: 'Clinical Checkup',
    Icon: Stethoscope
  }
}

function getCategoryVisual(type, title = '') {
  const lowerTitle = (title || '').toLowerCase()
  if (lowerTitle.includes('water') || lowerTitle.includes('hydrat') || lowerTitle.includes('juice')) {
    return CATEGORY_VISUALS.hydration
  }
  if (lowerTitle.includes('brush') || lowerTitle.includes('floss') || lowerTitle.includes('oral')) {
    return CATEGORY_VISUALS.oral
  }
  if (lowerTitle.includes('eye') || lowerTitle.includes('20-20-20') || lowerTitle.includes('vision')) {
    return CATEGORY_VISUALS.eye
  }
  return CATEGORY_VISUALS[type] || CATEGORY_VISUALS.checkup
}

function buildWeekDays(anchorDate) {
  const d = new Date(anchorDate)
  const day = d.getDay()
  // Monday start
  const diffToMon = (day === 0 ? -6 : 1 - day)
  const monday = new Date(d)
  monday.setDate(d.getDate() + diffToMon)

  const days = []
  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  for (let i = 0; i < 7; i++) {
    const dt = new Date(monday)
    dt.setDate(monday.getDate() + i)
    days.push({
      key: dt.toISOString().slice(0, 10),
      dayName: labels[i],
      dateNum: dt.getDate(),
      fullDate: dt
    })
  }
  return days
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good Morning'
  if (h < 17) return 'Good Afternoon'
  return 'Good Evening'
}

export default function Reminders({ user }) {
  const firstName = (user?.name || user?.email?.split('@')[0] || 'Patient').split(' ')[0]
  const userEmail = user?.email || ''

  const [selectedDate, setSelectedDate] = useState(() => new Date())
  const [reminders, setReminders] = useState([
    { id: 1, title: 'Drink a glass of water', subtitle: 'Keep your eyes and mouth hydrated', time: '09:00', type: 'diet' },
    { id: 2, title: '20-20-20 Eye Break', subtitle: 'Look 20 ft away for 20 sec, every 20 min', time: '14:00', type: 'eye' },
    { id: 3, title: 'Brush Teeth', subtitle: 'Maintain good oral hygiene', time: '22:00', type: 'oral' },
    { id: 4, title: 'Monthly Vision Refraction Checkup', subtitle: 'Landolt C self-assessment & macular check', time: '10:00', type: 'checkup' }
  ])
  const [completedMap, setCompletedMap] = useState(() => {
    try {
      const saved = localStorage.getItem(`dr_glance_rem_done_${userEmail || 'guest'}`)
      if (saved) return JSON.parse(saved)
    } catch (_) {}
    return { 1: true, 2: true, 4: true } // Starts with 3 of 4 (75%) matching reference rhythm
  })
  const [activeRowId, setActiveRowId] = useState(1)
  const [showAll, setShowAll] = useState(false)

  // New reminder form
  const [newTitle, setNewTitle] = useState('')
  const [newTime, setNewTime] = useState('09:00')
  const [newType, setNewType] = useState('eye')
  const [creating, setCreating] = useState(false)
  const titleInputRef = useRef(null)

  // Digest & Email Preferences drawer
  const [showDigestTools, setShowDigestTools] = useState(false)
  const [sendingDigest, setSendingDigest] = useState(false)
  const [digestBanner, setDigestBanner] = useState(null)
  const [prefs, setPrefs] = useState({
    checkup_reminders: true,
    diet_tips: true,
    eye_care: true,
    oral_hygiene: true,
    preferred_time: '09:00'
  })
  const [savingPrefs, setSavingPrefs] = useState(false)

  useEffect(() => {
    fetchWithRetry(`${API_BASE}/api/reminders/`, { method: 'GET' })
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (data?.reminders && Array.isArray(data.reminders) && data.reminders.length > 0) {
          setReminders(data.reminders)
          setActiveRowId(data.reminders[0].id)
        }
      })
      .catch(() => {})

    if (userEmail) {
      fetchWithRetry(`${API_BASE}/api/reminders/preferences/${encodeURIComponent(userEmail)}`)
        .then(r => (r.ok ? r.json() : null))
        .then(data => {
          if (data && data.user_email) setPrefs(data)
        })
        .catch(() => {})
    }
  }, [userEmail])

  useEffect(() => {
    try {
      localStorage.setItem(`dr_glance_rem_done_${userEmail || 'guest'}`, JSON.stringify(completedMap))
    } catch (_) {}
  }, [completedMap, userEmail])

  const weekDays = buildWeekDays(selectedDate)
  const selectedKey = selectedDate.toISOString().slice(0, 10)
  const formattedHeaderDate = selectedDate.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })

  const shiftWeek = (deltaDays) => {
    const next = new Date(selectedDate)
    next.setDate(selectedDate.getDate() + deltaDays)
    setSelectedDate(next)
  }

  const toggleCompleted = (id) => {
    setCompletedMap(prev => ({ ...prev, [id]: !prev[id] }))
    setActiveRowId(id)
  }

  const handleAddReminder = async (e) => {
    e.preventDefault()
    if (!newTitle.trim()) return
    setCreating(true)
    const payload = {
      title: newTitle.trim(),
      time: newTime || '09:00',
      type: newType || 'eye'
    }
    try {
      const res = await fetchWithRetry(`${API_BASE}/api/reminders/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      if (res.ok) {
        const data = await res.json()
        if (data?.reminders) {
          setReminders(data.reminders)
          const added = data.reminders[data.reminders.length - 1]
          if (added) setActiveRowId(added.id)
        }
      } else {
        throw new Error('offline')
      }
    } catch (_) {
      const localItem = { ...payload, id: Date.now() }
      setReminders(prev => [...prev, localItem])
      setActiveRowId(localItem.id)
    } finally {
      setNewTitle('')
      setCreating(false)
    }
  }

  const handleDeleteReminder = async (e, id) => {
    e.stopPropagation()
    setReminders(prev => prev.filter(r => r.id !== id))
    try {
      await fetchWithRetry(`${API_BASE}/api/reminders/${id}`, { method: 'DELETE' })
    } catch (_) {}
  }

  const handleSendDigest = async () => {
    if (!userEmail) {
      setDigestBanner({ ok: false, text: 'Sign in with an email address to receive clinical digests.' })
      return
    }
    setSendingDigest(true)
    setDigestBanner(null)
    try {
      const res = await fetchWithRetry(`${API_BASE}/api/reminders/send-daily-digest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userEmail, name: user?.name || firstName })
      })
      const data = await res.json()
      if (res.ok && data.success) {
        setDigestBanner({ ok: true, text: `Daily checkup & diet digest dispatched to ${userEmail}` })
      } else {
        setDigestBanner({ ok: false, text: data.detail || 'Could not dispatch digest right now.' })
      }
    } catch (err) {
      setDigestBanner({ ok: false, text: 'Backend unreachable — verify server status.' })
    } finally {
      setSendingDigest(false)
    }
  }

  const handleSavePrefs = async () => {
    if (!userEmail) return
    setSavingPrefs(true)
    try {
      const res = await fetchWithRetry(`${API_BASE}/api/reminders/preferences`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...prefs, user_email: userEmail })
      })
      if (res.ok) {
        setDigestBanner({ ok: true, text: 'Notification preferences saved.' })
      }
    } catch (_) {
      setDigestBanner({ ok: false, text: 'Unable to save preferences right now.' })
    } finally {
      setSavingPrefs(false)
    }
  }

  const visibleReminders = showAll ? reminders : reminders.slice(0, 4)
  const totalCount = reminders.length || 1
  const completedCount = reminders.filter(r => completedMap[r.id]).length
  const progressPct = Math.round((completedCount / totalCount) * 100)
  const radius = 34
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (progressPct / 100) * circumference

  return (
    <div style={{ maxWidth: '1180px', margin: '0 auto', paddingBottom: '2rem' }}>
      {/* Top Hero Row: Greeting + Week Strip + Blue Brushstroke Sticky Quote */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.45fr) minmax(290px, 0.95fr)',
          gap: '1.75rem',
          alignItems: 'start',
          marginBottom: '1.5rem'
        }}
      >
        {/* Left: Greeting & Week Calendar Strip */}
        <div>
          <h1
            style={{
              fontSize: 'clamp(1.75rem, 3vw, 2.35rem)',
              fontWeight: 800,
              color: '#1c1917',
              letterSpacing: '-0.03em',
              margin: '0 0 0.35rem 0',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            {getGreeting()}, {firstName} <span style={{ fontSize: '1.85rem' }}>👋</span>
          </h1>
          <p style={{ color: '#78716c', fontSize: '0.96rem', margin: '0 0 1.25rem 0' }}>
            Stay consistent with simple care reminders for your eye and oral health.
          </p>

          {/* Date Selector Header */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.85rem',
              marginBottom: '0.95rem'
            }}
          >
            <button
              type="button"
              onClick={() => shiftWeek(-7)}
              aria-label="Previous week"
              style={{
                background: 'rgba(255,255,255,0.85)',
                border: '1px solid #f0e2d2',
                borderRadius: '10px',
                width: '30px',
                height: '30px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#57534e',
                cursor: 'pointer'
              }}
            >
              <ChevronLeft size={16} />
            </button>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                fontWeight: 600,
                fontSize: '0.92rem',
                color: '#44403c'
              }}
            >
              <Calendar size={16} color="#e97a26" />
              <span>{formattedHeaderDate}</span>
            </div>

            <button
              type="button"
              onClick={() => shiftWeek(7)}
              aria-label="Next week"
              style={{
                background: 'rgba(255,255,255,0.85)',
                border: '1px solid #f0e2d2',
                borderRadius: '10px',
                width: '30px',
                height: '30px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#57534e',
                cursor: 'pointer'
              }}
            >
              <ChevronRight size={16} />
            </button>
          </div>

          {/* 7-Day Horizontal Pill Strip */}
          <div
            style={{
              display: 'flex',
              gap: '0.55rem',
              flexWrap: 'wrap'
            }}
          >
            {weekDays.map(d => {
              const isSelected = d.key === selectedKey
              return (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => setSelectedDate(d.fullDate)}
                  style={{
                    minWidth: '62px',
                    padding: '0.6rem 0.7rem',
                    borderRadius: '16px',
                    border: isSelected ? '1px solid #e97a26' : '1px solid #f2e7dc',
                    background: isSelected
                      ? 'linear-gradient(145deg, #f28a35 0%, #e97a26 100%)'
                      : 'rgba(255, 255, 255, 0.92)',
                    color: isSelected ? '#ffffff' : '#1c1917',
                    boxShadow: isSelected
                      ? '0 10px 22px rgba(233, 122, 38, 0.28)'
                      : '0 4px 12px rgba(175, 115, 65, 0.05)',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '0.18rem',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      color: isSelected ? 'rgba(255,255,255,0.92)' : '#78716c'
                    }}
                  >
                    {d.dayName}
                  </span>
                  <span style={{ fontSize: '1.05rem', fontWeight: 800 }}>{d.dateNum}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Right: Blue Brushstroke Sticky-Note Quote Card with Pushpins */}
        <div
          style={{
            position: 'relative',
            padding: '1.25rem 1.45rem',
            borderRadius: '20px',
            background:
              'linear-gradient(135deg, rgba(219, 234, 254, 0.92) 0%, rgba(232, 242, 255, 0.96) 55%, rgba(213, 232, 255, 0.9) 100%)',
            border: '1px dashed rgba(96, 165, 250, 0.45)',
            boxShadow: '0 12px 28px rgba(59, 130, 246, 0.08)',
            transform: 'rotate(-0.8deg)'
          }}
        >
          {/* Blue pushpin top-left */}
          <span
            style={{
              position: 'absolute',
              top: '-6px',
              left: '14px',
              width: '18px',
              height: '18px',
              borderRadius: '50%',
              background: 'radial-gradient(circle at 35% 35%, #60a5fa, #2563eb)',
              boxShadow: '0 3px 6px rgba(37, 99, 235, 0.35)'
            }}
          />
          {/* Blue pushpin bottom-right */}
          <span
            style={{
              position: 'absolute',
              bottom: '-6px',
              right: '24px',
              width: '17px',
              height: '17px',
              borderRadius: '50%',
              background: 'radial-gradient(circle at 35% 35%, #60a5fa, #1d4ed8)',
              boxShadow: '0 3px 6px rgba(37, 99, 235, 0.35)'
            }}
          />
          {/* Tiny orange burst rays top-right */}
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            style={{ position: 'absolute', top: '8px', right: '-10px', opacity: 0.85 }}
          >
            <path d="M5 12 L13 7 M8 16 L16 14 M11 20 L17 20" stroke="#e97a26" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
          <p
            style={{
              margin: 0,
              fontSize: '0.84rem',
              lineHeight: 1.55,
              color: '#1e3a5f',
              fontStyle: 'italic',
              fontWeight: 500,
              textAlign: 'center'
            }}
          >
            {WEEK_QUOTES[0]}
          </p>
        </div>
      </div>

      {/* Main Two-Column Content Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.45fr) minmax(300px, 0.95fr)',
          gap: '1.5rem',
          alignItems: 'start'
        }}
      >
        {/* Left Card: Daily Reminders Timeline */}
        <div
          style={{
            background: '#ffffff',
            borderRadius: '26px',
            border: '1px solid #f2e7dc',
            boxShadow: '0 12px 34px rgba(175, 115, 65, 0.07)',
            padding: '1.55rem 1.65rem 1.85rem',
            position: 'relative'
          }}
        >
          {/* Card Header */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1.25rem'
            }}
          >
            <h2 style={{ margin: 0, fontSize: '1.22rem', fontWeight: 700, color: '#1c1917' }}>
              Daily Reminders
            </h2>
            <button
              type="button"
              onClick={() => setShowAll(prev => !prev)}
              style={{
                background: 'none',
                border: 'none',
                color: '#d96b1f',
                fontWeight: 600,
                fontSize: '0.88rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                cursor: 'pointer'
              }}
            >
              <span>{showAll ? 'Show Compact' : 'See All'}</span>
              <ArrowRight size={15} />
            </button>
          </div>

          {/* Reminder Timeline List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', position: 'relative' }}>
            {visibleReminders.map((item, idx) => {
              const isDone = Boolean(completedMap[item.id])
              const isHighlighted = activeRowId === item.id || (idx === 0 && !activeRowId)
              const visual = getCategoryVisual(item.type, item.title)
              const ItemIcon = visual.Icon
              const subtitle = item.subtitle || SUBTITLE_MAP[item.type] || 'Daily preventive care habit'

              return (
                <div
                  key={item.id}
                  onClick={() => toggleCompleted(item.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.9rem',
                    cursor: 'pointer',
                    position: 'relative'
                  }}
                >
                  {/* Vertical connecting line between check circles */}
                  {idx < visibleReminders.length - 1 && (
                    <span
                      style={{
                        position: 'absolute',
                        left: '11px',
                        top: '32px',
                        bottom: '-22px',
                        width: '2px',
                        borderLeft: '2px dotted #eadcd0',
                        zIndex: 0
                      }}
                    />
                  )}

                  {/* Timeline Check Circle */}
                  <button
                    type="button"
                    aria-label={isDone ? 'Mark incomplete' : 'Mark complete'}
                    onClick={(e) => {
                      e.stopPropagation()
                      toggleCompleted(item.id)
                    }}
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      border: isDone ? 'none' : '1.8px solid #d6c8bc',
                      background: isDone ? '#e97a26' : '#ffffff',
                      color: '#ffffff',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      zIndex: 1,
                      cursor: 'pointer',
                      boxShadow: isDone ? '0 3px 8px rgba(233, 122, 38, 0.28)' : 'none',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    {isDone && <Check size={13} strokeWidth={3} />}
                  </button>

                  {/* Row Card Pill */}
                  <div
                    style={{
                      flex: 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '1rem',
                      padding: '0.85rem 1.05rem',
                      borderRadius: '18px',
                      background: isHighlighted ? '#fff3e8' : '#fcfaf7',
                      border: isHighlighted ? '1px solid #fad7b8' : '1px solid #f4ece3',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', minWidth: 0 }}>
                      <div
                        style={{
                          width: '44px',
                          height: '44px',
                          borderRadius: '14px',
                          background: visual.bg,
                          color: visual.iconColor,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}
                      >
                        <ItemIcon size={21} strokeWidth={2.1} />
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: '0.97rem',
                            color: '#1c1917',
                            textDecoration: isDone ? 'none' : 'none',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }}
                        >
                          {item.title}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: '#78716c', marginTop: '0.12rem' }}>
                          {subtitle}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          padding: '0.32rem 0.7rem',
                          borderRadius: '999px',
                          background: '#ffffff',
                          border: '1px solid #efe4d9',
                          fontSize: '0.82rem',
                          fontWeight: 600,
                          color: '#44403c'
                        }}
                      >
                        <Clock size={13} color="#78716c" />
                        <span>{item.time}</span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => handleDeleteReminder(e, item.id)}
                        title="Remove reminder"
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: '#a8a29e',
                          cursor: 'pointer',
                          padding: '0.25rem',
                          display: 'inline-flex',
                          alignItems: 'center'
                        }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}

            {reminders.length === 0 && (
              <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: '#78716c' }}>
                No reminders scheduled yet. Use the form on the right to add one.
              </div>
            )}
          </div>

          {/* Floating Orange + Quick-Add Trigger */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.35rem' }}>
            <button
              type="button"
              onClick={() => setShowDigestTools(prev => !prev)}
              style={{
                background: '#fff7ef',
                border: '1px solid #f7dec4',
                borderRadius: '999px',
                padding: '0.5rem 0.95rem',
                color: '#c25e14',
                fontSize: '0.82rem',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                cursor: 'pointer'
              }}
            >
              <Mail size={14} />
              <span>{showDigestTools ? 'Hide Email Digest Tools' : 'Email Digest & Alert Settings'}</span>
            </button>

            <button
              type="button"
              aria-label="Focus new reminder input"
              onClick={() => titleInputRef.current?.focus()}
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                border: 'none',
                background: 'linear-gradient(145deg, #f28a35 0%, #e97a26 100%)',
                color: '#ffffff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 10px 24px rgba(233, 122, 38, 0.36)'
              }}
            >
              <Plus size={22} strokeWidth={2.5} />
            </button>
          </div>

          {/* Expandable Clinical Email Digest & Preferences Drawer */}
          {showDigestTools && (
            <div
              style={{
                marginTop: '1.1rem',
                padding: '1.15rem',
                borderRadius: '18px',
                background: '#fdf8f3',
                border: '1px solid #f0e0d0'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.8rem',
                  marginBottom: '0.9rem'
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.94rem', color: '#1c1917' }}>
                    Clinical Daily Digest Email
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#78716c' }}>
                    Receive personalized scan follow-ups & nutrient tips at {userEmail || 'your account email'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleSendDigest}
                  disabled={sendingDigest}
                  style={{
                    background: '#e97a26',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '999px',
                    padding: '0.55rem 1.05rem',
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    cursor: sendingDigest ? 'not-allowed' : 'pointer',
                    opacity: sendingDigest ? 0.7 : 1
                  }}
                >
                  <Send size={14} />
                  <span>{sendingDigest ? 'Sending...' : 'Send Digest Now'}</span>
                </button>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', alignItems: 'center' }}>
                {[
                  { key: 'eye_care', label: 'Eye Care' },
                  { key: 'oral_hygiene', label: 'Oral Hygiene' },
                  { key: 'diet_tips', label: 'Bio-Nutrients' },
                  { key: 'checkup_reminders', label: 'Checkup Alerts' }
                ].map(opt => (
                  <label
                    key={opt.key}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      padding: '0.38rem 0.75rem',
                      borderRadius: '999px',
                      background: '#ffffff',
                      border: '1px solid #ede0d2',
                      fontSize: '0.8rem',
                      color: '#44403c',
                      cursor: 'pointer'
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(prefs[opt.key])}
                      onChange={e => setPrefs(p => ({ ...p, [opt.key]: e.target.checked }))}
                      style={{ accentColor: '#e97a26', width: 'auto' }}
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
                <button
                  type="button"
                  onClick={handleSavePrefs}
                  disabled={savingPrefs}
                  style={{
                    marginLeft: 'auto',
                    background: '#ffffff',
                    border: '1px solid #e97a26',
                    color: '#e97a26',
                    borderRadius: '999px',
                    padding: '0.38rem 0.9rem',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem'
                  }}
                >
                  <SlidersHorizontal size={13} />
                  <span>{savingPrefs ? 'Saving...' : 'Save Preferences'}</span>
                </button>
              </div>

              {digestBanner && (
                <div
                  style={{
                    marginTop: '0.8rem',
                    padding: '0.6rem 0.9rem',
                    borderRadius: '12px',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    background: digestBanner.ok ? '#dcfce7' : '#fee2e2',
                    color: digestBanner.ok ? '#166534' : '#991b1b'
                  }}
                >
                  {digestBanner.text}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Progress Ring Card + Add New Reminder Card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
          {/* Your Progress This Week */}
          <div
            style={{
              background: '#ffffff',
              borderRadius: '26px',
              border: '1px solid #f2e7dc',
              boxShadow: '0 12px 34px rgba(175, 115, 65, 0.07)',
              padding: '1.45rem 1.55rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.1rem' }}>
              <div
                style={{
                  width: '30px',
                  height: '30px',
                  borderRadius: '9px',
                  background: '#ffedd5',
                  color: '#e97a26',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <BarChart3 size={17} />
              </div>
              <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#1c1917' }}>
                Your Progress This Week
              </h2>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1.35rem' }}>
              {/* Donut Gauge */}
              <div style={{ position: 'relative', width: '90px', height: '90px', flexShrink: 0 }}>
                <svg width="90" height="90" viewBox="0 0 90 90" style={{ transform: 'rotate(-90deg)' }}>
                  <circle cx="45" cy="45" r={radius} fill="none" stroke="#fae5d2" strokeWidth="9" />
                  <circle
                    cx="45"
                    cy="45"
                    r={radius}
                    fill="none"
                    stroke="#e97a26"
                    strokeWidth="9"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dashoffset 0.4s ease' }}
                  />
                </svg>
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.15rem',
                    fontWeight: 800,
                    color: '#1c1917'
                  }}
                >
                  {progressPct}%
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.94rem', fontWeight: 600, color: '#44403c', marginBottom: '0.65rem' }}>
                  {completedCount} of {reminders.length} reminders completed
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                  {reminders.map(r => {
                    const done = Boolean(completedMap[r.id])
                    return (
                      <span
                        key={r.id}
                        title={r.title}
                        style={{
                          width: '26px',
                          height: '26px',
                          borderRadius: '50%',
                          background: done ? '#e97a26' : '#ffffff',
                          border: done ? 'none' : '1.8px solid #d6c8bc',
                          color: '#ffffff',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        {done && <Check size={13} strokeWidth={3} />}
                      </span>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Add New Reminder Card */}
          <form
            onSubmit={handleAddReminder}
            style={{
              background: '#ffffff',
              borderRadius: '26px',
              border: '1px solid #f2e7dc',
              boxShadow: '0 12px 34px rgba(175, 115, 65, 0.07)',
              padding: '1.45rem 1.55rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
              <span
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  background: '#ffedd5',
                  color: '#e97a26',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Plus size={16} strokeWidth={2.5} />
              </span>
              <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#1c1917' }}>
                Add New Reminder
              </h2>
            </div>

            {/* Title pill input */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.6rem',
                padding: '0.68rem 0.95rem',
                borderRadius: '14px',
                background: '#fcfaf7',
                border: '1px solid #efe4d9',
                marginBottom: '0.85rem'
              }}
            >
              <Pencil size={15} color="#a8a29e" />
              <input
                ref={titleInputRef}
                type="text"
                placeholder="e.g., Take eye drops"
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                required
                style={{
                  border: 'none',
                  background: 'transparent',
                  padding: 0,
                  outline: 'none',
                  boxShadow: 'none',
                  fontSize: '0.92rem',
                  color: '#1c1917',
                  width: '100%'
                }}
              />
            </div>

            {/* Time + Type side-by-side selectors */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.05rem' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  padding: '0.58rem 0.85rem',
                  borderRadius: '14px',
                  background: '#fcfaf7',
                  border: '1px solid #efe4d9'
                }}
              >
                <Clock size={15} color="#78716c" />
                <input
                  type="time"
                  value={newTime}
                  onChange={e => setNewTime(e.target.value)}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    padding: 0,
                    outline: 'none',
                    boxShadow: 'none',
                    fontSize: '0.88rem',
                    color: '#44403c',
                    fontWeight: 600,
                    width: '100%'
                  }}
                />
              </div>

              <select
                value={newType}
                onChange={e => setNewType(e.target.value)}
                style={{
                  padding: '0.58rem 0.85rem',
                  borderRadius: '14px',
                  background: '#fcfaf7',
                  border: '1px solid #efe4d9',
                  fontSize: '0.88rem',
                  color: '#44403c',
                  fontWeight: 600
                }}
              >
                <option value="eye">Eye Care</option>
                <option value="oral">Oral Hygiene</option>
                <option value="diet">Hydration & Diet</option>
                <option value="checkup">Clinical Checkup</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={creating}
              style={{
                width: '100%',
                padding: '0.85rem 1.2rem',
                borderRadius: '999px',
                border: 'none',
                background: 'linear-gradient(145deg, #f28a35 0%, #e97a26 100%)',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: '0.96rem',
                cursor: creating ? 'wait' : 'pointer',
                boxShadow: '0 10px 24px rgba(233, 122, 38, 0.28)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.45rem'
              }}
            >
              <CheckCircle2 size={17} />
              <span>{creating ? 'Adding...' : 'Create Reminder'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
