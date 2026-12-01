import React, { useState, useEffect } from 'react'
import {
  Shield, CheckCircle2, AlertTriangle, ArrowRight, ArrowLeft,
  X, HelpCircle, Activity, Eye, Smile, Sparkles, Heart, FileText, Check, Layers
} from 'lucide-react'

// ─── MASTER QUESTION REPOSITORY ──────────────────────────────────────────────
export const ALL_QUESTIONS = {
  // ── Lifestyle & Environmental ──
  smoking: {
    id: 'smoking',
    category: 'Lifestyle Risks',
    title: 'Tobacco & Smoking Habits',
    description: 'Crucial for both oral & ocular diagnostic accuracy: tobacco constricts microcapillaries, accelerates periodontal bone loss by 3.8x, and triples cataract & macular degeneration risk.',
    options: [
      { text: 'Non-Smoker / Never smoked', score: 0, tag: 'Zero Risk', desc: 'No tobacco or nicotine exposure' },
      { text: 'Former Smoker (Quit > 1 year ago)', score: 1, tag: 'Prior Exposure', desc: 'Vascular beds and mucosal tissues recovering' },
      { text: 'Occasional social smoker / vape user', score: 2, tag: 'Moderate Risk', desc: 'Intermittent capillary constriction' },
      { text: 'Daily active smoker / vaper (1–10/day)', score: 3, tag: 'High Risk', desc: 'Chronic oxidative tissue stress & reduced microvascular flow' },
      { text: 'Heavy daily smoker (>10/day) / Chewing tobacco', score: 4, tag: 'Critical Risk', desc: 'Severe leukoplakia, oral cancer, and optic nerve risk' }
    ]
  },
  screentime: {
    id: 'screentime',
    category: 'Ocular Lifestyle',
    title: 'Daily Digital Screen Exposure',
    description: 'Prolonged monitor exposure drops blink frequency from 18 to 4 blinks/min, triggering tear film evaporation, dry eye, and digital asthenopia.',
    options: [
      { text: 'Under 3 hours daily (Balanced natural light)', score: 0, tag: 'Optimal', desc: 'Healthy blink frequency & low digital strain' },
      { text: '3 to 6 hours daily (Standard office use)', score: 1, tag: 'Mild Strain', desc: 'Occasional late-afternoon eye tiredness' },
      { text: '7 to 10 hours daily (Heavy computer/phone work)', score: 2, tag: 'Elevated Strain', desc: 'Frequent burning, gritty sensation, or glare' },
      { text: '10+ hours daily (Intensive screen exposure)', score: 3, tag: 'Severe CVS', desc: 'High Computer Vision Syndrome & meibomian dysfunction' }
    ]
  },
  sugar_diet: {
    id: 'sugar_diet',
    category: 'Oral Lifestyle',
    title: 'Dietary Sugars & Acidic Beverage Frequency',
    description: 'Enamel demineralization rapidly initiates whenever plaque pH drops below 5.5 after sugary foods, acidic sodas, or fruit juices.',
    options: [
      { text: 'Rarely / Almost never drink soda or eat sugary snacks', score: 0, tag: 'Enamel Safe', desc: 'Salivary calcium & phosphate equilibrium intact' },
      { text: '1 to 2 times weekly (Occasional dessert or sweet drink)', score: 1, tag: 'Low Demineralization', desc: 'Adequate salivary remineralization recovery' },
      { text: 'Daily sugary snacks, sodas, or sweet coffee between meals', score: 2, tag: 'Active Acid Attack', desc: 'Repeated daytime acid challenges to enamel prisms' },
      { text: 'Multiple times daily continuous sodas, energy drinks, or candy', score: 3, tag: 'High Caries Risk', desc: 'Aggressive risk of cavitated enamel decay' }
    ]
  },
  uv_sunlight: {
    id: 'uv_sunlight',
    category: 'Ocular Lifestyle',
    title: 'Ultraviolet (UV) Sunlight Exposure & Protection',
    description: 'Cumulative solar UV exposure causes photochemical damage to lens crystallin proteins (cataracts) and conjunctival hyperplasia (pterygium).',
    options: [
      { text: 'Always wear certified UV400 sunglasses outdoors', score: 0, tag: 'Full Defense', desc: 'Optimal phototoxic ocular protection' },
      { text: 'Occasionally wear sunglasses during intense bright sunlight', score: 1, tag: 'Partial Defense', desc: 'Periodic corneal & lens solar radiation' },
      { text: 'Rarely or never wear UV eye protection outdoors', score: 2, tag: 'Unprotected', desc: 'Elevated lifetime cataract & pterygium vulnerability' }
    ]
  },

  // ── Ocular Specific ──
  eye_dryness: {
    id: 'eye_dryness',
    category: 'Ocular Symptoms',
    title: 'Ocular Dryness, Grittiness & Burning',
    description: 'Evaluates tear break-up time (TBUT) and meibomian gland lipid layer deficiency.',
    options: [
      { text: 'Never / Eyes always feel comfortably lubricated', score: 0, tag: 'Normal Tears', desc: 'Stable protective tear film' },
      { text: 'Occasional dryness in air-conditioned or windy rooms', score: 1, tag: 'Mild Environmental', desc: 'Transient tear film thinning' },
      { text: 'Frequent burning, scratchiness, or reflex watery tearing', score: 2, tag: 'Moderate Dry Eye', desc: 'Evaporative dry eye with secondary reflex epiphora' },
      { text: 'Constant gritty sand-in-the-eye sensation requiring eye drops', score: 3, tag: 'Severe Dry Eye', desc: 'Chronic Meibomian Gland Dysfunction (MGD)' }
    ]
  },
  visual_fatigue: {
    id: 'visual_fatigue',
    category: 'Ocular Symptoms',
    title: 'Visual Clarity, Focus & Night Glare / Halos',
    description: 'Assesses refractive accommodation stability, optical aberrations, and early optical media clouding.',
    options: [
      { text: 'Consistently clear, sharp distance and near vision', score: 0, tag: 'Clear Optics', desc: 'No significant aberration or blur' },
      { text: 'Occasional transient blur after long screen sessions', score: 1, tag: 'Accommodative Fatigue', desc: 'Ciliary muscle spasm resolving with rest' },
      { text: 'Noticeable glare, halos, or starbursts around headlights at night', score: 2, tag: 'Optical Aberration', desc: 'Possible early corneal distortion or early cataract' },
      { text: 'Frequent unresolving blur, double vision, or cloudy vision', score: 3, tag: 'Clinical Alert', desc: 'Requires professional dilated clinical refraction' }
    ]
  },
  contacts: {
    id: 'contacts',
    category: 'Ocular Habits',
    title: 'Contact Lens Wear & Hygiene',
    description: 'Contact lens overwear reduces corneal oxygenation (hypoxia) by up to 50% and multiplies bacterial keratitis risk.',
    options: [
      { text: 'I do not wear contact lenses (Glasses or no correction)', score: 0, tag: 'No Lens Risk', desc: 'Corneal epithelium free of contact friction' },
      { text: 'Daily disposable contacts with strict handwashing hygiene', score: 1, tag: 'Low Risk', desc: 'Fresh sterile lens daily, minimal bacterial biofilm' },
      { text: 'Monthly/bi-weekly reusable lenses (occasional 12h+ long wear)', score: 2, tag: 'Moderate Risk', desc: 'Potential lens case bio-contamination & mild hypoxia' },
      { text: 'Extended wear lenses / I sometimes sleep or nap with lenses on', score: 3, tag: 'High Keratitis Risk', desc: '6x risk of severe microbial keratitis and corneal ulcers' }
    ]
  },
  family_eye_history: {
    id: 'family_eye_history',
    category: 'Ocular Genetics',
    title: 'Family History of Ocular Conditions',
    description: 'First-degree genetic predisposition strongly increases personal glaucoma and macular degeneration susceptibility.',
    options: [
      { text: 'No known family history of major eye diseases', score: 0, tag: 'Standard Baseline', desc: 'Baseline population risk curve' },
      { text: 'Family history of early Cataracts (under age 60)', score: 1, tag: 'Cataract Watch', desc: 'Moderate familial lens crystallin aging' },
      { text: 'Family history of Glaucoma (High eye pressure / optic nerve loss)', score: 2, tag: 'Glaucoma Watch', desc: '4x to 9x higher personal relative risk of glaucoma' },
      { text: 'Family history of Age-Related Macular Degeneration (AMD)', score: 2, tag: 'Retinal Watch', desc: 'Elevated genetic complement factor H risk profile' }
    ]
  },

  // ── Oral Specific ──
  bleeding_gums: {
    id: 'bleeding_gums',
    category: 'Oral Health',
    title: 'Gingival Bleeding & Gum Tenderness',
    description: 'Sulcular capillary bleeding on brushing/flossing is the primary diagnostic sign of active subgingival inflammatory response.',
    options: [
      { text: 'Gums never bleed; firm, pale pink, and snug against teeth', score: 0, tag: 'Healthy Periodontium', desc: 'Sulcular depth within normal 1–3 mm range' },
      { text: 'Occasional light bleeding when using a firm brush or flossing', score: 1, tag: 'Mild Gingivitis', desc: 'Marginal capillary engorgement; fully reversible' },
      { text: 'Frequent bleeding when brushing, eating bread, or flossing', score: 2, tag: 'Active Gingivitis', desc: 'Active subgingival bacterial biofilm inflammation' },
      { text: 'Spontaneous bleeding, noticeably swollen, dusky red spongy gums', score: 3, tag: 'Periodontitis Alert', desc: 'Possible periodontal pocket formation and bone loss' }
    ]
  },
  tooth_sensitivity: {
    id: 'tooth_sensitivity',
    category: 'Oral Health',
    title: 'Tooth Sensitivity to Hot, Cold & Sweets',
    description: 'Thermal pain indicates dentin tubule fluid movement from enamel wear, gingival recession, or active caries.',
    options: [
      { text: 'Completely normal temperature tolerance; zero discomfort', score: 0, tag: 'Intact Enamel', desc: 'Dentin tubules sealed and pulp protected' },
      { text: 'Brief 1-second zing with very cold ice water or cold air', score: 1, tag: 'Mild Hydrodynamic', desc: 'Minor localized enamel thinning or recession' },
      { text: 'Sharp pain with cold, hot drinks, or acidic fruits lingering 5+ sec', score: 2, tag: 'Dentin Exposure', desc: 'Reversible pulpitis or active interproximal microcavity' },
      { text: 'Spontaneous, throbbing, or unprovoked toothache waking at night', score: 3, tag: 'Irreversible Pulpitis', desc: 'Urgent: Pulp inflammation requires immediate dental consult' }
    ]
  },
  hygiene_routine: {
    id: 'hygiene_routine',
    category: 'Oral Hygiene',
    title: 'Daily Oral Hygiene & Flossing Frequency',
    description: 'Mechanical brushing and interdental flossing disrupt organized acid-producing bacterial plaque biofilm.',
    options: [
      { text: 'Brush 2+ times daily with fluoride toothpaste AND floss daily', score: 0, tag: 'Gold Standard', desc: 'Comprehensive supragingival and interdental control' },
      { text: 'Brush 2 times daily, but rarely or never floss between teeth', score: 1, tag: 'Interdental Deficit', desc: '35% of tooth surfaces (contacts) remain uncleaned' },
      { text: 'Brush only once per day (usually morning only)', score: 2, tag: 'Inadequate Biofilm Control', desc: 'Nighttime salivary shutdown allows unchecked bacteria' },
      { text: 'Irregular brushing routine / frequently forget or skip days', score: 3, tag: 'High Risk Hygiene', desc: 'Rapid calculus formation and virulent plaque accumulation' }
    ]
  },
  mouth_sores: {
    id: 'mouth_sores',
    category: 'Oral Mucosa',
    title: 'Mouth Ulcers, Sores & Mucosal Patches',
    description: 'Any mucosal ulceration, white plaque (leukoplakia), or red lesion lasting over 14 days requires clinical biopsy.',
    options: [
      { text: 'Clean, healthy pink oral mucosa throughout cheeks and tongue', score: 0, tag: 'Healthy Mucosa', desc: 'Normal non-keratinized epithelium' },
      { text: 'Occasional canker sore (aphthous ulcer) healing fully within 7–10 days', score: 1, tag: 'Benign Aphthous', desc: 'Minor stress or accidental bite ulceration' },
      { text: 'Frequent recurrent painful mouth ulcers or burning tongue sensation', score: 2, tag: 'Recurrent Stomatitis', desc: 'Potential vitamin B12/iron deficiency or autoimmune' },
      { text: 'Persistent sore, white patch, or lump lasting MORE than 2 weeks', score: 3, tag: 'Clinical Red Flag', desc: 'Priority consult: Any non-healing ulcer >14 days must be examined' }
    ]
  },

  // ── Systemic Comorbidities ──
  diabetes: {
    id: 'diabetes',
    category: 'Systemic Health',
    title: 'Blood Sugar & Diabetes Status',
    description: 'Diabetes causes retinal capillary microaneurysms (retinopathy) and accelerates periodontal collagen breakdown.',
    options: [
      { text: 'Normal blood sugar / Never diagnosed with diabetes', score: 0, tag: 'Normal Glycemia', desc: 'Standard vascular and collagen turnover' },
      { text: 'Pre-diabetes / Borderline elevated fasting glucose or HbA1c', score: 1, tag: 'Pre-Diabetic Watch', desc: 'Early microvascular oxidative stress' },
      { text: 'Diagnosed Diabetes (Well-controlled: HbA1c < 7.0%)', score: 2, tag: 'Controlled Diabetes', desc: 'Requires routine annual dilated retinal exam' },
      { text: 'Diagnosed Diabetes (Elevated HbA1c > 7.5% or Unmonitored)', score: 3, tag: 'High Diabetic Risk', desc: 'High risk of diabetic macular edema & periodontal bone loss' }
    ]
  },
  hypertension: {
    id: 'hypertension',
    category: 'Systemic Health',
    title: 'Blood Pressure & Cardiovascular Status',
    description: 'Chronic arterial hypertension causes retinal arteriolar narrowing, copper-wiring, and retinal vein occlusion risks.',
    options: [
      { text: 'Normal blood pressure (< 120/80 mmHg)', score: 0, tag: 'Normal Vasculature', desc: 'Healthy ocular perfusion pressure' },
      { text: 'Pre-hypertension / Borderline (120–139 / 80–89 mmHg)', score: 1, tag: 'Borderline Pressure', desc: 'Mild arteriolar resistance' },
      { text: 'Diagnosed Hypertension (Well-managed with daily medication)', score: 2, tag: 'Treated Hypertension', desc: 'Stable retinal vessel caliber' },
      { text: 'Untreated / Fluctuating high blood pressure (> 140/90 mmHg)', score: 3, tag: 'Hypertensive Risk', desc: 'Vigilance for retinal hemorrhage, cotton wool spots & stroke' }
    ]
  }
}

