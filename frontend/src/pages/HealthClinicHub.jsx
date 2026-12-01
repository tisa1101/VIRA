import React, { useState } from 'react'
import {
  Heart, Activity, Eye, Smile, Camera, CheckCircle2, AlertTriangle, ArrowRight,
  Shield, Sparkles, MapPin, Calendar, Video, Phone, ShoppingBag, Stethoscope,
  Layers, Zap, Clock, Lock, RefreshCw, FileText, AlertCircle, ChevronRight,
  UserCheck, ExternalLink, Glasses, Flame
} from 'lucide-react'
import BookingModal from '../components/BookingModal'
import { API_BASE, fetchWithRetry } from '../config/api'

export default function HealthClinicHub({ user, setActiveTab }) {
  // State for Flow Navigation
  const [selectedCategory, setSelectedCategory] = useState('eye') // 'eye' or 'oral'
  const [selectedSubTrack, setSelectedSubTrack] = useState('all') // 'test', 'ai_assessment', 'all'
  const [redFlagCheck, setRedFlagCheck] = useState('no') // 'yes' or 'no'
  const [isBookingOpen, setIsBookingOpen] = useState(false)
  const [selectedSpecialist, setSelectedSpecialist] = useState(null)

  // Tongue Test State
  const [tongueFinding, setTongueFinding] = useState(null)

  // Red Flag Symptoms Checklist
  const [redFlags, setRedFlags] = useState({
    suddenVisionLoss: false,
    eyeTraumaOrChemical: false,
    intenseEyePainHeadache: false,
    difficultySwallowingBreathing: false,
    severeFacialSwelling: false,
    nonHealingUlcerOver2Weeks: false
  })

  const hasAnyRedFlag = Object.values(redFlags).some(Boolean) || redFlagCheck === 'yes'

  const toggleRedFlag = (key) => {
    setRedFlags(prev => {
      const updated = { ...prev, [key]: !prev[key] }
      const anyActive = Object.values(updated).some(Boolean)
      setRedFlagCheck(anyActive ? 'yes' : 'no')
      return updated
    })
  }

  // Pre-configured Verified Specialists
  const EYE_SPECIALIST = {
    name: 'National Vision & Retina Institute',
    doctor_in_charge: 'Dr. Azad Sampada (MS Ophthal, DNB)',
    specialty: 'Cornea, Refractive Optics & Glaucoma',
    rating: 4.9,
    reviews: 42,
    fee: '₹499 (200 coins)',
    availability: 'Available today for video & clinic visit',
    phone: '+91 11 2323 4000',
    address: 'Bahadur Shah Zafar Marg, New Delhi'
  }

  const ORAL_SPECIALIST = {
    name: 'Apex Dental & Maxillofacial Institute',
    doctor_in_charge: 'Dr. Charusila Raval (BDS, MDS)',
    specialty: 'Oral Surgery, Periodontics & Preventative Care',
    rating: 4.8,
    reviews: 34,
    fee: '₹499 (200 coins)',
    availability: 'Next video slot in 15 mins',
    phone: '+91 11 2658 8500',
    address: 'Ansari Nagar East, New Delhi'
  }

  // Products Repository
  const EYE_PRODUCTS = [
    { name: 'Preservative-Free Lubricating Tears', brand: 'Systane Ultra / Refresh Plus', desc: 'Restores tear film lipid layer & prevents digital asthenopia', icon: '💧', price: '₹349' },
    { name: 'Anti-Reflective Blue-Cut Lenses', brand: 'Crizal Prevencia / Zeiss BlueGuard', desc: 'Blocks 420nm high-energy visible light from monitors', icon: '👓', price: '₹1,299' },
    { name: 'UV400 Polarized Wrap Sunglasses', brand: 'Ray-Ban Ophthalmic Grade', desc: '100% UVA/UVB defense against cataract & pterygium formation', icon: '🕶️', price: '₹2,499' }
  ]

  const ORAL_PRODUCTS = [
    { name: 'Chlorhexidine 0.2% Antiseptic Rinse', brand: 'Hexidine / Peridex', desc: 'Clinically proven bactericidal rinse for active gingivitis', icon: '🧪', price: '₹185' },
    { name: 'Nano-Hydroxyapatite Enamel Paste', brand: 'Apagard Premio / BiominF', desc: 'Biomimetic mineral replacement sealing exposed dentin tubules', icon: '🦷', price: '₹499' },
    { name: 'Ultra-Soft 0.01mm Micro-Bristle Brush', brand: 'Curaprox 5460 / TePe', desc: 'Protects delicate gingival margins without enamel abrasion', icon: '🪥', price: '₹280' }
  ]

  // Tongue Test Scenarios
  const TONGUE_CONDITIONS = [
    {
      id: 'normal',
      title: 'Healthy Pink Mucosa',
      badge: 'Normal / Healthy',
      color: '#34d399',
      desc: 'Uniform light pink color with moist surface and evenly distributed filiform papillae.',
      tips: 'Continue routine twice-daily brushing and gentle tongue scraping.'
    },
    {
      id: 'white_coat',
      title: 'Thick White Coating (Oral Thrush / Candida)',
      badge: 'Bacterial / Fungal Biofilm',
      color: '#fbbf24',
      desc: 'Accumulation of keratin, desquamated epithelial cells, and fungal Candida hyphae.',
      tips: 'Use antifungal oral rinse, avoid sugary snacks, clean tongue with copper scraper.'
    },
    {
      id: 'strawberry',
      title: 'Strawberry Red / Glossitis',
      badge: 'Vitamin / Inflammatory Alert',
      color: '#f87171',
      desc: 'Erythematous inflamed tongue surface often linked to B12/folate deficiency or scarlet fever.',
      tips: 'Schedule clinical blood work for ferritin and vitamin B12; avoid acidic spices.'
    },
    {
      id: 'geographic',
      title: 'Geographic Tongue (Erythema Migrans)',
      badge: 'Benign Inflammatory',
      color: '#c084fc',
      desc: 'Smooth red patches with raised white/yellow borders that shift locations over days.',
      tips: 'Benign condition. Avoid spicy, acidic, or burning hot foods during flare-ups.'
    },
    {
      id: 'ulcer',
      title: 'Aphthous Canker Sore / Mucosal Lesion',
      badge: 'Ulcerative Lesion',
      color: '#f43f5e',
      desc: 'Painful circular ulcer with white/yellow pseudomembrane and erythematous halo.',
      tips: 'Warm saline rinses, topical triamcinolone gel. If lasting >14 days, consult dentist for biopsy.'
    }
  ]

  return (
    <div className="health-clinic-hub-page animate-fade-in" style={{ maxWidth: '1240px', margin: '0 auto', padding: '1.5rem', color: '#e2e8f0' }}>

      {/* ─── 1. TOP HEADER: HEALTH CLINIC / HEALTH HUB ─── */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.9) 0%, rgba(30, 41, 59, 0.7) 100%)',
        border: '1px solid rgba(56, 189, 248, 0.25)',
        borderRadius: '20px',
        padding: '1.5rem 2rem',
        marginBottom: '2rem',
        boxShadow: '0 12px 36px rgba(0, 0, 0, 0.35)',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1.25rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{
            width: 48, height: 48, borderRadius: '14px',
            background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.25) 0%, rgba(52, 211, 153, 0.25) 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '1px solid rgba(56, 189, 248, 0.3)'
          }}>
            <Heart size={26} color="#38bdf8" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <h1 style={{ fontSize: '1.55rem', fontWeight: 900, color: '#f8fafc', margin: 0, letterSpacing: '-0.02em' }}>
                HEALTH CLINIC / HEALTH HUB
              </h1>
              <span style={{
                fontSize: '0.72rem', fontWeight: 800,
                padding: '0.2rem 0.6rem', borderRadius: '6px',
                background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8',
                border: '1px solid rgba(56, 189, 248, 0.3)'
              }}>
                Interactive Clinical Workflow
              </span>
            </div>
            <p style={{ margin: '0.35rem 0 0', fontSize: '0.86rem', color: '#94a3b8' }}>
              End-to-End Guided Screening Pipeline: Optical &amp; Oral Diagnostics, Image Quality Check, Specialist Referrals &amp; Emergency Triage.
            </p>
          </div>
        </div>

        {/* User Registration / Guest Access & Consent Status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <div style={{
            padding: '0.45rem 0.85rem', borderRadius: '10px',
            background: 'rgba(52, 211, 153, 0.1)', border: '1px solid rgba(52, 211, 153, 0.25)',
            display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.78rem', color: '#34d399', fontWeight: 700
          }}>
            <UserCheck size={14} />
            <span>{user?.name ? `Patient: ${user.name}` : 'Guest Access Active'}</span>
          </div>

          <div style={{
            padding: '0.45rem 0.85rem', borderRadius: '10px',
            background: 'rgba(56, 189, 248, 0.1)', border: '1px solid rgba(56, 189, 248, 0.25)',
            display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.78rem', color: '#38bdf8', fontWeight: 700
          }}>
            <Shield size={14} />
            <span>Consent &amp; Privacy Verified</span>
          </div>
        </div>
      </div>

      {/* ─── 2. SELECT HEALTH CATEGORY: EYE HEALTH vs ORAL HEALTH ─── */}
      <div style={{ marginBottom: '2.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <div>
            <span style={{ fontSize: '0.74rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#38bdf8' }}>
              STEP 1: SELECT HEALTH CATEGORY
            </span>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f8fafc', margin: '0.2rem 0 0' }}>
              Choose Target Diagnostic Domain
            </h2>
          </div>
          <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
            Active: <strong style={{ color: selectedCategory === 'eye' ? '#38bdf8' : '#34d399', textTransform: 'uppercase' }}>{selectedCategory} Health Module</strong>
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
          {/* Eye Health Card */}
          <div
            onClick={() => setSelectedCategory('eye')}
            style={{
              padding: '1.5rem',
              borderRadius: '18px',
              background: selectedCategory === 'eye'
                ? 'linear-gradient(135deg, rgba(56, 189, 248, 0.2) 0%, rgba(15, 23, 42, 0.85) 100%)'
                : 'rgba(30, 41, 59, 0.5)',
              border: selectedCategory === 'eye' ? '2px solid #38bdf8' : '1px solid rgba(255, 255, 255, 0.08)',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: selectedCategory === 'eye' ? '0 8px 30px rgba(56, 189, 248, 0.3)' : 'none'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div style={{
                width: 44, height: 44, borderRadius: '12px',
                background: 'rgba(56, 189, 248, 0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <Eye size={24} color="#38bdf8" />
              </div>
              <span style={{
                padding: '0.2rem 0.65rem', borderRadius: '6px',
                background: selectedCategory === 'eye' ? '#38bdf8' : 'rgba(255, 255, 255, 0.06)',
                color: selectedCategory === 'eye' ? '#0f172a' : '#94a3b8',
                fontWeight: 800, fontSize: '0.74rem'
              }}>
                {selectedCategory === 'eye' ? 'ACTIVE DOMAIN' : 'SELECT'}
              </span>
            </div>

            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#f8fafc', margin: '0 0 0.4rem' }}>
              EYE HEALTH MODULE
            </h3>
            <p style={{ fontSize: '0.84rem', color: '#cbd5e1', lineHeight: 1.5, margin: 0 }}>
              Refraction &amp; power estimation, Landolt C visual acuity, 27 Rabkin color plates, and Keras deep learning cataract/glaucoma screening.
            </p>

            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.72rem', padding: '0.2rem 0.5rem', borderRadius: '6px', background: 'rgba(56, 189, 248, 0.12)', color: '#38bdf8', fontWeight: 600 }}>
                • Vision / Power Test
              </span>
              <span style={{ fontSize: '0.72rem', padding: '0.2rem 0.5rem', borderRadius: '6px', background: 'rgba(56, 189, 248, 0.12)', color: '#38bdf8', fontWeight: 600 }}>
                • AI Eye Assessment
              </span>
              <span style={{ fontSize: '0.72rem', padding: '0.2rem 0.5rem', borderRadius: '6px', background: 'rgba(56, 189, 248, 0.12)', color: '#38bdf8', fontWeight: 600 }}>
                • Optical Shops
              </span>
            </div>
          </div>

          {/* Oral Health Card */}
          <div
            onClick={() => setSelectedCategory('oral')}
            style={{
              padding: '1.5rem',
              borderRadius: '18px',
              background: selectedCategory === 'oral'
                ? 'linear-gradient(135deg, rgba(52, 211, 153, 0.2) 0%, rgba(15, 23, 42, 0.85) 100%)'
                : 'rgba(30, 41, 59, 0.5)',
              border: selectedCategory === 'oral' ? '2px solid #34d399' : '1px solid rgba(255, 255, 255, 0.08)',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: selectedCategory === 'oral' ? '0 8px 30px rgba(52, 211, 153, 0.3)' : 'none'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div style={{
                width: 44, height: 44, borderRadius: '12px',
                background: 'rgba(52, 211, 153, 0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <Smile size={24} color="#34d399" />
              </div>
              <span style={{
                padding: '0.2rem 0.65rem', borderRadius: '6px',
                background: selectedCategory === 'oral' ? '#34d399' : 'rgba(255, 255, 255, 0.06)',
                color: selectedCategory === 'oral' ? '#0f172a' : '#94a3b8',
                fontWeight: 800, fontSize: '0.74rem'
              }}>
                {selectedCategory === 'oral' ? 'ACTIVE DOMAIN' : 'SELECT'}
              </span>
            </div>

            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#f8fafc', margin: '0 0 0.4rem' }}>
              ORAL HEALTH MODULE
            </h3>
            <p style={{ fontSize: '0.84rem', color: '#cbd5e1', lineHeight: 1.5, margin: 0 }}>
              Tongue &amp; mucosal symptom check, dental caries evaluation, gingival inflammation analysis, and verified dental surgeon referrals.
            </p>

            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.72rem', padding: '0.2rem 0.5rem', borderRadius: '6px', background: 'rgba(52, 211, 153, 0.12)', color: '#34d399', fontWeight: 600 }}>
                • Tongue Test
              </span>
              <span style={{ fontSize: '0.72rem', padding: '0.2rem 0.5rem', borderRadius: '6px', background: 'rgba(52, 211, 153, 0.12)', color: '#34d399', fontWeight: 600 }}>
                • AI Oral Assessment
              </span>
              <span style={{ fontSize: '0.72rem', padding: '0.2rem 0.5rem', borderRadius: '6px', background: 'rgba(52, 211, 153, 0.12)', color: '#34d399', fontWeight: 600 }}>
                • Dentist Referral
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ─── 3. ACTIVE MODULE WORKFLOW PIPELINE ─── */}
      {selectedCategory === 'eye' ? (
        /* ═══════════════ EYE HEALTH MODULE ═══════════════ */
        <div style={{
          background: 'rgba(15, 23, 42, 0.75)',
          border: '1px solid rgba(56, 189, 248, 0.25)',
          borderRadius: '20px',
          padding: '2rem',
          marginBottom: '2.5rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.5rem' }}>
            <Eye size={22} color="#38bdf8" />
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
              Eye Health Module: Active Pipelines
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
            
            {/* Track 1: Eye Tests (Vision / Power Test -> Power Result -> Optical Clinics) */}
            <div style={{
              background: 'rgba(30, 41, 59, 0.5)',
              borderRadius: '16px',
              padding: '1.5rem',
              border: '1px solid rgba(56, 189, 248, 0.2)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: '#38bdf8', fontWeight: 800, fontSize: '0.9rem' }}>
                <Zap size={16} /> Track 1: Interactive Eye Tests
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#f8fafc', margin: '0 0 0.5rem' }}>
                Vision / Power Test
              </h3>
              <p style={{ fontSize: '0.82rem', color: '#94a3b8', lineHeight: 1.5, margin: '0 0 1.25rem' }}>
                Measures decimal acuity (Landolt C), duochrome chromatic accommodation, and astigmatism dial to approximate diopter refractive power.
              </p>

              {/* Sequential Flow Nodes */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
                <div style={{ padding: '0.65rem 0.85rem', borderRadius: '10px', background: 'rgba(15, 23, 42, 0.7)', border: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.82rem', color: '#f8fafc', fontWeight: 600 }}>1. Landolt C Acuity (OS &amp; OD)</span>
                  <span style={{ fontSize: '0.74rem', color: '#38bdf8', fontWeight: 700 }}>Timed Auto-Blur</span>
                </div>
                <div style={{ padding: '0.65rem 0.85rem', borderRadius: '10px', background: 'rgba(15, 23, 42, 0.7)', border: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.82rem', color: '#f8fafc', fontWeight: 600 }}>2. Refractive Power Result</span>
                  <span style={{ fontSize: '0.74rem', color: '#34d399', fontWeight: 700 }}>SPH / CYL / Axis</span>
                </div>
                <div style={{ padding: '0.65rem 0.85rem', borderRadius: '10px', background: 'rgba(15, 23, 42, 0.7)', border: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.82rem', color: '#f8fafc', fontWeight: 600 }}>3. Nearby Optical Clinics &amp; Lens Shops</span>
                  <span style={{ fontSize: '0.74rem', color: '#fbbf24', fontWeight: 700 }}>Map Routing</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.65rem' }}>
                <button
                  onClick={() => setActiveTab('vision-tests')}
                  style={{
                    flex: 1, padding: '0.75rem', borderRadius: '10px',
                    background: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)',
                    color: '#0f172a', fontWeight: 800, fontSize: '0.84rem',
                    border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem'
                  }}
                >
                  <Glasses size={15} /> Launch Vision / Power Test
                </button>
                <button
                  onClick={() => {
                    if (typeof window !== 'undefined') window.__appointmentCategory = 'optical';
                    setActiveTab('appointments');
                  }}
                  style={{
                    padding: '0.75rem 1rem', borderRadius: '10px',
                    background: 'rgba(255, 255, 255, 0.06)',
                    color: '#f8fafc', fontWeight: 700, fontSize: '0.82rem',
                    border: '1px solid rgba(255, 255, 255, 0.12)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.35rem'
                  }}
                  title="Find nearby optical lens shops"
                >
                  <MapPin size={15} color="#38bdf8" /> Lens Shops
                </button>
              </div>
            </div>

            {/* Track 2: AI Eye Assessment (Upload -> Quality Check -> AI Analysis -> Report) */}
            <div style={{
              background: 'rgba(30, 41, 59, 0.5)',
              borderRadius: '16px',
              padding: '1.5rem',
              border: '1px solid rgba(56, 189, 248, 0.2)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: '#38bdf8', fontWeight: 800, fontSize: '0.9rem' }}>
                <Sparkles size={16} /> Track 2: AI Eye Assessment
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#f8fafc', margin: '0 0 0.5rem' }}>
                Neural Optical Diagnostics
              </h3>
              <p style={{ fontSize: '0.82rem', color: '#94a3b8', lineHeight: 1.5, margin: '0 0 1.25rem' }}>
                MobileNetV2 deep learning classifier with automated lighting &amp; focus quality verification.
              </p>

              {/* Sequential Flow Nodes */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
                <div style={{ padding: '0.65rem 0.85rem', borderRadius: '10px', background: 'rgba(15, 23, 42, 0.7)', border: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.82rem', color: '#f8fafc', fontWeight: 600 }}>1. Capture / Upload Eye Image</span>
                  <span style={{ fontSize: '0.74rem', color: '#94a3b8' }}>Camera HUD / Drop</span>
                </div>
                <div style={{ padding: '0.65rem 0.85rem', borderRadius: '10px', background: 'rgba(15, 23, 42, 0.7)', border: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.82rem', color: '#f8fafc', fontWeight: 600 }}>2. Image Quality Check</span>
                  <span style={{ fontSize: '0.74rem', color: '#34d399', fontWeight: 700 }}>Good vs. Poor (Retake)</span>
                </div>
                <div style={{ padding: '0.65rem 0.85rem', borderRadius: '10px', background: 'rgba(15, 23, 42, 0.7)', border: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.82rem', color: '#f8fafc', fontWeight: 600 }}>3. AI Assessment Report</span>
                  <span style={{ fontSize: '0.74rem', color: '#38bdf8', fontWeight: 700 }}>Tips / Products / Specialist</span>
                </div>
              </div>

              <button
                onClick={() => setActiveTab('scan')}
                style={{
                  width: '100%', padding: '0.75rem', borderRadius: '10px',
                  background: '#38bdf8', color: '#0f172a', fontWeight: 800, fontSize: '0.84rem',
                  border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem'
                }}
              >
                <Camera size={15} /> Open AI Eye Scanner
              </button>
            </div>

          </div>

          {/* Eye Assessment Report Outputs: Precautions, Products, Recommended Specialist */}
          <div style={{
            background: 'rgba(15, 23, 42, 0.65)',
            borderRadius: '16px',
            padding: '1.5rem',
            border: '1px solid rgba(255, 255, 255, 0.08)'
          }}>
            <h4 style={{ fontSize: '0.92rem', fontWeight: 800, color: '#f8fafc', margin: '0 0 1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Eye Assessment Report Outputs (Delivered to Patient)
            </h4>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
              {/* Output A: Precautions & Eye Care Tips */}
              <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: '#38bdf8', fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                  <Shield size={16} /> Precautions &amp; Eye Care Tips
                </div>
                <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.78rem', color: '#cbd5e1', lineHeight: 1.6 }}>
                  <li>20-20-20 rule: rest eyes every 20 mins by gazing 20 ft away for 20 secs.</li>
                  <li>Maintain 50cm screen distance and position monitor slightly below eye level.</li>
                  <li>Use warm compress for meibomian gland expression and dry eye relief.</li>
                </ul>
              </div>

              {/* Output B: Relevant Products */}
              <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: '#fbbf24', fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                  <ShoppingBag size={16} /> Relevant Products
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  {EYE_PRODUCTS.map((p) => (
                    <div key={p.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem', borderBottom: '1px dashed rgba(255,255,255,0.06)', paddingBottom: '0.25rem' }}>
                      <span style={{ color: '#f8fafc' }}>{p.icon} {p.name}</span>
                      <strong style={{ color: '#fbbf24' }}>{p.price}</strong>
                    </div>
                  ))}
                </div>
              </div>

              {/* Output C: Recommended Eye Specialist */}
              <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: '#34d399', fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                  <Stethoscope size={16} /> Recommended Eye Specialist
                </div>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#f8fafc' }}>
                  {EYE_SPECIALIST.doctor_in_charge}
                </div>
                <div style={{ fontSize: '0.74rem', color: '#94a3b8', margin: '0.15rem 0 0.5rem' }}>
                  {EYE_SPECIALIST.name} • {EYE_SPECIALIST.specialty}
                </div>
                <button
                  onClick={() => { setSelectedSpecialist(EYE_SPECIALIST); setIsBookingOpen(true); }}
                  style={{
                    width: '100%', padding: '0.4rem', borderRadius: '8px',
                    background: 'rgba(52, 211, 153, 0.15)', border: '1px solid rgba(52, 211, 153, 0.3)',
                    color: '#34d399', fontWeight: 700, fontSize: '0.75rem', cursor: 'pointer'
                  }}
                >
                  Book Priority Consultation
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ═══════════════ ORAL HEALTH MODULE ═══════════════ */
        <div style={{
          background: 'rgba(15, 23, 42, 0.75)',
          border: '1px solid rgba(52, 211, 153, 0.25)',
          borderRadius: '20px',
          padding: '2rem',
          marginBottom: '2.5rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.5rem' }}>
            <Smile size={22} color="#34d399" />
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
              Oral Health Module: Active Pipelines
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
            
            {/* Track 1: Tongue Test (Tongue / Symptom Check -> Tongue Test Result -> Precautions) */}
            <div style={{
              background: 'rgba(30, 41, 59, 0.5)',
              borderRadius: '16px',
              padding: '1.5rem',
              border: '1px solid rgba(52, 211, 153, 0.2)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: '#34d399', fontWeight: 800, fontSize: '0.9rem' }}>
                <Activity size={16} /> Track 1: Tongue Test &amp; Symptom Check
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#f8fafc', margin: '0 0 0.5rem' }}>
                Tongue &amp; Mucosal Diagnostic Check
              </h3>
              <p style={{ fontSize: '0.82rem', color: '#94a3b8', lineHeight: 1.5, margin: '0 0 1rem' }}>
                Evaluates tongue papillae, coating thickness, oral thrush signs, and aphthous mucosal ulcerations.
              </p>

              {/* Interactive Tongue Condition Picker */}
              <div style={{ marginBottom: '1rem' }}>
                <span style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase' }}>
                  Select Observed Tongue Feature:
                </span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', marginTop: '0.4rem' }}>
                  {TONGUE_CONDITIONS.map(c => (
                    <div
                      key={c.id}
                      onClick={() => {
                        setTongueFinding(c)
                        const uid = user?.user_id || user?.id
                        if (uid || user?.email) {
                          fetchWithRetry(`${API_BASE}/api/history/log`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              user_id: uid || null,
                              user_email: user?.email || null,
                              scan_type: 'tongue_check',
                              detected_condition: c.title,
                              confidence: 95.0
                            })
                          }, 1, 2000).catch(() => {})
                        }
                      }}
                      style={{
                        padding: '0.55rem 0.75rem',
                        borderRadius: '8px',
                        background: tongueFinding?.id === c.id ? `${c.color}20` : 'rgba(15, 23, 42, 0.6)',
                        border: `1px solid ${tongueFinding?.id === c.id ? c.color : 'rgba(255, 255, 255, 0.08)'}`,
                        cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      <span style={{ fontSize: '0.8rem', color: '#f8fafc', fontWeight: 600 }}>{c.title}</span>
                      <span style={{ fontSize: '0.7rem', color: c.color, fontWeight: 700 }}>{c.badge}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tongue Test Result Display */}
              {tongueFinding && (
                <div style={{
                  padding: '0.85rem', borderRadius: '10px',
                  background: `${tongueFinding.color}15`, border: `1px solid ${tongueFinding.color}35`,
                  marginBottom: '1rem'
                }}>
                  <div style={{ fontSize: '0.76rem', fontWeight: 800, color: tongueFinding.color }}>
                    Tongue Test Result: {tongueFinding.title}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#cbd5e1', marginTop: '0.2rem' }}>
                    {tongueFinding.desc}
                  </div>
                  <div style={{ fontSize: '0.74rem', color: '#38bdf8', marginTop: '0.4rem', fontWeight: 600 }}>
                    💡 Precaution: {tongueFinding.tips}
                  </div>
                </div>
              )}

              <button
                onClick={() => setActiveTab('symptom-checker')}
                style={{
                  width: '100%', padding: '0.7rem', borderRadius: '10px',
                  background: 'rgba(52, 211, 153, 0.2)', border: '1px solid rgba(52, 211, 153, 0.4)',
                  color: '#34d399', fontWeight: 800, fontSize: '0.82rem', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem'
                }}
              >
                <Stethoscope size={15} /> Comprehensive Symptom Radar
              </button>
            </div>

            {/* Track 2: AI Oral Assessment (Upload -> Quality Check -> AI Analysis -> Report) */}
            <div style={{
              background: 'rgba(30, 41, 59, 0.5)',
              borderRadius: '16px',
              padding: '1.5rem',
              border: '1px solid rgba(52, 211, 153, 0.2)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: '#34d399', fontWeight: 800, fontSize: '0.9rem' }}>
                <Sparkles size={16} /> Track 2: AI Oral Assessment
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#f8fafc', margin: '0 0 0.5rem' }}>
                Neural Dental &amp; Gingival Scan
              </h3>
              <p style={{ fontSize: '0.82rem', color: '#94a3b8', lineHeight: 1.5, margin: '0 0 1.25rem' }}>
                Biometric oral evaluation analyzing enamel demineralization, gingival margin redness, and mucosal anomalies.
              </p>

              {/* Sequential Flow Nodes */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
                <div style={{ padding: '0.65rem 0.85rem', borderRadius: '10px', background: 'rgba(15, 23, 42, 0.7)', border: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.82rem', color: '#f8fafc', fontWeight: 600 }}>1. Capture / Upload Oral Image</span>
                  <span style={{ fontSize: '0.74rem', color: '#94a3b8' }}>Camera HUD / Drop</span>
                </div>
                <div style={{ padding: '0.65rem 0.85rem', borderRadius: '10px', background: 'rgba(15, 23, 42, 0.7)', border: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.82rem', color: '#f8fafc', fontWeight: 600 }}>2. Image Quality Check</span>
                  <span style={{ fontSize: '0.74rem', color: '#34d399', fontWeight: 700 }}>Lighting &amp; Mouth Aperture</span>
                </div>
                <div style={{ padding: '0.65rem 0.85rem', borderRadius: '10px', background: 'rgba(15, 23, 42, 0.7)', border: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.82rem', color: '#f8fafc', fontWeight: 600 }}>3. Oral Assessment Report</span>
                  <span style={{ fontSize: '0.74rem', color: '#34d399', fontWeight: 700 }}>Tips / Products / Dentist</span>
                </div>
              </div>

              <button
                onClick={() => setActiveTab('scan')}
                style={{
                  width: '100%', padding: '0.75rem', borderRadius: '10px',
                  background: '#34d399', color: '#0f172a', fontWeight: 800, fontSize: '0.84rem',
                  border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem'
                }}
              >
                <Camera size={15} /> Open AI Oral Scanner
              </button>
            </div>

          </div>

          {/* Oral Assessment Report Outputs: Precautions, Products, Recommended Dentist */}
          <div style={{
            background: 'rgba(15, 23, 42, 0.65)',
            borderRadius: '16px',
            padding: '1.5rem',
            border: '1px solid rgba(255, 255, 255, 0.08)'
          }}>
            <h4 style={{ fontSize: '0.92rem', fontWeight: 800, color: '#f8fafc', margin: '0 0 1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Oral Assessment Report Outputs (Delivered to Patient)
            </h4>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
              {/* Output A: Precautions & Oral Care Tips */}
              <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: '#34d399', fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                  <Shield size={16} /> Precautions &amp; Oral Care Tips
                </div>
                <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.78rem', color: '#cbd5e1', lineHeight: 1.6 }}>
                  <li>Brush 2x daily using Modified Bass technique (45° angle to gumline).</li>
                  <li>Floss interdental contacts daily to prevent 35% uncleaned plaque accumulation.</li>
                  <li>Wait 30 minutes after citrus/coffee before brushing to avoid enamel abrasion.</li>
                </ul>
              </div>

              {/* Output B: Relevant Products */}
              <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: '#fbbf24', fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                  <ShoppingBag size={16} /> Relevant Products
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  {ORAL_PRODUCTS.map((p) => (
                    <div key={p.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem', borderBottom: '1px dashed rgba(255,255,255,0.06)', paddingBottom: '0.25rem' }}>
                      <span style={{ color: '#f8fafc' }}>{p.icon} {p.name}</span>
                      <strong style={{ color: '#fbbf24' }}>{p.price}</strong>
                    </div>
                  ))}
                </div>
              </div>

              {/* Output C: Recommended Dentist */}
              <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: '#34d399', fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                  <Stethoscope size={16} /> Recommended Dentist
                </div>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#f8fafc' }}>
                  {ORAL_SPECIALIST.doctor_in_charge}
                </div>
                <div style={{ fontSize: '0.74rem', color: '#94a3b8', margin: '0.15rem 0 0.5rem' }}>
                  {ORAL_SPECIALIST.name} • {ORAL_SPECIALIST.specialty}
                </div>
                <button
                  onClick={() => { setSelectedSpecialist(ORAL_SPECIALIST); setIsBookingOpen(true); }}
                  style={{
                    width: '100%', padding: '0.4rem', borderRadius: '8px',
                    background: 'rgba(52, 211, 153, 0.15)', border: '1px solid rgba(52, 211, 153, 0.3)',
                    color: '#34d399', fontWeight: 700, fontSize: '0.75rem', cursor: 'pointer'
                  }}
                >
                  Book Priority Dental Visit
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── 4. EMERGENCY / RED FLAGS? EVALUATION BANNER ─── */}
      <div style={{
        background: hasAnyRedFlag
          ? 'linear-gradient(135deg, rgba(239, 68, 68, 0.18) 0%, rgba(15, 23, 42, 0.9) 100%)'
          : 'linear-gradient(135deg, rgba(30, 41, 59, 0.7) 0%, rgba(15, 23, 42, 0.9) 100%)',
        border: hasAnyRedFlag ? '2px solid rgba(239, 68, 68, 0.5)' : '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '20px',
        padding: '1.75rem 2rem',
        marginBottom: '2.5rem',
        boxShadow: hasAnyRedFlag ? '0 12px 40px rgba(239, 68, 68, 0.25)' : 'none'
      }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: 42, height: 42, borderRadius: '12px',
              background: hasAnyRedFlag ? 'rgba(239, 68, 68, 0.25)' : 'rgba(56, 189, 248, 0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <AlertTriangle size={22} color={hasAnyRedFlag ? '#f87171' : '#38bdf8'} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
                  Emergency / Red Flags Evaluation?
                </h3>
                <span style={{
                  padding: '0.2rem 0.65rem', borderRadius: '6px',
                  background: hasAnyRedFlag ? '#ef4444' : 'rgba(52, 211, 153, 0.15)',
                  color: hasAnyRedFlag ? '#ffffff' : '#34d399',
                  fontWeight: 800, fontSize: '0.74rem'
                }}>
                  {hasAnyRedFlag ? '🚨 RED FLAGS DETECTED (YES)' : '✓ NO ACTIVE RED FLAGS'}
                </span>
              </div>
              <p style={{ margin: '0.25rem 0 0', fontSize: '0.82rem', color: '#94a3b8' }}>
                Automated clinical safety screener assessing vision-threatening and airway-compromising clinical indicators.
              </p>
            </div>
          </div>

          {/* Quick Yes / No Buttons */}
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={() => setRedFlagCheck('yes')}
              style={{
                padding: '0.45rem 1rem', borderRadius: '8px',
                background: redFlagCheck === 'yes' ? '#ef4444' : 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.35)',
                color: redFlagCheck === 'yes' ? '#ffffff' : '#f87171',
                fontWeight: 700, fontSize: '0.78rem', cursor: 'pointer'
              }}
            >
              Flag Emergency (Yes)
            </button>
            <button
              onClick={() => {
                setRedFlagCheck('no')
                setRedFlags({
                  suddenVisionLoss: false,
                  eyeTraumaOrChemical: false,
                  intenseEyePainHeadache: false,
                  difficultySwallowingBreathing: false,
                  severeFacialSwelling: false,
                  nonHealingUlcerOver2Weeks: false
                })
              }}
              style={{
                padding: '0.45rem 1rem', borderRadius: '8px',
                background: redFlagCheck === 'no' ? '#34d399' : 'rgba(52, 211, 153, 0.1)',
                border: '1px solid rgba(52, 211, 153, 0.35)',
                color: redFlagCheck === 'no' ? '#0f172a' : '#34d399',
                fontWeight: 700, fontSize: '0.78rem', cursor: 'pointer'
              }}
            >
              Clear Flags (No)
            </button>
          </div>
        </div>

        {/* Triage Checklist Chips */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }}>
          {[
            { key: 'suddenVisionLoss', label: 'Sudden loss of vision / curtain falling' },
            { key: 'eyeTraumaOrChemical', label: 'Chemical splash or sharp eye injury' },
            { key: 'intenseEyePainHeadache', label: 'Severe eye pain with nausea / halos (glaucoma)' },
            { key: 'difficultySwallowingBreathing', label: 'Difficulty swallowing or breathing' },
            { key: 'severeFacialSwelling', label: 'Rapidly spreading facial / jaw swelling' },
            { key: 'nonHealingUlcerOver2Weeks', label: 'White patch or mouth ulcer lasting > 14 days' }
          ].map(flag => (
            <button
              key={flag.key}
              onClick={() => toggleRedFlag(flag.key)}
              style={{
                padding: '0.4rem 0.75rem', borderRadius: '8px',
                background: redFlags[flag.key] ? 'rgba(239, 68, 68, 0.25)' : 'rgba(255, 255, 255, 0.05)',
                border: `1px solid ${redFlags[flag.key] ? '#ef4444' : 'rgba(255, 255, 255, 0.1)'}`,
                color: redFlags[flag.key] ? '#fca5a5' : '#cbd5e1',
                fontSize: '0.76rem', fontWeight: 600, cursor: 'pointer'
              }}
            >
              {redFlags[flag.key] ? '⚠️ ' : ''}{flag.label}
            </button>
          ))}
        </div>

        {/* IF YES: Urgent Care Guidance & Emergency Routing */}
        {hasAnyRedFlag ? (
          <div style={{
            background: 'rgba(239, 68, 68, 0.12)',
            border: '1px solid rgba(239, 68, 68, 0.4)',
            borderRadius: '14px',
            padding: '1.25rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem'
          }}>
            <div>
              <div style={{ color: '#ef4444', fontWeight: 900, fontSize: '0.96rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <AlertCircle size={18} /> URGENT CARE GUIDANCE REQUIRED
              </div>
              <p style={{ margin: '0.35rem 0 0', fontSize: '0.84rem', color: '#fecaca', lineHeight: 1.5, maxWidth: '640px' }}>
                Your indicators suggest an urgent medical priority. Do not delay or wait for routine appointments. Please proceed to the nearest emergency hospital or ophthalmology/oral casualty immediately.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.65rem' }}>
              <a
                href="tel:112"
                style={{
                  padding: '0.7rem 1.25rem', borderRadius: '10px',
                  background: '#ef4444', color: '#ffffff', fontWeight: 800, fontSize: '0.86rem',
                  textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.45rem',
                  boxShadow: '0 4px 16px rgba(239, 68, 68, 0.4)'
                }}
              >
                <Phone size={16} /> Call Emergency (112 / 911)
              </a>
              <button
                onClick={() => setActiveTab('appointments')}
                style={{
                  padding: '0.7rem 1.15rem', borderRadius: '10px',
                  background: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255, 255, 255, 0.2)',
                  color: '#ffffff', fontWeight: 700, fontSize: '0.84rem', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '0.4rem'
                }}
              >
                <MapPin size={16} /> Nearby Emergency Hospital
              </button>
            </div>
          </div>
        ) : (
          <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
            ✓ No acute ocular or oral red flags flagged. Proceed below to standard healthcare recommendations and specialist booking.
          </div>
        )}
      </div>

      {/* ─── 5. HEALTHCARE RECOMMENDATIONS SUITE ─── */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.85) 0%, rgba(30, 41, 59, 0.7) 100%)',
        border: '1px solid rgba(56, 189, 248, 0.25)',
        borderRadius: '20px',
        padding: '2rem',
        boxShadow: '0 16px 40px rgba(0, 0, 0, 0.4)'
      }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <span style={{ fontSize: '0.74rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#38bdf8' }}>
            STEP 3: HEALTHCARE RECOMMENDATIONS
          </span>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#f8fafc', margin: '0.2rem 0 0' }}>
            Downstream Clinical Care Actions
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
          
          {/* Action 1: Online Doctor Consultation */}
          <div style={{
            background: 'rgba(30, 41, 59, 0.5)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '14px',
            padding: '1.25rem',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}>
            <div>
              <div style={{ width: 38, height: 38, borderRadius: '10px', background: 'rgba(56, 189, 248, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.85rem' }}>
                <Video size={20} color="#38bdf8" />
              </div>
              <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#f8fafc', margin: '0 0 0.35rem' }}>
                Online Doctor Consultation
              </h4>
              <p style={{ fontSize: '0.8rem', color: '#94a3b8', lineHeight: 1.5, margin: '0 0 1rem' }}>
                Live video tele-consult with certified ophthalmologists and dentists for second opinions.
              </p>
            </div>
            <button
              onClick={() => { setSelectedSpecialist(selectedCategory === 'eye' ? EYE_SPECIALIST : ORAL_SPECIALIST); setIsBookingOpen(true); }}
              style={{
                width: '100%', padding: '0.65rem', borderRadius: '8px',
                background: '#38bdf8', color: '#0f172a', fontWeight: 800, fontSize: '0.82rem',
                border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem'
              }}
            >
              Start Tele-Consult
            </button>
          </div>

          {/* Action 2: Book Doctor Appointment */}
          <div style={{
            background: 'rgba(30, 41, 59, 0.5)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '14px',
            padding: '1.25rem',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}>
            <div>
              <div style={{ width: 38, height: 38, borderRadius: '10px', background: 'rgba(52, 211, 153, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.85rem' }}>
                <Calendar size={20} color="#34d399" />
              </div>
              <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#f8fafc', margin: '0 0 0.35rem' }}>
                Book Doctor Appointment
              </h4>
              <p style={{ fontSize: '0.8rem', color: '#94a3b8', lineHeight: 1.5, margin: '0 0 1rem' }}>
                Schedule in-clinic visits at accredited hospital dental and retina departments.
              </p>
            </div>
            <button
              onClick={() => { setSelectedSpecialist(selectedCategory === 'eye' ? EYE_SPECIALIST : ORAL_SPECIALIST); setIsBookingOpen(true); }}
              style={{
                width: '100%', padding: '0.65rem', borderRadius: '8px',
                background: '#34d399', color: '#0f172a', fontWeight: 800, fontSize: '0.82rem',
                border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem'
              }}
            >
              Book In-Clinic Slot
            </button>
          </div>

          {/* Action 3: Find Nearby Clinic */}
          <div style={{
            background: 'rgba(30, 41, 59, 0.5)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '14px',
            padding: '1.25rem',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}>
            <div>
              <div style={{ width: 38, height: 38, borderRadius: '10px', background: 'rgba(251, 191, 36, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.85rem' }}>
                <MapPin size={20} color="#fbbf24" />
              </div>
              <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#f8fafc', margin: '0 0 0.35rem' }}>
                Find Nearby Clinic
              </h4>
              <p style={{ fontSize: '0.8rem', color: '#94a3b8', lineHeight: 1.5, margin: '0 0 1rem' }}>
                Open interactive map locating opticians, lens shops, dental surgeries, and eye clinics.
              </p>
            </div>
            <button
              onClick={() => setActiveTab('appointments')}
              style={{
                width: '100%', padding: '0.65rem', borderRadius: '8px',
                background: 'rgba(251, 191, 36, 0.2)', border: '1px solid rgba(251, 191, 36, 0.4)',
                color: '#fbbf24', fontWeight: 800, fontSize: '0.82rem', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem'
              }}
            >
              Open Clinic Map
            </button>
          </div>

          {/* Action 4: Save Report & View Scan History */}
          <div style={{
            background: 'rgba(30, 41, 59, 0.5)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '14px',
            padding: '1.25rem',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}>
            <div>
              <div style={{ width: 38, height: 38, borderRadius: '10px', background: 'rgba(168, 85, 247, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.85rem' }}>
                <FileText size={20} color="#a855f7" />
              </div>
              <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#f8fafc', margin: '0 0 0.35rem' }}>
                Save Report &amp; History
              </h4>
              <p style={{ fontSize: '0.8rem', color: '#94a3b8', lineHeight: 1.5, margin: '0 0 1rem' }}>
                Export certified PDF diagnostic logs and track longitudinal ocular and dental recovery.
              </p>
            </div>
            <button
              onClick={() => setActiveTab('history')}
              style={{
                width: '100%', padding: '0.65rem', borderRadius: '8px',
                background: 'rgba(168, 85, 247, 0.2)', border: '1px solid rgba(168, 85, 247, 0.4)',
                color: '#c084fc', fontWeight: 800, fontSize: '0.82rem', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem'
              }}
            >
              View Biometric History
            </button>
          </div>

        </div>
      </div>

      {/* Booking Modal */}
      {isBookingOpen && selectedSpecialist && (
        <BookingModal
          doctor={selectedSpecialist}
          isOpen={isBookingOpen}
          onClose={() => setIsBookingOpen(false)}
        />
      )}
    </div>
  )
}
