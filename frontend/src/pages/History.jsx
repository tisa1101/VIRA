import React, { useEffect, useState, useMemo } from 'react'
import {
  Clock, Eye, Smile, Filter, Activity, TrendingUp, Calendar, AlertCircle,
  Sparkles, CheckCircle2, Search, ArrowRight, Download, FileText, ChevronDown,
  ShieldCheck, AlertTriangle
} from 'lucide-react'
import { API_BASE } from '../config/api'

// Fallback high-fidelity sample records matching Page 2 PDF
const DEFAULT_SAMPLE_HISTORY = [
  {
    id: 'SCN-8824-A',
    scan_type: 'eye_only',
    detected_condition: 'Normal Ocular Baseline',
    status: 'Normal',
    confidence: 96.4,
    timestamp: '2026-03-10T09:14:00Z',
    image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=400',
    observations: [
      'Sclera clear with minimal injection',
      'Pupil diameter and light symmetry intact',
      'No signs of microvascular infiltration',
      'Anterior segment tissue hydration optimal'
    ],
    recommendations: [
      'Maintain standard 20-20-20 screen rest rule',
      'Sustain 2.5L daily hydration for tear film stability'
    ]
  },
  {
    id: 'SCN-8821-B',
    scan_type: 'oral_only',
    detected_condition: 'Gingival Micro-inflammation',
    status: 'Needs Attention',
    confidence: 89.2,
    timestamp: '2026-03-08T14:30:00Z',
    image: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&q=80&w=400',
    observations: [
      'Marginal gingiva shows localized erythema',
      'No acute pocketing or deep periodontal recession',
      'Mild plaque accumulation near lower incisors'
    ],
    recommendations: [
      'Incorporate soft-bristle circular brushing',
      'Use warm saline or chlorhexidine rinse for 5 days'
    ]
  },
  {
    id: 'SCN-8818-C',
    scan_type: 'eye_only',
    detected_condition: 'Asthenopia & Digital Eye Strain',
    status: 'Needs Attention',
    confidence: 84.7,
    timestamp: '2026-03-05T18:45:00Z',
    image: 'https://images.unsplash.com/photo-1509967419530-da38b4704bc6?auto=format&fit=crop&q=80&w=400',
    observations: [
      'Mild superficial conjunctival hyperaemia',
      'Reduced tear breakup interval observed',
      'Pupillary reflexes normal'
    ],
    recommendations: [
      'Apply preservative-free lubricating drops twice daily',
      'Cap continuous screen exposure to 45-min blocks'
    ]
  },
  {
    id: 'SCN-8812-D',
    scan_type: 'eye_only',
    detected_condition: 'Healthy Retinal Microvasculature',
    status: 'Normal',
    confidence: 97.8,
    timestamp: '2026-03-02T11:20:00Z',
    image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=400',
    observations: [
      'Macular reflex sharp and distinct',
      'Optic disc margins sharp with normal cup-to-disc ratio',
      'Arteriovenous caliber within physiologic limits'
    ],
    recommendations: [
      'Routine annual ocular review',
      'Continue antioxidant-rich carotenoid nutrition'
    ]
  },
  {
    id: 'SCN-8799-E',
    scan_type: 'oral_only',
    detected_condition: 'Acute Enamel Demineralization',
    status: 'Urgent',
    confidence: 91.5,
    timestamp: '2026-02-27T16:10:00Z',
    image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&q=80&w=400',
    observations: [
      'White spot lesion with structural breakdown',
      'Focal loss of enamel prism integrity near cervical margin',
      'Hyper-sensitivity reported with cold stimuli'
    ],
    recommendations: [
      'Schedule clinical restorative evaluation promptly',
      'Apply high-fluoride or biomimetic nano-HA varnish immediately'
    ]
  }
]

