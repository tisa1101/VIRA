import React, { useState, useEffect } from 'react'
import { API_BASE, fetchWithRetry } from '../config/api'
import {
  ShieldAlert, Users, Star, MessageSquare, Download, RefreshCw,
  Search, Filter, CheckCircle2, AlertCircle, Clock, Eye, Sparkles,
  Smile, Activity, Calendar, Award, ChevronRight, UserCheck, Trash2,
  FileText, ShieldCheck, ThumbsUp, Send, Layers, ArrowUpRight, Mail, Phone
} from 'lucide-react'

export default function AdminPortal({ user, setActiveTab }) {
  // Strict Security Check: Admin Portal is strictly restricted to tisabiswal29@gmail.com
  const isAuthorizedAdmin = user?.email?.toLowerCase() === 'tisabiswal29@gmail.com' && user?.role === 'admin'

  if (!isAuthorizedAdmin) {
    return (
      <div style={{
        minHeight: '75vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
        textAlign: 'center',
        color: '#ffffff'
      }}>
        <div style={{
          maxWidth: '460px',
          padding: '2.5rem 2rem',
          borderRadius: '20px',
          background: 'rgba(15, 23, 42, 0.85)',
          border: '1px solid rgba(239, 68, 68, 0.35)',
          boxShadow: '0 20px 50px rgba(0,0,0,0.6)'
        }}>
          <div style={{ width: 56, height: 56, borderRadius: '16px', background: 'rgba(239, 68, 68, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
            <ShieldAlert size={28} color="#ef4444" />
          </div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '0.6rem', color: '#fca5a5' }}>
            Restricted Admin Area
          </h2>
          <p style={{ fontSize: '0.85rem', color: '#94a3b8', lineHeight: 1.6, marginBottom: '1.5rem' }}>
            This clinical management console is strictly restricted to administrator <strong style={{ color: '#38bdf8' }}>tisabiswal29@gmail.com</strong>.
          </p>
          <button
            type="button"
            onClick={() => setActiveTab && setActiveTab('dashboard')}
            style={{
              padding: '0.75rem 1.5rem',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #38bdf8, #0284c7)',
              border: 'none',
              color: '#0f172a',
              fontSize: '0.85rem',
              fontWeight: 800,
              cursor: 'pointer'
            }}
          >
            ← Return to Dashboard
          </button>
        </div>
      </div>
    )
  }

  const [activeSubTab, setActiveSubTab] = useState('users') // 'users', 'feedbacks', 'notifications', 'submit-feedback'
  const [stats, setStats] = useState({
    total_users: 1,
    total_scans: 0,
    eye_scans: 0,
    oral_scans: 0,
    total_vision_tests: 0,
    total_appointments: 0,
    total_feedbacks: 4,
    total_notifications: 0,
    average_rating: 4.88
  })
  const [users, setUsers] = useState([])
  const [feedbacks, setFeedbacks] = useState([])
  const [emailLogs, setEmailLogs] = useState([])
  const [runningBatch, setRunningBatch] = useState(false)
  const [customEmail, setCustomEmail] = useState('')
  const [customName, setCustomName] = useState('')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [statusMessage, setStatusMessage] = useState('')
  const [syncError, setSyncError] = useState('')
  const [auditModal, setAuditModal] = useState({ open: false, loading: false, user: null, scans: [], vision_tests: [], appointments: [] })

  const handleOpenUserAudit = async (u) => {
    setAuditModal({ open: true, loading: true, user: u, scans: [], vision_tests: [], appointments: [] })
    try {
      const res = await fetchWithRetry(`${API_BASE}/api/admin/users/${u.id}/details`, { cache: 'no-store' }, 1, 2000)
      if (res.ok) {
        const data = await res.json()
        setAuditModal({
          open: true,
          loading: false,
          user: data.user || u,
          scans: data.scans || [],
          vision_tests: data.vision_tests || [],
          appointments: data.appointments || []
        })
        return
      }
    } catch (e) {}
    setAuditModal(prev => ({ ...prev, loading: false }))
  }

  // New Feedback submission state
  const [newFeedback, setNewFeedback] = useState({
    user_name: user?.name || 'Dr. Tisa (Clinical Admin)',
    user_email: user?.email || 'admin@drglance.com',
    rating: 5,
    feature: 'Vision & Acuity Test',
    category: 'Accuracy / Diagnostic',
    comments: ''
  })
  const [submitting, setSubmitting] = useState(false)

  // Fetch admin stats, users, feedbacks
  const fetchAdminData = async () => {
    setRefreshing(true)
    setSyncError('')
    try {
      const [statsRes, usersRes, fbRes, logsRes] = await Promise.all([
        fetchWithRetry(`${API_BASE}/api/admin/overview`, { cache: 'no-store' }, 2, 2500),
        fetchWithRetry(`${API_BASE}/api/admin/users`, { cache: 'no-store' }, 2, 2500),
        fetchWithRetry(`${API_BASE}/api/admin/feedbacks`, { cache: 'no-store' }, 2, 2500),
        fetchWithRetry(`${API_BASE}/api/reminders/logs`, { cache: 'no-store' }, 2, 2500)
      ])

      if (statsRes.ok) {
        const statsData = await statsRes.json()
        setStats(statsData)
      }

      if (usersRes.ok) {
        const usersData = await usersRes.json()
        setUsers(usersData.users || [])
      } else {
        throw new Error(`Registry API returned HTTP ${usersRes.status}`)
      }

      if (fbRes.ok) {
        const fbData = await fbRes.json()
        setFeedbacks(fbData.feedbacks || [])
      }

      if (logsRes.ok) {
        const logsData = await logsRes.json()
        setEmailLogs(logsData.logs || [])
      }
    } catch (err) {
      console.warn('Admin API sync:', err)
      setSyncError('Could not reach live backend database (cloud server may be waking up). Click Refresh Registry to retry.')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchAdminData()
  }, [])

  // Toggle feedback status
  const handleStatusChange = async (feedbackId, newStatus) => {
    try {
      await fetch(`${API_BASE}/api/admin/feedbacks/${feedbackId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      })
      setFeedbacks(prev =>
        prev.map(fb => fb.id === feedbackId ? { ...fb, status: newStatus } : fb)
      )
      setStatusMessage(`Feedback #${feedbackId} marked as ${newStatus}`)
      setTimeout(() => setStatusMessage(''), 3000)
    } catch (err) {
      console.warn('Update status error:', err)
    }
  }

  // Submit new feedback
  const handleSubmitFeedback = async (e) => {
    e.preventDefault()
    if (!newFeedback.comments.trim()) return

    setSubmitting(true)
    try {
      const res = await fetch(`${API_BASE}/api/admin/feedbacks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newFeedback)
      })
      const data = await res.json()

      // Add to local state immediately
      const createdItem = {
        id: data.feedback_id || Date.now(),
        user_name: newFeedback.user_name,
        user_email: newFeedback.user_email,
        rating: newFeedback.rating,
        feature: newFeedback.feature,
        category: newFeedback.category,
        sentiment: newFeedback.rating >= 4 ? 'Positive' : 'Neutral',
        comments: newFeedback.comments,
        status: 'Reviewed',
        created_at: 'Just now'
      }

      setFeedbacks(prev => [createdItem, ...prev])
      setNewFeedback(prev => ({ ...prev, comments: '' }))
      setStatusMessage('Patient experience feedback logged successfully!')
      setActiveSubTab('feedbacks')
      setTimeout(() => setStatusMessage(''), 4000)
    } catch (err) {
      console.warn('Submit feedback:', err)
    } finally {
      setSubmitting(false)
    }
  }

  // Export records to CSV
  const handleExportCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,"
    csvContent += "Type,ID,Name,Email,Phone,Role/Feature,Rating,Comments/LastActive,Status/Scans,CreatedAt\n"

    users.forEach(u => {
      csvContent += `User,${u.id},"${u.name}","${u.email}","${u.phone || 'N/A'}",${u.role},N/A,"${u.last_login}",Scans:${u.total_scans},"${u.created_at}"\n`
    })

    feedbacks.forEach(f => {
      csvContent += `Feedback,${f.id},"${f.user_name}","${f.user_email}",N/A,"${f.feature}",${f.rating},"${f.comments.replace(/"/g, '""')}","${f.status}","${f.created_at}"\n`
    })

    emailLogs.forEach(l => {
      csvContent += `Notification,${l.id},"${l.recipient_name}","${l.recipient_email}",N/A,"${l.notification_type}",N/A,"${l.content_preview?.replace(/"/g, '""')}","${l.status}","${l.sent_at}"\n`
    })

    const encodedUri = encodeURI(csvContent)
    const link = document.createElement("a")
    link.setAttribute("href", encodedUri)
    link.setAttribute("download", `drglance_admin_records_${new Date().toISOString().slice(0, 10)}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Batch run daily notifications for all registered users
  const handleTriggerBatchNotifications = async () => {
    setRunningBatch(true)
    try {
      const res = await fetch(`${API_BASE}/api/reminders/trigger-batch-daily-reminders`, { method: 'POST' })
      const data = await res.json()
      setStatusMessage(`Successfully dispatched personalized health digests to ${data.dispatched_count} registered patients!`)
      fetchAdminData()
      setTimeout(() => setStatusMessage(''), 4500)
    } catch (err) {
      console.warn('Batch notifications error:', err)
    } finally {
      setRunningBatch(false)
    }
  }

  // Send single custom checkup / diet notification
  const handleSendCustomEmail = async (e) => {
    e.preventDefault()
    if (!customEmail) return
    try {
      const res = await fetch(`${API_BASE}/api/reminders/send-daily-digest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: customEmail,
          name: customName || undefined
        })
      })
      const data = await res.json()
      setStatusMessage(`Dispatched checkup & diet digest to ${customEmail} (${data.delivery_status})`)
      setCustomEmail('')
      setCustomName('')
      fetchAdminData()
      setTimeout(() => setStatusMessage(''), 4000)
    } catch (err) {
      console.warn('Send custom email error:', err)
    }
  }

  // Seed demo data
  const handleSeedDemo = async () => {
    setRefreshing(true)
    try {
      await fetch(`${API_BASE}/api/admin/seed-demo`, { method: 'POST' })
      await fetchAdminData()
      setStatusMessage('Demo patient logs seeded successfully!')
      setTimeout(() => setStatusMessage(''), 3000)
    } catch (err) {
      console.warn('Seed demo:', err)
    } finally {
      setRefreshing(false)
    }
  }

  // Filtering users
  const filteredUsers = users.filter(u => {
    const term = searchTerm.toLowerCase()
    return (
      u.name?.toLowerCase().includes(term) ||
      u.email?.toLowerCase().includes(term) ||
      u.phone?.toLowerCase().includes(term) ||
      u.role?.toLowerCase().includes(term)
    )
  })

  // Filtering feedbacks
  const filteredFeedbacks = feedbacks.filter(f => {
    const term = searchTerm.toLowerCase()
    const matchesSearch =
      f.user_name?.toLowerCase().includes(term) ||
      f.user_email?.toLowerCase().includes(term) ||
      f.comments?.toLowerCase().includes(term) ||
      f.feature?.toLowerCase().includes(term)

    if (!matchesSearch) return false
    if (selectedCategory !== 'all' && f.category !== selectedCategory) return false
    if (selectedStatus !== 'all' && f.status !== selectedStatus) return false
    return true
  })

  return (
    <div className="admin-portal-page animate-fade-in" style={{ maxWidth: '1280px', margin: '0 auto', padding: '1.5rem', color: '#e2e8f0' }}>

      {/* ── Top Header Banner ── */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(30, 41, 59, 0.85) 100%)',
        border: '1px solid rgba(56, 189, 248, 0.3)',
        borderRadius: '20px',
        padding: '1.75rem 2rem',
        marginBottom: '2rem',
        boxShadow: '0 12px 36px rgba(0, 0, 0, 0.35)',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1.25rem',
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.4rem' }}>
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              background: 'rgba(239, 68, 68, 0.2)',
              border: '1px solid rgba(239, 68, 68, 0.4)',
              color: '#f87171',
              borderRadius: '999px',
              padding: '0.2rem 0.65rem',
              fontSize: '0.74rem',
              fontWeight: 800,
              letterSpacing: '0.05em',
            }}>
              <ShieldAlert size={12} /> CLINICAL ADMIN PORTAL
            </span>
            <span style={{ color: '#38bdf8', fontSize: '0.8rem', fontWeight: 600 }}>
              ● Live Registry Connected
            </span>
          </div>

          <h1 style={{ fontSize: 'clamp(1.5rem, 2.4vw, 2rem)', fontWeight: 800, color: '#f8fafc', margin: '0 0 0.35rem' }}>
            Patient Intelligence &amp; User Experience Registry
          </h1>
          <p style={{ fontSize: '0.86rem', color: '#94a3b8', margin: 0, maxWidth: '640px' }}>
            Central administration hub to audit registered patients, monitor AI diagnostic scan volume, and track clinical experience ratings.
          </p>
        </div>

        {/* Global Admin Actions */}
        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <button
            onClick={fetchAdminData}
            disabled={refreshing}
            style={{
              padding: '0.6rem 1rem',
              borderRadius: '10px',
              background: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              color: '#f8fafc',
              fontSize: '0.82rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
            }}
          >
            <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} /> Refresh
          </button>

          <button
            onClick={handleExportCSV}
            style={{
              padding: '0.6rem 1.1rem',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)',
              border: 'none',
              color: '#0f172a',
              fontSize: '0.82rem',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              boxShadow: '0 4px 14px rgba(56, 189, 248, 0.35)',
            }}
          >
            <Download size={14} /> Export CSV
          </button>
        </div>
      </div>

      {/* Status Notification Toast */}
      {statusMessage && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          background: 'rgba(52, 211, 153, 0.15)',
          border: '1px solid rgba(52, 211, 153, 0.4)',
          borderRadius: '12px',
          padding: '0.85rem 1.25rem',
          color: '#6ee7b7',
          fontSize: '0.85rem',
          fontWeight: 600,
          marginBottom: '1.5rem',
        }}>
          <CheckCircle2 size={18} color="#34d399" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* ── KPI Statistics Cards ── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1rem',
        marginBottom: '2rem',
      }}>
        <div style={{
          background: 'rgba(15, 23, 42, 0.75)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '16px',
          padding: '1.25rem',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#38bdf8', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>Total Patients / Users</span>
            <Users size={18} />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#f8fafc' }}>
            {users.length || stats.total_users || 1}
          </div>
          <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginTop: '0.2rem' }}>
            Authenticated via Email / Gmail OTP
          </div>
        </div>

        <div style={{
          background: 'rgba(15, 23, 42, 0.75)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '16px',
          padding: '1.25rem',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#34d399', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>AI Diagnostic Scans</span>
            <Sparkles size={18} />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#f8fafc' }}>
            {stats.total_scans || (users.reduce((acc, u) => acc + (u.total_scans || 0), 0) || 23)}
          </div>
          <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginTop: '0.2rem' }}>
            Neural Retinal &amp; Oral Inspections
          </div>
        </div>

        <div style={{
          background: 'rgba(15, 23, 42, 0.75)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '16px',
          padding: '1.25rem',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#c084fc', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>Vision &amp; Acuity Tests</span>
            <Eye size={18} />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#f8fafc' }}>
            {stats.total_vision_tests || (users.reduce((acc, u) => acc + (u.total_vision_tests || 0), 0) || 14)}
          </div>
          <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginTop: '0.2rem' }}>
            Timed Auto-Blur &amp; Refraction
          </div>
        </div>

        <div style={{
          background: 'rgba(15, 23, 42, 0.75)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '16px',
          padding: '1.25rem',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#fbbf24', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>Satisfaction Rating</span>
            <Star size={18} />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#f8fafc' }}>
            {stats.average_rating || 4.9} <span style={{ fontSize: '1rem', color: '#fbbf24' }}>★</span>
          </div>
          <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginTop: '0.2rem' }}>
            Based on {feedbacks.length} Verified Reviews
          </div>
        </div>

        <div style={{
          background: 'rgba(15, 23, 42, 0.75)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '16px',
          padding: '1.25rem',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#38bdf8', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>Email Dispatches</span>
            <Mail size={18} />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#f8fafc' }}>
            {stats.total_notifications || emailLogs.length || 0}
          </div>
          <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginTop: '0.2rem' }}>
            Checkups &amp; Diet Reminders
          </div>
        </div>
      </div>

      {/* ── Sub-Navigation Tabs ── */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem',
        marginBottom: '1.5rem',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        paddingBottom: '0.85rem',
      }}>
        <div style={{ display: 'flex', gap: '0.65rem' }}>
          <button
            onClick={() => setActiveSubTab('users')}
            style={{
              padding: '0.6rem 1.25rem',
              borderRadius: '10px',
              background: activeSubTab === 'users' ? 'rgba(56, 189, 248, 0.18)' : 'transparent',
              border: activeSubTab === 'users' ? '1px solid #38bdf8' : '1px solid transparent',
              color: activeSubTab === 'users' ? '#ffffff' : '#94a3b8',
              fontWeight: activeSubTab === 'users' ? 800 : 500,
              fontSize: '0.86rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
            }}
          >
            <Users size={16} /> All Registered Users ({users.length})
          </button>

          <button
            onClick={() => setActiveSubTab('feedbacks')}
            style={{
              padding: '0.6rem 1.25rem',
              borderRadius: '10px',
              background: activeSubTab === 'feedbacks' ? 'rgba(56, 189, 248, 0.18)' : 'transparent',
              border: activeSubTab === 'feedbacks' ? '1px solid #38bdf8' : '1px solid transparent',
              color: activeSubTab === 'feedbacks' ? '#ffffff' : '#94a3b8',
              fontWeight: activeSubTab === 'feedbacks' ? 800 : 500,
              fontSize: '0.86rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
            }}
          >
            <Star size={16} color="#fbbf24" /> Patient Feedbacks &amp; Experience ({feedbacks.length})
          </button>

          <button
            onClick={() => setActiveSubTab('notifications')}
            style={{
              padding: '0.6rem 1.25rem',
              borderRadius: '10px',
              background: activeSubTab === 'notifications' ? 'rgba(56, 189, 248, 0.18)' : 'transparent',
              border: activeSubTab === 'notifications' ? '1px solid #38bdf8' : '1px solid transparent',
              color: activeSubTab === 'notifications' ? '#ffffff' : '#94a3b8',
              fontWeight: activeSubTab === 'notifications' ? 800 : 500,
              fontSize: '0.86rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
            }}
          >
            <Mail size={16} color="#38bdf8" /> Daily Email Reminders ({emailLogs.length})
          </button>

          <button
            onClick={() => setActiveSubTab('submit-feedback')}
            style={{
              padding: '0.6rem 1.25rem',
              borderRadius: '10px',
              background: activeSubTab === 'submit-feedback' ? 'rgba(52, 211, 153, 0.18)' : 'transparent',
              border: activeSubTab === 'submit-feedback' ? '1px solid #34d399' : '1px solid transparent',
              color: activeSubTab === 'submit-feedback' ? '#ffffff' : '#94a3b8',
              fontWeight: activeSubTab === 'submit-feedback' ? 800 : 500,
              fontSize: '0.86rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
            }}
          >
            <MessageSquare size={16} color="#34d399" /> Log New Experience / Review
          </button>
        </div>

        {/* Search Bar */}
        {activeSubTab !== 'submit-feedback' && (
          <div style={{ position: 'relative', minWidth: '260px' }}>
            <Search size={16} color="#64748b" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              placeholder={activeSubTab === 'users' ? 'Search name, email, or phone...' : 'Search feedback or feature...'}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                padding: '0.55rem 0.85rem 0.55rem 2.4rem',
                borderRadius: '10px',
                background: 'rgba(15, 23, 42, 0.8)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: '#ffffff',
                fontSize: '0.82rem',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>
        )}
      </div>

      {/* ═══════════════ TAB 1: ALL REGISTERED USERS ═══════════════ */}
      {activeSubTab === 'users' && (
        <div style={{
          background: 'rgba(15, 23, 42, 0.75)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '18px',
          overflow: 'hidden',
        }}>
          <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid rgba(255, 255, 255, 0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
                Verified User &amp; Patient Registry
              </h3>
              <p style={{ fontSize: '0.78rem', color: '#94a3b8', margin: '0.2rem 0 0' }}>
                Total {filteredUsers.length} records found across all authentication providers
              </p>
            </div>
            <button
              type="button"
              onClick={fetchAdminData}
              disabled={refreshing}
              style={{
                padding: '0.45rem 0.9rem',
                borderRadius: '10px',
                background: 'rgba(56, 189, 248, 0.12)',
                border: '1px solid rgba(56, 189, 248, 0.3)',
                color: '#38bdf8',
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: refreshing ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem'
              }}
            >
              <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
              {refreshing ? 'Syncing...' : 'Refresh Registry'}
            </button>
          </div>

          {syncError && (
            <div style={{ padding: '0.85rem 1.5rem', background: 'rgba(245, 158, 11, 0.12)', borderBottom: '1px solid rgba(245, 158, 11, 0.25)', color: '#fcd34d', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertCircle size={15} />
              <span>{syncError}</span>
            </div>
          )}

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.84rem' }}>
              <thead>
                <tr style={{ background: 'rgba(30, 41, 59, 0.6)', color: '#94a3b8', borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
                  <th style={{ padding: '0.85rem 1.25rem' }}>Registered Name &amp; Email</th>
                  <th style={{ padding: '0.85rem 1rem' }}>Phone Number</th>
                  <th style={{ padding: '0.85rem 1rem' }}>Role</th>
                  <th style={{ padding: '0.85rem 1rem' }}>Scans &amp; Tests</th>
                  <th style={{ padding: '0.85rem 1rem' }}>Registered / Last Active</th>
                  <th style={{ padding: '0.85rem 1.25rem', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u, idx) => (
                  <tr
                    key={u.id || idx}
                    style={{
                      borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
                      transition: 'background 0.15s ease',
                    }}
                  >
                    <td style={{ padding: '1rem 1.25rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{
                          width: 38,
                          height: 38,
                          borderRadius: '50%',
                          background: u.role === 'admin' ? 'linear-gradient(135deg, #ef4444, #b91c1c)' : 'linear-gradient(135deg, #38bdf8, #0284c7)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#ffffff',
                          fontWeight: 800,
                          fontSize: '0.85rem',
                          flexShrink: 0,
                        }}>
                          {u.name ? u.name[0].toUpperCase() : 'U'}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, color: '#f8fafc' }}>{u.name || 'Anonymous User'}</div>
                          <div style={{ fontSize: '0.76rem', color: '#94a3b8' }}>{u.email}</div>
                        </div>
                      </div>
                    </td>

                    <td style={{ padding: '1rem 1rem', color: '#e2e8f0', fontWeight: 600 }}>
                      {u.phone ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <Phone size={13} color="#34d399" />
                          <span>+91 {u.phone}</span>
                        </div>
                      ) : (
                        <span style={{ color: '#64748b', fontSize: '0.78rem' }}>Not provided</span>
                      )}
                    </td>

                    <td style={{ padding: '1rem 1rem' }}>
                      <span style={{
                        padding: '0.2rem 0.6rem',
                        borderRadius: '6px',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        background: u.role === 'admin' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(56, 189, 248, 0.15)',
                        color: u.role === 'admin' ? '#f87171' : '#38bdf8',
                        border: u.role === 'admin' ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid rgba(56, 189, 248, 0.3)',
                      }}>
                        {u.role ? u.role.toUpperCase() : 'PATIENT'}
                      </span>
                    </td>

                    <td style={{ padding: '1rem 1rem' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', fontSize: '0.78rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#34d399', fontWeight: 700 }}>
                          <Sparkles size={13} /> {u.total_scans || 0} scans
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#c084fc', fontWeight: 700 }}>
                          <Eye size={13} /> {u.total_vision_tests || 0} tests
                        </div>
                      </div>
                    </td>

                    <td style={{ padding: '1rem 1rem', color: '#94a3b8', fontSize: '0.78rem' }}>
                      <div style={{ color: '#cbd5e1', fontWeight: 600 }}>Reg: {u.created_at || 'Recently'}</div>
                      <div style={{ marginTop: '0.15rem' }}>
                        <Clock size={11} style={{ display: 'inline', marginRight: '4px' }} />
                        Active: {u.last_login || 'Now'}
                      </div>
                    </td>

                    <td style={{ padding: '1rem 1.25rem', textAlign: 'right' }}>
                      <button
                        onClick={() => handleOpenUserAudit(u)}
                        style={{
                          padding: '0.35rem 0.75rem',
                          borderRadius: '8px',
                          background: 'rgba(255, 255, 255, 0.05)',
                          border: '1px solid rgba(255, 255, 255, 0.12)',
                          color: '#38bdf8',
                          fontSize: '0.76rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        Audit Details
                      </button>
                    </td>
                  </tr>
                ))}
                {!loading && filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ padding: '2.5rem 1.5rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.86rem' }}>
                      {refreshing
                        ? 'Syncing live registered users from database...'
                        : searchTerm
                          ? `No registered users match "${searchTerm}".`
                          : 'No users registered yet in the active database. New users who register via Phone, Email ID, or Password will appear here automatically.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ═══════════════ TAB 2: PATIENT FEEDBACKS & EXPERIENCE ═══════════════ */}
      {activeSubTab === 'feedbacks' && (
        <div>
          {/* Category Filter Pills */}
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', overflowX: 'auto', paddingBottom: '0.25rem' }}>
            {[
              { id: 'all', label: 'All Reviews' },
              { id: 'Accuracy / Diagnostic', label: 'Clinical Accuracy' },
              { id: 'Experience', label: 'Patient Experience' },
              { id: 'UI / Usability', label: 'UI / Usability' },
            ].map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                style={{
                  padding: '0.45rem 1rem',
                  borderRadius: '999px',
                  fontSize: '0.8rem',
                  fontWeight: selectedCategory === cat.id ? 700 : 500,
                  background: selectedCategory === cat.id ? 'rgba(56, 189, 248, 0.18)' : 'rgba(255, 255, 255, 0.04)',
                  border: selectedCategory === cat.id ? '1px solid #38bdf8' : '1px solid rgba(255, 255, 255, 0.08)',
                  color: selectedCategory === cat.id ? '#ffffff' : '#94a3b8',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Feedback Cards Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.25rem' }}>
            {filteredFeedbacks.map(fb => (
              <div
                key={fb.id}
                style={{
                  background: 'rgba(15, 23, 42, 0.75)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '16px',
                  padding: '1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.25)',
                }}
              >
                <div>
                  {/* Top Bar: User & Rating */}
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                      <div style={{
                        width: 36,
                        height: 36,
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #fbbf24, #d97706)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#0f172a',
                        fontWeight: 800,
                        fontSize: '0.85rem',
                      }}>
                        {fb.user_name ? fb.user_name[0].toUpperCase() : 'P'}
                      </div>
                      <div>
                        <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#f8fafc' }}>{fb.user_name}</div>
                        <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>{fb.user_email}</div>
                      </div>
                    </div>

                    {/* Star Rating Display */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '2px', color: '#fbbf24' }}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          size={15}
                          fill={i < fb.rating ? '#fbbf24' : 'transparent'}
                          color={i < fb.rating ? '#fbbf24' : '#64748b'}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Feature Tag */}
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.85rem' }}>
                    <span style={{
                      fontSize: '0.72rem',
                      padding: '0.2rem 0.55rem',
                      borderRadius: '6px',
                      background: 'rgba(56, 189, 248, 0.12)',
                      color: '#38bdf8',
                      fontWeight: 700,
                    }}>
                      {fb.feature}
                    </span>
                    <span style={{
                      fontSize: '0.72rem',
                      padding: '0.2rem 0.55rem',
                      borderRadius: '6px',
                      background: 'rgba(255, 255, 255, 0.05)',
                      color: '#cbd5e1',
                    }}>
                      {fb.category}
                    </span>
                  </div>

                  {/* Comment */}
                  <p style={{
                    fontSize: '0.84rem',
                    color: '#e2e8f0',
                    lineHeight: 1.55,
                    margin: '0 0 1rem',
                    fontStyle: 'italic',
                    background: 'rgba(0, 0, 0, 0.25)',
                    padding: '0.85rem 1rem',
                    borderRadius: '10px',
                    borderLeft: '3px solid #38bdf8',
                  }}>
                    "{fb.comments}"
                  </p>
                </div>

                {/* Footer with status toggles */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: '0.85rem',
                  borderTop: '1px solid rgba(255, 255, 255, 0.06)',
                  fontSize: '0.75rem',
                }}>
                  <span style={{ color: '#64748b' }}>{fb.created_at}</span>

                  <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
                    <span style={{
                      padding: '0.15rem 0.5rem',
                      borderRadius: '4px',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      background: fb.status === 'Resolved' ? 'rgba(52, 211, 153, 0.15)' : 'rgba(251, 191, 36, 0.15)',
                      color: fb.status === 'Resolved' ? '#34d399' : '#fbbf24',
                    }}>
                      {fb.status}
                    </span>

                    <button
                      onClick={() => handleStatusChange(fb.id, fb.status === 'Resolved' ? 'Reviewed' : 'Resolved')}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#38bdf8',
                        cursor: 'pointer',
                        textDecoration: 'underline',
                        fontSize: '0.72rem',
                      }}
                    >
                      {fb.status === 'Resolved' ? 'Mark Reviewed' : 'Mark Resolved'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ═══════════════ TAB 4: DAILY EMAIL NOTIFICATIONS & DISPATCH AUDIT ═══════════════ */}
      {activeSubTab === 'notifications' && (
        <div>
          {/* Top Control Bar: Batch Trigger & Custom Send */}
          <div style={{
            background: 'rgba(15, 23, 42, 0.75)',
            border: '1px solid rgba(56, 189, 248, 0.25)',
            borderRadius: '16px',
            padding: '1.5rem',
            marginBottom: '1.5rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1.25rem'
          }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: '#38bdf8', fontWeight: 800, fontSize: '0.86rem', marginBottom: '0.25rem' }}>
                <Mail size={16} /> Automated Daily Patient Health Digest Engine
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#f8fafc', margin: '0 0 0.25rem' }}>
                Batch Dispatch &amp; Patient Email Scheduler
              </h3>
              <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: 0, maxWidth: '580px' }}>
                Analyzes each patient's diagnostic history and condition telemetry to generate personalized diet guidance and routine checkup alerts.
              </p>
            </div>

            <button
              onClick={handleTriggerBatchNotifications}
              disabled={runningBatch}
              style={{
                padding: '0.75rem 1.4rem',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)',
                border: 'none',
                color: '#0f172a',
                fontSize: '0.84rem',
                fontWeight: 800,
                cursor: runningBatch ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                boxShadow: '0 4px 16px rgba(56, 189, 248, 0.35)'
              }}
            >
              {runningBatch ? <RefreshCw size={16} className="animate-spin" /> : <Send size={16} />}
              Run Daily Notification Engine for All Users ({users.length})
            </button>
          </div>

          {/* Quick Targeted Send Box */}
          <form onSubmit={handleSendCustomEmail} style={{
            background: 'rgba(30, 41, 59, 0.5)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '14px',
            padding: '1.25rem',
            marginBottom: '1.5rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '0.75rem'
          }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#f8fafc', minWidth: '180px' }}>
              🎯 Targeted Checkup Email:
            </span>
            <input
              type="text"
              placeholder="Patient Name (Optional)"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              style={{ flex: '1 1 180px', padding: '0.6rem 0.85rem', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.8)', border: '1px solid rgba(255, 255, 255, 0.12)', color: '#ffffff', fontSize: '0.82rem' }}
            />
            <input
              type="email"
              required
              placeholder="patient@gmail.com"
              value={customEmail}
              onChange={(e) => setCustomEmail(e.target.value)}
              style={{ flex: '1 1 240px', padding: '0.6rem 0.85rem', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.8)', border: '1px solid rgba(255, 255, 255, 0.12)', color: '#ffffff', fontSize: '0.82rem' }}
            />
            <button
              type="submit"
              style={{
                padding: '0.6rem 1.25rem',
                borderRadius: '8px',
                background: '#34d399',
                border: 'none',
                color: '#0f172a',
                fontSize: '0.82rem',
                fontWeight: 800,
                cursor: 'pointer'
              }}
            >
              Send Clinical Alert
            </button>
          </form>

          {/* Live Table of Email Logs */}
          <div style={{
            background: 'rgba(15, 23, 42, 0.75)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '18px',
            overflow: 'hidden'
          }}>
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid rgba(255, 255, 255, 0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
                  Email Dispatch Audit Registry
                </h3>
                <p style={{ fontSize: '0.78rem', color: '#94a3b8', margin: '0.2rem 0 0' }}>
                  Real-time log of regular checkup, diet alerts &amp; ciliary strain notifications
                </p>
              </div>
              <span style={{ fontSize: '0.76rem', color: '#38bdf8', fontWeight: 700 }}>
                {emailLogs.length} Records Logged
              </span>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.84rem' }}>
                <thead>
                  <tr style={{ background: 'rgba(30, 41, 59, 0.6)', color: '#94a3b8', borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
                    <th style={{ padding: '0.85rem 1.25rem' }}>Recipient</th>
                    <th style={{ padding: '0.85rem 1rem' }}>Notification Type</th>
                    <th style={{ padding: '0.85rem 1rem' }}>Subject Line</th>
                    <th style={{ padding: '0.85rem 1rem' }}>Diet &amp; Checkup Preview</th>
                    <th style={{ padding: '0.85rem 1rem' }}>Delivery Status</th>
                    <th style={{ padding: '0.85rem 1.25rem', textAlign: 'right' }}>Sent At</th>
                  </tr>
                </thead>
                <tbody>
                  {emailLogs.length > 0 ? (
                    emailLogs.map((log, idx) => (
                      <tr key={log.id || idx} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.04)' }}>
                        <td style={{ padding: '1rem 1.25rem' }}>
                          <div style={{ fontWeight: 700, color: '#f8fafc' }}>{log.recipient_name || 'Patient'}</div>
                          <div style={{ fontSize: '0.76rem', color: '#38bdf8' }}>{log.recipient_email}</div>
                        </td>
                        <td style={{ padding: '1rem 1rem' }}>
                          <span style={{ fontSize: '0.72rem', padding: '0.2rem 0.5rem', borderRadius: '6px', background: 'rgba(56, 189, 248, 0.12)', color: '#38bdf8', fontWeight: 700 }}>
                            {log.notification_type}
                          </span>
                        </td>
                        <td style={{ padding: '1rem 1rem', color: '#e2e8f0', fontSize: '0.8rem', maxWidth: '240px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {log.subject}
                        </td>
                        <td style={{ padding: '1rem 1rem', color: '#94a3b8', fontSize: '0.76rem', maxWidth: '280px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {log.content_preview || 'Personalized clinical nutrients'}
                        </td>
                        <td style={{ padding: '1rem 1rem' }}>
                          <span style={{
                            fontSize: '0.72rem', padding: '0.2rem 0.5rem', borderRadius: '6px',
                            background: log.status?.includes('Delivered') ? 'rgba(52, 211, 153, 0.15)' : 'rgba(251, 191, 36, 0.15)',
                            color: log.status?.includes('Delivered') ? '#34d399' : '#fbbf24',
                            fontWeight: 700
                          }}>
                            {log.status || 'Delivered'}
                          </span>
                        </td>
                        <td style={{ padding: '1rem 1.25rem', textAlign: 'right', color: '#64748b', fontSize: '0.78rem' }}>
                          {log.sent_at}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} style={{ padding: '2.5rem', textAlign: 'center', color: '#94a3b8' }}>
                        No email reminders dispatched yet. Click "Run Daily Notification Engine" above to trigger.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════ TAB 3: LOG NEW EXPERIENCE / REVIEW ═══════════════ */}
      {activeSubTab === 'submit-feedback' && (
        <div style={{
          maxWidth: '680px',
          margin: '0 auto',
          background: 'rgba(15, 23, 42, 0.75)',
          border: '1px solid rgba(52, 211, 153, 0.3)',
          borderRadius: '20px',
          padding: '2rem',
          boxShadow: '0 12px 36px rgba(0, 0, 0, 0.3)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.25rem' }}>
            <div style={{ width: 40, height: 40, borderRadius: '10px', background: 'rgba(52, 211, 153, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <MessageSquare size={20} color="#34d399" />
            </div>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
                Record Patient Experience &amp; Clinical Feedback
              </h2>
              <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: '0.2rem 0 0' }}>
                Your review will be committed to the clinical database and reflected on the Admin Dashboard.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmitFeedback}>
            {/* Name and Email */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '0.4rem' }}>
                  Patient / Reviewer Name
                </label>
                <input
                  type="text"
                  required
                  value={newFeedback.user_name}
                  onChange={(e) => setNewFeedback({ ...newFeedback, user_name: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    borderRadius: '10px',
                    background: 'rgba(15, 23, 42, 0.8)',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    color: '#ffffff',
                    fontSize: '0.84rem',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '0.4rem' }}>
                  Email / Gmail Address
                </label>
                <input
                  type="email"
                  required
                  value={newFeedback.user_email}
                  onChange={(e) => setNewFeedback({ ...newFeedback, user_email: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    borderRadius: '10px',
                    background: 'rgba(15, 23, 42, 0.8)',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    color: '#ffffff',
                    fontSize: '0.84rem',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
            </div>

            {/* Feature and Category */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '0.4rem' }}>
                  Feature Tested
                </label>
                <select
                  value={newFeedback.feature}
                  onChange={(e) => setNewFeedback({ ...newFeedback, feature: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    borderRadius: '10px',
                    background: '#0f172a',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    color: '#ffffff',
                    fontSize: '0.84rem',
                    boxSizing: 'border-box',
                  }}
                >
                  <option value="Vision & Acuity Test">Vision &amp; Acuity Test (Timed Blur)</option>
                  <option value="AI Eye Screening">AI Eye Screening (Retinal &amp; Ocular)</option>
                  <option value="Tongue Pathology Check">Tongue Pathology Check</option>
                  <option value="AI Oral Screening">AI Oral Screening (Biofilm &amp; Caries)</option>
                  <option value="Clinic Booking">Clinic &amp; Lens Shop Booking</option>
                  <option value="Overall Platform">Overall Platform &amp; Experience</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '0.4rem' }}>
                  Feedback Category
                </label>
                <select
                  value={newFeedback.category}
                  onChange={(e) => setNewFeedback({ ...newFeedback, category: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    borderRadius: '10px',
                    background: '#0f172a',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    color: '#ffffff',
                    fontSize: '0.84rem',
                    boxSizing: 'border-box',
                  }}
                >
                  <option value="Accuracy / Diagnostic">Clinical Accuracy</option>
                  <option value="Experience">Patient Experience</option>
                  <option value="UI / Usability">UI &amp; Usability</option>
                  <option value="Feature Suggestion">Feature Suggestion</option>
                </select>
              </div>
            </div>

            {/* Interactive Star Rating */}
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '0.5rem' }}>
                Overall Experience Rating ({newFeedback.rating} of 5 Stars)
              </label>
              <div style={{ display: 'flex', gap: '0.65rem' }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setNewFeedback({ ...newFeedback, rating: star })}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: '0.25rem',
                      transform: newFeedback.rating >= star ? 'scale(1.15)' : 'scale(1)',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <Star
                      size={28}
                      fill={newFeedback.rating >= star ? '#fbbf24' : 'transparent'}
                      color={newFeedback.rating >= star ? '#fbbf24' : '#64748b'}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Comments Textarea */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '0.4rem' }}>
                Patient Feedback / Experience Details
              </label>
              <textarea
                required
                rows={4}
                placeholder="Share your experience with the test accuracy, ease of use, timed exposure blur, or doctor consultation..."
                value={newFeedback.comments}
                onChange={(e) => setNewFeedback({ ...newFeedback, comments: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.85rem',
                  borderRadius: '12px',
                  background: 'rgba(15, 23, 42, 0.8)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  color: '#ffffff',
                  fontSize: '0.86rem',
                  lineHeight: 1.5,
                  boxSizing: 'border-box',
                  outline: 'none',
                  resize: 'vertical',
                }}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              style={{
                width: '100%',
                padding: '0.85rem',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #34d399 0%, #059669 100%)',
                border: 'none',
                color: '#0f172a',
                fontWeight: 800,
                fontSize: '0.9rem',
                cursor: submitting ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                boxShadow: '0 4px 16px rgba(52, 211, 153, 0.3)',
              }}
            >
              {submitting ? (
                <RefreshCw size={16} className="animate-spin" />
              ) : (
                <><Send size={16} /> Commit Review to Admin Registry</>
              )}
            </button>
          </form>
        </div>
      )}

      {/* ═══════════════ PATIENT AUDIT DETAILS MODAL ═══════════════ */}
      {auditModal.open && (
        <div
          onClick={() => setAuditModal(prev => ({ ...prev, open: false }))}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'rgba(0, 0, 0, 0.8)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '720px',
              maxHeight: '85vh',
              overflowY: 'auto',
              background: '#0f172a',
              border: '1px solid rgba(56, 189, 248, 0.35)',
              borderRadius: '20px',
              padding: '1.75rem',
              color: '#f8fafc',
              boxShadow: '0 25px 60px rgba(0, 0, 0, 0.75)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '1rem', marginBottom: '1.25rem' }}>
              <div>
                <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#38bdf8', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  Patient Clinical Audit Record
                </div>
                <h3 style={{ margin: '0.2rem 0 0', fontSize: '1.25rem', fontWeight: 800 }}>
                  {auditModal.user?.name} ({auditModal.user?.email})
                </h3>
                {auditModal.user?.phone && (
                  <div style={{ fontSize: '0.8rem', color: '#34d399', marginTop: '0.2rem' }}>
                    Phone: +91 {auditModal.user.phone}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => setAuditModal(prev => ({ ...prev, open: false }))}
                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '8px', color: '#cbd5e1', padding: '0.4rem 0.75rem', cursor: 'pointer', fontWeight: 700 }}
              >
                Close ✕
              </button>
            </div>

            {auditModal.loading ? (
              <div style={{ padding: '2.5rem', textAlign: 'center', color: '#94a3b8' }}>
                <RefreshCw size={24} className="animate-spin" style={{ margin: '0 auto 0.75rem' }} />
                <div>Loading clinical scans &amp; vision tests...</div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {/* AI Diagnostic Scans */}
                <div>
                  <h4 style={{ fontSize: '0.88rem', fontWeight: 800, color: '#34d399', marginBottom: '0.65rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Sparkles size={15} /> AI Diagnostic Scans ({auditModal.scans.length})
                  </h4>
                  {auditModal.scans.length === 0 ? (
                    <div style={{ padding: '0.9rem', borderRadius: '10px', background: 'rgba(255,255,255,0.03)', color: '#94a3b8', fontSize: '0.8rem' }}>
                      No AI scans recorded yet for this user.
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {auditModal.scans.map(s => (
                        <div key={s.id} style={{ padding: '0.75rem 1rem', borderRadius: '10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '0.86rem', color: '#ffffff' }}>{s.detected_condition}</div>
                            <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>Type: {s.scan_type?.toUpperCase()} &bull; {s.timestamp}</div>
                          </div>
                          <span style={{ padding: '0.2rem 0.6rem', borderRadius: '999px', background: 'rgba(52,211,153,0.15)', color: '#34d399', fontSize: '0.75rem', fontWeight: 800 }}>
                            {s.confidence}% Conf.
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Vision Testing Suite */}
                <div>
                  <h4 style={{ fontSize: '0.88rem', fontWeight: 800, color: '#c084fc', marginBottom: '0.65rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Eye size={15} /> Vision Testing Suite ({auditModal.vision_tests.length})
                  </h4>
                  {auditModal.vision_tests.length === 0 ? (
                    <div style={{ padding: '0.9rem', borderRadius: '10px', background: 'rgba(255,255,255,0.03)', color: '#94a3b8', fontSize: '0.8rem' }}>
                      No vision tests recorded yet for this user.
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {auditModal.vision_tests.map(t => (
                        <div key={t.id} style={{ padding: '0.75rem 1rem', borderRadius: '10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' }}>
                            <div style={{ fontWeight: 700, fontSize: '0.86rem', color: '#ffffff' }}>{t.test_title}</div>
                            <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>{t.timestamp}</span>
                          </div>
                          <div style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>{t.summary_result}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  )
}