// ─── SPECIFIC ASSESSMENT TRACKS ──────────────────────────────────────────────
export const ORAL_QUESTIONS = [
  ALL_QUESTIONS.smoking,
  ALL_QUESTIONS.sugar_diet,
  ALL_QUESTIONS.bleeding_gums,
  ALL_QUESTIONS.tooth_sensitivity,
  ALL_QUESTIONS.hygiene_routine,
  ALL_QUESTIONS.mouth_sores,
  ALL_QUESTIONS.diabetes,
  ALL_QUESTIONS.hypertension
]

export const OCULAR_QUESTIONS = [
  ALL_QUESTIONS.smoking,
  ALL_QUESTIONS.screentime,
  ALL_QUESTIONS.uv_sunlight,
  ALL_QUESTIONS.eye_dryness,
  ALL_QUESTIONS.visual_fatigue,
  ALL_QUESTIONS.contacts,
  ALL_QUESTIONS.family_eye_history,
  ALL_QUESTIONS.diabetes,
  ALL_QUESTIONS.hypertension
]

export const COMPREHENSIVE_QUESTIONS = [
  ALL_QUESTIONS.smoking,
  ALL_QUESTIONS.screentime,
  ALL_QUESTIONS.sugar_diet,
  ALL_QUESTIONS.uv_sunlight,
  ALL_QUESTIONS.eye_dryness,
  ALL_QUESTIONS.visual_fatigue,
  ALL_QUESTIONS.contacts,
  ALL_QUESTIONS.family_eye_history,
  ALL_QUESTIONS.bleeding_gums,
  ALL_QUESTIONS.tooth_sensitivity,
  ALL_QUESTIONS.hygiene_routine,
  ALL_QUESTIONS.mouth_sores,
  ALL_QUESTIONS.diabetes,
  ALL_QUESTIONS.hypertension
]