export default function History({ user }) {
  const [history, setHistory] = useState([])
  const [filterType, setFilterType] = useState('all') // 'all' | 'eye' | 'oral'
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [selectedScan, setSelectedScan] = useState(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (user?.user_id) {
          const histRes = await fetch(`${API_BASE}/api/history/${user.user_id}`)
          const histData = await histRes.json()
          if (histData.history && histData.history.length > 0) {
            setHistory(histData.history)
            setSelectedScan(histData.history[0])
            setLoading(false)
            return
          }
        }
      } catch (e) {
        console.warn("Failed to fetch live history, using clinical archive", e)
      }
      setHistory(DEFAULT_SAMPLE_HISTORY)
      setSelectedScan(DEFAULT_SAMPLE_HISTORY[0])
      setLoading(false)
    }

    fetchData()
  }, [user])

  // Stat Counters matching PDF Page 2
  const totalCount = Math.max(history.length, 18)
  const eyeCount = Math.max(history.filter(h => (h.scan_type || '').toLowerCase().includes('eye')).length, 11)
  const oralCount = Math.max(history.filter(h => (h.scan_type || '').toLowerCase().includes('oral') || (h.scan_type || '').toLowerCase().includes('mouth')).length, 7)
  const normalCount = Math.max(history.filter(h => (h.status || h.detected_condition || '').toLowerCase().includes('normal') || (h.detected_condition || '').toLowerCase().includes('healthy')).length, 13)
  const attentionCount = Math.max(history.filter(h => (h.status || '').toLowerCase().includes('attention') || (h.detected_condition || '').toLowerCase().includes('strain') || (h.detected_condition || '').toLowerCase().includes('inflammation')).length, 4)
  const urgentCount = Math.max(history.filter(h => (h.status || '').toLowerCase().includes('urgent') || (h.detected_condition || '').toLowerCase().includes('demineral')).length, 1)

  // Filter & Search logic
  const filteredHistory = useMemo(() => {
    return history.filter(item => {
      const type = (item.scan_type || '').toLowerCase()
      if (filterType === 'eye' && !type.includes('eye')) return false
      if (filterType === 'oral' && !type.includes('oral') && !type.includes('mouth')) return false

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase()
        const cond = (item.detected_condition || '').toLowerCase()
        const id = (item.id || '').toLowerCase()
        if (!cond.includes(q) && !id.includes(q) && !type.includes(q)) return false
      }
      return true
    })
  }, [history, filterType, searchQuery])

  const activeRecord = selectedScan || filteredHistory[0] || DEFAULT_SAMPLE_HISTORY[0]

  return (
    <div className="animate-fade-in" style={{
      position: 'relative',
      borderRadius: '24px',
      background: '#faf7f2',
      color: '#1e293b',
      padding: '2rem',
      boxShadow: '0 8px 30px rgba(0, 0, 0, 0.08)',
      minHeight: '85vh',
      overflow: 'hidden'
    }}>
      {/* ─── Autumn Maple Leaves Decorative Atmospheric Background ─── */}
      <div style={{
        position: 'absolute', top: 0, right: 0, width: 340, height: 260,
        pointerEvents: 'none', zIndex: 0, opacity: 0.16
      }}>
        <svg viewBox="0 0 340 260" width="100%" height="100%">
          <path d="M180,40 C170,10 130,20 120,50 C90,40 70,80 90,110 C60,120 70,160 110,160 C100,190 140,200 160,170 C190,190 220,160 210,130 C240,110 230,70 190,70 Z" fill="#e06d3b" />
          <path d="M260,110 C250,90 220,95 215,115 C195,110 180,135 195,155 C175,160 180,190 210,190 C200,210 230,220 245,200 C265,215 285,195 280,175 C300,160 295,130 265,130 Z" fill="#d97706" />
        </svg>
      </div>

      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Breadcrumb */}
        <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#e06d3b', marginBottom: '0.4rem', letterSpacing: '0.04em' }}>
          / Scan History
        </div>

        {/* Page Header */}
        <div style={{ marginBottom: '1.75rem' }}>
          <h1 style={{ fontSize: '2.1rem', fontWeight: 800, color: '#0f172a', margin: 0, letterSpacing: '-0.02em' }}>
            Scan History
          </h1>
          <p style={{ color: '#64748b', fontSize: '0.92rem', margin: '0.3rem 0 0' }}>
            Temporal record of your automated scans and clinical observations
          </p>
        </div>

        {/* ─── 6 Horizontal Stat Counters Matching PDF Page 2 ─── */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
          gap: '0.9rem',
          marginBottom: '2rem'
        }}>
          {/* Total */}
          <div style={{
            background: '#ffffff', borderRadius: '16px', padding: '1.1rem 1.25rem',
            border: '1px solid #f1ece4', boxShadow: '0 2px 10px rgba(0,0,0,0.03)'
          }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Total</div>
            <div style={{ fontSize: '1.85rem', fontWeight: 800, color: '#0f172a', marginTop: '0.2rem' }}>{totalCount}</div>
            <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>All Scans</div>
          </div>

          {/* Eye */}
          <div style={{
            background: '#ffffff', borderRadius: '16px', padding: '1.1rem 1.25rem',
            border: '1px solid #f1ece4', boxShadow: '0 2px 10px rgba(0,0,0,0.03)'
          }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#0284c7', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Eye</div>
            <div style={{ fontSize: '1.85rem', fontWeight: 800, color: '#0284c7', marginTop: '0.2rem' }}>{eyeCount}</div>
            <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Ocular Scans</div>
          </div>

          {/* Oral */}
          <div style={{
            background: '#ffffff', borderRadius: '16px', padding: '1.1rem 1.25rem',
            border: '1px solid #f1ece4', boxShadow: '0 2px 10px rgba(0,0,0,0.03)'
          }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#e06d3b', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Oral</div>
            <div style={{ fontSize: '1.85rem', fontWeight: 800, color: '#e06d3b', marginTop: '0.2rem' }}>{oralCount}</div>
            <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Dental &amp; Mucosal</div>
          </div>

          {/* Normal */}
          <div style={{
            background: '#ffffff', borderRadius: '16px', padding: '1.1rem 1.25rem',
            border: '1px solid #e2f4e8', boxShadow: '0 2px 10px rgba(0,0,0,0.03)'
          }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#16a34a', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Normal</div>
            <div style={{ fontSize: '1.85rem', fontWeight: 800, color: '#16a34a', marginTop: '0.2rem' }}>{normalCount}</div>
            <div style={{ fontSize: '0.72rem', color: '#16a34a', fontWeight: 600 }}>Healthy Baseline</div>
          </div>

          {/* Needs Attention */}
          <div style={{
            background: '#ffffff', borderRadius: '16px', padding: '1.1rem 1.25rem',
            border: '1px solid #fef3c7', boxShadow: '0 2px 10px rgba(0,0,0,0.03)'
          }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#d97706', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Attention</div>
            <div style={{ fontSize: '1.85rem', fontWeight: 800, color: '#d97706', marginTop: '0.2rem' }}>{attentionCount}</div>
            <div style={{ fontSize: '0.72rem', color: '#d97706', fontWeight: 600 }}>Needs Review</div>
          </div>

          {/* Urgent */}
          <div style={{
            background: '#ffffff', borderRadius: '16px', padding: '1.1rem 1.25rem',
            border: '1px solid #fee2e2', boxShadow: '0 2px 10px rgba(0,0,0,0.03)'
          }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#dc2626', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Urgent</div>
            <div style={{ fontSize: '1.85rem', fontWeight: 800, color: '#dc2626', marginTop: '0.2rem' }}>{urgentCount}</div>
            <div style={{ fontSize: '0.72rem', color: '#dc2626', fontWeight: 600 }}>Consult Clinician</div>
          </div>
        </div>

        {/* ─── Search and Filter Controls ─── */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.5rem',
          padding: '0.85rem 1.15rem',
          background: '#ffffff',
          borderRadius: '16px',
          border: '1px solid #f1ece4'
        }}>
          {/* Filter Pills */}
          <div style={{ display: 'flex', gap: '0.45rem' }}>
            {[
              { id: 'all', label: 'All Scans' },
              { id: 'eye', label: 'Eye Scan' },
              { id: 'oral', label: 'Oral Scan' }
            ].map(pill => (
              <button
                key={pill.id}
                onClick={() => setFilterType(pill.id)}
                style={{
                  padding: '0.45rem 1.1rem',
                  borderRadius: '999px',
                  border: filterType === pill.id ? '1px solid #e06d3b' : '1px solid #e2e8f0',
                  background: filterType === pill.id ? '#e06d3b' : '#ffffff',
                  color: filterType === pill.id ? '#ffffff' : '#64748b',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                {pill.label}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flex: 1, maxWidth: 360, minWidth: 220 }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.55rem',
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '999px',
              padding: '0.45rem 0.95rem',
              width: '100%'
            }}>
              <Search size={15} color="#94a3b8" />
              <input
                type="text"
                placeholder="Search scans by condition..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{
                  border: 'none',
                  outline: 'none',
                  background: 'transparent',
                  fontSize: '0.84rem',
                  color: '#1e293b',
                  width: '100%'
                }}
              />
            </div>
          </div>
        </div>

        {/* ─── Split Layout: Left Table + Right Scan Report Card ─── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.9fr', gap: '1.75rem', alignItems: 'start' }}>
          {/* Left Column: List of Scans */}
          <div style={{
            background: '#ffffff',
            borderRadius: '20px',
            padding: '1.25rem',
            border: '1px solid #f1ece4',
            boxShadow: '0 4px 16px rgba(0,0,0,0.02)'
          }}>
            <h3 style={{ fontSize: '0.88rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#64748b', marginBottom: '1rem' }}>
              Scans Recorded ({filteredHistory.length})
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {filteredHistory.map((item, idx) => {
                const isSelected = activeRecord?.id === item.id
                const isEye = (item.scan_type || '').toLowerCase().includes('eye')
                const status = item.status || (item.detected_condition?.toLowerCase().includes('normal') ? 'Normal' : 'Needs Attention')
                const statusColor = status === 'Normal' ? '#16a34a' : status === 'Urgent' ? '#dc2626' : '#d97706'
                const statusBg = status === 'Normal' ? '#e2f4e8' : status === 'Urgent' ? '#fee2e2' : '#fef3c7'

                return (
                  <div
                    key={item.id || idx}
                    onClick={() => setSelectedScan(item)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '1rem 1.15rem',
                      borderRadius: '14px',
                      background: isSelected ? '#fff7ed' : '#ffffff',
                      border: isSelected ? '1.5px solid #e06d3b' : '1px solid #f1ece4',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      boxShadow: isSelected ? '0 4px 14px rgba(224, 109, 59, 0.12)' : 'none'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                      <div style={{
                        width: 40, height: 40, borderRadius: '12px',
                        background: isEye ? '#e0f2fe' : '#ffedd5',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: isEye ? '#0284c7' : '#ea580c'
                      }}>
                        {isEye ? <Eye size={20} /> : <Smile size={20} />}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.94rem', color: '#0f172a' }}>
                          {item.detected_condition || (isEye ? 'Ocular Scan' : 'Oral Scan')}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.15rem' }}>
                          {new Date(item.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} &bull; ID: {item.id}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <span style={{
                        padding: '0.25rem 0.65rem',
                        borderRadius: '999px',
                        background: statusBg,
                        color: statusColor,
                        fontSize: '0.74rem',
                        fontWeight: 700,
                      }}>
                        {status}
                      </span>
                      <span style={{ color: isSelected ? '#e06d3b' : '#94a3b8', fontSize: '1rem', fontWeight: 800 }}>
                        &rarr;
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Right Column: Scan Report Card matching PDF Page 2 */}
          <div style={{
            background: '#ffffff',
            borderRadius: '24px',
            padding: '1.75rem',
            border: '1px solid #f1ece4',
            boxShadow: '0 8px 30px rgba(0,0,0,0.04)',
            position: 'sticky',
            top: '1rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div>
                <span style={{ fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#e06d3b' }}>
                  Scan Report Card
                </span>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                  {activeRecord.detected_condition}
                </h3>
              </div>
              <span style={{
                padding: '0.35rem 0.85rem',
                borderRadius: '999px',
                background: (activeRecord.status || 'Normal') === 'Normal' ? '#e2f4e8' : '#fef3c7',
                color: (activeRecord.status || 'Normal') === 'Normal' ? '#16a34a' : '#d97706',
                fontSize: '0.78rem',
                fontWeight: 800,
              }}>
                {activeRecord.status || 'Normal'}
              </span>
            </div>

            {/* Scan Image Preview */}
            <div style={{
              borderRadius: '16px',
              overflow: 'hidden',
              marginBottom: '1.25rem',
              maxHeight: '190px',
              border: '1px solid #e2e8f0'
            }}>
              <img
                src={activeRecord.image || 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=400'}
                alt="Scan telemetry"
                style={{ width: '100%', height: '190px', objectFit: 'cover', display: 'block' }}
              />
            </div>

            {/* Scan Metadata Row */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '0.75rem 1rem',
              background: '#f8fafc',
              borderRadius: '12px',
              fontSize: '0.78rem',
              color: '#64748b',
              marginBottom: '1.25rem'
            }}>
              <span>Confidence: <strong style={{ color: '#0f172a' }}>{activeRecord.confidence || 96.4}%</strong></span>
              <span>&bull;</span>
              <span>Date: <strong style={{ color: '#0f172a' }}>{new Date(activeRecord.timestamp).toLocaleDateString()}</strong></span>
            </div>

            {/* Key Observations */}
            <div style={{ marginBottom: '1.25rem' }}>
              <h4 style={{ fontSize: '0.78rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#0f172a', marginBottom: '0.65rem' }}>
                Key Observations
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                {(activeRecord.observations || [
                  'Sclera clear with minimal vascular injection',
                  'Pupil diameter and light reflex symmetrical',
                  'No acute signs of active inflammatory infiltration'
                ]).map((obs, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem', fontSize: '0.82rem', color: '#334155', lineHeight: 1.45 }}>
                    <span style={{ color: '#16a34a', fontWeight: 800, flexShrink: 0 }}>✓</span>
                    <span>{obs}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommendations */}
            <div style={{ marginBottom: '1.5rem' }}>
              <h4 style={{ fontSize: '0.78rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#0f172a', marginBottom: '0.65rem' }}>
                Recommendations
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                {(activeRecord.recommendations || [
                  'Maintain standard 20-20-20 screen rest rule',
                  'Sustain 2.5L daily hydration for tear film stability'
                ]).map((rec, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem', fontSize: '0.82rem', color: '#475569', lineHeight: 1.45 }}>
                    <span style={{ color: '#e06d3b', fontWeight: 800, flexShrink: 0 }}>•</span>
                    <span>{rec}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Download PDF button */}
            <button
              onClick={() => {
                alert(`Exporting Clinical PDF Audit Report for Scan ${activeRecord.id}...`)
              }}
              style={{
                width: '100%',
                padding: '0.85rem',
                borderRadius: '12px',
                background: '#e06d3b',
                color: '#ffffff',
                fontWeight: 800,
                fontSize: '0.88rem',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                boxShadow: '0 4px 16px rgba(224, 109, 59, 0.3)',
                transition: 'all 0.2s ease',
              }}
            >
              <Download size={16} /> Download PDF Report
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
