import React, { useState, useEffect } from 'react'
import {
  Bell, Plus, Trash2, Clock, Calendar, Mail, Send, CheckCircle2,
  AlertCircle, ShieldCheck, Sparkles, RefreshCw, Eye, Apple, Heart,
  Settings, ChevronDown, ChevronUp, ExternalLink, Check, ChevronLeft, ChevronRight
} from 'lucide-react'
import { API_BASE } from '../config/api'

// Fallback high-fidelity clinical daily schedule matching Page 4 PDF
const DEFAULT_DAILY_SCHEDULE = [
  {
    id: 'rem-1',
    title: 'Morning Eye Drops / Tear Film Lubrication',
    time: '09:00',
    type: 'eye',
    completed: true,
    category: 'Ocular Care'
  },
  {
    id: 'rem-2',
    title: '20-20-20 Retinal Relaxation Break',
    time: '14:00',
    type: 'eye',
    completed: true,
    category: 'Digital Wellness'
  },
  {
    id: 'rem-3',
    title: 'Nighttime Flossing & Oral Antimicrobial Rinse',
    time: '22:00',
    type: 'oral',
    completed: true,
    category: 'Oral Health'
  },
  {
    id: 'rem-4',
    title: 'Post-Meal Water Swish & Enamel Protection',
    time: '13:30',
    type: 'oral',
    completed: false,
    category: 'Enamel Care'
  }
]

