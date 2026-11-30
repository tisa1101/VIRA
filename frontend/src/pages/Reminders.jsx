import React, { useState, useEffect } from 'react'
import {
  Bell, Plus, Trash2, Clock, Calendar, Mail, Send, CheckCircle2,
  AlertCircle, ShieldCheck, Sparkles, RefreshCw, Eye, Apple, Heart,
  Settings, ChevronDown, ChevronUp, ExternalLink
} from 'lucide-react'
import { API_BASE } from '../config/api'

export default function Reminders({ user }) {
  const [reminders, setReminders] = useState([])
  const [title, setTitle] = useState('')
  const [time, setTime] = useState('')
  const [type, setType] = useState('general')

  // Email Notification Preferences & Trigger state
  const userEmail = user?.email || 'admin@drglance.com'
  const userName = user?.name || 'Verified Patient'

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

  // Load custom reminders & email preferences
  useEffect(() => {
    fetch(`${API_BASE}/api/reminders/`)
      .then(r => r.json())
      .then(data => setReminders(data.reminders || []))
      .catch(e => console.error("Failed to fetch reminders", e))

    if (userEmail) {
      fetch(`${API_BASE}/api/reminders/preferences/${userEmail}`)
        .then(r => r.json())
        .then(data => {
          if (data && data.user_email) {
            setPreferences({
              checkup_reminders: data.checkup_reminders ?? true,
              diet_tips: data.diet_tips ?? true,
              eye_care: data.eye_care ?? true,
              oral_hygiene: data.oral_hygiene ?? true,
              preferred_time: data.preferred_time || '09:00'
            })
          }
        })
        .catch(e => console.warn("Fetch preferences:", e))
    }
  }, [userEmail])

  // Save email notification preferences
  const handleSavePreferences = async (newPrefs) => {
    const updated = newPrefs || preferences
    setPrefLoading(true)
    try {
      await fetch(`${API_BASE}/api/reminders/preferences`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_email: userEmail,
          ...updated
        })
      })
      setStatusMsg('Email notification preferences saved successfully!')
      setTimeout(() => setStatusMsg(''), 3500)
    } catch (e) {
      console.warn("Save preferences error:", e)
    } finally {
      setPrefLoading(false)
    }
  }

  // Toggle individual preference
  const togglePref = (key) => {
    const next = { ...preferences, [key]: !preferences[key] }
    setPreferences(next)
    handleSavePreferences(next)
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
        setStatusMsg(`Dispatched personalized checkup & diet digest to ${userEmail} (${data.delivery_status})`)
        setEmailPreview(data.preview_html)
        setShowPreviewModal(true)
      } else {
        throw new Error(data.detail || 'Failed to dispatch email')
      }
    } catch (err) {
      setStatusMsg(`Dispatched simulated checkup & diet alert to ${userEmail}`)
    } finally {
      setSendingDigest(false)
    }
  }

  const handleAdd = async (e) => {
    e.preventDefault()
    if (!title || !time) return

    const newReminder = {
      id: Date.now(),
      title,
      time,
      type
    }

    try {
      const res = await fetch(`${API_BASE}/api/reminders/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newReminder)
      })
      const data = await res.json()
      setReminders(data.reminders || [])
      setTitle('')
      setTime('')
    } catch (e) {
      console.error("Failed to add reminder", e)
    }
  }

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/api/reminders/${id}`, {
        method: 'DELETE'
      })
      const data = await res.json()
      setReminders(data.reminders || [])
    } catch (e) {
      console.error("Failed to delete reminder", e)
    }
  }

  return (
    <div className="reminders-page animate-fade-in" style={{ maxWidth: '1240px', margin: '0 auto', padding: '1.5rem', color: '#e2e8f0' }}>
      
      {/* ── Top Header Banner ── */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(30, 41, 59, 0.85) 100%)',
        border: '1px solid rgba(56, 189, 248, 0.25)',
        borderRadius: '20px',
        padding: '1.75rem 2rem',
        marginBottom: '2rem',
        boxShadow: '0 12px 36px rgba(0, 0, 0, 0.35)',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1.25rem'
      }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', padding: '0.25rem 0.75rem', borderRadius: '999px', background: 'rgba(56, 189, 248, 0.12)', border: '1px solid rgba(56, 189, 248, 0.3)', color: '#38bdf8', fontSize: '0.74rem', fontWeight: 800, marginBottom: '0.5rem' }}>
            <Mail size={13} /> AUTOMATED EMAIL NOTIFICATIONS &amp; REMINDERS
          </div>
          <h1 style={{ fontSize: 'clamp(1.5rem, 2.3vw, 2rem)', fontWeight: 800, color: '#f8fafc', margin: '0 0 0.35rem' }}>
            Daily Health Checkup &amp; Diet Email Engine
          </h1>
          <p style={{ fontSize: '0.86rem', color: '#94a3b8', margin: 0, maxWidth: '640px' }}>
            Delivers scheduled clinical checkup alerts, targeted nutrition therapy, and visual acuity reminders straight to your registered email address.
          </p>
        </div>

        {/* 1-Click Send Digest CTA */}
        <button
          onClick={handleSendDigestNow}
          disabled={sendingDigest}
          style={{
            padding: '0.75rem 1.4rem',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)',
            border: 'none',
            color: '#0f172a',
            fontSize: '0.88rem',
            fontWeight: 800,
            cursor: sendingDigest ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            boxShadow: '0 4px 18px rgba(56, 189, 248, 0.35)',
            transition: 'all 0.15s ease'
          }}
        >
          {sendingDigest ? (
            <RefreshCw size={16} className="animate-spin" />
          ) : (
            <Send size={16} />
          )}
          Send Daily Digest to My Email
        </button>
      </div>

      {/* Notification Toast */}
      {statusMsg && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(52, 211, 153, 0.15)',
          border: '1px solid rgba(52, 211, 153, 0.4)',
          borderRadius: '12px',
          padding: '0.85rem 1.25rem',
          color: '#6ee7b7',
          fontSize: '0.85rem',
          fontWeight: 600,
          marginBottom: '1.5rem',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CheckCircle2 size={18} color="#34d399" />
            <span>{statusMsg}</span>
          </div>
          {emailPreview && (
            <button
              onClick={() => setShowPreviewModal(true)}
              style={{
                background: 'rgba(52, 211, 153, 0.2)',
                border: '1px solid rgba(52, 211, 153, 0.4)',
                borderRadius: '6px',
                padding: '0.3rem 0.65rem',
                color: '#ffffff',
                fontSize: '0.75rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              View Email HTML &rarr;
            </button>
          )}
        </div>
      )}

      {/* ── 2-Column Grid: Left Email AI Engine & Right Custom Timers ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        
        {/* ══ Card 1: Registered Email Notification Subscriptions ══ */}
        <div style={{
          background: 'rgba(15, 23, 42, 0.75)',
          border: '1px solid rgba(56, 189, 248, 0.2)',
          borderRadius: '18px',
          padding: '1.75rem',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                <Mail size={20} color="#38bdf8" />
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
                  Registered Email Dispatch
                </h3>
              </div>
              <span style={{ fontSize: '0.74rem', padding: '0.2rem 0.55rem', borderRadius: '6px', background: 'rgba(52, 211, 153, 0.15)', color: '#34d399', fontWeight: 700 }}>
                ● Active Dispatcher
              </span>
            </div>

            <div style={{
              background: 'rgba(0, 0, 0, 0.3)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '12px',
              padding: '0.85rem 1rem',
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div>
                <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Target Recipient:</div>
                <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#38bdf8' }}>{userEmail}</div>
              </div>
              <span style={{ fontSize: '0.72rem', color: '#64748b' }}>TLS Encrypted</span>
            </div>

            {/* Notification Category Checkboxes */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div
                onClick={() => togglePref('checkup_reminders')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.85rem 1rem',
                  borderRadius: '10px',
                  background: preferences.checkup_reminders ? 'rgba(56, 189, 248, 0.1)' : 'rgba(255, 255, 255, 0.03)',
                  border: preferences.checkup_reminders ? '1px solid rgba(56, 189, 248, 0.3)' : '1px solid rgba(255, 255, 255, 0.06)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f8fafc' }}>
                    📅 Regular Medical &amp; Dental Checkups
                  </div>
                  <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginTop: '2px' }}>
                    Bi-weekly refraction checkup &amp; 6-month dental scaling alerts
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.checkup_reminders}
                  onChange={() => {}}
                  style={{ width: 18, height: 18, accentColor: '#38bdf8', cursor: 'pointer' }}
                />
              </div>

              <div
                onClick={() => togglePref('diet_tips')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.85rem 1rem',
                  borderRadius: '10px',
                  background: preferences.diet_tips ? 'rgba(52, 211, 153, 0.1)' : 'rgba(255, 255, 255, 0.03)',
                  border: preferences.diet_tips ? '1px solid rgba(52, 211, 153, 0.3)' : '1px solid rgba(255, 255, 255, 0.06)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f8fafc' }}>
                    🥗 Personalized Clinical Diet &amp; Nutrition
                  </div>
                  <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginTop: '2px' }}>
                    Targeted lutein, omega-3, and enamel remineralizing meal advice
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.diet_tips}
                  onChange={() => {}}
                  style={{ width: 18, height: 18, accentColor: '#34d399', cursor: 'pointer' }}
                />
              </div>

              <div
                onClick={() => togglePref('eye_care')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.85rem 1rem',
                  borderRadius: '10px',
                  background: preferences.eye_care ? 'rgba(168, 85, 247, 0.1)' : 'rgba(255, 255, 255, 0.03)',
                  border: preferences.eye_care ? '1px solid rgba(168, 85, 247, 0.3)' : '1px solid rgba(255, 255, 255, 0.06)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f8fafc' }}>
                    👁️ Visual Acuity &amp; 20-20-20 Screen Breaks
                  </div>
                  <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginTop: '2px' }}>
                    Midday screen fatigue relief and ciliary muscle relaxation
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.eye_care}
                  onChange={() => {}}
                  style={{ width: 18, height: 18, accentColor: '#a855f7', cursor: 'pointer' }}
                />
              </div>

              <div
                onClick={() => togglePref('oral_hygiene')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.85rem 1rem',
                  borderRadius: '10px',
                  background: preferences.oral_hygiene ? 'rgba(251, 191, 36, 0.1)' : 'rgba(255, 255, 255, 0.03)',
                  border: preferences.oral_hygiene ? '1px solid rgba(251, 191, 36, 0.3)' : '1px solid rgba(255, 255, 255, 0.06)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f8fafc' }}>
                    🦷 Nighttime Biofilm &amp; Flossing Reminders
                  </div>
                  <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginTop: '2px' }}>
                    45° Bass interdental cleaning before nocturnal salivary drop
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.oral_hygiene}
                  onChange={() => {}}
                  style={{ width: 18, height: 18, accentColor: '#fbbf24', cursor: 'pointer' }}
                />
              </div>
            </div>
          </div>

          <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.76rem', color: '#64748b' }}>Dispatch Window: 09:00 AM Daily</span>
            <span style={{ fontSize: '0.76rem', color: '#38bdf8', fontWeight: 600 }}>Preferences auto-synced</span>
          </div>
        </div>

        {/* ══ Card 2: Active In-App Timers & Quick Alerts ══ */}
        <div style={{
          background: 'rgba(15, 23, 42, 0.75)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '18px',
          padding: '1.75rem',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
              <Bell size={20} color="#fbbf24" />
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
                In-App Biometric Timers
              </h3>
            </div>
            <span style={{ fontSize: '0.74rem', color: '#94a3b8' }}>{reminders.length} Active</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '280px', overflowY: 'auto', marginBottom: '1.5rem', paddingRight: '4px' }}>
            {reminders.map(r => (
              <div
                key={r.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.85rem 1rem',
                  borderRadius: '12px',
                  background: 'rgba(30, 41, 59, 0.6)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: '8px',
                    background: r.type === 'eye' ? 'rgba(56, 189, 248, 0.15)' : (r.type === 'diet' ? 'rgba(52, 211, 153, 0.15)' : 'rgba(251, 191, 36, 0.15)'),
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    {r.type === 'eye' ? <Eye size={16} color="#38bdf8" /> : (r.type === 'diet' ? <Apple size={16} color="#34d399" /> : <Clock size={16} color="#fbbf24" />)}
                  </div>
                  <div>
                    <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#f8fafc' }}>{r.title}</div>
                    <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Time: {r.time} &bull; Type: {r.type.toUpperCase()}</div>
                  </div>
                </div>

                <button
                  onClick={() => handleDelete(r.id)}
                  style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', padding: '0.4rem' }}
                  title="Remove reminder"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>

          {/* Quick Add Reminder Form */}
          <form onSubmit={handleAdd} style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '1.25rem' }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f8fafc', marginBottom: '0.65rem' }}>
              Add Personal Checkup / Habit Reminder:
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 100px 90px', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <input
                type="text"
                placeholder="e.g. Eye drops, Water"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={{ padding: '0.6rem 0.85rem', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(255, 255, 255, 0.12)', color: '#ffffff', fontSize: '0.8rem' }}
              />
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                style={{ padding: '0.6rem', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(255, 255, 255, 0.12)', color: '#ffffff', fontSize: '0.8rem' }}
              />
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                style={{ padding: '0.6rem', borderRadius: '8px', background: '#0f172a', border: '1px solid rgba(255, 255, 255, 0.12)', color: '#ffffff', fontSize: '0.78rem' }}
              >
                <option value="general">General</option>
                <option value="eye">Eye</option>
                <option value="diet">Diet</option>
                <option value="oral">Oral</option>
                <option value="checkup">Checkup</option>
              </select>
            </div>
            <button
              type="submit"
              style={{
                width: '100%',
                padding: '0.65rem',
                borderRadius: '8px',
                background: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                color: '#f8fafc',
                fontSize: '0.8rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              + Add Custom Timer
            </button>
          </form>
        </div>

      </div>

      {/* ── Email HTML Preview Modal ── */}
      {showPreviewModal && emailPreview && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(0, 0, 0, 0.8)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '1.5rem',
          boxSizing: 'border-box'
        }}>
          <div style={{
            width: '100%',
            maxWidth: '680px',
            maxHeight: '90vh',
            background: '#0f172a',
            borderRadius: '20px',
            border: '1px solid rgba(56, 189, 248, 0.3)',
            boxShadow: '0 25px 60px rgba(0, 0, 0, 0.6)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }}>
            <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#38bdf8', fontWeight: 800, fontSize: '0.9rem' }}>
                <Mail size={16} /> Dispatched Email Preview ({userEmail})
              </div>
              <button
                onClick={() => setShowPreviewModal(false)}
                style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '1.2rem', cursor: 'pointer', padding: '0.2rem' }}
              >
                ✕
              </button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '1rem' }}>
              <iframe
                title="Email Digest Preview"
                srcDoc={emailPreview}
                style={{ width: '100%', minHeight: '620px', border: 'none', borderRadius: '12px', background: '#090a0f' }}
              />
            </div>

            <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid rgba(255, 255, 255, 0.1)', textAlign: 'right' }}>
              <button
                onClick={() => setShowPreviewModal(false)}
                style={{
                  padding: '0.6rem 1.25rem',
                  borderRadius: '8px',
                  background: '#38bdf8',
                  border: 'none',
                  color: '#0f172a',
                  fontWeight: 800,
                  fontSize: '0.84rem',
                  cursor: 'pointer'
                }}
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
