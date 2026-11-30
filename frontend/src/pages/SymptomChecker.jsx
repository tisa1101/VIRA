import React, { useState, useMemo } from 'react';
import {
  Search, AlertCircle, Info, Stethoscope, ChevronRight, Eye, Smile,
  MoveRight, Sparkles, X, CheckCircle2, AlertTriangle, ShieldAlert,
  ArrowRight, MapPin
} from 'lucide-react';

const DISEASE_DATASET = {
  eye: [
    {
      name: "Conjunctivitis (Pink Eye)",
      symptoms: ["Redness", "Itching", "Gritty feeling", "Discharge", "Tearing"],
      severity: "Needs Attention",
      advice: "Avoid touching eyes, wash hands frequently. Apply cool compresses. Consult an eye care clinician if discharge turns purulent.",
      risk: "Contact lens users, seasonal allergies, high-touch environments"
    },
    {
      name: "Acute Angle-Closure Glaucoma",
      symptoms: ["Loss of peripheral vision", "Haloes around lights", "Eye pain", "Blurred vision"],
      severity: "Seek Doctor Immediately",
      advice: "Requires immediate ophthalmologic evaluation to prevent irreversible optic nerve damage.",
      risk: "Age > 40, Family history of elevated IOP, Hyperopia"
    },
    {
      name: "Cataracts & Early Lens Opacification",
      symptoms: ["Cloudy vision", "Difficulty with night vision", "Sensitivity to light", "Fading colors"],
      severity: "Needs Attention",
      advice: "Monitor visual acuity changes. Lens replacement surgery is indicated if driving or reading becomes impaired.",
      risk: "Age > 50, Diabetes, Cumulative UV exposure"
    },
    {
      name: "Digital Asthenopia & Dry Eye Syndrome",
      symptoms: ["Stinging or burning", "Scratchiness", "Light sensitivity", "Dry sensation"],
      severity: "Normal",
      advice: "Practice the 20-20-20 rule, apply preservative-free lubricating drops, and maintain ambient room humidity.",
      risk: "Extended screen exposure (>6 hrs/day), AC environments"
    },
    {
      name: "External Hordeolum (Stye)",
      symptoms: ["Red bump on eyelid", "Eyelid pain", "Swelling"],
      severity: "Needs Attention",
      advice: "Apply warm compresses 3-4 times daily for 10 minutes. Avoid squeezing or popping the lesion.",
      risk: "Blepharitis, poor eyelid margin hygiene"
    }
  ],
  mouth: [
    {
      name: "Dental Caries & Enamel Demineralization",
      symptoms: ["Toothache", "Tooth sensitivity", "Pain when eating hot/cold", "Visible holes"],
      severity: "Needs Attention",
      advice: "Schedule clinical evaluation for biomimetic composite restoration or remineralizing varnish.",
      risk: "Frequent refined sugars, dry mouth, irregular flossing"
    },
    {
      name: "Marginal Gingivitis & Plaque Irritation",
      symptoms: ["Swollen gums", "Gums that bleed when brushing", "Bad breath"],
      severity: "Normal",
      advice: "Reversible through thorough soft-bristle circular brushing, daily flossing, and antiseptic rinses.",
      risk: "Subgingival biofilm accumulation, smoking"
    },
    {
      name: "Aphthous Stomatitis (Canker Sores)",
      symptoms: ["Small sores inside mouth", "Painful red areas", "Tingling sensation"],
      severity: "Normal",
      advice: "Self-limiting within 7-10 days. Avoid acidic or spicy triggers; use warm saline rinses.",
      risk: "Stress, minor mucosal trauma, citrus fruits"
    },
    {
      name: "Oral Candidiasis (Thrush)",
      symptoms: ["White lesions on tongue", "Loss of taste", "Redness under patches"],
      severity: "Needs Attention",
      advice: "Topical antifungal rinse (Nystatin) is indicated. Clean dental appliances thoroughly.",
      risk: "Steroid inhaler use, antibiotics, immunocompromise"
    },
    {
      name: "Oral Mucosal Leukoplakia / Dysplasia",
      symptoms: ["Thickened white patches", "Cannot be scraped off"],
      severity: "Seek Doctor Immediately",
      advice: "Must be clinically biopsied and reviewed by an oral surgeon due to potential premalignant transformation.",
      risk: "Tobacco use, heavy alcohol consumption, chronic cheek friction"
    }
  ]
};