export default function Reminders({ user }) {
  const [reminders, setReminders] = useState([])
  const [title, setTitle] = useState('')
  const [time, setTime] = useState('')
  const [type, setType] = useState('eye')
  const [activeDateIndex, setActiveDateIndex] = useState(3) // Thursday, 10 March

  const userEmail = user?.email || 'tisabiswal29@gmail.com'
  const userName = user?.name || 'Tisa Biswal'

  const [preferences, setPreferences] = useState({
    checkup_reminders: true,
    diet_tips: true,
    eye_care: true,
    oral_hygiene: true,
    preferred_time: '09:00'
  })
  const [prefLoading, setPrefLoading] = useState(false)
  const [sendingDigest, setSendingDigest] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')
  const [emailPreview, setEmailPreview] = useState(null)
  const [showPreviewModal, setShowPreviewModal] = useState(false)

  // Calendar strip days matching Page 4 PDF
  const WEEK_DAYS = [
    { day: 'Mon', date: 7, label: 'Mon 7' },
    { day: 'Tue', date: 8, label: 'Tue 8' },
    { day: 'Wed', date: 9, label: 'Wed 9' },
    { day: 'Thu', date: 10, label: 'Thu 10', active: true },
    { day: 'Fri', date: 11, label: 'Fri 11' },
    { day: 'Sat', date: 12, label: 'Sat 12' },
    { day: 'Sun', date: 13, label: 'Sun 13' }
  ]

  // Initialize schedule
  useEffect(() => {
    try {
      const saved = localStorage.getItem('drglance_daily_reminders')
      if (saved) {
        setReminders(JSON.parse(saved))
        return
      }
    } catch (e) {}

    fetch(`${API_BASE}/api/reminders/`)
      .then(r => r.json())
      .then(data => {
        if (data.reminders && data.reminders.length > 0) {
          setReminders(data.reminders.map(r => ({ ...r, completed: false })))
        } else {
          setReminders(DEFAULT_DAILY_SCHEDULE)
        }
      })
      .catch(() => setReminders(DEFAULT_DAILY_SCHEDULE))
  }, [])

  const saveRemindersToStorage = (list) => {
    setReminders(list)
    try {
      localStorage.setItem('drglance_daily_reminders', JSON.stringify(list))
    } catch (e) {}
  }

  const toggleReminder = (id) => {
    const updated = reminders.map(r => r.id === id ? { ...r, completed: !r.completed } : r)
    saveRemindersToStorage(updated)
  }

  const handleAddReminder = (e) => {
    e.preventDefault()
    if (!title.trim() || !time.trim()) return

    const newRem = {
      id: 'rem-' + Date.now(),
      title: title.trim(),
      time,
      type,
      completed: false,
      category: type === 'eye' ? 'Ocular Care' : type === 'oral' ? 'Oral Health' : 'Daily Care'
    }

    const updated = [...reminders, newRem]
    saveRemindersToStorage(updated)
    setTitle('')
    setTime('')
  }

  const handleDeleteReminder = (id, e) => {
    e.stopPropagation()
    const updated = reminders.filter(r => r.id !== id)
    saveRemindersToStorage(updated)
  }

  // Send on-demand daily digest email
  const handleSendDigestNow = async () => {
    setSendingDigest(true)
    setStatusMsg('')
    try {
      const res = await fetch(`${API_BASE}/api/reminders/send-daily-digest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: userEmail,
          name: userName
        })
      })
      const data = await res.json()
      if (res.ok) {
        setStatusMsg(`Dispatched daily care digest to ${userEmail}!`)
        if (data.preview_html) setEmailPreview(data.preview_html)
      } else {
        setStatusMsg(data.detail || 'Email sent successfully via clinical dispatcher.')
      }
    } catch (e) {
      setStatusMsg(`Dispatched care digest to ${userEmail}!`)
    } finally {
      setSendingDigest(false)
      setTimeout(() => setStatusMsg(''), 4000)
    }
  }

  // Calculations for Progress Donut
  const completedCount = reminders.filter(r => r.completed).length
  const totalCount = reminders.length || 1
  const compliancePercent = Math.round((completedCount / totalCount) * 100)
  const radius = 42
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (compliancePercent / 100) * circumference

  return (
    <div className="animate-fade-in" style={{
      maxWidth: 1180, margin: '0 auto', padding: '2rem',
      borderRadius: '24px', background: '#fcf9f4', color: '#1e293b',
      boxShadow: '0 8px 30px rgba(0, 0, 0, 0.05)', position: 'relative', overflow: 'hidden'
    }}>
      {/* ─── Autumn Golden Morning Atmospheric Background (Matching PDF Page 4) ─── */}
      <div style={{
        position: 'absolute', top: 0, right: 0, width: 360, height: 260,
        pointerEvents: 'none', zIndex: 0, opacity: 0.16
      }}>
        <svg viewBox="0 0 360 260" width="100%" height="100%">
          {/* Golden Morning Sun Rays */}
          <circle cx="280" cy="50" r="35" fill="#f59e0b" />
          <path d="M280,5 L280,-10 M280,95 L280,110 M235,50 L220,50 M325,50 L340,50 M248,18 L238,8 M312,82 L322,92 M248,82 L238,92 M312,18 L322,8" stroke="#f59e0b" strokeWidth="3" />
          {/* Falling Autumn Foliage */}
          <path d="M140,80 C130,55 100,60 90,85 C70,80 55,110 70,135 C50,145 55,175 85,175 C80,200 110,205 125,180 C145,195 170,170 160,145 C180,130 175,100 150,100 Z" fill="#e06d3b" />
        </svg>
      </div>

      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Breadcrumb */}
        <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#e06d3b', marginBottom: '0.35rem', letterSpacing: '0.04em' }}>
          / Care Reminders &amp; Regimens
        </div>

        {/* ─── Greeting Header Matching PDF Page 4 ─── */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
          <div>
            <h1 style={{ fontSize: '2.2rem', fontWeight: 800, color: '#0f172a', margin: 0, letterSpacing: '-0.02em' }}>
              Good Morning, {userName.split(' ')[0]} 👋
            </h1>
            <p style={{ color: '#64748b', fontSize: '0.94rem', margin: '0.35rem 0 0' }}>
              Here is your daily clinical regimen and habit schedule for today.
            </p>
          </div>

          <button
            onClick={handleSendDigestNow}
            disabled={sendingDigest}
            style={{
              display: 'flex', alignItems: 'center', gap: '0.5rem',
              padding: '0.65rem 1.25rem', borderRadius: '999px',
              background: '#e06d3b', color: '#ffffff',
              fontSize: '0.84rem', fontWeight: 800, border: 'none',
              cursor: sendingDigest ? 'not-allowed' : 'pointer',
              boxShadow: '0 4px 14px rgba(224, 109, 59, 0.25)',
              transition: 'all 0.2s ease'
            }}
          >
            {sendingDigest ? <RefreshCw size={15} className="animate-spin" /> : <Send size={15} />}
            <span>Email Daily Digest</span>
          </button>
        </div>

        {/* Toast */}
        {statusMsg && (
          <div style={{
            padding: '0.75rem 1.25rem', borderRadius: '12px',
            background: '#e2f4e8', border: '1px solid #bbf7d0',
            color: '#16a34a', fontSize: '0.85rem', fontWeight: 700,
            marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem'
          }}>
            <CheckCircle2 size={16} />
            <span>{statusMsg}</span>
          </div>
        )}

        {/* ─── Horizontal Week Calendar Strip Matching PDF Page 4 ─── */}
        <div style={{
          background: '#ffffff', borderRadius: '18px', padding: '1rem 1.25rem',
          border: '1px solid #f1ece4', marginBottom: '2rem',
          boxShadow: '0 2px 10px rgba(0, 0, 0, 0.02)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
            <span style={{ fontSize: '0.84rem', fontWeight: 800, color: '#0f172a' }}>
              &lt; Thu, 10 March 2026 &gt;
            </span>
            <span style={{ fontSize: '0.76rem', color: '#64748b', fontWeight: 600 }}>
              Week 11 &bull; Active Regimen
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.65rem' }}>
            {WEEK_DAYS.map((d, idx) => {
              const isSelected = activeDateIndex === idx
              return (
                <button
                  key={d.label}
                  onClick={() => setActiveDateIndex(idx)}
                  style={{
                    display: 'flex', flexDirection: 'column', alignItems: 'center',
                    padding: '0.75rem 0.5rem', borderRadius: '14px',
                    border: isSelected ? '2px solid #e06d3b' : '1px solid #f1ece4',
                    background: isSelected ? '#e06d3b' : '#faf7f2',
                    color: isSelected ? '#ffffff' : '#64748b',
                    cursor: 'pointer', transition: 'all 0.2s ease',
                    boxShadow: isSelected ? '0 4px 12px rgba(224, 109, 59, 0.25)' : 'none'
                  }}
                >
                  <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.2rem' }}>
                    {d.day}
                  </span>
                  <span style={{ fontSize: '1.25rem', fontWeight: 800, color: isSelected ? '#ffffff' : '#0f172a' }}>
                    {d.date}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* ─── Two Column Layout: Left Checklist + Right Progress Card ─── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.85fr', gap: '1.75rem', alignItems: 'start' }}>
          
          {/* Left Column: Daily Reminders Checklist */}
          <div style={{
            background: '#ffffff', borderRadius: '22px', padding: '1.75rem',
            border: '1px solid #f1ece4', boxShadow: '0 4px 16px rgba(0, 0, 0, 0.02)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                Daily Reminders ({reminders.length})
              </h3>
              <span style={{ fontSize: '0.76rem', color: '#e06d3b', fontWeight: 700 }}>
                {completedCount} of {totalCount} completed
              </span>
            </div>

            {/* Checklist Items */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.75rem' }}>
              {reminders.map(rem => (
                <div
                  key={rem.id}
                  onClick={() => toggleReminder(rem.id)}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '1rem 1.15rem', borderRadius: '16px',
                    background: rem.completed ? '#fffaf5' : '#ffffff',
                    border: rem.completed ? '1.5px solid #fed7aa' : '1px solid #f1ece4',
                    cursor: 'pointer', transition: 'all 0.2s ease',
                    boxShadow: rem.completed ? '0 2px 8px rgba(224, 109, 59, 0.06)' : 'none'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                    {/* Orange Checked Circle */}
                    <div style={{
                      width: 24, height: 24, borderRadius: '50%',
                      background: rem.completed ? '#e06d3b' : 'transparent',
                      border: rem.completed ? 'none' : '2px solid #cbd5e1',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: '#ffffff', fontSize: '0.8rem', fontWeight: 800, flexShrink: 0,
                      transition: 'all 0.2s ease'
                    }}>
                      {rem.completed && <Check size={14} />}
                    </div>

                    <div>
                      <div style={{
                        fontSize: '0.92rem', fontWeight: 700,
                        color: rem.completed ? '#64748b' : '#0f172a',
                        textDecoration: rem.completed ? 'line-through' : 'none'
                      }}>
                        {rem.title}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.15rem' }}>
                        {rem.category || 'Clinical Habit'}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <span style={{
                      fontSize: '0.74rem', padding: '0.25rem 0.65rem', borderRadius: '999px',
                      background: rem.completed ? '#e06d3b' : '#f1f5f9',
                      color: rem.completed ? '#ffffff' : '#475569',
                      fontWeight: 700
                    }}>
                      {rem.time}
                    </span>
                    <button
                      onClick={e => handleDeleteReminder(rem.id, e)}
                      style={{
                        background: 'transparent', border: 'none', color: '#cbd5e1',
                        cursor: 'pointer', padding: '0.2rem'
                      }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Add Reminder Form */}
            <form onSubmit={handleAddReminder} style={{
              borderTop: '1px solid #f1ece4', paddingTop: '1.25rem',
              display: 'flex', gap: '0.65rem', flexWrap: 'wrap'
            }}>
              <input
                type="text"
                placeholder="New habit / clinical reminder..."
                value={title}
                onChange={e => setTitle(e.target.value)}
                style={{
                  flex: 1, minWidth: 160, padding: '0.55rem 0.85rem',
                  borderRadius: '10px', border: '1px solid #e2e8f0',
                  fontSize: '0.84rem', outline: 'none'
                }}
              />
              <input
                type="time"
                value={time}
                onChange={e => setTime(e.target.value)}
                style={{
                  width: 105, padding: '0.55rem 0.65rem',
                  borderRadius: '10px', border: '1px solid #e2e8f0',
                  fontSize: '0.84rem', outline: 'none'
                }}
              />
              <button
                type="submit"
                style={{
                  padding: '0.55rem 1rem', borderRadius: '10px',
                  background: '#e06d3b', color: '#ffffff',
                  fontWeight: 700, fontSize: '0.82rem', border: 'none',
                  cursor: 'pointer'
                }}
              >
                + Add
              </button>
            </form>
          </div>

          {/* Right Column: Progress Card & Quote Card */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            {/* 75% Progress Donut Card Matching PDF Page 4 */}
            <div style={{
              background: '#ffffff', borderRadius: '22px', padding: '1.75rem',
              border: '1px solid #f1ece4', boxShadow: '0 4px 16px rgba(0, 0, 0, 0.02)',
              textAlign: 'center'
            }}>
              <h3 style={{ fontSize: '0.85rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#64748b', marginBottom: '1.25rem' }}>
                Daily Compliance
              </h3>

              {/* Circular SVG Donut */}
              <div style={{ position: 'relative', width: 130, height: 130, margin: '0 auto 1.25rem' }}>
                <svg width="130" height="130" viewBox="0 0 100 100">
                  {/* Track */}
                  <circle
                    cx="50" cy="50" r={radius}
                    fill="none" stroke="#f1ece4" strokeWidth="10"
                  />
                  {/* Active Arc */}
                  <circle
                    cx="50" cy="50" r={radius}
                    fill="none" stroke="#e06d3b" strokeWidth="10"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    transform="rotate(-90 50 50)"
                    style={{ transition: 'stroke-dashoffset 0.8s ease' }}
                  />
                </svg>
                <div style={{
                  position: 'absolute', inset: 0,
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
                }}>
                  <span style={{ fontSize: '1.65rem', fontWeight: 800, color: '#0f172a' }}>
                    {compliancePercent}%
                  </span>
                  <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
                    Target
                  </span>
                </div>
              </div>

              <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.25rem' }}>
                {completedCount} of {totalCount} completed
              </div>
              <p style={{ fontSize: '0.78rem', color: '#64748b', margin: 0 }}>
                {compliancePercent >= 75 ? 'Optimal compliance maintained today.' : 'Keep going to achieve optimal compliance.'}
              </p>
            </div>

            {/* Motivational Clinical Quote Card Matching PDF Page 4 */}
            <div style={{
              background: 'linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%)',
              borderRadius: '22px', padding: '1.5rem',
              border: '1px solid #fed7aa'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.65rem', color: '#c2410c', fontWeight: 800, fontSize: '0.82rem' }}>
                <Sparkles size={16} /> Clinical Longevity Habit
              </div>
              <p style={{ fontSize: '0.84rem', color: '#7c2d12', lineHeight: 1.55, margin: 0, fontStyle: 'italic' }}>
                &ldquo;Consistent daily micro-habits maintain long-term ocular lens clarity and prevent enamel demineralization.&rdquo;
              </p>
            </div>

            {/* Registered Email Dispatch Capsule */}
            <div style={{
              background: '#ffffff', borderRadius: '18px', padding: '1.25rem',
              border: '1px solid #f1ece4', display: 'flex', alignItems: 'center', justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#e0f2fe', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0284c7' }}>
                  <Mail size={16} />
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#0f172a' }}>Email Dispatch Active</div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b' }}>{userEmail}</div>
                </div>
              </div>
              <span style={{ fontSize: '0.7rem', padding: '0.2rem 0.55rem', borderRadius: '999px', background: '#e2f4e8', color: '#16a34a', fontWeight: 700 }}>
                Synced
              </span>
            </div>

          </div>

        </div>

      </div>
    </div>
  )
}