// ─── PROFILE RISK COMPUTATION ENGINE ────────────────────────────────────────
export function computeAssessmentProfile(answers, track = 'oral') {
  const questions = track === 'oral' ? ORAL_QUESTIONS :
                    track === 'ocular' ? OCULAR_QUESTIONS :
                    COMPREHENSIVE_QUESTIONS

  let trackScore = 0
  let maxPossibleScore = 0
  const keyRiskFlags = []

  questions.forEach((q) => {
    const selectedIdx = answers[q.id] ?? 0
    const opt = q.options[selectedIdx] || q.options[0]
    const pts = opt.score

    // Calculate weighted points based on track relevance
    let weight = 1.0
    if (track === 'oral') {
      if (q.id === 'bleeding_gums') weight = 3.0
      else if (q.id === 'tooth_sensitivity') weight = 2.5
      else if (q.id === 'sugar_diet') weight = 2.5
      else if (q.id === 'hygiene_routine') weight = 2.5
      else if (q.id === 'mouth_sores') weight = 3.0
      else if (q.id === 'smoking') weight = 2.5
      else if (q.id === 'diabetes') weight = 2.0
      else if (q.id === 'hypertension') weight = 1.0
    } else if (track === 'ocular') {
      if (q.id === 'eye_dryness') weight = 3.0
      else if (q.id === 'visual_fatigue') weight = 3.0
      else if (q.id === 'screentime') weight = 3.0
      else if (q.id === 'contacts') weight = 2.5
      else if (q.id === 'family_eye_history') weight = 2.0
      else if (q.id === 'uv_sunlight') weight = 1.5
      else if (q.id === 'smoking') weight = 2.0
      else if (q.id === 'diabetes') weight = 2.0
      else if (q.id === 'hypertension') weight = 2.0
    } else {
      weight = 2.0
    }

    trackScore += pts * weight
    const maxOptionScore = q.options[q.options.length - 1].score
    maxPossibleScore += maxOptionScore * weight

    // Collect clinical risk flags
    if (q.id === 'smoking' && pts >= 2) {
      keyRiskFlags.push({ type: 'danger', text: `Tobacco / Smoking: ${opt.text}` })
    }
    if (q.id === 'screentime' && pts >= 2) {
      keyRiskFlags.push({ type: 'warning', text: `High Screen Time: ${opt.text}` })
    }
    if (q.id === 'bleeding_gums' && pts >= 2) {
      keyRiskFlags.push({ type: 'danger', text: `Active Gingival Bleeding: ${opt.text}` })
    }
    if (q.id === 'tooth_sensitivity' && pts >= 2) {
      keyRiskFlags.push({ type: 'warning', text: `Dentin Sensitivity / Pulpitis Risk: ${opt.text}` })
    }
    if (q.id === 'contacts' && pts >= 2) {
      keyRiskFlags.push({ type: 'danger', text: `Contact Lens Hypoxia Risk: ${opt.text}` })
    }
    if (q.id === 'mouth_sores' && pts >= 3) {
      keyRiskFlags.push({ type: 'danger', text: `Oral Sore >14 Days: Priority Biopsy Consult Advised` })
    }
    if (q.id === 'diabetes' && pts >= 2) {
      keyRiskFlags.push({ type: 'danger', text: `Diabetic Comorbidity: ${opt.text}` })
    }
  })

  const normalizedScore = maxPossibleScore > 0 ? Math.min(100, Math.round((trackScore / maxPossibleScore) * 100)) : 0

  let riskTier = 'Low Risk (Healthy Baseline)'
  if (normalizedScore >= 55) {
    riskTier = track === 'oral' ? 'Elevated Risk (Active Periodontal / Enamel Vulnerability)' :
               track === 'ocular' ? 'Elevated Risk (Significant Ocular Strain / Surface Risk)' :
               'Elevated Risk (Multi-System Clinical Risk)'
  } else if (normalizedScore >= 25) {
    riskTier = track === 'oral' ? 'Moderate Risk (Early Gingival / Caries Susceptibility)' :
               track === 'ocular' ? 'Moderate Risk (Evaporative Dryness / Screen Asthenopia)' :
               'Moderate Risk (Lifestyle-Correlated Vulnerability)'
  }

  return {
    score: normalizedScore,
    riskTier,
    track,
    trackTitle: track === 'oral' ? 'Oral & Periodontal Health' : track === 'ocular' ? 'Ocular & Visual Health' : 'Comprehensive Dual Track',
    keyRiskFlags,
    completedAt: new Date().toISOString()
  }
}