const SymptomChecker = ({ setActiveTab }) => {
  const [activeTab, setActiveTabMode] = useState('eye');
  // Initialize with the sample symptoms shown in PDF Page 6: Redness, Itching, Tearing
  const [selectedSymptoms, setSelectedSymptoms] = useState(['Redness', 'Itching', 'Tearing']);
  const [searchQuery, setSearchQuery] = useState('');

  const allSymptoms = useMemo(() => {
    const symptoms = new Set();
    DISEASE_DATASET[activeTab].forEach(d => d.symptoms.forEach(s => symptoms.add(s)));
    return Array.from(symptoms);
  }, [activeTab]);

  const filteredSymptoms = useMemo(() => {
    if (!searchQuery.trim()) return allSymptoms;
    return allSymptoms.filter(s => s.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [allSymptoms, searchQuery]);

  const toggleSymptom = (symptom) => {
    if (selectedSymptoms.includes(symptom)) {
      setSelectedSymptoms(selectedSymptoms.filter(s => s !== symptom));
    } else {
      setSelectedSymptoms([...selectedSymptoms, symptom]);
    }
  };

  const removeSymptom = (symptom) => {
    setSelectedSymptoms(selectedSymptoms.filter(s => s !== symptom));
  };

  const matchedDiseases = useMemo(() => {
    if (selectedSymptoms.length === 0) return [];
    
    return DISEASE_DATASET[activeTab]
      .map(disease => {
        const matches = disease.symptoms.filter(s => selectedSymptoms.includes(s)).length;
        const matchPercentage = (matches / disease.symptoms.length) * 100;
        return { ...disease, matchPercentage, matches };
      })
      .filter(d => d.matches > 0)
      .sort((a, b) => b.matchPercentage - a.matchPercentage);
  }, [activeTab, selectedSymptoms]);

  // Determine which outcome card is dominant based on selected symptoms
  const dominantOutcome = useMemo(() => {
    if (selectedSymptoms.length === 0) return 'Normal';
    const hasEmergency = matchedDiseases.some(d => d.severity === 'Seek Doctor Immediately');
    if (hasEmergency) return 'Seek Doctor Immediately';
    const hasAttention = matchedDiseases.some(d => d.severity === 'Needs Attention');
    if (hasAttention) return 'Needs Attention';
    return 'Normal';
  }, [selectedSymptoms, matchedDiseases]);

  return (
    <div className="symptom-checker-page animate-fade-in" style={{
      maxWidth: '1180px', margin: '0 auto', position: 'relative', paddingBottom: '3rem'
    }}>
      {/* ─── Snowy Alpine Winter Peak Theme Atmospheric Background (Matching PDF Page 6) ─── */}
      <div style={{
        position: 'absolute', top: -20, left: -20, right: -20, height: 380,
        overflow: 'hidden', pointerEvents: 'none', zIndex: 0, opacity: 0.38
      }}>
        <svg viewBox="0 0 1200 380" width="100%" height="100%" preserveAspectRatio="none">
          {/* Night Sky Stars */}
          <circle cx="150" cy="40" r="1.5" fill="#ffffff" opacity="0.8" />
          <circle cx="380" cy="65" r="1.2" fill="#ffffff" opacity="0.6" />
          <circle cx="620" cy="30" r="2" fill="#ffffff" opacity="0.9" />
          <circle cx="850" cy="75" r="1.5" fill="#ffffff" opacity="0.75" />
          <circle cx="1050" cy="45" r="1.8" fill="#ffffff" opacity="0.85" />
          {/* Distant Alpine Peaks */}
          <polygon points="0,380 280,140 440,230 600,85 760,210 980,105 1120,200 1200,150 1200,380" fill="#0b1b36" />
          {/* Snow Summit Caps */}
          <polygon points="600,85 550,130 650,130" fill="#ffffff" opacity="0.95" />
          <polygon points="980,105 925,150 1030,150" fill="#ffffff" opacity="0.95" />
          <polygon points="280,140 235,180 320,180" fill="#ffffff" opacity="0.85" />
          {/* Foreground Mountain Silhouette */}
          <polygon points="0,380 200,260 400,290 600,210 820,270 1040,230 1200,280 1200,380" fill="#081329" />
        </svg>
      </div>

      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Breadcrumb */}
        <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#38bdf8', marginBottom: '0.35rem', letterSpacing: '0.04em' }}>
          / Smart Symptom Radar
        </div>

        {/* Page Header */}
        <div style={{ marginBottom: '1.75rem' }}>
          <h1 style={{ fontSize: '2.3rem', fontWeight: 800, color: '#f8fafc', margin: 0, letterSpacing: '-0.02em' }}>
            Smart Symptom Radar
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.94rem', margin: '0.35rem 0 0' }}>
            Interactive clinical evaluation &amp; differential diagnosis mapping
          </p>
        </div>

        {/* Category Tabs: Eye Symptoms / Mouth Symptoms */}
        <div style={{
          display: 'inline-flex',
          background: 'rgba(255, 255, 255, 0.05)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '999px',
          padding: '4px',
          marginBottom: '1.75rem',
          gap: '6px'
        }}>
          <button 
            type="button"
            onClick={() => { setActiveTabMode('eye'); }}
            style={{
              padding: '0.65rem 1.4rem',
              borderRadius: '999px',
              border: 'none',
              background: activeTab === 'eye' ? 'linear-gradient(135deg, #0284c7, #38bdf8)' : 'transparent',
              color: activeTab === 'eye' ? '#07132b' : '#94a3b8',
              fontWeight: 800,
              fontSize: '0.88rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              transition: 'all 0.2s ease',
              boxShadow: activeTab === 'eye' ? '0 4px 14px rgba(56, 189, 248, 0.35)' : 'none'
            }}
          >
            <Eye size={17} /> Eye Symptoms
          </button>
          <button 
            type="button"
            onClick={() => { setActiveTabMode('mouth'); }}
            style={{
              padding: '0.65rem 1.4rem',
              borderRadius: '999px',
              border: 'none',
              background: activeTab === 'mouth' ? 'linear-gradient(135deg, #059669, #34d399)' : 'transparent',
              color: activeTab === 'mouth' ? '#07132b' : '#94a3b8',
              fontWeight: 800,
              fontSize: '0.88rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              transition: 'all 0.2s ease',
              boxShadow: activeTab === 'mouth' ? '0 4px 14px rgba(52, 211, 153, 0.35)' : 'none'
            }}
          >
            <Smile size={17} /> Mouth Symptoms
          </button>
        </div>

        {/* ─── Active Selected Symptoms Chips with Edit / Clear (Matching PDF Page 6) ─── */}
        <div style={{
          background: 'rgba(15, 27, 51, 0.75)',
          borderRadius: '18px',
          padding: '1.25rem 1.5rem',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          marginBottom: '2rem'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
            <span style={{ fontSize: '0.76rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#94a3b8' }}>
              Selected Discomfort Markers ({selectedSymptoms.length})
            </span>
            {selectedSymptoms.length > 0 && (
              <button
                onClick={() => setSelectedSymptoms([])}
                style={{ background: 'transparent', border: 'none', color: '#38bdf8', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer' }}
              >
                Clear All ✕
              </button>
            )}
          </div>

          <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap', alignItems: 'center' }}>
            {selectedSymptoms.length === 0 ? (
              <span style={{ fontSize: '0.84rem', color: '#64748b', fontStyle: 'italic' }}>
                No symptoms selected. Click tags below to evaluate clinical risk.
              </span>
            ) : (
              selectedSymptoms.map(sym => (
                <div
                  key={sym}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    padding: '0.4rem 0.85rem',
                    borderRadius: '999px',
                    background: 'rgba(56, 189, 248, 0.15)',
                    border: '1px solid #38bdf8',
                    color: '#f8fafc',
                    fontSize: '0.82rem',
                    fontWeight: 700
                  }}
                >
                  <span>{sym}</span>
                  <button
                    onClick={() => removeSymptom(sym)}
                    style={{
                      background: 'none', border: 'none', color: '#38bdf8',
                      cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center'
                    }}
                  >
                    <X size={14} />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Available Symptoms Chips */}
          <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid rgba(255, 255, 255, 0.06)' }}>
            <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginBottom: '0.65rem', fontWeight: 600 }}>
              Add observed symptoms:
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
              {allSymptoms.map(s => {
                const isSelected = selectedSymptoms.includes(s);
                return (
                  <button
                    key={s}
                    onClick={() => toggleSymptom(s)}
                    style={{
                      padding: '0.35rem 0.75rem',
                      borderRadius: '8px',
                      border: isSelected ? '1px solid #38bdf8' : '1px solid rgba(255, 255, 255, 0.08)',
                      background: isSelected ? 'rgba(56, 189, 248, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                      color: isSelected ? '#38bdf8' : '#cbd5e1',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* ─── 3 Distinct Clinical Outcome State Cards (Matching PDF Page 6) ─── */}
        <div style={{ marginBottom: '2.5rem' }}>
          <h3 style={{ fontSize: '0.85rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#94a3b8', marginBottom: '1.25rem' }}>
            Clinical Classification &amp; Triage Outcomes
          </h3>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '1.5rem'
          }}>
            {/* 1. Normal State Card */}
            <div style={{
              borderRadius: '20px',
              padding: '1.75rem',
              background: dominantOutcome === 'Normal'
                ? 'linear-gradient(145deg, rgba(16, 185, 129, 0.15), rgba(7, 19, 43, 0.95))'
                : 'rgba(15, 27, 51, 0.6)',
              border: dominantOutcome === 'Normal'
                ? '2px solid #10b981'
                : '1px solid rgba(255, 255, 255, 0.08)',
              boxShadow: dominantOutcome === 'Normal'
                ? '0 12px 36px rgba(16, 185, 129, 0.2)'
                : 'none',
              transition: 'all 0.25s ease'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1rem' }}>
                <div style={{
                  width: 38, height: 38, borderRadius: '10px',
                  background: 'rgba(16, 185, 129, 0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#10b981'
                }}>
                  <CheckCircle2 size={22} />
                </div>
                <div>
                  <span style={{ fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase', color: '#10b981' }}>
                    Triage Tier 1
                  </span>
                  <h4 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
                    Normal Baseline
                  </h4>
                </div>
              </div>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem', lineHeight: 1.55, marginBottom: '1.25rem' }}>
                Symptoms reflect benign environmental or temporary fatigue factors. No active inflammatory or structural lesions detected.
              </p>
              <div style={{
                background: 'rgba(255, 255, 255, 0.03)', borderRadius: '12px',
                padding: '0.85rem', border: '1px solid rgba(255, 255, 255, 0.05)', fontSize: '0.8rem', color: '#cbd5e1'
              }}>
                <strong style={{ color: '#10b981' }}>Self-Care Advice: </strong>
                Apply screen hygiene (20-20-20 rule), maintain hydration, and observe for 48 hours.
              </div>
            </div>

            {/* 2. Needs Attention Card */}
            <div style={{
              borderRadius: '20px',
              padding: '1.75rem',
              background: dominantOutcome === 'Needs Attention'
                ? 'linear-gradient(145deg, rgba(245, 158, 11, 0.15), rgba(7, 19, 43, 0.95))'
                : 'rgba(15, 27, 51, 0.6)',
              border: dominantOutcome === 'Needs Attention'
                ? '2px solid #f59e0b'
                : '1px solid rgba(255, 255, 255, 0.08)',
              boxShadow: dominantOutcome === 'Needs Attention'
                ? '0 12px 36px rgba(245, 158, 11, 0.2)'
                : 'none',
              transition: 'all 0.25s ease'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1rem' }}>
                <div style={{
                  width: 38, height: 38, borderRadius: '10px',
                  background: 'rgba(245, 158, 11, 0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#f59e0b'
                }}>
                  <AlertTriangle size={22} />
                </div>
                <div>
                  <span style={{ fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase', color: '#f59e0b' }}>
                    Triage Tier 2
                  </span>
                  <h4 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
                    Needs Attention
                  </h4>
                </div>
              </div>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem', lineHeight: 1.55, marginBottom: '1.25rem' }}>
                Mild-to-moderate symptoms such as localized redness, gingival irritation, or tearing. Non-urgent clinical follow-up suggested.
              </p>
              <div style={{
                background: 'rgba(255, 255, 255, 0.03)', borderRadius: '12px',
                padding: '0.85rem', border: '1px solid rgba(255, 255, 255, 0.05)', fontSize: '0.8rem', color: '#cbd5e1'
              }}>
                <strong style={{ color: '#f59e0b' }}>Recommendation: </strong>
                Avoid eye rubbing, use lubricating drops or antiseptic rinses, and schedule a routine checkup.
              </div>
            </div>

            {/* 3. Seek a Doctor Immediately Card */}
            <div style={{
              borderRadius: '20px',
              padding: '1.75rem',
              background: dominantOutcome === 'Seek Doctor Immediately'
                ? 'linear-gradient(145deg, rgba(239, 68, 68, 0.18), rgba(7, 19, 43, 0.95))'
                : 'rgba(15, 27, 51, 0.6)',
              border: dominantOutcome === 'Seek Doctor Immediately'
                ? '2px solid #ef4444'
                : '1px solid rgba(255, 255, 255, 0.08)',
              boxShadow: dominantOutcome === 'Seek Doctor Immediately'
                ? '0 12px 36px rgba(239, 68, 68, 0.25)'
                : 'none',
              transition: 'all 0.25s ease'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1rem' }}>
                <div style={{
                  width: 38, height: 38, borderRadius: '10px',
                  background: 'rgba(239, 68, 68, 0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#ef4444'
                }}>
                  <ShieldAlert size={22} />
                </div>
                <div>
                  <span style={{ fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase', color: '#ef4444' }}>
                    Triage Tier 3 &bull; Urgent
                  </span>
                  <h4 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
                    Seek Doctor Immediately
                  </h4>
                </div>
              </div>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem', lineHeight: 1.55, marginBottom: '1.25rem' }}>
                Red flag symptoms detected (severe acute pain, sudden loss of vision, persistent lesions). Immediate emergency care is recommended.
              </p>
              <button
                onClick={() => setActiveTab ? setActiveTab('appointments') : (window.location.hash = 'appointments')}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  borderRadius: '10px',
                  background: '#ef4444',
                  color: '#ffffff',
                  fontWeight: 800,
                  fontSize: '0.84rem',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.45rem',
                  boxShadow: '0 4px 14px rgba(239, 68, 68, 0.35)'
                }}
              >
                <MapPin size={15} /> Locate Emergency Clinics &rarr;
              </button>
            </div>
          </div>
        </div>

        {/* Differential Disease Matches Detail */}
        {matchedDiseases.length > 0 && (
          <div style={{
            background: 'rgba(15, 27, 51, 0.75)',
            borderRadius: '20px',
            padding: '1.75rem',
            border: '1px solid rgba(255, 255, 255, 0.08)'
          }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#f8fafc', marginBottom: '1.25rem' }}>
              Differential Pathology Correlation ({matchedDiseases.length})
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {matchedDiseases.map(d => (
                <div key={d.name} style={{
                  padding: '1.2rem', borderRadius: '14px',
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem'
                }}>
                  <div>
                    <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#ffffff', margin: '0 0 0.3rem' }}>
                      {d.name}
                    </h4>
                    <div style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                      {d.advice}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '1.2rem', fontWeight: 800, color: '#38bdf8' }}>
                      {d.matchPercentage.toFixed(0)}%
                    </span>
                    <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Correlation</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default SymptomChecker;
