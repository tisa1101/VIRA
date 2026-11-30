import React, { useState } from 'react'
import {
  Shield, CheckCircle2, AlertTriangle, ArrowRight, ArrowLeft,
  X, HelpCircle, Activity, Eye, Smile, Sparkles, Heart, FileText, Check
} from 'lucide-react'

export const CLINICAL_ASSESSMENT_QUESTIONS = [
  // ── CATEGORY 1: LIFESTYLE & ENVIRONMENTAL RISKS ──
  {
    id: 'smoking',
    category: 'Lifestyle Risks',
    title: 'Tobacco & Smoking Habits',
    description: 'Directly damages ocular microvasculature, triples cataract risk, and is the #1 risk factor for periodontal bone loss.',
    options: [
      { text: 'Non-Smoker / Never smoked', score: 0, tag: 'Zero Risk', desc: 'No tobacco or nicotine exposure' },
      { text: 'Former Smoker (Quit > 1 year ago)', score: 1, tag: 'Prior Exposure', desc: 'Lungs and vascular beds recovering' },
      { text: 'Occasional social smoker / vape user', score: 2, tag: 'Moderate Risk', desc: 'Intermittent capillary constriction' },
      { text: 'Daily active smoker / vaper (1–10/day)', score: 3, tag: 'High Risk', desc: 'Chronic oxidative tissue stress' },
      { text: 'Heavy daily smoker (>10/day) / Chewing tobacco', score: 4, tag: 'Critical Risk', desc: 'High leukoplakia & periodontal loss risk' }
    ]
  },
  {
    id: 'screentime',
    category: 'Lifestyle Risks',
    title: 'Daily Digital Screen Exposure',
    description: 'Prolonged screen focus reduces blink rate from 18 to 4 times per minute, triggering evaporative dry eye and asthenopia.',
    options: [
      { text: 'Under 3 hours daily (Balanced natural light)', score: 0, tag: 'Optimal', desc: 'Healthy blink frequency & low digital strain' },
      { text: '3 to 6 hours daily (Standard office work)', score: 1, tag: 'Mild Strain', desc: 'Occasional late-afternoon eye tiredness' },
      { text: '7 to 10 hours daily (Heavy computer/phone work)', score: 2, tag: 'Elevated Risk', desc: 'Frequent burning, gritty sensation, or glare' },
      { text: '10+ hours daily (Intensive late-night blue light)', score: 3, tag: 'Severe CVS', desc: 'High Computer Vision Syndrome & tear film instability' }
    ]
  },
  {
    id: 'sugar_diet',
    category: 'Lifestyle Risks',
    title: 'Dietary Sugar & Acidic Beverage Frequency',
    description: 'Enamel demineralization occurs rapidly whenever oral plaque pH drops below 5.5 after sugary or acidic intake.',
    options: [
      { text: 'Rarely / Almost never drink soda or sugary snacks', score: 0, tag: 'Enamel Safe', desc: 'Salivary calcium & phosphate equilibrium intact' },
      { text: '1 to 2 times weekly (Occasional dessert / sweet tea)', score: 1, tag: 'Low Demineralization', desc: 'Adequate salivary remineralization intervals' },
      { text: 'Daily sugary snacks, sodas, or sweet coffee between meals', score: 2, tag: 'Active Acid Attack', desc: 'Repeated daytime acid challenges to enamel' },
      { text: 'Multiple times daily continuous sodas, energy drinks, or candy', score: 3, tag: 'High Caries Risk', desc: 'High risk of aggressive smooth-surface dental decay' }
    ]
  },
  {
    id: 'uv_sunlight',
    category: 'Lifestyle Risks',
    title: 'Ultraviolet (UV) Sunlight Protection',
    description: 'Chronic cumulative UV-A and UV-B exposure damages lens crystallin proteins (cataracts) and conjunctiva (pterygium).',
    options: [
      { text: 'Always wear certified UV400 sunglasses outdoors', score: 0, tag: 'Protected', desc: 'Complete phototoxic ocular defense' },
      { text: 'Occasionally wear sunglasses during bright summer days', score: 1, tag: 'Partial', desc: 'Periodic corneal & lens solar radiation' },
      { text: 'Rarely or never wear UV eye protection outdoors', score: 2, tag: 'Unprotected', desc: 'Elevated lifetime cataract & pterygium vulnerability' }
    ]
  },

  // ── CATEGORY 2: OCULAR SYMPTOMS & ANAMNESIS ──
  {
    id: 'eye_dryness',
    category: 'Ocular Health',
    title: 'Ocular Dryness, Grittiness & Burning',
    description: 'Measures tear film break-up time (TBUT) and meibomian gland lipid layer deficiency.',
    options: [
      { text: 'Never / Eyes always feel comfortably lubricated', score: 0, tag: 'Normal Tears', desc: 'Stable protective tear lipid layer' },
      { text: 'Occasional dryness in air-conditioned or windy environments', score: 1, tag: 'Mild Environmental', desc: 'Transient tear film thinning' },
      { text: 'Frequent burning, scratchiness, or reflex watery tearing', score: 2, tag: 'Moderate Dry Eye', desc: 'Evaporative dry eye with secondary reflex epiphora' },
      { text: 'Constant gritty, sand-in-the-eye sensation requiring artificial tears', score: 3, tag: 'Severe Dry Eye', desc: 'Chronic Meibomian Gland Dysfunction (MGD)' }
    ]
  },
  {
    id: 'visual_fatigue',
    category: 'Ocular Health',
    title: 'Visual Clarity & Night Glare / Halos',
    description: 'Evaluates refractive instability, higher-order ocular aberrations, and early optical media opacities.',
    options: [
      { text: 'Consistently clear, sharp distance and near vision', score: 0, tag: 'Clear Optics', desc: 'No significant aberration or blur' },
      { text: 'Occasional transient blur after long screen sessions', score: 1, tag: 'Accommodative Fatigue', desc: 'Ciliary muscle spasm resolving with rest' },
      { text: 'Noticable glare, halos, or starbursts around headlights at night', score: 2, tag: 'Optical Aberration', desc: 'Possible early corneal distortion or early cataract' },
      { text: 'Frequent unresolving blur, double vision (diplopia), or cloudy vision', score: 3, tag: 'Clinical Alert', desc: 'Requires professional dilated clinical refraction' }
    ]
  },
  {
    id: 'contacts',
    category: 'Ocular Health',
    title: 'Contact Lens Wear & Hygiene',
    description: 'Contact lens overwear reduces corneal oxygenation (hypoxia) by up to 50% and multiplies bacterial keratitis risk.',
    options: [
      { text: 'I do not wear contact lenses (Glasses or no correction)', score: 0, tag: 'No Lens Risk', desc: 'Corneal epithelium free of contact friction' },
      { text: 'Daily disposable contacts with strict handwashing hygiene', score: 1, tag: 'Low Risk', desc: 'Fresh sterile lens daily, minimal bacterial biofilm' },
      { text: 'Monthly/bi-weekly reusable lenses (occasional 12h+ long wear)', score: 2, tag: 'Moderate Risk', desc: 'Potential lens case bio-contamination & mild hypoxia' },
      { text: 'Extended wear lenses / I sometimes sleep or nap with lenses on', score: 3, tag: 'High Keratitis Risk', desc: '6x risk of severe microbial keratitis and corneal ulcers' }
    ]
  },
  {
    id: 'family_eye_history',
    category: 'Ocular Health',
    title: 'Family History of Ocular Conditions',
    description: 'First-degree genetic predisposition strongly influences glaucoma and macular degeneration onset.',
    options: [
      { text: 'No known family history of major eye diseases', score: 0, tag: 'Standard Baseline', desc: 'Baseline population risk curve' },
      { text: 'Family history of early Cataracts (under age 60)', score: 1, tag: 'Cataract Watch', desc: 'Moderate familial lens crystallin aging' },
      { text: 'Family history of Glaucoma (High eye pressure / optic nerve loss)', score: 2, tag: 'Glaucoma Watch', desc: '4x to 9x higher personal relative risk of glaucoma' },
      { text: 'Family history of Age-Related Macular Degeneration (AMD)', score: 2, tag: 'Retinal Watch', desc: 'Elevated genetic complement factor H risk profile' }
    ]
  },

  // ── CATEGORY 3: ORAL & PERIODONTAL HEALTH ──
  {
    id: 'bleeding_gums',
    category: 'Oral & Dental Health',
    title: 'Gingival Bleeding & Gum Tenderness',
    description: 'Bleeding on brushing is the universal clinical diagnostic indicator of active sulcular inflammatory response.',
    options: [
      { text: 'Gums never bleed; firm, pale pink, and snug against teeth', score: 0, tag: 'Healthy Periodontium', desc: 'Sulcular depth within normal 1–3 mm range' },
      { text: 'Occasional light bleeding when using a firm brush or flossing', score: 1, tag: 'Mild Gingivitis', desc: 'Marginal capillary engorgement; reversible' },
      { text: 'Frequent bleeding when brushing, eating bread, or flossing', score: 2, tag: 'Active Gingivitis', desc: 'Active subgingival bacterial biofilm inflammation' },
      { text: 'Spontaneous bleeding, noticeably swollen, dusky red spongy gums', score: 3, tag: 'Periodontitis Alert', desc: 'Possible periodontal pocket formation and bone loss' }
    ]
  },
  {
    id: 'tooth_sensitivity',
    category: 'Oral & Dental Health',
    title: 'Tooth Sensitivity to Hot, Cold & Sweets',
    description: 'Thermal pain indicates dentin tubule fluid movement from enamel wear, gingival recession, or active caries.',
    options: [
      { text: 'Completely normal temperature tolerance; zero discomfort', score: 0, tag: 'Intact Enamel', desc: 'Dentin tubules sealed and pulp protected' },
      { text: 'Brief 1-second zing with very cold ice water or cold air', score: 1, tag: 'Mild Hydrodynamic', desc: 'Minor localized enamel thinning or recession' },
      { text: 'Sharp pain with cold, hot drinks, or acidic fruits lingering 5+ sec', score: 2, tag: 'Dentin Exposure', desc: 'Reversible pulpitis or active interproximal microcavity' },
      { text: 'Spontaneous, throbbing, or unprovoked toothache waking at night', score: 3, tag: 'Irreversible Pulpitis', desc: 'Urgent: Pulp inflammation requires immediate dental consult' }
    ]
  },
  {
    id: 'hygiene_routine',
    category: 'Oral & Dental Health',
    title: 'Daily Oral Hygiene & Flossing Frequency',
    description: 'Mechanical brushing and interdental flossing disrupt the organized acid-producing bacterial plaque biofilm.',
    options: [
      { text: 'Brush 2+ times daily with fluoride toothpaste AND floss daily', score: 0, tag: 'Gold Standard', desc: 'Comprehensive supragingival and interdental control' },
      { text: 'Brush 2 times daily, but rarely or never floss between teeth', score: 1, tag: 'Interdental Deficit', desc: '35% of tooth surfaces (contacts) remain uncleaned' },
      { text: 'Brush only once per day (usually morning only)', score: 2, tag: 'Inadequate Biofilm Control', desc: 'Nighttime salivary shutdown allows unchecked bacteria' },
      { text: 'Irregular brushing routine / frequently forget or skip days', score: 3, tag: 'High Risk Hygiene', desc: 'Rapid calculus formation and virulent plaque accumulation' }
    ]
  },
  {
    id: 'mouth_sores',
    category: 'Oral & Dental Health',
    title: 'Mouth Ulcers, Sores & Mucosal Patches',
    description: 'Any mucosal ulceration, white plaque (leukoplakia), or red lesion lasting over 14 days requires clinical biopsy.',
    options: [
      { text: 'Clean, healthy pink oral mucosa throughout cheeks and tongue', score: 0, tag: 'Healthy Mucosa', desc: 'Normal non-keratinized epithelium' },
      { text: 'Occasional canker sore (aphthous ulcer) healing fully within 7–10 days', score: 1, tag: 'Benign Aphthous', desc: 'Minor stress or accidental bite ulceration' },
      { text: 'Frequent recurrent painful mouth ulcers or burning tongue sensation', score: 2, tag: 'Recurrent Stomatitis', desc: 'Potential vitamin B12/iron deficiency or autoimmune' },
      { text: 'Persistent sore, white patch, or lump that has lasted MORE than 2 weeks', score: 3, tag: 'Clinical Red Flag', desc: 'Priority consult: Any non-healing ulcer >14 days must be examined' }
    ]
  },

  // ── CATEGORY 4: SYSTEMIC COMORBIDITIES ──
  {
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
  {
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
]

export function computeAssessmentProfile(answers) {
  let ocularScore = 0
  let oralScore = 0
  let systemicScore = 0

  const keyRiskFlags = []

  CLINICAL_ASSESSMENT_QUESTIONS.forEach((q) => {
    const selectedIdx = answers[q.id] ?? 0
    const opt = q.options[selectedIdx] || q.options[0]
    const pts = opt.score

    if (q.category === 'Lifestyle Risks') {
      if (q.id === 'smoking') {
        ocularScore += pts * 2
        oralScore += pts * 2.5
        if (pts >= 2) keyRiskFlags.push({ type: 'danger', text: `Tobacco / Smoking: ${opt.text}` })
      } else if (q.id === 'screentime') {
        ocularScore += pts * 3
        if (pts >= 2) keyRiskFlags.push({ type: 'warning', text: `High Screen Time: ${opt.text}` })
      } else if (q.id === 'sugar_diet') {
        oralScore += pts * 3
        if (pts >= 2) keyRiskFlags.push({ type: 'warning', text: `High Sugar Diet: ${opt.text}` })
      } else if (q.id === 'uv_sunlight') {
        ocularScore += pts * 1.5
      }
    } else if (q.category === 'Ocular Health') {
      ocularScore += pts * 2.5
      if (q.id === 'contacts' && pts >= 2) keyRiskFlags.push({ type: 'danger', text: `Contact Lens Risk: ${opt.text}` })
      if (q.id === 'eye_dryness' && pts >= 2) keyRiskFlags.push({ type: 'warning', text: `Severe Ocular Dryness: ${opt.text}` })
      if (q.id === 'visual_fatigue' && pts >= 2) keyRiskFlags.push({ type: 'danger', text: `Visual Disturbances: ${opt.text}` })
    } else if (q.category === 'Oral & Dental Health') {
      oralScore += pts * 2.5
      if (q.id === 'bleeding_gums' && pts >= 2) keyRiskFlags.push({ type: 'danger', text: `Active Gingival Bleeding: ${opt.text}` })
      if (q.id === 'mouth_sores' && pts >= 3) keyRiskFlags.push({ type: 'danger', text: `Persistent Oral Sore >14 Days: ${opt.text}` })
    } else if (q.category === 'Systemic Health') {
      systemicScore += pts * 2
      if (q.id === 'diabetes' && pts >= 2) keyRiskFlags.push({ type: 'danger', text: `Diabetic Comorbidity: ${opt.text}` })
    }
  })

  // Normalize scores to 0–100 scale
  const normOcular = Math.min(100, Math.round((ocularScore / 35) * 100))
  const normOral = Math.min(100, Math.round((oralScore / 35) * 100))

  const ocularRiskTier = normOcular < 25 ? 'Low Risk (Healthy Tear Film & Optics)' :
                         normOcular < 55 ? 'Moderate Risk (Evaporative Dryness / Strain)' :
                         'Elevated Risk (Significant Ocular Vulnerability)'

  const oralRiskTier = normOral < 25 ? 'Low Risk (Resilient Enamel & Gums)' :
                       normOral < 55 ? 'Moderate Risk (Early Gingival / Caries Susceptibility)' :
                       'Elevated Risk (Active Periodontal / Enamel Vulnerability)'

  return {
    ocularScore: normOcular,
    ocularRiskTier,
    oralScore: normOral,
    oralRiskTier,
    keyRiskFlags,
    completedAt: new Date().toISOString()
  }
}

export default function ClinicalAssessmentModal({
  isOpen,
  onClose,
  onSaveAssessment,
  isMandatory = false,
  initialAnswers = {}
}) {
  const [currentStep, setCurrentStep] = useState(0)
  const [answers, setAnswers] = useState(initialAnswers || {})

  if (!isOpen) return null

  const question = CLINICAL_ASSESSMENT_QUESTIONS[currentStep]
  const totalSteps = CLINICAL_ASSESSMENT_QUESTIONS.length
  const progressPct = Math.round(((currentStep + 1) / totalSteps) * 100)

  const handleSelectOption = (index) => {
    const updated = { ...answers, [question.id]: index }
    setAnswers(updated)
  }

  const handleNext = () => {
    if (currentStep + 1 < totalSteps) {
      setCurrentStep(currentStep + 1)
    } else {
      // Completed all questions
      const profile = computeAssessmentProfile(answers)
      const completeAssessment = {
        answers,
        profile,
        // High-level quick lookup values for AI analysis
        smoking: CLINICAL_ASSESSMENT_QUESTIONS.find(q => q.id === 'smoking')?.options[answers.smoking ?? 0]?.text,
        screentime: CLINICAL_ASSESSMENT_QUESTIONS.find(q => q.id === 'screentime')?.options[answers.screentime ?? 0]?.text,
        sugar_diet: CLINICAL_ASSESSMENT_QUESTIONS.find(q => q.id === 'sugar_diet')?.options[answers.sugar_diet ?? 0]?.text,
        eye_dryness: CLINICAL_ASSESSMENT_QUESTIONS.find(q => q.id === 'eye_dryness')?.options[answers.eye_dryness ?? 0]?.text,
        contacts: CLINICAL_ASSESSMENT_QUESTIONS.find(q => q.id === 'contacts')?.options[answers.contacts ?? 0]?.text,
        bleeding_gums: CLINICAL_ASSESSMENT_QUESTIONS.find(q => q.id === 'bleeding_gums')?.options[answers.bleeding_gums ?? 0]?.text,
        tooth_sensitivity: CLINICAL_ASSESSMENT_QUESTIONS.find(q => q.id === 'tooth_sensitivity')?.options[answers.tooth_sensitivity ?? 0]?.text,
        diabetes: CLINICAL_ASSESSMENT_QUESTIONS.find(q => q.id === 'diabetes')?.options[answers.diabetes ?? 0]?.text,
        hypertension: CLINICAL_ASSESSMENT_QUESTIONS.find(q => q.id === 'hypertension')?.options[answers.hypertension ?? 0]?.text
      }
      onSaveAssessment(completeAssessment)
    }
  }

  const handleBack = () => {
    if (currentStep > 0) setCurrentStep(currentStep - 1)
  }

  const isCurrentAnswered = answers[question.id] !== undefined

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
        background: 'linear-gradient(135deg, #0d1527 0%, #080d1a 100%)',
        border: '1px solid rgba(56, 189, 248, 0.35)',
        borderRadius: '24px',
        width: '100%',
        maxWidth: '680px',
        maxHeight: '92vh',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 24px 64px rgba(0, 0, 0, 0.8)',
        overflow: 'hidden',
        color: '#f8fafc'
      }}>
        {/* Modal Header */}
        <div style={{
          padding: '1.25rem 1.75rem',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(15, 23, 42, 0.6)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div style={{
              width: 34, height: 34, borderRadius: '8px',
              background: 'rgba(56, 189, 248, 0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <Shield size={18} color="#38bdf8" />
            </div>
            <div>
              <div style={{ fontSize: '1rem', fontWeight: 800, color: '#f8fafc' }}>
                Clinical Pre-Screening Anamnesis
              </div>
              <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>
                Required for all patients before diagnostic scanning &amp; vision testing
              </div>
            </div>
          </div>

          {!isMandatory && (
            <button
              onClick={onClose}
              style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '0.25rem' }}
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* Progress Tracker */}
        <div style={{ padding: '0.85rem 1.75rem 0.25rem', background: 'rgba(15, 23, 42, 0.3)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '0.4rem' }}>
            <span style={{ color: '#38bdf8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              {question.category}
            </span>
            <span style={{ color: '#94a3b8' }}>
              Question {currentStep + 1} of {totalSteps} ({progressPct}%)
            </span>
          </div>

          <div style={{ width: '100%', height: '5px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '999px', overflow: 'hidden' }}>
            <div style={{
              width: `${progressPct}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #38bdf8, #34d399)',
              transition: 'width 0.2s ease'
            }} />
          </div>
        </div>

        {/* Question & Options Body */}
        <div style={{ padding: '1.5rem 1.75rem', overflowY: 'auto', flex: 1 }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 0.4rem', color: '#f8fafc', lineHeight: 1.35 }}>
            {question.title}
          </h3>
          <p style={{ fontSize: '0.84rem', color: '#94a3b8', margin: '0 0 1.25rem', lineHeight: 1.5 }}>
            {question.description}
          </p>

          {/* Options Radios */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {question.options.map((opt, idx) => {
              const isSelected = answers[question.id] === idx
              return (
                <div
                  key={idx}
                  onClick={() => handleSelectOption(idx)}
                  style={{
                    padding: '0.9rem 1.15rem',
                    borderRadius: '12px',
                    background: isSelected ? 'rgba(56, 189, 248, 0.12)' : 'rgba(30, 41, 59, 0.45)',
                    border: `1.5px solid ${isSelected ? '#38bdf8' : 'rgba(255, 255, 255, 0.07)'}`,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.85rem',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div style={{
                    width: 20, height: 20, borderRadius: '50%',
                    border: `2px solid ${isSelected ? '#38bdf8' : '#64748b'}`,
                    background: isSelected ? '#38bdf8' : 'transparent',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    marginTop: '2px', flexShrink: 0
                  }}>
                    {isSelected && <Check size={12} color="#0f172a" strokeWidth={3} />}
                  </div>

                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.15rem' }}>
                      <span style={{ fontSize: '0.92rem', fontWeight: 700, color: isSelected ? '#f8fafc' : '#cbd5e1' }}>
                        {opt.text}
                      </span>
                      <span style={{
                        fontSize: '0.68rem', fontWeight: 700,
                        padding: '0.15rem 0.45rem', borderRadius: '4px',
                        background: opt.score === 0 ? 'rgba(52, 211, 153, 0.15)' : opt.score >= 3 ? 'rgba(239, 68, 68, 0.15)' : 'rgba(251, 191, 36, 0.15)',
                        color: opt.score === 0 ? '#34d399' : opt.score >= 3 ? '#f87171' : '#fbbf24'
                      }}>
                        {opt.tag}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                      {opt.desc}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Footer Navigation Buttons */}
        <div style={{
          padding: '1rem 1.75rem',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          background: 'rgba(15, 23, 42, 0.6)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <button
            onClick={handleBack}
            disabled={currentStep === 0}
            style={{
              padding: '0.65rem 1.15rem',
              borderRadius: '10px',
              background: 'transparent',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              color: currentStep === 0 ? '#475569' : '#cbd5e1',
              fontSize: '0.84rem',
              fontWeight: 700,
              cursor: currentStep === 0 ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', gap: '0.4rem'
            }}
          >
            <ArrowLeft size={16} /> Back
          </button>

          <button
            onClick={handleNext}
            disabled={!isCurrentAnswered}
            style={{
              padding: '0.7rem 1.6rem',
              borderRadius: '10px',
              background: isCurrentAnswered ? 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)' : 'rgba(255, 255, 255, 0.06)',
              color: isCurrentAnswered ? '#0f172a' : '#64748b',
              fontSize: '0.88rem',
              fontWeight: 800,
              border: 'none',
              cursor: isCurrentAnswered ? 'pointer' : 'not-allowed',
              display: 'flex', alignItems: 'center', gap: '0.5rem',
              boxShadow: isCurrentAnswered ? '0 4px 14px rgba(56, 189, 248, 0.35)' : 'none'
            }}
          >
            <span>{currentStep + 1 === totalSteps ? 'Complete & Unlock Diagnostics' : 'Next Question'}</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