// ─── MODAL COMPONENT ─────────────────────────────────────────────────────────
export default function ClinicalAssessmentModal({
  isOpen,
  onClose,
  onSaveAssessment,
  initialTrack = 'oral',
  initialAnswers = {}
}) {
  const [selectedTrack, setSelectedTrack] = useState(initialTrack || 'oral')
  const [currentStep, setCurrentStep] = useState(0)
  const [answers, setAnswers] = useState(initialAnswers || {})

  useEffect(() => {
    if (initialTrack && ['oral', 'ocular', 'comprehensive'].includes(initialTrack)) {
      setSelectedTrack(initialTrack)
      setCurrentStep(0)
    }
  }, [initialTrack, isOpen])

  if (!isOpen) return null

  const questions = selectedTrack === 'oral' ? ORAL_QUESTIONS :
                    selectedTrack === 'ocular' ? OCULAR_QUESTIONS :
                    COMPREHENSIVE_QUESTIONS

  const safeStep = Math.min(currentStep, questions.length - 1)
  const question = questions[safeStep]
  const totalSteps = questions.length
  const progressPct = Math.round(((safeStep + 1) / totalSteps) * 100)

  const handleSelectTrack = (track) => {
    setSelectedTrack(track)
    setCurrentStep(0)
  }

  const handleSelectOption = (index) => {
    const updated = { ...answers, [question.id]: index }
    setAnswers(updated)
  }

  const handleNext = () => {
    if (safeStep + 1 < totalSteps) {
      setCurrentStep(safeStep + 1)
    } else {
      // Completed all questions in the chosen track!
      const profile = computeAssessmentProfile(answers, selectedTrack)
      const completeAssessment = {
        track: selectedTrack,
        trackTitle: profile.trackTitle,
        answers,
        profile,
        // Quick lookup fields for backend / edge inference
        smoking: ALL_QUESTIONS.smoking.options[answers.smoking ?? 0]?.text,
        screentime: ALL_QUESTIONS.screentime.options[answers.screentime ?? 0]?.text,
        sugar_diet: ALL_QUESTIONS.sugar_diet.options[answers.sugar_diet ?? 0]?.text,
        eye_dryness: ALL_QUESTIONS.eye_dryness.options[answers.eye_dryness ?? 0]?.text,
        contacts: ALL_QUESTIONS.contacts.options[answers.contacts ?? 0]?.text,
        bleeding_gums: ALL_QUESTIONS.bleeding_gums.options[answers.bleeding_gums ?? 0]?.text,
        tooth_sensitivity: ALL_QUESTIONS.tooth_sensitivity.options[answers.tooth_sensitivity ?? 0]?.text,
        diabetes: ALL_QUESTIONS.diabetes.options[answers.diabetes ?? 0]?.text,
        hypertension: ALL_QUESTIONS.hypertension.options[answers.hypertension ?? 0]?.text
      }
      onSaveAssessment(completeAssessment)
      onClose()
    }
  }

  const handleBack = () => {
    if (safeStep > 0) setCurrentStep(safeStep - 1)
  }

  const isCurrentAnswered = answers[question?.id] !== undefined

  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(5, 8, 16, 0.88)',
      backdropFilter: 'blur(10px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      padding: '1rem'
    }}>
      <div style={{
        background: '#ffffff',
        border: '1.5px solid #f0e2d2',
        borderRadius: '24px',
        width: '100%',
        maxWidth: '680px',
        maxHeight: '94vh',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 24px 64px rgba(145, 92, 48, 0.2)',
        overflow: 'hidden',
        color: '#1c1917'
      }}>
        {/* Modal Header */}
        <div style={{
          padding: '1.2rem 1.6rem',
          borderBottom: '1px solid #f0e2d2',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'linear-gradient(135deg, #ffffff 0%, #fff6ec 100%)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div style={{
              width: 38, height: 38, borderRadius: '10px',
              background: selectedTrack === 'oral' ? '#dcfce7' : '#ffedd5',
              border: `1px solid ${selectedTrack === 'oral' ? '#86efac' : '#fdba74'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              {selectedTrack === 'oral' ? <Smile size={20} color="#16a34a" /> : <Eye size={20} color="#e97a26" />}
            </div>
            <div>
              <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#1c1917', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                Pre-Screening Clinical Intake
                <span style={{ fontSize: '0.65rem', fontWeight: 700, padding: '0.12rem 0.5rem', borderRadius: '999px', background: '#fee2e2', color: '#dc2626', border: '1px solid #fecaca' }}>
                  Mandatory Before Upload
                </span>
              </div>
              <div style={{ fontSize: '0.74rem', color: '#78716c' }}>
                Select your assessment track: Tailored specifically for your scan target.
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'transparent', border: 'none', color: '#78716c', cursor: 'pointer', padding: '0.4rem' }}
            aria-label="Close clinical assessment modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* Patient Track Selector Pills */}
        <div style={{
          display: 'flex', gap: '0.5rem', padding: '0.75rem 1.6rem',
          background: '#fdf8f3', borderBottom: '1px solid #f0e2d2'
        }}>
          <button
            onClick={() => handleSelectTrack('oral')}
            style={{
              flex: 1, padding: '0.5rem 0.75rem', borderRadius: '10px',
              border: selectedTrack === 'oral' ? '1.5px solid #16a34a' : '1px solid #ede0d2',
              background: selectedTrack === 'oral' ? '#dcfce7' : '#ffffff',
              color: selectedTrack === 'oral' ? '#15803d' : '#57534e',
              fontWeight: selectedTrack === 'oral' ? 700 : 500, fontSize: '0.78rem',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            <Smile size={14} /> Oral &amp; Dental (8 Qs)
          </button>

          <button
            onClick={() => handleSelectTrack('ocular')}
            style={{
              flex: 1, padding: '0.5rem 0.75rem', borderRadius: '10px',
              border: selectedTrack === 'ocular' ? '1.5px solid #e97a26' : '1px solid #ede0d2',
              background: selectedTrack === 'ocular' ? '#fff3e8' : '#ffffff',
              color: selectedTrack === 'ocular' ? '#c25e14' : '#57534e',
              fontWeight: selectedTrack === 'ocular' ? 700 : 500, fontSize: '0.78rem',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            <Eye size={14} /> Ocular &amp; Eye (9 Qs)
          </button>

          <button
            onClick={() => handleSelectTrack('comprehensive')}
            style={{
              flex: 1, padding: '0.5rem 0.75rem', borderRadius: '10px',
              border: selectedTrack === 'comprehensive' ? '1.5px solid #7c3aed' : '1px solid #ede0d2',
              background: selectedTrack === 'comprehensive' ? '#ede9fe' : '#ffffff',
              color: selectedTrack === 'comprehensive' ? '#6d28d9' : '#57534e',
              fontWeight: selectedTrack === 'comprehensive' ? 700 : 500, fontSize: '0.78rem',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            <Layers size={14} /> Dual Both (14 Qs)
          </button>
        </div>

        {/* Progress Strip */}
        <div style={{ padding: '0.85rem 1.6rem 0.4rem', background: '#ffffff' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#e97a26', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              {selectedTrack.toUpperCase()} ASSESSMENT · QUESTION {safeStep + 1} OF {totalSteps}
            </span>
            <span style={{ fontSize: '0.72rem', color: '#78716c', fontWeight: 600 }}>
              {progressPct}% Completed
            </span>
          </div>
          <div style={{ height: '6px', background: '#fae5d2', borderRadius: '3px', overflow: 'hidden' }}>
            <div style={{
              height: '100%',
              width: `${progressPct}%`,
              background: selectedTrack === 'oral' ? 'linear-gradient(90deg, #22c55e, #16a34a)' :
                          selectedTrack === 'ocular' ? 'linear-gradient(90deg, #f28a35, #e97a26)' :
                          'linear-gradient(90deg, #a855f7, #7c3aed)',
              transition: 'width 0.3s ease'
            }} />
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div style={{ padding: '1rem 1.6rem 1.4rem', overflowY: 'auto', flex: 1, background: '#ffffff' }}>
          {question && (
            <div>
              <div style={{ marginBottom: '1.15rem' }}>
                <span style={{
                  fontSize: '0.7rem', padding: '0.15rem 0.5rem', borderRadius: '4px',
                  background: '#fdf8f3', color: '#78716c', border: '1px solid #f0e4d7', fontWeight: 600
                }}>
                  {question.category}
                </span>
                <h3 style={{ fontSize: '1.18rem', fontWeight: 700, margin: '0.4rem 0 0.25rem', color: '#1c1917' }}>
                  {question.title}
                </h3>
                <p style={{ margin: 0, fontSize: '0.82rem', color: '#57534e', lineHeight: 1.5 }}>
                  {question.description}
                </p>
              </div>

              {/* Options */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {question.options.map((opt, i) => {
                  const isSelected = answers[question.id] === i
                  return (
                    <div
                      key={i}
                      onClick={() => handleSelectOption(i)}
                      style={{
                        padding: '0.85rem 1.1rem',
                        borderRadius: '14px',
                        cursor: 'pointer',
                        border: isSelected
                          ? (selectedTrack === 'oral' ? '1.5px solid #16a34a' : '1.5px solid #e97a26')
                          : '1px solid #efe4d9',
                        background: isSelected
                          ? (selectedTrack === 'oral' ? '#f0fdf4' : '#fff3e8')
                          : '#fcfaf7',
                        transition: 'all 0.18s ease',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                      }}
                    >
                      <div style={{ flex: 1, paddingRight: '0.8rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                          <span style={{ fontSize: '0.88rem', fontWeight: isSelected ? 700 : 500, color: '#1c1917' }}>
                            {opt.text}
                          </span>
                          <span style={{
                            fontSize: '0.65rem', padding: '0.1rem 0.4rem', borderRadius: '4px',
                            background: opt.score === 0 ? '#dcfce7' :
                                        opt.score >= 3 ? '#fee2e2' : '#fef3c7',
                            color: opt.score === 0 ? '#15803d' :
                                   opt.score >= 3 ? '#dc2626' : '#d97706',
                            fontWeight: 600
                          }}>
                            {opt.tag}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.74rem', color: '#78716c' }}>
                          {opt.desc}
                        </div>
                      </div>

                      <div style={{
                        width: 22, height: 22, borderRadius: '50%',
                        border: isSelected
                          ? (selectedTrack === 'oral' ? '2px solid #16a34a' : '2px solid #e97a26')
                          : '2px solid #d6c8bc',
                        background: isSelected
                          ? (selectedTrack === 'oral' ? '#16a34a' : '#e97a26')
                          : 'transparent',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                      }}>
                        {isSelected && <Check size={13} color="#ffffff" strokeWidth={3} />}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Controls */}
        <div style={{
          padding: '1rem 1.6rem',
          borderTop: '1px solid #f0e2d2',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: '#fdf8f3'
        }}>
          <button
            onClick={handleBack}
            disabled={safeStep === 0}
            style={{
              padding: '0.6rem 1.1rem',
              borderRadius: '999px',
              border: '1px solid #ede0d2',
              background: '#ffffff',
              color: safeStep === 0 ? '#a8a29e' : '#57534e',
              fontWeight: 600, fontSize: '0.84rem',
              cursor: safeStep === 0 ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', gap: '0.4rem'
            }}
          >
            <ArrowLeft size={15} /> Previous
          </button>

          <button
            onClick={handleNext}
            disabled={!isCurrentAnswered}
            style={{
              padding: '0.65rem 1.4rem',
              borderRadius: '999px',
              border: 'none',
              background: !isCurrentAnswered ? '#f0e4d7' :
                          selectedTrack === 'oral' ? 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)' :
                          selectedTrack === 'ocular' ? 'linear-gradient(135deg, #f28a35 0%, #e97a26 100%)' :
                          'linear-gradient(135deg, #a855f7 0%, #7c3aed 100%)',
              color: !isCurrentAnswered ? '#a8a29e' : '#ffffff',
              fontWeight: 700, fontSize: '0.86rem',
              cursor: !isCurrentAnswered ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', gap: '0.45rem',
              boxShadow: isCurrentAnswered ? '0 8px 20px rgba(233, 122, 38, 0.25)' : 'none'
            }}
          >
            {safeStep + 1 === totalSteps ? (
              <>
                <CheckCircle2 size={16} /> Complete {selectedTrack === 'oral' ? 'Oral' : selectedTrack === 'ocular' ? 'Ocular' : 'Dual'} Assessment
              </>
            ) : (
              <>
                Next Question <ArrowRight size={15} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
