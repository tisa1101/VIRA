import React, { useState } from 'react'
import { X, CheckCircle, Calendar, Clock, Building2, User, Mail, Phone, ArrowRight, Sparkles } from 'lucide-react'

export default function EnterpriseDemoModal({ isOpen, onClose, onLaunchPortal }) {
  const [facilityType, setFacilityType] = useState('dental')
  const [clinicName, setClinicName] = useState('')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [slot, setSlot] = useState('11:00 AM')
  const [period, setPeriod] = useState('morning')
  const [submitted, setSubmitted] = useState(false)

  if (!isOpen) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    setSubmitted(true)
  }

  const handleQuickDemo = () => {
    onClose()
    if (onLaunchPortal) onLaunchPortal()
  }

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(9, 10, 15, 0.88)',
      backdropFilter: 'blur(20px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2000,
      padding: '1.5rem',
      fontFamily: "var(--font-body, 'Plus Jakarta Sans', sans-serif)",
    }}>
      <div style={{
        maxWidth: '560px',
        width: '100%',
        background: 'rgba(18, 20, 28, 0.98)',
        border: '1.5px solid rgba(56, 189, 248, 0.35)',
        borderRadius: '26px',
        padding: '2.25rem',
        boxShadow: '0 25px 80px rgba(0, 0, 0, 0.85), 0 0 50px rgba(56, 189, 248, 0.15)',
        position: 'relative',
        maxHeight: '92vh',
        overflowY: 'auto',
      }}>
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '1.25rem',
            right: '1.25rem',
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '50%',
            width: 34,
            height: 34,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#94a3b8',
            cursor: 'pointer',
          }}
        >
          <X size={16} />
        </button>

        {!submitted ? (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.72rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#38bdf8', fontWeight: 800 }}>
                CLINICAL PRACTICE ONBOARDING
              </span>
            </div>

            <h3 style={{
              fontFamily: "var(--font-serif, 'Newsreader', serif)",
              fontSize: '1.85rem',
              fontWeight: 400,
              color: '#ffffff',
              lineHeight: 1.25,
              marginBottom: '0.65rem',
            }}>
              Schedule a 15-Minute Technical Walkthrough
            </h3>

            <p style={{ fontSize: '0.86rem', color: '#94a3b8', lineHeight: 1.5, marginBottom: '1.5rem' }}>
              See how the Glance Pod and cOpilot deploy into your clinic workflow to boost case acceptance by +38%.
            </p>

            {/* Quick Access Sandbox Pill */}
            <div style={{
              padding: '0.75rem 1rem',
              borderRadius: '12px',
              background: 'rgba(56, 189, 248, 0.1)',
              border: '1px solid rgba(56, 189, 248, 0.25)',
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
            }}>
              <div style={{ fontSize: '0.78rem', color: '#e2e8f0' }}>
                Evaluating for an academic or clinical panel?
              </div>
              <button
                type="button"
                onClick={handleQuickDemo}
                style={{
                  padding: '4px 10px',
                  borderRadius: '9999px',
                  background: '#38bdf8',
                  color: '#090a0f',
                  fontWeight: 800,
                  fontSize: '0.72rem',
                  border: 'none',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                ⚡ Instant Portal Entry
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {/* Facility Type Selector */}
              <div>
                <label style={{ fontSize: '0.74rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#94a3b8', fontWeight: 700, display: 'block', marginBottom: '0.4rem' }}>
                  PRACTICE / FACILITY SPECIALTY
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.45rem' }}>
                  {[
                    { id: 'dental', label: '🦷 Dental Practice' },
                    { id: 'eye', label: '👁 Eye & Optometry' },
                    { id: 'integrated', label: '🏥 Integrated Clinic' },
                    { id: 'hospital', label: '🏢 Hospital / Insurer' },
                  ].map(item => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setFacilityType(item.id)}
                      style={{
                        padding: '0.55rem',
                        borderRadius: '10px',
                        border: facilityType === item.id ? '1.5px solid #38bdf8' : '1px solid rgba(255, 255, 255, 0.1)',
                        background: facilityType === item.id ? 'rgba(56, 189, 248, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                        color: facilityType === item.id ? '#ffffff' : '#94a3b8',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Inputs */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94a3b8', fontWeight: 700, display: 'block', marginBottom: '0.3rem' }}>
                    YOUR NAME
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Dr. Alex Vance"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.65rem 0.85rem',
                      borderRadius: '10px',
                      background: 'rgba(255, 255, 255, 0.04)',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      color: '#ffffff',
                      fontSize: '0.84rem',
                      outline: 'none',
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94a3b8', fontWeight: 700, display: 'block', marginBottom: '0.3rem' }}>
                    CLINIC / HOSPITAL
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Apex Health Center"
                    value={clinicName}
                    onChange={(e) => setClinicName(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.65rem 0.85rem',
                      borderRadius: '10px',
                      background: 'rgba(255, 255, 255, 0.04)',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      color: '#ffffff',
                      fontSize: '0.84rem',
                      outline: 'none',
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94a3b8', fontWeight: 700, display: 'block', marginBottom: '0.3rem' }}>
                    WORK EMAIL
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="doctor@apexclinic.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.65rem 0.85rem',
                      borderRadius: '10px',
                      background: 'rgba(255, 255, 255, 0.04)',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      color: '#ffffff',
                      fontSize: '0.84rem',
                      outline: 'none',
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94a3b8', fontWeight: 700, display: 'block', marginBottom: '0.3rem' }}>
                    PHONE / WHATSAPP
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.65rem 0.85rem',
                      borderRadius: '10px',
                      background: 'rgba(255, 255, 255, 0.04)',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      color: '#ffffff',
                      fontSize: '0.84rem',
                      outline: 'none',
                    }}
                  />
                </div>
              </div>

              {/* Preferred Slot Selector */}
              <div>
                <label style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94a3b8', fontWeight: 700, display: 'block', marginBottom: '0.3rem' }}>
                  PREFERRED DEMO TIME
                </label>
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  {['Morning', 'Afternoon', 'Evening'].map(p => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPeriod(p.toLowerCase())}
                      style={{
                        flex: 1,
                        padding: '0.45rem',
                        borderRadius: '8px',
                        border: period === p.toLowerCase() ? '1px solid #38bdf8' : '1px solid rgba(255, 255, 255, 0.08)',
                        background: period === p.toLowerCase() ? 'rgba(56, 189, 248, 0.15)' : 'transparent',
                        color: period === p.toLowerCase() ? '#ffffff' : '#94a3b8',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {p}
                    </button>
                  ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.4rem' }}>
                  {period === 'morning' && ['09:30 AM', '10:15 AM', '11:00 AM', '11:45 AM'].map(t => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setSlot(t)}
                      style={{
                        padding: '0.45rem',
                        borderRadius: '8px',
                        border: slot === t ? '1.5px solid #34d399' : '1px solid rgba(255, 255, 255, 0.08)',
                        background: slot === t ? 'rgba(52, 211, 153, 0.15)' : 'rgba(255, 255, 255, 0.02)',
                        color: slot === t ? '#34d399' : '#94a3b8',
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {t}
                    </button>
                  ))}
                  {period === 'afternoon' && ['01:15 PM', '02:00 PM', '02:45 PM', '03:30 PM'].map(t => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setSlot(t)}
                      style={{
                        padding: '0.45rem',
                        borderRadius: '8px',
                        border: slot === t ? '1.5px solid #34d399' : '1px solid rgba(255, 255, 255, 0.08)',
                        background: slot === t ? 'rgba(52, 211, 153, 0.15)' : 'rgba(255, 255, 255, 0.02)',
                        color: slot === t ? '#34d399' : '#94a3b8',
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {t}
                    </button>
                  ))}
                  {period === 'evening' && ['04:15 PM', '05:00 PM', '05:45 PM', '06:30 PM'].map(t => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setSlot(t)}
                      style={{
                        padding: '0.45rem',
                        borderRadius: '8px',
                        border: slot === t ? '1.5px solid #34d399' : '1px solid rgba(255, 255, 255, 0.08)',
                        background: slot === t ? 'rgba(52, 211, 153, 0.15)' : 'rgba(255, 255, 255, 0.02)',
                        color: slot === t ? '#34d399' : '#94a3b8',
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="oura-btn"
                style={{
                  width: '100%',
                  padding: '0.85rem',
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, #38bdf8 0%, #34d399 100%)',
                  color: '#090a0f',
                  fontSize: '0.92rem',
                  fontWeight: 800,
                  border: 'none',
                  cursor: 'pointer',
                  marginTop: '0.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                }}
              >
                <span>Confirm Demo Booking ({slot})</span>
                <ArrowRight size={16} />
              </button>
            </form>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
            <div style={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              background: 'rgba(52, 211, 153, 0.15)',
              border: '1.5px solid #34d399',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1rem',
            }}>
              <CheckCircle size={30} color="#34d399" />
            </div>

            <h3 style={{
              fontFamily: "var(--font-serif, 'Newsreader', serif)",
              fontSize: '1.9rem',
              fontWeight: 400,
              color: '#ffffff',
              marginBottom: '0.5rem',
            }}>
              Demo Confirmed
            </h3>

            <p style={{ fontSize: '0.92rem', color: '#94a3b8', lineHeight: 1.6, marginBottom: '1.75rem' }}>
              Thank you, <strong style={{ color: '#ffffff' }}>{fullName || 'Doctor'}</strong>. Your technical walkthrough has been provisioned for <strong style={{ color: '#38bdf8' }}>{slot}</strong>. A calendar invite and WhatsApp briefing have been dispatched.
            </p>

            <button
              type="button"
              onClick={handleQuickDemo}
              className="oura-btn"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.8rem 1.6rem',
                borderRadius: '9999px',
                background: 'linear-gradient(135deg, #38bdf8 0%, #34d399 100%)',
                color: '#090a0f',
                fontWeight: 800,
                fontSize: '0.88rem',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <span>Explore Live Clinical Portal Now</span>
              <ArrowRight size={15} />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
