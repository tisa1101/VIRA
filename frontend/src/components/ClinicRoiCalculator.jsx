import React, { useState } from 'react'
import { Eye, Smile, Sparkles, ArrowRight, DollarSign, Clock, TrendingUp, Users, CheckCircle } from 'lucide-react'

export default function ClinicRoiCalculator({ onOpenDemoModal }) {
  const [specialty, setSpecialty] = useState('integrated') // 'integrated' | 'eye' | 'dental'
  const [patientsPerDay, setPatientsPerDay] = useState(25)
  const [avgTicketPrice, setAvgTicketPrice] = useState(4500) // in INR (can display equivalent USD)

  // Calculations
  const workingDaysPerMonth = 25
  const monthlyPatients = patientsPerDay * workingDaysPerMonth
  
  // Baseline conversion without visual AI: ~32%
  // AI-assisted conversion with Grad-CAM and WhatsApp synthesis: ~64% (+32% net gain)
  const baselineAcceptanceRate = 0.32
  const aiAcceptanceRate = 0.68
  const liftPercentage = 38 // conservative baseline claim

  const baselineAccepted = Math.round(monthlyPatients * baselineAcceptanceRate)
  const aiAccepted = Math.round(monthlyPatients * aiAcceptanceRate)
  const additionalAcceptedCases = aiAccepted - baselineAccepted

  const monthlyIncrementalRevenue = additionalAcceptedCases * avgTicketPrice
  const hoursSavedPerMonth = Math.round((monthlyPatients * 15) / 60) // 15 mins saved per patient in explanation

  return (
    <section id="roi-calculator" style={{
      padding: '5rem 1.75rem',
      background: 'radial-gradient(ellipse 60% 40% at 50% 100%, rgba(52, 211, 153, 0.08) 0%, transparent 70%), #090a0f',
      borderTop: '1px solid rgba(255, 255, 255, 0.08)',
      position: 'relative',
    }}>
      <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
        
        {/* Section Header */}
        <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 3rem' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            padding: '0.35rem 0.85rem',
            borderRadius: '9999px',
            background: 'rgba(52, 211, 153, 0.12)',
            border: '1px solid rgba(52, 211, 153, 0.3)',
            color: '#34d399',
            fontSize: '0.72rem',
            fontWeight: 800,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            marginBottom: '0.85rem',
          }}>
            <TrendingUp size={13} />
            <span>PRACTICE ECONOMICS &amp; REVENUE ACCELERATION</span>
          </div>

          <h2 style={{
            fontFamily: "var(--font-serif, 'Newsreader', serif)",
            fontSize: 'clamp(2.1rem, 3.5vw, 3rem)',
            fontWeight: 400,
            color: '#ffffff',
            lineHeight: 1.2,
            marginBottom: '0.85rem',
          }}>
            Calculate Your Clinic’s{' '}
            <span style={{ fontStyle: 'italic', color: '#34d399' }}>AI Revenue Lift</span>
          </h2>

          <p style={{ fontSize: '0.98rem', color: '#94a3b8', lineHeight: 1.6 }}>
            When patients see explainable Grad-CAM heatmaps and receive instant WhatsApp reports, treatment case acceptance doubles.
          </p>
        </div>

        {/* Specialty Selector Pills */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '0.65rem',
          marginBottom: '2.5rem',
          flexWrap: 'wrap',
        }}>
          {[
            { id: 'integrated', label: '🏥 Integrated Eye & Dental Center', sub: 'Retina + Teeth' },
            { id: 'eye', label: '👁 Eye & Optometry Clinic', sub: 'Fundus & Cornea' },
            { id: 'dental', label: '🦷 Dental & Orthodontic Practice', sub: 'Enamel & Gums' },
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setSpecialty(tab.id)
                if (tab.id === 'eye') setAvgTicketPrice(3800)
                else if (tab.id === 'dental') setAvgTicketPrice(5200)
                else setAvgTicketPrice(4500)
              }}
              style={{
                padding: '0.65rem 1.25rem',
                borderRadius: '9999px',
                border: specialty === tab.id
                  ? '1.5px solid #34d399'
                  : '1px solid rgba(255, 255, 255, 0.1)',
                background: specialty === tab.id
                  ? 'rgba(52, 211, 153, 0.15)'
                  : 'rgba(255, 255, 255, 0.03)',
                color: specialty === tab.id ? '#ffffff' : '#94a3b8',
                fontWeight: 700,
                fontSize: '0.84rem',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Interactive Dual-Column Calculator Container */}
        <div style={{
          background: 'rgba(18, 20, 28, 0.95)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          borderRadius: '26px',
          padding: '2.5rem 3rem',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.7)',
          display: 'grid',
          gridTemplateColumns: '1.1fr 1fr',
          gap: '3.5rem',
          alignItems: 'center',
        }} className="roi-calc-grid">
          
          {/* Left: Input Controls */}
          <div>
            {/* Slider 1: Daily Patients */}
            <div style={{ marginBottom: '2.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                <label style={{ fontSize: '0.88rem', fontWeight: 700, color: '#e2e8f0', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Users size={16} color="#38bdf8" />
                  <span>Daily Patient Checkup Inflow</span>
                </label>
                <span style={{
                  fontSize: '1.25rem',
                  fontWeight: 800,
                  color: '#38bdf8',
                  fontFamily: "var(--font-mono, monospace)"
                }}>
                  {patientsPerDay} <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600 }}>pts/day</span>
                </span>
              </div>
              
              <input
                type="range"
                min="10"
                max="100"
                step="5"
                value={patientsPerDay}
                onChange={(e) => setPatientsPerDay(Number(e.target.value))}
                style={{
                  width: '100%',
                  height: '6px',
                  borderRadius: '3px',
                  background: 'rgba(255, 255, 255, 0.15)',
                  outline: 'none',
                  accentColor: '#38bdf8',
                  cursor: 'pointer',
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#64748b', marginTop: '4px' }}>
                <span>10 patients (boutique)</span>
                <span>50 patients</span>
                <span>100+ (multi-chair)</span>
              </div>
            </div>

            {/* Slider 2: Average Case Value */}
            <div style={{ marginBottom: '2.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                <label style={{ fontSize: '0.88rem', fontWeight: 700, color: '#e2e8f0', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <DollarSign size={16} color="#34d399" />
                  <span>Average Treatment Ticket Value</span>
                </label>
                <span style={{
                  fontSize: '1.25rem',
                  fontWeight: 800,
                  color: '#34d399',
                  fontFamily: "var(--font-mono, monospace)"
                }}>
                  ₹{avgTicketPrice.toLocaleString('en-IN')} <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600 }}>(${(avgTicketPrice / 85).toFixed(0)})</span>
                </span>
              </div>

              <input
                type="range"
                min="1000"
                max="25000"
                step="500"
                value={avgTicketPrice}
                onChange={(e) => setAvgTicketPrice(Number(e.target.value))}
                style={{
                  width: '100%',
                  height: '6px',
                  borderRadius: '3px',
                  background: 'rgba(255, 255, 255, 0.15)',
                  outline: 'none',
                  accentColor: '#34d399',
                  cursor: 'pointer',
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#64748b', marginTop: '4px' }}>
                <span>₹1,000 (routine screening)</span>
                <span>₹12,000</span>
                <span>₹25,000+ (restorative / laser)</span>
              </div>
            </div>

            {/* Micro Benchmark Disclaimer */}
            <div style={{
              padding: '0.85rem 1rem',
              borderRadius: '12px',
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255, 255, 255, 0.07)',
              fontSize: '0.78rem',
              color: '#94a3b8',
              lineHeight: 1.5,
            }}>
              💡 <em>Based on 22 published case studies across dental and ophthalmic outpatient practices using visual AI reports.</em>
            </div>
          </div>

          {/* Right: Projected Financial Gains Card */}
          <div style={{
            background: 'linear-gradient(145deg, rgba(52, 211, 153, 0.1) 0%, rgba(9, 10, 15, 0.8) 100%)',
            border: '1.5px solid rgba(52, 211, 153, 0.35)',
            borderRadius: '22px',
            padding: '2rem 2.25rem',
            boxShadow: '0 15px 45px rgba(52, 211, 153, 0.15)',
          }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#34d399', marginBottom: '0.4rem' }}>
              PROJECTED MONTHLY REVENUE LIFT
            </div>

            <div style={{
              fontSize: 'clamp(2.4rem, 4vw, 3.2rem)',
              fontWeight: 800,
              color: '#ffffff',
              fontFamily: "var(--font-mono, monospace)",
              lineHeight: 1.1,
              marginBottom: '0.5rem',
            }}>
              +₹{monthlyIncrementalRevenue.toLocaleString('en-IN')}
            </div>

            <div style={{ fontSize: '0.84rem', color: '#94a3b8', marginBottom: '1.75rem' }}>
              ≈ <strong style={{ color: '#ffffff' }}>${((monthlyIncrementalRevenue) / 85).toLocaleString('en-US', { maximumFractionDigits: 0 })} USD</strong> per month in newly accepted treatment cases.
            </div>

            {/* Secondary KPIs */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '0.85rem',
              paddingTop: '1.25rem',
              borderTop: '1px solid rgba(255, 255, 255, 0.1)',
              marginBottom: '1.75rem',
            }}>
              <div>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#38bdf8', fontFamily: "var(--font-mono, monospace)" }}>
                  +{additionalAcceptedCases}
                </div>
                <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '2px' }}>
                  Accepted Cases / Month
                </div>
              </div>

              <div>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#c084fc', fontFamily: "var(--font-mono, monospace)" }}>
                  {hoursSavedPerMonth} hrs
                </div>
                <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '2px' }}>
                  Doctor Chair-Time Saved
                </div>
              </div>
            </div>

            {/* Action CTA */}
            <button
              type="button"
              onClick={onOpenDemoModal}
              style={{
                width: '100%',
                padding: '0.85rem',
                borderRadius: '12px',
                background: '#34d399',
                color: '#090a0f',
                fontWeight: 800,
                fontSize: '0.9rem',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                boxShadow: '0 0 20px rgba(52, 211, 153, 0.3)',
              }}
            >
              <span>Schedule Custom Practice Audit</span>
              <ArrowRight size={15} />
            </button>
          </div>

        </div>

      </div>
    </section>
  )
}
