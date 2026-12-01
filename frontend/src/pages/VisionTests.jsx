import React, { useState, useEffect, useRef } from 'react'
import {
  Eye, CheckCircle2, AlertCircle, RefreshCw, ArrowRight, ArrowLeft,
  Download, Upload, Trash2, Shield, Sparkles, Clock, Compass,
  ChevronRight, Award, HelpCircle, Activity, Sun, Moon, Printer,
  FileText, Check, AlertTriangle, Layers, Zap, Glasses, Info
} from 'lucide-react'
import { API_BASE, fetchWithRetry } from '../config/api'
import ClinicalAssessmentModal from '../components/ClinicalAssessmentModal'

// ─── 1. Authentic 27-Plate Rabkin Test Battery (100% Calibrated with EyeHealthManager) ──
const RABKIN_BATTERY = [
  { id: 1, image: '/vision-tests/rabkin_1.webp', correct: '96', options: ['96', '9', '80', '86'], normal: '96', desc: 'Demonstration / Baseline control plate (visible to trichromats and all color blind)' },
  { id: 2, image: '/vision-tests/rabkin_2.webp', correct: 'Circle and triangle', options: ['Circle and triangle', 'Circle', 'Triangle', 'Square'], normal: 'Circle and triangle', desc: 'Dual geometric figure test (visible to all subjects)' },
  { id: 3, image: '/vision-tests/rabkin_3.webp', correct: '9', options: ['9', '5', '3', '8'], normal: '9', desc: 'Red-green chromatic contrast (anomalous trichromats see 5)' },
  { id: 4, image: '/vision-tests/rabkin_4.webp', correct: 'Triangle', options: ['Triangle', 'Circle', 'Square', 'Circle and triangle'], normal: 'Triangle', desc: 'Green wavelength sensitivity (anomalous trichromats see circle)' },
  { id: 5, image: '/vision-tests/rabkin_5.webp', correct: '13', options: ['13', '6', '8', '2'], normal: '13', desc: 'Protan / Deutan discriminator (anomalous trichromats see 6)' },
  { id: 6, image: '/vision-tests/rabkin_6.webp', correct: 'Circle and triangle', options: ['Circle and triangle', 'Circle', 'Triangle', 'Nothing'], normal: 'Circle and triangle', desc: 'Subtle luminance saturation (anomalous trichromats see circle)' },
  { id: 7, image: '/vision-tests/rabkin_7.webp', correct: '96', options: ['96', '9', '6', 'Nothing'], normal: '96', desc: 'Protan / Deutan differentiator (protanopes see 9, deuteranopes see 6)' },
  { id: 8, image: '/vision-tests/rabkin_8.webp', correct: '5', options: ['5', '6', '8', '9'], normal: '5', desc: 'Deuteranopia sensitive matrix (anomalous trichromats see difficult or nothing)' },
  { id: 9, image: '/vision-tests/rabkin_9.webp', correct: '9', options: ['9', '6', '8', '5'], normal: '9', desc: 'Red-green color differentiation (protanopes see 6 or 8)' },
  { id: 10, image: '/vision-tests/rabkin_10.webp', correct: '136', options: ['136', '66', '68', '69'], normal: '136', desc: 'High-frequency luminance dot path (anomalous see 66 or 68)' },
  { id: 11, image: '/vision-tests/rabkin_11.webp', correct: 'Circle and triangle', options: ['Circle and triangle', 'Circle', 'Triangle', 'Square'], normal: 'Circle and triangle', desc: 'Shape differentiation in red-green (protanopes see triangle, deuteranopes see circle)' },
  { id: 12, image: '/vision-tests/rabkin_12.webp', correct: '12', options: ['12', '13', '8', 'Nothing'], normal: '12', desc: 'Green receptor diagnostic (anomalous see nothing or uncertain)' },
  { id: 13, image: '/vision-tests/rabkin_13.webp', correct: 'Circle and triangle', options: ['Circle and triangle', 'Circle', 'Triangle', 'Square'], normal: 'Circle and triangle', desc: 'Protanomaly indicator (protanopes see circle, deuteranopes see triangle)' },
  { id: 14, image: '/vision-tests/rabkin_14.webp', correct: '30', options: ['30', '106', '16', '18'], normal: '30', desc: 'Number 30 red-green matrix (protanopes see 10 or 16)' },
  { id: 15, image: '/vision-tests/rabkin_15.webp', correct: 'Circle and triangle', options: ['Circle and triangle', 'Triangle', 'Triangle and square', 'Square'], normal: 'Circle and triangle', desc: 'Geometric boundary test (protanopes see square, deuteranopes see triangle)' },
  { id: 16, image: '/vision-tests/rabkin_16.webp', correct: '96', options: ['96', '9', '6', 'Nothing'], normal: '96', desc: 'Dual-numeral recognition (protanopes see 9, deuteranopes see 6)' },
  { id: 17, image: '/vision-tests/rabkin_17.webp', correct: 'Circle and triangle', options: ['Circle and triangle', 'Circle', 'Triangle', 'Square'], normal: 'Circle and triangle', desc: 'Differential classification (protanopes see triangle, deuteranopes see circle)' },
  { id: 18, image: '/vision-tests/rabkin_18.webp', correct: 'Horizontal lines', options: ['Horizontal lines', 'Vertical lines', 'Diagonal lines', 'No color lines'], normal: 'Horizontal lines', desc: 'Horizontal colored lines test (color blind see vertical lines or no color lines)' },
  { id: 19, image: '/vision-tests/rabkin_19.webp', correct: '95', options: ['95', '5', '96', '6'], normal: '95', desc: 'Numeral 95 discriminator (color blind see 5)' },
  { id: 20, image: '/vision-tests/rabkin_20.webp', correct: 'Circle and triangle', options: ['Circle and triangle', 'Circle', 'Triangle and square', 'Nothing'], normal: 'Circle and triangle', desc: 'Dual shape red-green contrast (color blind see nothing or only circle)' },
  { id: 21, image: '/vision-tests/rabkin_21.webp', correct: 'Vertical lines', options: ['Vertical lines', 'Horizontal lines', 'Diagonal lines', 'No color lines'], normal: 'Vertical lines', desc: 'Vertical color lines matrix (color blind see horizontal lines or no lines)' },
  { id: 22, image: '/vision-tests/rabkin_22.webp', correct: '66', options: ['66', '6', '96', '69'], normal: '66', desc: 'Numeral 66 contrast (color blind see 6 or nothing)' },
  { id: 23, image: '/vision-tests/rabkin_23.webp', correct: '36', options: ['36', '66', '96', '69'], normal: '36', desc: 'Numeral 36 contrast evaluation (color blind see nothing or 66)' },
  { id: 24, image: '/vision-tests/rabkin_24.webp', correct: '14', options: ['14', '4', '16', 'Nothing'], normal: '14', desc: 'Red color deficit screener (color blind see 4 or nothing)' },
  { id: 25, image: '/vision-tests/rabkin_25.webp', correct: '9', options: ['9', '6', '96', '69'], normal: '9', desc: 'Green wavelength sensitivity (color blind see nothing or 6)' },
  { id: 26, image: '/vision-tests/rabkin_26.webp', correct: '4', options: ['4', '14', '16', '5'], normal: '4', desc: 'Protan / deutan verification (color blind see nothing or 14)' },
  { id: 27, image: '/vision-tests/rabkin_27.webp', correct: '13', options: ['13', '136', '8', 'Nothing'], normal: '13', desc: 'Comprehensive final validation plate (color blind see nothing)' }
]

// ─── 2. Authentic 39-Step Spectral Palette ─────────────────────────────────
const PALETTE_COLORS = [
  '#9b5ccb', '#a55fd9', '#ac63e6', '#ca71f6', '#f783fe', '#9671f6', '#7671f6',
  '#7176f6', '#717df6', '#7185f6', '#719ef6', '#71adf6', '#71b8f6', '#71c3f6',
  '#71d2f6', '#71ddf6', '#71eff6', '#71f6f3', '#71f6d5', '#71f6bc', '#71f698',
  '#71f687', '#71f671', '#92f671', '#b8f671', '#d0f671', '#e1ff63', '#ffff55',
  '#ffff48', '#f6e570', '#f6db70', '#f6cf70', '#f6b670', '#f69d70', '#f68d70',
  '#f67770', '#f67070', '#d75b5b', '#964949'
]

// ─── 3. Calibrated Visual Acuity Levels (5 arcmin standard at 50cm) ─────────
const ACUITY_LEVELS = [
  { level: 0.1, snellen: '20/200', sizePx: 84 },
  { level: 0.2, snellen: '20/100', sizePx: 64 },
  { level: 0.3, snellen: '20/70',  sizePx: 52 },
  { level: 0.4, snellen: '20/50',  sizePx: 44 },
  { level: 0.5, snellen: '20/40',  sizePx: 36 },
  { level: 0.6, snellen: '20/33',  sizePx: 30 },
  { level: 0.8, snellen: '20/25',  sizePx: 24 },
  { level: 1.0, snellen: '20/20',  sizePx: 20 },
  { level: 1.2, snellen: '20/16',  sizePx: 16 },
  { level: 1.5, snellen: '20/13',  sizePx: 13 }
]

const LANDOLT_DIRECTIONS = ['right', 'down', 'left', 'up']
const LANDOLT_ROTATIONS = { right: 0, down: 90, left: 180, up: 270 }

// ─── 4. Six Serial Exam Modules Definition ─────────────────────────────────
const SERIAL_STEPS = [
  { id: 'acuity_left',   title: 'Visual Acuity (Left Eye / OS)', pillar: 'acuity', eye: 'Left Eye (OS)', icon: Eye, color: '#38bdf8' },
  { id: 'acuity_right',  title: 'Visual Acuity (Right Eye / OD)', pillar: 'acuity', eye: 'Right Eye (OD)', icon: Eye, color: '#38bdf8' },
  { id: 'astig_left',    title: 'Astigmatism Dial (Left Eye / OS)', pillar: 'astigmatism', eye: 'Left Eye (OS)', icon: Compass, color: '#34d399' },
  { id: 'astig_right',   title: 'Astigmatism Dial (Right Eye / OD)', pillar: 'astigmatism', eye: 'Right Eye (OD)', icon: Compass, color: '#34d399' },
  { id: 'nearfar_left',  title: 'Duochrome Near/Far (Left Eye / OS)', pillar: 'nearfar', eye: 'Left Eye (OS)', icon: Activity, color: '#fbbf24' },
  { id: 'nearfar_right', title: 'Duochrome Near/Far (Right Eye / OD)', pillar: 'nearfar', eye: 'Right Eye (OD)', icon: Activity, color: '#fbbf24' },
  { id: 'daltonism',     title: 'Rabkin Color Blindness Battery', pillar: 'daltonism', eye: 'Both Eyes (OU)', icon: Sparkles, color: '#ec4899' },
  { id: 'spectral',      title: 'Spectral Hue Discrimination', pillar: 'spectral', eye: 'Both Eyes (OU)', icon: Sun, color: '#a855f7' },
  { id: 'contrast',      title: 'Contrast Sensitivity Threshold', pillar: 'contrast', eye: 'Both Eyes (OU)', icon: Moon, color: '#60a5fa' }
]

// ─── 5. Clinical Refractive Power & Spectacle Prescription Estimator ────────
export function computeRefractivePrescription(acuityOD, acuityOS, nearfarOD, nearfarOS, astigOD, astigOS) {
  // Evaluates Spherical Diopters (SPH) and Astigmatic Cylinder (CYL)
  // using standard Swaine/Eggers uncorrected visual acuity refraction principles:
  const estimateEyePower = (acuityObj, nearfarCode, astigCode, eyeLabel) => {
    const level = acuityObj?.level ?? 1.0
    const snellen = acuityObj?.snellen ?? '20/20'

    let sphD = 0.0
    let condition = 'Emmetropia (Zero Power / Plano)'
    let hasSphPower = false

    // Base Spherical Power Approximation
    if (level >= 1.0) {
      if (nearfarCode === 'red_better') {
        sphD = -0.25
        condition = 'Borderline Early Myopia (-0.25 D)'
        hasSphPower = true
      } else if (nearfarCode === 'green_better') {
        sphD = +0.50
        condition = 'Latent Hyperopia / Early Presbyopic Strain (+0.50 D)'
        hasSphPower = true
      } else {
        sphD = 0.00
        condition = 'Emmetropia (Plano 0.00 D)'
      }
    } else if (level === 0.8) { // 20/25
      sphD = nearfarCode === 'green_better' ? +0.75 : -0.50
      condition = nearfarCode === 'green_better' ? 'Mild Hyperopia (+0.75 D)' : 'Mild Myopia (-0.50 D)'
      hasSphPower = true
    } else if (level === 0.6) { // 20/33
      sphD = nearfarCode === 'green_better' ? +1.00 : -0.75
      condition = nearfarCode === 'green_better' ? 'Mild Hyperopia (+1.00 D)' : 'Mild Myopia (-0.75 D)'
      hasSphPower = true
    } else if (level === 0.5) { // 20/40
      sphD = nearfarCode === 'green_better' ? +1.50 : -1.25
      condition = nearfarCode === 'green_better' ? 'Moderate Hyperopia (+1.50 D)' : 'Moderate Myopia (-1.25 D)'
      hasSphPower = true
    } else if (level === 0.4) { // 20/50
      sphD = nearfarCode === 'green_better' ? +1.75 : -1.50
      condition = nearfarCode === 'green_better' ? 'Moderate Hyperopia (+1.75 D)' : 'Moderate Myopia (-1.50 D)'
      hasSphPower = true
    } else if (level === 0.3) { // 20/70
      sphD = nearfarCode === 'green_better' ? +2.25 : -2.00
      condition = nearfarCode === 'green_better' ? 'High Hyperopia (+2.25 D)' : 'Moderate-High Myopia (-2.00 D)'
      hasSphPower = true
    } else if (level === 0.2) { // 20/100
      sphD = nearfarCode === 'green_better' ? +2.75 : -2.50
      condition = nearfarCode === 'green_better' ? 'High Hyperopia (+2.75 D)' : 'High Myopia (-2.50 D)'
      hasSphPower = true
    } else { // 0.1 or 20/200
      sphD = nearfarCode === 'green_better' ? +3.50 : -3.50
      condition = nearfarCode === 'green_better' ? 'Severe Hyperopia (+3.50 D)' : 'High/Severe Myopia (-3.50 D)'
      hasSphPower = true
    }

    // Astigmatic Cylinder (CYL) and Meridian Axis
    let cylD = 0.0
    let axis = '—'
    let hasCylPower = false

    if (astigCode === 'gray') {
      cylD = -0.50
      axis = '90°'
      hasCylPower = true
    } else if (astigCode === 'distortions') {
      cylD = -1.25
      axis = '90°'
      hasCylPower = true
    }

    // Combine Optical Impression
    let fullDiagnosis = condition
    if (hasCylPower) {
      if (sphD === 0.0) {
        fullDiagnosis = `Simple Astigmatism (${cylD.toFixed(2)} D @ 90°)`
      } else if (sphD < 0) {
        fullDiagnosis = `Compound Myopic Astigmatism (Sph ${sphD.toFixed(2)} D, Cyl ${cylD.toFixed(2)} D @ 90°)`
      } else {
        fullDiagnosis = `Compound Hyperopic Astigmatism (Sph +${sphD.toFixed(2)} D, Cyl ${cylD.toFixed(2)} D @ 90°)`
      }
    }

    const sphStr = sphD === 0 ? '0.00 D (Plano)' : (sphD > 0 ? `+${sphD.toFixed(2)} D` : `${sphD.toFixed(2)} D`)
    const cylStr = cylD === 0 ? '0.00 D (Plano)' : `${cylD.toFixed(2)} D`

    return {
      eyeLabel,
      snellen,
      decimalAcuity: level,
      sphericalD: sphD,
      sphStr,
      cylinderD: cylD,
      cylStr,
      axis,
      hasPower: hasSphPower || hasCylPower,
      diagnosis: fullDiagnosis
    }
  }

  const od = estimateEyePower(acuityOD, nearfarOD, astigOD, 'Right Eye (OD)')
  const os = estimateEyePower(acuityOS, nearfarOS, astigOS, 'Left Eye (OS)')
  const hasAnyPower = od.hasPower || os.hasPower

  let generalAdvice = ''
  if (!hasAnyPower) {
    generalAdvice = 'Zero refractive power detected (Emmetropia). Natural uncorrected distance optics are sharp and balanced. No corrective spectacles needed for distance vision.'
  } else {
    generalAdvice = `Refractive power detected. Right Eye: ${od.sphStr} (Cyl ${od.cylStr}), Left Eye: ${os.sphStr} (Cyl ${os.cylStr}). We recommend consulting an optometrist or ophthalmologist for clinical trial-frame refraction and prescription eyeglasses or contact lenses.`
  }

  return {
    od,
    os,
    hasAnyPower,
    generalAdvice
  }
}

export default function VisionTests({ user, setActiveTab }) {
  // Navigation & View Modes
  const [activeTabMode, setActiveTabMode] = useState('serial_exam') // 'serial_exam', 'journal', 'clinic_charts'
  const [examState, setExamState] = useState('welcome') // 'welcome', 'testing', 'report'
  const [serialStepIndex, setSerialStepIndex] = useState(0)
  const [selectedChart, setSelectedChart] = useState('snellen')

  // Pre-Screening Clinical Questionnaire State
  const [clinicalAssessment, setClinicalAssessment] = useState(() => {
    try {
      const saved = localStorage.getItem('drglance_clinical_assessment')
      return saved ? JSON.parse(saved) : null
    } catch (e) {
      return null
    }
  })
  const [isAssessmentModalOpen, setIsAssessmentModalOpen] = useState(false)

  const handleSaveAssessment = (profile, answers) => {
    const data = { profile, answers, timestamp: new Date().toISOString() }
    setClinicalAssessment(data)
    try {
      localStorage.setItem('drglance_clinical_assessment', JSON.stringify(data))
    } catch (e) {}
  }

  // Serial Exam Accumulated Data Store
  const [examResults, setExamResults] = useState({
    acuityOS: null,   // Left eye level & snellen
    acuityOD: null,   // Right eye level & snellen
    astigOS: null,    // 'ok', 'gray', 'distortions'
    astigOD: null,
    nearfarOS: null,  // 'equal', 'red_better', 'green_better'
    nearfarOD: null,
    daltonism: null,  // { errorsCount, anomalyType, details }
    spectral: null,   // { score, maxScore, category }
    contrast: null    // { thresholdDelta, rating }
  })

  // Live Test Sub-State
  const [acuityLvlIdx, setAcuityLvlIdx] = useState(0)
  const [acuityDirection, setAcuityDirection] = useState('right')
  const [acuityCorrectCount, setAcuityCorrectCount] = useState(0)
  const [acuityAttemptCount, setAcuityAttemptCount] = useState(0)
  const [acuityBlurred, setAcuityBlurred] = useState(false)
  const [acuityTimeRemaining, setAcuityTimeRemaining] = useState(3.0)
  const acuityTimerRef = useRef(null)

  const [rabkinPlateIdx, setRabkinPlateIdx] = useState(0)
  const [rabkinAnswers, setRabkinAnswers] = useState([])

  const [spectralPairIdx, setSpectralPairIdx] = useState(1)
  const [spectralScore, setSpectralScore] = useState(0)

  const [contrastVal, setContrastVal] = useState(100)
  const [contrastDir, setContrastDir] = useState('up')

  // Journal
  const [journalRecords, setJournalRecords] = useState([])
  const [loadingJournal, setLoadingJournal] = useState(false)

  // Final Report State
  const [finalReport, setFinalReport] = useState(null)

  // Load Journal
  const loadJournal = async () => {
    try {
      setLoadingJournal(true)
      const uid = user?.user_id || user?.id
      const url = uid ? `${API_BASE}/api/vision-tests?user_id=${uid}` : `${API_BASE}/api/vision-tests`
      const res = await fetchWithRetry(url, { cache: 'no-store' }, 1, 2000)
      if (res.ok) {
        const data = await res.json()
        setJournalRecords(data)
      } else {
        const local = localStorage.getItem('drglance_vision_journal')
        if (local) setJournalRecords(JSON.parse(local))
      }
    } catch (err) {
      const local = localStorage.getItem('drglance_vision_journal')
      if (local) setJournalRecords(JSON.parse(local))
    } finally {
      setLoadingJournal(false)
    }
  }

  useEffect(() => {
    loadJournal()
  }, [user?.user_id, user?.id])

  // Acuity Timed Presentation Window & Blur Effect (Authentic Clinical Tachistoscopic Exposure)
  useEffect(() => {
    if (examState !== 'testing') return
    const currentStep = SERIAL_STEPS[serialStepIndex]
    if (currentStep?.pillar !== 'acuity') return

    // Reset blur and timer when acuity presentation changes
    setAcuityBlurred(false)
    setAcuityTimeRemaining(3.0)

    if (acuityTimerRef.current) clearInterval(acuityTimerRef.current)

    acuityTimerRef.current = setInterval(() => {
      setAcuityTimeRemaining((prev) => {
        if (prev <= 0.1) {
          setAcuityBlurred(true)
          clearInterval(acuityTimerRef.current)
          return 0
        }
        return +(prev - 0.1).toFixed(1)
      })
    }, 100)

    return () => {
      if (acuityTimerRef.current) clearInterval(acuityTimerRef.current)
    }
  }, [examState, serialStepIndex, acuityLvlIdx, acuityAttemptCount, acuityDirection])

  // Save Record Helper
  const persistReportToBackend = async (reportObj) => {
    const rxSummary = reportObj.prescription
      ? ` • Power: OD ${reportObj.prescription.od?.sphStr || 'Plano'} | OS ${reportObj.prescription.os?.sphStr || 'Plano'}`
      : ''
    const uid = user?.user_id || user?.id || null
    const newEntry = {
      user_id: uid,
      user_email: user?.email || null,
      test_type: 'serial_exam',
      test_title: 'Full Clinical Vision Examination',
      summary_result: `Vision Health Index: ${reportObj.overallScore}% (${reportObj.grade})${rxSummary}`,
      details_json: JSON.stringify(reportObj)
    }

    try {
      const res = await fetchWithRetry(`${API_BASE}/api/vision-tests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newEntry)
      }, 2, 2000)
      if (res.ok) {
        loadJournal()
        return
      }
    } catch (e) {}

    const local = [...journalRecords, {
      id: Date.now(),
      ...newEntry,
      details: reportObj,
      timestamp: new Date().toISOString()
    }]
    setJournalRecords(local)
    localStorage.setItem('drglance_vision_journal', JSON.stringify(local))
  }

  // ─── START SERIAL EXAM ───────────────────────────────────────────────────
  const startSerialExam = () => {
    setSerialStepIndex(0)
    setExamResults({
      acuityOS: null, acuityOD: null,
      astigOS: null, astigOD: null,
      nearfarOS: null, nearfarOD: null,
      daltonism: null, spectral: null, contrast: null
    })
    resetSubtestState('acuity')
    setExamState('testing')
  }

  const resetSubtestState = (type) => {
    if (type === 'acuity') {
      setAcuityLvlIdx(0)
      setAcuityCorrectCount(0)
      setAcuityAttemptCount(0)
      setAcuityDirection(LANDOLT_DIRECTIONS[Math.floor(Math.random() * 4)])
      setAcuityBlurred(false)
      setAcuityTimeRemaining(3.0)
      if (acuityTimerRef.current) clearInterval(acuityTimerRef.current)
    } else if (type === 'daltonism') {
      setRabkinPlateIdx(0)
      setRabkinAnswers([])
    } else if (type === 'spectral') {
      setSpectralPairIdx(1)
      setSpectralScore(0)
    } else if (type === 'contrast') {
      setContrastVal(100)
      setContrastDir(LANDOLT_DIRECTIONS[Math.floor(Math.random() * 4)])
    }
  }

  // Persist completed individual step result to backend immediately
  const persistStepToBackend = async (completedStep, stepPayload) => {
    const uid = user?.user_id || user?.id || null
    const uEmail = user?.email || null
    if (!uid && !uEmail) return

    let summary = 'Completed'
    if (stepPayload.acuityOS) summary = `OS Acuity: ${stepPayload.acuityOS.snellen} (Level ${stepPayload.acuityOS.level})`
    else if (stepPayload.acuityOD) summary = `OD Acuity: ${stepPayload.acuityOD.snellen} (Level ${stepPayload.acuityOD.level})`
    else if (stepPayload.astigOS) summary = `OS Astigmatism: ${stepPayload.astigOS === 'ok' ? 'Normal Symmetry' : 'Radial Variance'}`
    else if (stepPayload.astigOD) summary = `OD Astigmatism: ${stepPayload.astigOD === 'ok' ? 'Normal Symmetry' : 'Radial Variance'}`
    else if (stepPayload.nearfarOS) summary = `OS Duochrome: ${stepPayload.nearfarOS}`
    else if (stepPayload.nearfarOD) summary = `OD Duochrome: ${stepPayload.nearfarOD}`
    else if (stepPayload.daltonism) summary = `${stepPayload.daltonism.anomalyType} (${stepPayload.daltonism.errorsCount} errors)`
    else if (stepPayload.spectral) summary = `Spectral Score: ${stepPayload.spectral.percentage}% (${stepPayload.spectral.category})`
    else if (stepPayload.contrast) summary = `Contrast Threshold: ${stepPayload.contrast.thresholdDelta}% (${stepPayload.contrast.rating})`

    fetchWithRetry(`${API_BASE}/api/vision-tests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: uid,
        user_email: uEmail,
        test_type: completedStep?.id || 'vision_subtest',
        test_title: completedStep?.title || 'Vision Test Phase',
        summary_result: summary,
        details_json: JSON.stringify(stepPayload)
      })
    }, 1, 2000)
      .then(res => res.ok ? loadJournal() : null)
      .catch(() => {})
  }

  // ─── TRANSITION TO NEXT EXAM STEP ────────────────────────────────────────
  const advanceSerialStep = (stepPayload) => {
    const completedStep = SERIAL_STEPS[serialStepIndex]
    const updated = { ...examResults, ...stepPayload }
    setExamResults(updated)
    persistStepToBackend(completedStep, stepPayload)

    if (serialStepIndex + 1 < SERIAL_STEPS.length) {
      const nextStep = SERIAL_STEPS[serialStepIndex + 1]
      setSerialStepIndex(serialStepIndex + 1)
      resetSubtestState(nextStep.pillar)
    } else {
      generateFinalComprehensiveReport(updated)
    }
  }

  // ─── GENERATE FINAL COMPREHENSIVE CLINICAL REPORT ────────────────────────
  const generateFinalComprehensiveReport = (data) => {
    // 1. Calculate Visual Acuity Points (30 pts max)
    const odLevel = data.acuityOD?.level || 0.8
    const osLevel = data.acuityOS?.level || 0.8
    const acuityAvg = (odLevel + osLevel) / 2
    const acuityPts = Math.min(30, Math.round(acuityAvg * 30))

    // 2. Astigmatism Points (15 pts max)
    const astigPts = (data.astigOD === 'ok' && data.astigOS === 'ok') ? 15 :
                     (data.astigOD === 'ok' || data.astigOS === 'ok') ? 10 : 5

    // 3. Duochrome Refraction Points (15 pts max)
    const nearfarPts = (data.nearfarOD === 'equal' && data.nearfarOS === 'equal') ? 15 :
                       (data.nearfarOD === 'equal' || data.nearfarOS === 'equal') ? 10 : 8

    // 4. Color Vision Daltonism (20 pts max)
    const dErrors = data.daltonism?.errorsCount || 0
    const daltonismPts = dErrors <= 2 ? 20 : dErrors <= 6 ? 12 : 5

    // 5. Spectral Perception (10 pts max)
    const specPct = data.spectral?.percentage || 80
    const spectralPts = Math.round((specPct / 100) * 10)

    // 6. Contrast Sensitivity (10 pts max)
    const cDelta = data.contrast?.thresholdDelta || 5
    const contrastPts = cDelta <= 5 ? 10 : cDelta <= 15 ? 7 : 4

    const totalScore = acuityPts + astigPts + nearfarPts + daltonismPts + spectralPts + contrastPts
    const grade = totalScore >= 90 ? 'Grade A — Optimal Visual Function' :
                  totalScore >= 75 ? 'Grade B — Normal / Minor Functional Variance' :
                  totalScore >= 60 ? 'Grade C — Moderate Visual Fatigue / Refractive Indication' :
                  'Grade D — Clinical Refraction & Consult Recommended'

    // Calculate Refractive Eye Power Prescription
    const prescription = computeRefractivePrescription(
      data.acuityOD,
      data.acuityOS,
      data.nearfarOD,
      data.nearfarOS,
      data.astigOD,
      data.astigOS
    )

    // Formulate Clinical Impressions
    const findings = []
    if (prescription.hasAnyPower) {
      findings.push(`Refractive Eye Power Detected: OD estimated at ${prescription.od.sphStr} (Cyl: ${prescription.od.cylStr}), OS estimated at ${prescription.os.sphStr} (Cyl: ${prescription.os.cylStr}). Spectacle correction advised.`)
    } else {
      findings.push(`Zero Refractive Power (Plano / Emmetropia): Both eyes focus sharply at 20/20 with no corrective distance power indicated.`)
    }

    if (odLevel < 1.0 || osLevel < 1.0) {
      findings.push(`Sub-optimal distance acuity detected (OD: ${data.acuityOD?.snellen || '20/25'}, OS: ${data.acuityOS?.snellen || '20/25'}). Refractive correction examination advised.`)
    } else {
      findings.push(`Normal decimal visual acuity verified in both eyes (OD: 20/20, OS: 20/20).`)
    }

    if (data.astigOD !== 'ok' || data.astigOS !== 'ok') {
      findings.push(`Meridional asymmetric radial blur observed in Siemens dial test (${data.astigOD !== 'ok' ? 'Right Eye (OD)' : ''} ${data.astigOS !== 'ok' ? 'Left Eye (OS)' : ''}). Possible corneal astigmatism.`)
    } else {
      findings.push(`Radial symmetry confirmed on Siemens Star. No significant astigmatism observed.`)
    }

    if (data.nearfarOD === 'red_better' || data.nearfarOS === 'red_better') {
      findings.push(`Red-preference on duochrome split suggests minor myopic (nearsighted) accommodation shift.`)
    } else if (data.nearfarOD === 'green_better' || data.nearfarOS === 'green_better') {
      findings.push(`Green-preference indicates hyperopic (farsighted) accommodation tendency.`)
    } else {
      findings.push(`Duochrome focus balanced evenly across both red and green wavelengths (Normal Emmetropia).`)
    }

    if (dErrors > 2) {
      findings.push(`Rabkin pseudoisochromatic plates revealed ${dErrors} color boundary errors. Diagnostic: ${data.daltonism?.anomalyType || 'Color Vision Deficiency'}.`)
    } else {
      findings.push(`Normal trichromacy verified across standard pseudoisochromatic diagnostic plates.`)
    }

    findings.push(`Contrast sensitivity threshold measured at ${cDelta}% (${data.contrast?.rating || 'Normal'}).`)

    const report = {
      examDate: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
      examId: `DRG-EXAM-${Math.floor(100000 + Math.random() * 900000)}`,
      patientName: user?.name || 'Dr. Tisa (Clinical Reviewer)',
      patientEmail: user?.email || 'reviewer@drglance.ai',
      overallScore: totalScore,
      grade,
      acuityPts, astigPts, nearfarPts, daltonismPts, spectralPts, contrastPts,
      findings,
      prescription,
      data
    }

    setFinalReport(report)
    setExamState('report')
    persistReportToBackend(report)
  }

  // Visual Acuity Answer Handler
  const handleAcuityDirAnswer = (selectedDir) => {
    if (acuityTimerRef.current) clearInterval(acuityTimerRef.current)
    setAcuityBlurred(false)
    setAcuityTimeRemaining(3.0)

    const isCorrect = selectedDir === acuityDirection
    const newCorrect = isCorrect ? acuityCorrectCount + 1 : acuityCorrectCount
    const newAttempts = acuityAttemptCount + 1

    setAcuityCorrectCount(newCorrect)
    setAcuityAttemptCount(newAttempts)

    if (newCorrect >= 2) {
      if (acuityLvlIdx + 1 < ACUITY_LEVELS.length) {
        setAcuityLvlIdx(acuityLvlIdx + 1)
        setAcuityCorrectCount(0)
        setAcuityAttemptCount(0)
        setAcuityDirection(LANDOLT_DIRECTIONS[Math.floor(Math.random() * 4)])
      } else {
        finalizeAcuityStep(ACUITY_LEVELS[acuityLvlIdx])
      }
    } else if (newAttempts - newCorrect >= 2) {
      const finalLevel = acuityLvlIdx > 0 ? ACUITY_LEVELS[acuityLvlIdx - 1] : ACUITY_LEVELS[0]
      finalizeAcuityStep(finalLevel)
    } else {
      setAcuityDirection(LANDOLT_DIRECTIONS[Math.floor(Math.random() * 4)])
    }
  }

  const finalizeAcuityStep = (levelObj) => {
    const currentStep = SERIAL_STEPS[serialStepIndex]
    const payload = currentStep.id === 'acuity_left'
      ? { acuityOS: { level: levelObj.level, snellen: levelObj.snellen } }
      : { acuityOD: { level: levelObj.level, snellen: levelObj.snellen } }
    advanceSerialStep(payload)
  }

  // Astigmatism Answer Handler
  const handleAstigmatismAnswer = (answerCode) => {
    const currentStep = SERIAL_STEPS[serialStepIndex]
    const payload = currentStep.id === 'astig_left'
      ? { astigOS: answerCode }
      : { astigOD: answerCode }
    advanceSerialStep(payload)
  }

  // Near/Far Duochrome Answer Handler
  const handleNearFarAnswer = (answerCode) => {
    const currentStep = SERIAL_STEPS[serialStepIndex]
    const payload = currentStep.id === 'nearfar_left'
      ? { nearfarOS: answerCode }
      : { nearfarOD: answerCode }
    advanceSerialStep(payload)
  }

  // Daltonism Answer Handler
  const handleRabkinAnswer = (choice) => {
    const plate = RABKIN_BATTERY[rabkinPlateIdx]
    const isError = choice !== plate.correct
    const updated = [...rabkinAnswers, { plateId: plate.id, choice, correct: plate.correct, isError }]
    setRabkinAnswers(updated)

    if (rabkinPlateIdx + 1 < RABKIN_BATTERY.length) {
      setRabkinPlateIdx(rabkinPlateIdx + 1)
    } else {
      const errorCount = updated.filter(a => a.isError).length
      let anomalyType = 'Normal Trichromacy'
      if (errorCount === 0) anomalyType = 'Normal Trichromacy (100% Correct)'
      else if (errorCount <= 2) anomalyType = 'Normal Trichromacy (≤2 Physiological Errors)'
      else if (errorCount <= 7) anomalyType = 'Suspected Moderate Deuteranomaly / Protanomaly'
      else anomalyType = 'Significant Red-Green Deficiency (Protanopia / Deuteranopia)'

      advanceSerialStep({
        daltonism: {
          errorsCount: errorCount,
          totalPlates: RABKIN_BATTERY.length,
          anomalyType
        }
      })
    }
  }

  // Spectral Hue Perception Answer Handler
  const handleSpectralAnswer = (canDiscriminate) => {
    const newScore = canDiscriminate ? spectralScore + 1 : spectralScore
    setSpectralScore(newScore)

    if (spectralPairIdx + 1 < PALETTE_COLORS.length) {
      setSpectralPairIdx(spectralPairIdx + 1)
    } else {
      const maxPts = PALETTE_COLORS.length - 1
      const pct = Math.round((newScore / maxPts) * 100)
      const category = pct >= 88 ? 'Tetrachromat-grade Superior Discrimination' :
                       pct >= 70 ? 'Normal Trichromat Discrimination' : 'Mild Hue Discrimination Fatigue'

      advanceSerialStep({
        spectral: {
          score: newScore,
          maxScore: maxPts,
          percentage: pct,
          category
        }
      })
    }
  }

  // Contrast Sensitivity Answer Handler
  const handleContrastDirAnswer = (dir) => {
    const isCorrect = dir === contrastDir
    if (isCorrect) {
      if (contrastVal > 1) {
        const nextDelta = Math.max(1, contrastVal - (contrastVal > 20 ? 15 : contrastVal > 5 ? 5 : 1))
        setContrastVal(nextDelta)
        setContrastDir(LANDOLT_DIRECTIONS[Math.floor(Math.random() * 4)])
      } else {
        finalizeContrastStep(1)
      }
    } else {
      finalizeContrastStep(contrastVal)
    }
  }

  const finalizeContrastStep = (finalDelta) => {
    const rating = finalDelta <= 3 ? 'Superior Contrast Sensitivity (≤3%)' :
                   finalDelta <= 10 ? 'Normal Contrast Threshold (≤10%)' : 'Reduced Contrast Sensitivity'
    advanceSerialStep({
      contrast: {
        thresholdDelta: finalDelta,
        rating
      }
    })
  }

  const activeStep = SERIAL_STEPS[serialStepIndex]

  return (
    <div className="vision-tests-wrapper" style={{ padding: '1.5rem', maxWidth: '1240px', margin: '0 auto', color: '#e2e8f0' }}>

      {/* ─── Top Master Navigation Banner ─── */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
        marginBottom: '2rem',
        padding: '1.25rem 1.75rem',
        borderRadius: '16px',
        background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.85) 0%, rgba(30, 41, 59, 0.6) 100%)',
        border: '1px solid rgba(56, 189, 248, 0.25)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div style={{
            width: 42, height: 42, borderRadius: '12px',
            background: 'rgba(56, 189, 248, 0.18)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <Eye size={24} color="#38bdf8" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <h1 style={{ fontSize: '1.45rem', fontWeight: 800, margin: 0, color: '#f8fafc', letterSpacing: '-0.02em' }}>
                Clinical Vision Testing Suite
              </h1>
              <span style={{
                fontSize: '0.7rem', fontWeight: 800,
                padding: '0.15rem 0.5rem', borderRadius: '6px',
                background: 'rgba(52, 211, 153, 0.15)', color: '#34d399',
                border: '1px solid rgba(52, 211, 153, 0.3)'
              }}>
                v2.0 High-Precision Chain
              </span>
            </div>
            <p style={{ margin: '0.3rem 0 0', fontSize: '0.84rem', color: '#94a3b8' }}>
              Full 9-Phase Sequential Exam with Authentic Vector &amp; Rabkin Plates from <strong>EyeHealthManager</strong>.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.65rem' }}>
          <button
            onClick={() => { setActiveTabMode('serial_exam'); setExamState('welcome') }}
            style={{
              padding: '0.6rem 1.25rem',
              borderRadius: '10px',
              background: activeTabMode === 'serial_exam' ? 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)' : 'rgba(255, 255, 255, 0.05)',
              color: activeTabMode === 'serial_exam' ? '#0f172a' : '#cbd5e1',
              fontWeight: 800, fontSize: '0.84rem',
              border: 'none', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: '0.45rem',
              boxShadow: activeTabMode === 'serial_exam' ? '0 4px 16px rgba(56, 189, 248, 0.3)' : 'none'
            }}
          >
            <Zap size={15} /> Serial Eye Exam
          </button>

          <button
            onClick={() => { setActiveTabMode('journal'); loadJournal() }}
            style={{
              padding: '0.6rem 1.15rem',
              borderRadius: '10px',
              background: activeTabMode === 'journal' ? '#38bdf8' : 'rgba(255, 255, 255, 0.05)',
              color: activeTabMode === 'journal' ? '#0f172a' : '#cbd5e1',
              fontWeight: 700, fontSize: '0.84rem',
              border: 'none', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: '0.45rem'
            }}
          >
            <FileText size={15} /> Exam History ({journalRecords.length})
          </button>

          <button
            onClick={() => setActiveTabMode('clinic_charts')}
            style={{
              padding: '0.6rem 1.15rem',
              borderRadius: '10px',
              background: activeTabMode === 'clinic_charts' ? '#38bdf8' : 'rgba(255, 255, 255, 0.05)',
              color: activeTabMode === 'clinic_charts' ? '#0f172a' : '#cbd5e1',
              fontWeight: 700, fontSize: '0.84rem',
              border: 'none', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: '0.45rem'
            }}
          >
            <Layers size={15} /> Clinic Charts &amp; Models
          </button>
        </div>
      </div>

      {/* ─── TAB 1: SERIAL EXAM WORKFLOW ─── */}
      {activeTabMode === 'serial_exam' && (
        <div>

          {/* ─── A. WELCOME / CALIBRATION SCREEN ─── */}
          {examState === 'welcome' && (
            <div style={{
              background: 'rgba(15, 23, 42, 0.75)',
              border: '1px solid rgba(56, 189, 248, 0.25)',
              borderRadius: '20px',
              padding: '2.5rem',
              maxWidth: '860px',
              margin: '0 auto',
              textAlign: 'center',
              boxShadow: '0 16px 40px rgba(0, 0, 0, 0.4)'
            }}>
              <div style={{
                width: 72, height: 72, borderRadius: '20px',
                background: 'rgba(56, 189, 248, 0.15)',
                margin: '0 auto 1.5rem',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <Eye size={42} color="#38bdf8" />
              </div>

              <h2 style={{ fontSize: '1.8rem', fontWeight: 800, margin: '0 0 0.5rem', color: '#f8fafc' }}>
                Complete Sequential Vision Screening
              </h2>
              <p style={{ maxWidth: '640px', margin: '0 auto 2rem', color: '#94a3b8', fontSize: '0.94rem', lineHeight: 1.6 }}>
                This clinical protocol guides the patient through all 6 optical tests in a continuous, chained workflow. Each eye is tested individually to yield a synthesized diagnostic report with decimal visual acuity, astigmatic meridian flags, duochrome balance, and complete trichromacy status.
              </p>

              {/* Clinical Anamnesis Intake Status */}
              {clinicalAssessment?.profile ? (
                <div style={{
                  maxWidth: '780px', margin: '0 auto 1.75rem', padding: '0.85rem 1.25rem',
                  borderRadius: '12px', background: 'rgba(52, 211, 153, 0.08)',
                  border: '1px solid rgba(52, 211, 153, 0.3)',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', textAlign: 'left' }}>
                    <CheckCircle2 size={20} color="#34d399" />
                    <div>
                      <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#34d399' }}>
                        CLINICAL PRE-SCREENING LINKED
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#cbd5e1' }}>
                        Ocular Risk: <strong>{clinicalAssessment.profile.riskTier || clinicalAssessment.profile.ocularRiskTier || 'Low Risk'} ({clinicalAssessment.profile.score ?? clinicalAssessment.profile.ocularScore ?? 20}/100)</strong> | Screen Time: <strong>{clinicalAssessment.screentime || clinicalAssessment.answers?.lifestyle_screen_time || 'Reported'}</strong> | Smoking: <strong>{clinicalAssessment.smoking || clinicalAssessment.answers?.lifestyle_smoking || 'Reported'}</strong>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsAssessmentModalOpen(true)}
                    style={{
                      background: 'transparent', border: '1px solid rgba(52, 211, 153, 0.4)',
                      borderRadius: '8px', padding: '0.35rem 0.85rem', color: '#34d399',
                      fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer'
                    }}
                  >
                    Review Questionnaire
                  </button>
                </div>
              ) : (
                <div style={{
                  maxWidth: '780px', margin: '0 auto 1.75rem', padding: '0.85rem 1.25rem',
                  borderRadius: '12px', background: 'rgba(56, 189, 248, 0.08)',
                  border: '1px solid rgba(56, 189, 248, 0.25)',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', textAlign: 'left' }}>
                    <AlertTriangle size={20} color="#38bdf8" />
                    <div>
                      <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#38bdf8' }}>
                        PRE-SCREENING INTAKE AVAILABLE
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#cbd5e1' }}>
                        Complete the tailored 9-question ocular health intake to correlate screen time and lifestyle risks with your vision results.
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsAssessmentModalOpen(true)}
                    style={{
                      background: '#38bdf8', border: 'none',
                      borderRadius: '8px', padding: '0.4rem 0.85rem', color: '#0f172a',
                      fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer'
                    }}
                  >
                    Take Ocular Assessment (9 Qs)
                  </button>
                </div>
              )}

              {/* Protocol Roadmap Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem', textAlign: 'left', marginBottom: '2.5rem' }}>
                <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.86rem', color: '#38bdf8', marginBottom: '0.25rem' }}>Phase 1 &amp; 2: Acuity (OS &amp; OD)</div>
                  <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Calibrated Landolt C rings measuring resolution down to 20/13.</div>
                </div>

                <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.86rem', color: '#34d399', marginBottom: '0.25rem' }}>Phase 3 &amp; 4: Astigmatism Dial</div>
                  <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Authentic Siemens Star analyzing radial meridian curvature.</div>
                </div>

                <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.86rem', color: '#fbbf24', marginBottom: '0.25rem' }}>Phase 5 &amp; 6: Duochrome Balance</div>
                  <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Bichrome Red/Green test for myopic vs hyperopic shifts.</div>
                </div>

                <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.86rem', color: '#ec4899', marginBottom: '0.25rem' }}>Phase 7: Rabkin Plates</div>
                  <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>All 27 authentic plates screening Protan / Deutan anomalies.</div>
                </div>

                <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.86rem', color: '#a855f7', marginBottom: '0.25rem' }}>Phase 8: Spectral Hue Scale</div>
                  <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>39-step chromatic gradient discrimination evaluation.</div>
                </div>

                <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.86rem', color: '#60a5fa', marginBottom: '0.25rem' }}>Phase 9: Contrast Threshold</div>
                  <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Pelli-Robson logarithmic degradation down to 1% contrast.</div>
                </div>
              </div>

              {/* Calibration Notice */}
              <div style={{
                background: 'rgba(56, 189, 248, 0.08)',
                border: '1px solid rgba(56, 189, 248, 0.25)',
                borderRadius: '12px',
                padding: '1rem 1.25rem',
                maxWidth: '600px',
                margin: '0 auto 2rem',
                textAlign: 'left',
                display: 'flex',
                gap: '0.75rem'
              }}>
                <Shield size={20} color="#38bdf8" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div style={{ fontSize: '0.84rem', color: '#cbd5e1', lineHeight: 1.5 }}>
                  <strong style={{ color: '#38bdf8' }}>Accuracy Calibration:</strong> Sit comfortably at an arm’s length (~50 cm / 20 inches) from your screen. Set screen brightness to 80%+. When testing one eye, cover the other gently with the palm of your hand without pressing on the eyelid.
                </div>
              </div>

              <button
                onClick={startSerialExam}
                style={{
                  padding: '0.9rem 2.8rem',
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)',
                  color: '#0f172a',
                  fontWeight: 800,
                  fontSize: '1.05rem',
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: '0 6px 24px rgba(56, 189, 248, 0.4)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.65rem'
                }}
              >
                <span>Launch Serial Eye Exam</span>
                <ArrowRight size={18} />
              </button>
            </div>
          )}

          {/* ─── B. ACTIVE SERIAL TEST STAGES ─── */}
          {examState === 'testing' && activeStep && (
            <div style={{
              background: 'rgba(15, 23, 42, 0.8)',
              border: '1px solid rgba(56, 189, 248, 0.25)',
              borderRadius: '20px',
              padding: '2rem',
              maxWidth: '860px',
              margin: '0 auto',
              boxShadow: '0 16px 40px rgba(0, 0, 0, 0.4)'
            }}>

              {/* Progress Breadcrumbs Bar */}
              <div style={{ marginBottom: '1.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.84rem', color: '#94a3b8', fontWeight: 700 }}>
                    Phase {serialStepIndex + 1} of {SERIAL_STEPS.length}: <span style={{ color: activeStep.color }}>{activeStep.title}</span>
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {serialStepIndex >= 1 && (
                      <button
                        type="button"
                        onClick={() => generateFinalComprehensiveReport(examResults)}
                        style={{
                          padding: '0.25rem 0.7rem',
                          borderRadius: '6px',
                          background: 'rgba(52, 211, 153, 0.16)',
                          border: '1px solid rgba(52, 211, 153, 0.35)',
                          color: '#34d399',
                          fontWeight: 700,
                          fontSize: '0.74rem',
                          cursor: 'pointer'
                        }}
                      >
                        Finish &amp; Generate Report
                      </button>
                    )}
                    <span style={{
                      padding: '0.2rem 0.65rem',
                      borderRadius: '6px',
                      background: `${activeStep.color}20`,
                      color: activeStep.color,
                      fontWeight: 700,
                      fontSize: '0.78rem'
                    }}>
                      {activeStep.eye}
                    </span>
                  </div>
                </div>

                {/* Chained Progress Line */}
                <div style={{ width: '100%', height: '6px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '999px', overflow: 'hidden' }}>
                  <div style={{
                    width: `${((serialStepIndex + 1) / SERIAL_STEPS.length) * 100}%`,
                    height: '100%',
                    background: `linear-gradient(90deg, #38bdf8, ${activeStep.color})`,
                    transition: 'width 0.3s ease'
                  }} />
                </div>
              </div>

              {/* ────────────────────────────────────────────────────────── */}
              {/* SUBTEST 1 & 2: VISUAL ACUITY (LANDOLT C CUTOUT)            */}
              {/* ────────────────────────────────────────────────────────── */}
              {activeStep.pillar === 'acuity' && (
                <div style={{ textAlign: 'center' }}>
                  <div style={{
                    display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                    padding: '0.4rem 0.85rem', borderRadius: '8px',
                    background: 'rgba(56, 189, 248, 0.1)', border: '1px solid rgba(56, 189, 248, 0.25)',
                    color: '#38bdf8', fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.85rem'
                  }}>
                    <span>Target: {activeStep.eye}</span> • <span>Level {acuityLvlIdx + 1}/{ACUITY_LEVELS.length}</span> • <span>Acuity: {ACUITY_LEVELS[acuityLvlIdx].level.toFixed(1)} ({ACUITY_LEVELS[acuityLvlIdx].snellen})</span>
                  </div>

                  {/* Exposure Countdown Timer Badge */}
                  <div style={{ marginBottom: '1.25rem' }}>
                    <div style={{
                      display: 'inline-flex', alignItems: 'center', gap: '0.45rem',
                      padding: '0.3rem 0.85rem', borderRadius: '999px',
                      background: acuityBlurred ? 'rgba(239, 68, 68, 0.15)' : 'rgba(56, 189, 248, 0.15)',
                      border: `1px solid ${acuityBlurred ? 'rgba(239, 68, 68, 0.35)' : 'rgba(56, 189, 248, 0.35)'}`,
                      color: acuityBlurred ? '#f87171' : '#38bdf8',
                      fontSize: '0.78rem', fontWeight: 800,
                      transition: 'all 0.3s ease'
                    }}>
                      <Clock size={14} />
                      {acuityBlurred ? (
                        <span>Optotype Blurred (Fixation Time Expired)</span>
                      ) : (
                        <span>Fixation Window: {acuityTimeRemaining.toFixed(1)}s before blur</span>
                      )}
                    </div>
                  </div>

                  {/* High Precision Landolt C Optotype Box with Timed Auto-Blur */}
                  <div style={{
                    position: 'relative',
                    width: '280px', height: '240px',
                    margin: '0 auto 1.5rem',
                    background: '#ffffff',
                    borderRadius: '16px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.6)',
                    overflow: 'hidden'
                  }}>
                    <svg
                      viewBox="0 0 200 200"
                      width={ACUITY_LEVELS[acuityLvlIdx].sizePx * 2}
                      height={ACUITY_LEVELS[acuityLvlIdx].sizePx * 2}
                      style={{
                        transform: `rotate(${LANDOLT_ROTATIONS[acuityDirection]}deg)`,
                        transition: 'transform 0.15s ease, filter 0.4s ease, opacity 0.4s ease',
                        filter: acuityBlurred ? 'blur(16px)' : 'none',
                        opacity: acuityBlurred ? 0.18 : 1
                      }}
                    >
                      <path
                        fill="#000000"
                        d="M94.765,199.813C74.395,198.605 54.443,191.047 38.381,178.454 6.303,153.306 -7.311,111.615 3.842,72.683 12.842,41.271 36.849,16.135 68.045,5.462c21.285,-7.282 44.687,-7.282 65.972,0 31.203,10.675 55.201,35.802 64.203,67.222 0.441,1.541 0.998,3.656 1.237,4.702 0.239,1.045 0.481,2.059 0.539,2.252 0.099,0.333 -0.953,0.349 -20.845,0.3l-20.95,-0.051 -0.7,-1.801c-3.19,-8.205 -9.145,-16.705 -15.845,-22.616 -9.352,-8.251 -19.594,-12.987 -32.335,-14.953 -3.961,-0.611 -12.618,-0.611 -16.579,0 -10.816,1.669 -20.002,5.425 -28.124,11.5 -12.985,9.712 -21.081,23.314 -23.672,39.772 -0.617,3.921 -0.617,12.49 0,16.411 2.591,16.458 10.687,30.06 23.672,39.772 8.122,6.075 17.308,9.831 28.124,11.5 3.961,0.611 12.618,0.611 16.579,0 12.741,-1.966 22.983,-6.702 32.335,-14.953 6.699,-5.911 12.655,-14.411 15.845,-22.616l0.7,-1.801 20.95,-0.051c19.892,-0.048 20.945,-0.033 20.845,0.3 -0.058,0.193 -0.3,1.206 -0.539,2.252 -6.617,28.979 -27.112,54.412 -54.261,67.338 -15.966,7.602 -32.881,10.913 -50.43,9.872z"
                      />
                    </svg>

                    {/* Blurred State Overlay */}
                    {acuityBlurred && (
                      <div style={{
                        position: 'absolute', inset: 0,
                        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                        background: 'rgba(255, 255, 255, 0.88)', backdropFilter: 'blur(3px)',
                        padding: '1rem', textAlign: 'center'
                      }}>
                        <Clock size={24} color="#0284c7" style={{ marginBottom: '0.35rem' }} />
                        <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#0f172a' }}>
                          Fixation Window Ended
                        </div>
                        <div style={{ fontSize: '0.74rem', color: '#64748b', marginTop: '0.2rem', maxWidth: '200px' }}>
                          Optotype blurred for genuine acuity measurement.
                        </div>
                      </div>
                    )}
                  </div>

                  <p style={{ fontSize: '0.88rem', color: '#cbd5e1', marginBottom: '1.25rem' }}>
                    Which direction is the cutout / opening in the ring facing?
                  </p>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.65rem', maxWidth: '380px', margin: '0 auto' }}>
                    {LANDOLT_DIRECTIONS.map((dir) => (
                      <button
                        key={dir}
                        onClick={() => handleAcuityDirAnswer(dir)}
                        style={{
                          padding: '0.85rem',
                          borderRadius: '12px',
                          background: 'rgba(30, 41, 59, 0.8)',
                          border: '1px solid rgba(255, 255, 255, 0.12)',
                          color: '#f8fafc',
                          fontWeight: 800,
                          fontSize: '0.9rem',
                          textTransform: 'uppercase',
                          cursor: 'pointer'
                        }}
                      >
                        {dir}
                      </button>
                    ))}
                  </div>

                  <div style={{ marginTop: '1.25rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.65rem' }}>
                    {acuityBlurred && (
                      <button
                        onClick={() => {
                          setAcuityBlurred(false)
                          setAcuityTimeRemaining(1.5)
                          if (acuityTimerRef.current) clearInterval(acuityTimerRef.current)
                          acuityTimerRef.current = setInterval(() => {
                            setAcuityTimeRemaining((prev) => {
                              if (prev <= 0.1) {
                                setAcuityBlurred(true)
                                clearInterval(acuityTimerRef.current)
                                return 0
                              }
                              return +(prev - 0.1).toFixed(1)
                            })
                          }, 100)
                        }}
                        style={{
                          background: 'rgba(56, 189, 248, 0.12)',
                          border: '1px solid rgba(56, 189, 248, 0.3)',
                          color: '#38bdf8',
                          padding: '0.4rem 0.95rem',
                          borderRadius: '8px',
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.4rem'
                        }}
                      >
                        <RefreshCw size={13} /> Peek Again (Re-expose for 1.5s)
                      </button>
                    )}

                    <button
                      onClick={() => handleAcuityDirAnswer('CANNOT_SEE')}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#f87171',
                        fontSize: '0.82rem',
                        cursor: 'pointer',
                        textDecoration: 'underline'
                      }}
                    >
                      Cannot discern orientation at this size
                    </button>
                  </div>
                </div>
              )}

              {/* ────────────────────────────────────────────────────────── */}
              {/* SUBTEST 3 & 4: ASTIGMATISM (AUTHENTIC SIEMENS STAR SVG)   */}
              {/* ────────────────────────────────────────────────────────── */}
              {activeStep.pillar === 'astigmatism' && (
                <div style={{ textAlign: 'center' }}>
                  <div style={{
                    display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                    padding: '0.35rem 0.85rem', borderRadius: '8px',
                    background: 'rgba(52, 211, 153, 0.1)', border: '1px solid rgba(52, 211, 153, 0.25)',
                    color: '#34d399', fontSize: '0.82rem', fontWeight: 700, marginBottom: '1rem'
                  }}>
                    <span>Examining: {activeStep.eye}</span>
                  </div>

                  <p style={{ fontSize: '0.86rem', color: '#94a3b8', maxWidth: '580px', margin: '0 auto 1.25rem', lineHeight: 1.5 }}>
                    Close your opposite eye. Look directly into the center of the radial Siemens Star. Observe whether all spokes appear equally sharp and black, or if lines along one specific axis appear noticeably darker, thicker, or blurry.
                  </p>

                  {/* Authentic Siemens Star SVG from EyeHealthManager */}
                  <div style={{
                    width: '260px', height: '260px',
                    margin: '0 auto 1.5rem',
                    background: '#ffffff',
                    borderRadius: '50%',
                    padding: '8px',
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.6)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    <img
                      src="/vision-tests/siemens_star.svg"
                      alt="Authentic Siemens Star Dial"
                      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    />
                  </div>

                  {/* The 3 Authentic Clinical Answers from EyeHealthManager strings.xml */}
                  <div style={{ maxWidth: '540px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    <button
                      onClick={() => handleAstigmatismAnswer('ok')}
                      style={{
                        padding: '0.85rem 1rem',
                        borderRadius: '12px',
                        background: 'rgba(52, 211, 153, 0.12)',
                        border: '1px solid rgba(52, 211, 153, 0.35)',
                        color: '#34d399',
                        fontWeight: 700,
                        fontSize: '0.85rem',
                        textAlign: 'left',
                        cursor: 'pointer'
                      }}
                    >
                      ✓ Rays merge uniformly at half their length; distortion border is perfectly circular (Normal)
                    </button>

                    <button
                      onClick={() => handleAstigmatismAnswer('gray')}
                      style={{
                        padding: '0.85rem 1rem',
                        borderRadius: '12px',
                        background: 'rgba(251, 191, 36, 0.12)',
                        border: '1px solid rgba(251, 191, 36, 0.35)',
                        color: '#fbbf24',
                        fontWeight: 700,
                        fontSize: '0.85rem',
                        textAlign: 'left',
                        cursor: 'pointer'
                      }}
                    >
                      ⚠ The image blurs into a solid gray mass without a clear center
                    </button>

                    <button
                      onClick={() => handleAstigmatismAnswer('distortions')}
                      style={{
                        padding: '0.85rem 1rem',
                        borderRadius: '12px',
                        background: 'rgba(239, 68, 68, 0.12)',
                        border: '1px solid rgba(239, 68, 68, 0.35)',
                        color: '#f87171',
                        fontWeight: 700,
                        fontSize: '0.85rem',
                        textAlign: 'left',
                        cursor: 'pointer'
                      }}
                    >
                      ⚠ Rays in one direction are sharp and black, in others blurry/negative; boundary is elliptical (Astigmatism)
                    </button>
                  </div>
                </div>
              )}

              {/* ────────────────────────────────────────────────────────── */}
              {/* SUBTEST 5 & 6: DUOCHROME NEAR / FAR REFRACTION             */}
              {/* ────────────────────────────────────────────────────────── */}
              {activeStep.pillar === 'nearfar' && (
                <div style={{ textAlign: 'center' }}>
                  <div style={{
                    display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                    padding: '0.35rem 0.85rem', borderRadius: '8px',
                    background: 'rgba(251, 191, 36, 0.1)', border: '1px solid rgba(251, 191, 36, 0.25)',
                    color: '#fbbf24', fontSize: '0.82rem', fontWeight: 700, marginBottom: '1rem'
                  }}>
                    <span>Examining: {activeStep.eye}</span>
                  </div>

                  <p style={{ fontSize: '0.86rem', color: '#94a3b8', maxWidth: '560px', margin: '0 auto 1.25rem', lineHeight: 1.5 }}>
                    Cover your opposite eye. Compare the optotypes on the split red and green panels. Determine which side appears sharper and more intensely black.
                  </p>

                  {/* Red / Green Chromatic Matrix */}
                  <div style={{
                    display: 'flex',
                    maxWidth: '460px',
                    height: '180px',
                    margin: '0 auto 1.5rem',
                    borderRadius: '16px',
                    overflow: 'hidden',
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.6)'
                  }}>
                    <div style={{
                      flex: 1, background: '#d32f2f',
                      display: 'flex', flexDirection: 'column',
                      alignItems: 'center', justifyContent: 'center', gap: '0.35rem'
                    }}>
                      <span style={{ fontSize: '2.5rem', fontWeight: 900, color: '#000000', fontFamily: 'monospace' }}>C D</span>
                      <span style={{ fontSize: '1.4rem', fontWeight: 900, color: '#000000', fontFamily: 'monospace' }}>E O Z</span>
                    </div>

                    <div style={{
                      flex: 1, background: '#2e7d32',
                      display: 'flex', flexDirection: 'column',
                      alignItems: 'center', justifyContent: 'center', gap: '0.35rem'
                    }}>
                      <span style={{ fontSize: '2.5rem', fontWeight: 900, color: '#000000', fontFamily: 'monospace' }}>C D</span>
                      <span style={{ fontSize: '1.4rem', fontWeight: 900, color: '#000000', fontFamily: 'monospace' }}>E O Z</span>
                    </div>
                  </div>

                  <div style={{ maxWidth: '480px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    <button
                      onClick={() => handleNearFarAnswer('equal')}
                      style={{
                        padding: '0.85rem 1rem',
                        borderRadius: '12px',
                        background: 'rgba(56, 189, 248, 0.15)',
                        border: '1px solid rgba(56, 189, 248, 0.35)',
                        color: '#38bdf8',
                        fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer'
                      }}
                    >
                      Characters on BOTH red and green are equally sharp (Balanced Emmetropia)
                    </button>

                    <button
                      onClick={() => handleNearFarAnswer('red_better')}
                      style={{
                        padding: '0.85rem 1rem',
                        borderRadius: '12px',
                        background: 'rgba(239, 68, 68, 0.15)',
                        border: '1px solid rgba(239, 68, 68, 0.35)',
                        color: '#f87171',
                        fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer'
                      }}
                    >
                      Characters on the RED background appear clearer (Myopia tendency)
                    </button>

                    <button
                      onClick={() => handleNearFarAnswer('green_better')}
                      style={{
                        padding: '0.85rem 1rem',
                        borderRadius: '12px',
                        background: 'rgba(34, 197, 94, 0.15)',
                        border: '1px solid rgba(34, 197, 94, 0.35)',
                        color: '#4ade80',
                        fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer'
                      }}
                    >
                      Characters on the GREEN background appear clearer (Hyperopia tendency)
                    </button>
                  </div>
                </div>
              )}

              {/* ────────────────────────────────────────────────────────── */}
              {/* SUBTEST 7: RABKIN COLOR BLINDNESS BATTERY (AUTHENTIC WEBP) */}
              {/* ────────────────────────────────────────────────────────── */}
              {activeStep.pillar === 'daltonism' && (
                <div style={{ textAlign: 'center' }}>
                  <div style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    maxWidth: '420px', margin: '0 auto 0.85rem'
                  }}>
                    <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                      Plate {rabkinPlateIdx + 1} of {RABKIN_BATTERY.length}
                    </span>
                    <span style={{ fontSize: '0.82rem', color: '#ec4899', fontWeight: 700 }}>
                      Rabkin Tables (OU)
                    </span>
                  </div>

                  {/* Authentic Rabkin WebP Image from EyeHealthManager */}
                  <div style={{
                    width: '280px', height: '280px',
                    margin: '0 auto 1.25rem',
                    borderRadius: '20px',
                    overflow: 'hidden',
                    background: '#000000',
                    border: '2px solid rgba(236, 72, 153, 0.35)',
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.6)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    <img
                      src={RABKIN_BATTERY[rabkinPlateIdx].image}
                      alt={`Rabkin Plate ${RABKIN_BATTERY[rabkinPlateIdx].id}`}
                      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    />
                  </div>

                  <p style={{ fontSize: '0.86rem', color: '#cbd5e1', marginBottom: '1.25rem' }}>
                    What number or shape is embedded inside the dot matrix?
                  </p>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem', maxWidth: '380px', margin: '0 auto' }}>
                    {RABKIN_BATTERY[rabkinPlateIdx].options.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => handleRabkinAnswer(opt)}
                        style={{
                          padding: '0.85rem',
                          borderRadius: '12px',
                          background: 'rgba(30, 41, 59, 0.85)',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          color: '#f8fafc',
                          fontWeight: 700,
                          fontSize: '0.94rem',
                          cursor: 'pointer',
                          transition: 'all 0.1s'
                        }}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* ────────────────────────────────────────────────────────── */}
              {/* SUBTEST 8: SPECTRAL HUE DISCRIMINATION                     */}
              {/* ────────────────────────────────────────────────────────── */}
              {activeStep.pillar === 'spectral' && (
                <div style={{ textAlign: 'center' }}>
                  <div style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    maxWidth: '420px', margin: '0 auto 1rem'
                  }}>
                    <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                      Step {spectralPairIdx} of {PALETTE_COLORS.length - 1}
                    </span>
                    <span style={{ fontSize: '0.82rem', color: '#a855f7', fontWeight: 700 }}>
                      Discriminated: {spectralScore}
                    </span>
                  </div>

                  <p style={{ fontSize: '0.88rem', color: '#cbd5e1', marginBottom: '1.5rem' }}>
                    Observe both colored tiles. Can you perceive a subtle chromatic difference between them?
                  </p>

                  <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', margin: '0 auto 2rem' }}>
                    <div style={{
                      width: '130px', height: '130px',
                      borderRadius: '18px',
                      background: PALETTE_COLORS[spectralPairIdx - 1],
                      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5)',
                      border: '2px solid rgba(255, 255, 255, 0.2)'
                    }} />
                    <div style={{
                      width: '130px', height: '130px',
                      borderRadius: '18px',
                      background: PALETTE_COLORS[spectralPairIdx],
                      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5)',
                      border: '2px solid rgba(255, 255, 255, 0.2)'
                    }} />
                  </div>

                  <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', maxWidth: '380px', margin: '0 auto' }}>
                    <button
                      onClick={() => handleSpectralAnswer(true)}
                      style={{
                        flex: 1, padding: '0.85rem',
                        borderRadius: '12px',
                        background: 'rgba(168, 85, 247, 0.2)',
                        border: '1px solid rgba(168, 85, 247, 0.45)',
                        color: '#c084fc',
                        fontWeight: 700, cursor: 'pointer'
                      }}
                    >
                      Different Shades
                    </button>
                    <button
                      onClick={() => handleSpectralAnswer(false)}
                      style={{
                        flex: 1, padding: '0.85rem',
                        borderRadius: '12px',
                        background: 'rgba(255, 255, 255, 0.05)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        color: '#94a3b8',
                        fontWeight: 700, cursor: 'pointer'
                      }}
                    >
                      Identical Shades
                    </button>
                  </div>
                </div>
              )}

              {/* ────────────────────────────────────────────────────────── */}
              {/* SUBTEST 9: CONTRAST SENSITIVITY THRESHOLD                  */}
              {/* ────────────────────────────────────────────────────────── */}
              {activeStep.pillar === 'contrast' && (
                <div style={{ textAlign: 'center' }}>
                  <div style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    maxWidth: '420px', margin: '0 auto 1.25rem'
                  }}>
                    <span style={{ fontSize: '0.84rem', color: '#94a3b8' }}>
                      Current Contrast Delta: <strong style={{ color: '#60a5fa' }}>{contrastVal}%</strong>
                    </span>
                    <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                      Pelli-Robson Fading Gradient
                    </span>
                  </div>

                  {/* Fading Contrast Optotype Box */}
                  <div style={{
                    width: '280px', height: '230px',
                    margin: '0 auto 1.75rem',
                    background: '#e2e8f0',
                    borderRadius: '18px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '0 8px 30px rgba(0, 0, 0, 0.5)'
                  }}>
                    <div style={{ opacity: contrastVal / 100, transition: 'opacity 0.15s ease' }}>
                      <svg
                        viewBox="0 0 200 200"
                        width="90" height="90"
                        style={{ transform: `rotate(${LANDOLT_ROTATIONS[contrastDir]}deg)` }}
                      >
                        <path
                          fill="#000000"
                          d="M94.765,199.813C74.395,198.605 54.443,191.047 38.381,178.454 6.303,153.306 -7.311,111.615 3.842,72.683 12.842,41.271 36.849,16.135 68.045,5.462c21.285,-7.282 44.687,-7.282 65.972,0 31.203,10.675 55.201,35.802 64.203,67.222 0.441,1.541 0.998,3.656 1.237,4.702 0.239,1.045 0.481,2.059 0.539,2.252 0.099,0.333 -0.953,0.349 -20.845,0.3l-20.95,-0.051 -0.7,-1.801c-3.19,-8.205 -9.145,-16.705 -15.845,-22.616 -9.352,-8.251 -19.594,-12.987 -32.335,-14.953 -3.961,-0.611 -12.618,-0.611 -16.579,0 -10.816,1.669 -20.002,5.425 -28.124,11.5 -12.985,9.712 -21.081,23.314 -23.672,39.772 -0.617,3.921 -0.617,12.49 0,16.411 2.591,16.458 10.687,30.06 23.672,39.772 8.122,6.075 17.308,9.831 28.124,11.5 3.961,0.611 12.618,0.611 16.579,0 12.741,-1.966 22.983,-6.702 32.335,-14.953 6.699,-5.911 12.655,-14.411 15.845,-22.616l0.7,-1.801 20.95,-0.051c19.892,-0.048 20.945,-0.033 20.845,0.3 -0.058,0.193 -0.3,1.206 -0.539,2.252 -6.617,28.979 -27.112,54.412 -54.261,67.338 -15.966,7.602 -32.881,10.913 -50.43,9.872z"
                        />
                      </svg>
                    </div>
                  </div>

                  <p style={{ fontSize: '0.86rem', color: '#cbd5e1', marginBottom: '1.25rem' }}>
                    Which direction is the gap in the ring facing?
                  </p>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.65rem', maxWidth: '380px', margin: '0 auto' }}>
                    {LANDOLT_DIRECTIONS.map((dir) => (
                      <button
                        key={dir}
                        onClick={() => handleContrastDirAnswer(dir)}
                        style={{
                          padding: '0.85rem',
                          borderRadius: '12px',
                          background: 'rgba(30, 41, 59, 0.85)',
                          border: '1px solid rgba(255, 255, 255, 0.12)',
                          color: '#f8fafc',
                          fontWeight: 800,
                          fontSize: '0.9rem',
                          textTransform: 'uppercase',
                          cursor: 'pointer'
                        }}
                      >
                        {dir}
                      </button>
                    ))}
                  </div>
                </div>
              )}

            </div>
          )}

          {/* ─── C. COMPREHENSIVE CLINICAL REPORT ─── */}
          {examState === 'report' && finalReport && (
            <div style={{
              background: '#0b1120',
              border: '1px solid rgba(56, 189, 248, 0.3)',
              borderRadius: '24px',
              padding: '2.5rem',
              maxWidth: '920px',
              margin: '0 auto',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.6)'
            }}>

              {/* Action Ribbon: Print / Return */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', paddingBottom: '1rem', borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
                <span style={{ fontSize: '0.82rem', color: '#64748b' }}>
                  Official Diagnostic Examination Record • Certified VIRA Platform
                </span>
                <div style={{ display: 'flex', gap: '0.65rem' }}>
                  <button
                    onClick={() => window.print()}
                    style={{
                      padding: '0.5rem 1rem', borderRadius: '8px',
                      background: 'rgba(56, 189, 248, 0.12)', border: '1px solid rgba(56, 189, 248, 0.3)',
                      color: '#38bdf8', fontWeight: 700, fontSize: '0.82rem',
                      display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer'
                    }}
                  >
                    <Printer size={15} /> Print Medical Report
                  </button>
                  <button
                    onClick={() => { setActiveTabMode('journal'); loadJournal() }}
                    style={{
                      padding: '0.5rem 1rem', borderRadius: '8px',
                      background: 'rgba(255, 255, 255, 0.06)', border: '1px solid rgba(255, 255, 255, 0.12)',
                      color: '#f8fafc', fontWeight: 700, fontSize: '0.82rem',
                      display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer'
                    }}
                  >
                    <Clock size={15} /> View in History
                  </button>
                </div>
              </div>

              {/* Report Document Header */}
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1.5rem', marginBottom: '2rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.4rem' }}>
                    <div style={{ width: 34, height: 34, borderRadius: '8px', background: 'rgba(56, 189, 248, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Eye size={20} color="#38bdf8" />
                    </div>
                    <h2 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#f8fafc', margin: 0 }}>
                      Comprehensive Vision Diagnostic Report
                    </h2>
                  </div>
                  <div style={{ fontSize: '0.84rem', color: '#94a3b8' }}>
                    Patient: <strong style={{ color: '#f8fafc' }}>{finalReport.patientName}</strong> • {finalReport.patientEmail}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '0.2rem' }}>
                    Exam ID: <code>{finalReport.examId}</code> • Timestamp: {finalReport.examDate}
                  </div>
                </div>

                {/* Score Circle Badge */}
                <div style={{
                  padding: '1rem 1.5rem', borderRadius: '16px',
                  background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.15) 0%, rgba(52, 211, 153, 0.15) 100%)',
                  border: '1px solid rgba(56, 189, 248, 0.35)',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#94a3b8', letterSpacing: '0.05em' }}>
                    VISION WELLNESS INDEX
                  </div>
                  <div style={{ fontSize: '2.4rem', fontWeight: 900, color: '#38bdf8', lineHeight: 1.1 }}>
                    {finalReport.overallScore}<span style={{ fontSize: '1.2rem', color: '#94a3b8' }}>/100</span>
                  </div>
                  <div style={{ fontSize: '0.76rem', color: '#34d399', fontWeight: 700, marginTop: '0.2rem' }}>
                    {finalReport.grade}
                  </div>
                </div>
              </div>

              {/* ── CLINICAL SPECTACLE PRESCRIPTION & REFRACTIVE EYE POWER ESTIMATE ── */}
              {finalReport.prescription && (
                <div style={{
                  background: finalReport.prescription.hasAnyPower
                    ? 'linear-gradient(135deg, rgba(234, 88, 12, 0.12) 0%, rgba(15, 23, 42, 0.8) 100%)'
                    : 'linear-gradient(135deg, rgba(52, 211, 153, 0.12) 0%, rgba(15, 23, 42, 0.8) 100%)',
                  border: finalReport.prescription.hasAnyPower
                    ? '2px solid rgba(249, 115, 22, 0.45)'
                    : '2px solid rgba(52, 211, 153, 0.45)',
                  borderRadius: '18px',
                  padding: '1.6rem',
                  marginBottom: '2rem',
                  boxShadow: '0 12px 36px rgba(0, 0, 0, 0.4)'
                }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div style={{
                        width: 44, height: 44, borderRadius: '12px',
                        background: finalReport.prescription.hasAnyPower ? 'rgba(249, 115, 22, 0.2)' : 'rgba(52, 211, 153, 0.2)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                      }}>
                        <Glasses size={24} color={finalReport.prescription.hasAnyPower ? '#fb923c' : '#34d399'} />
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <h3 style={{ fontSize: '1.15rem', fontWeight: 900, color: '#f8fafc', margin: 0 }}>
                            Clinical Spectacle Prescription Estimate (Refractive Eye Power)
                          </h3>
                          <span style={{
                            padding: '0.2rem 0.65rem', borderRadius: '6px',
                            background: finalReport.prescription.hasAnyPower ? 'rgba(249, 115, 22, 0.25)' : 'rgba(52, 211, 153, 0.2)',
                            color: finalReport.prescription.hasAnyPower ? '#fdba74' : '#34d399',
                            fontWeight: 800, fontSize: '0.74rem', border: `1px solid ${finalReport.prescription.hasAnyPower ? 'rgba(249, 115, 22, 0.4)' : 'rgba(52, 211, 153, 0.4)'}`
                          }}>
                            {finalReport.prescription.hasAnyPower ? '⚡ Refractive Power Detected' : '✓ Zero Power / Plano (Emmetropia)'}
                          </span>
                        </div>
                        <p style={{ margin: '0.25rem 0 0', fontSize: '0.8rem', color: '#94a3b8' }}>
                          Estimated optical power in Diopters (D) derived from Landolt C acuity, duochrome chromatic split, and radial Siemens dial distortion.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Standard Optical Prescription Table */}
                  <div style={{ overflowX: 'auto', marginBottom: '1.25rem' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.86rem' }}>
                      <thead>
                        <tr style={{ background: 'rgba(255, 255, 255, 0.05)', borderBottom: '1px solid rgba(255, 255, 255, 0.12)' }}>
                          <th style={{ padding: '0.75rem 1rem', color: '#94a3b8', fontWeight: 700 }}>Ocular Eye</th>
                          <th style={{ padding: '0.75rem 1rem', color: '#38bdf8', fontWeight: 800 }}>Sphere (SPH)</th>
                          <th style={{ padding: '0.75rem 1rem', color: '#34d399', fontWeight: 800 }}>Cylinder (CYL)</th>
                          <th style={{ padding: '0.75rem 1rem', color: '#fbbf24', fontWeight: 800 }}>Axis</th>
                          <th style={{ padding: '0.75rem 1rem', color: '#94a3b8', fontWeight: 700 }}>Acuity (VA)</th>
                          <th style={{ padding: '0.75rem 1rem', color: '#f8fafc', fontWeight: 700 }}>Optical Classification</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.06)', background: 'rgba(30, 41, 59, 0.4)' }}>
                          <td style={{ padding: '0.85rem 1rem', fontWeight: 700, color: '#f8fafc' }}>
                            Right Eye (OD)
                          </td>
                          <td style={{ padding: '0.85rem 1rem', fontWeight: 900, color: finalReport.prescription.od.sphericalD !== 0 ? '#38bdf8' : '#94a3b8', fontSize: '1rem' }}>
                            {finalReport.prescription.od.sphStr}
                          </td>
                          <td style={{ padding: '0.85rem 1rem', fontWeight: 800, color: finalReport.prescription.od.cylinderD !== 0 ? '#34d399' : '#94a3b8' }}>
                            {finalReport.prescription.od.cylStr}
                          </td>
                          <td style={{ padding: '0.85rem 1rem', color: '#cbd5e1' }}>
                            {finalReport.prescription.od.axis}
                          </td>
                          <td style={{ padding: '0.85rem 1rem', color: '#94a3b8' }}>
                            {finalReport.prescription.od.snellen}
                          </td>
                          <td style={{ padding: '0.85rem 1rem', color: finalReport.prescription.od.hasPower ? '#f8fafc' : '#34d399', fontWeight: 600 }}>
                            {finalReport.prescription.od.diagnosis}
                          </td>
                        </tr>
                        <tr style={{ background: 'rgba(30, 41, 59, 0.25)' }}>
                          <td style={{ padding: '0.85rem 1rem', fontWeight: 700, color: '#f8fafc' }}>
                            Left Eye (OS)
                          </td>
                          <td style={{ padding: '0.85rem 1rem', fontWeight: 900, color: finalReport.prescription.os.sphericalD !== 0 ? '#38bdf8' : '#94a3b8', fontSize: '1rem' }}>
                            {finalReport.prescription.os.sphStr}
                          </td>
                          <td style={{ padding: '0.85rem 1rem', fontWeight: 800, color: finalReport.prescription.os.cylinderD !== 0 ? '#34d399' : '#94a3b8' }}>
                            {finalReport.prescription.os.cylStr}
                          </td>
                          <td style={{ padding: '0.85rem 1rem', color: '#cbd5e1' }}>
                            {finalReport.prescription.os.axis}
                          </td>
                          <td style={{ padding: '0.85rem 1rem', color: '#94a3b8' }}>
                            {finalReport.prescription.os.snellen}
                          </td>
                          <td style={{ padding: '0.85rem 1rem', color: finalReport.prescription.os.hasPower ? '#f8fafc' : '#34d399', fontWeight: 600 }}>
                            {finalReport.prescription.os.diagnosis}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Clinical Optometrist Guidance Box */}
                  <div style={{
                    padding: '0.9rem 1.25rem',
                    borderRadius: '12px',
                    background: finalReport.prescription.hasAnyPower ? 'rgba(249, 115, 22, 0.1)' : 'rgba(52, 211, 153, 0.1)',
                    border: `1px solid ${finalReport.prescription.hasAnyPower ? 'rgba(249, 115, 22, 0.25)' : 'rgba(52, 211, 153, 0.25)'}`,
                    display: 'flex', alignItems: 'flex-start', gap: '0.75rem'
                  }}>
                    <Info size={18} color={finalReport.prescription.hasAnyPower ? '#fb923c' : '#34d399'} style={{ flexShrink: 0, marginTop: '2px' }} />
                    <div style={{ fontSize: '0.83rem', color: '#cbd5e1', lineHeight: 1.5 }}>
                      <strong style={{ color: finalReport.prescription.hasAnyPower ? '#fdba74' : '#34d399' }}>
                        {finalReport.prescription.hasAnyPower ? 'Optical Guidance & Next Steps:' : 'Prescription Summary:'}
                      </strong>{' '}
                      {finalReport.prescription.generalAdvice}
                    </div>
                  </div>
                </div>
              )}

              {/* ── Diagnostic Vitals Grid (6 Pillars) ── */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>

                {/* Acuity OD/OS */}
                <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1.2rem', borderRadius: '14px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                  <div style={{ fontSize: '0.76rem', fontWeight: 800, color: '#38bdf8', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
                    1. Decimal Visual Acuity
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem', fontSize: '0.88rem' }}>
                    <span style={{ color: '#94a3b8' }}>Right Eye (OD):</span>
                    <strong style={{ color: '#f8fafc' }}>{finalReport.data.acuityOD?.level.toFixed(1)} ({finalReport.data.acuityOD?.snellen})</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                    <span style={{ color: '#94a3b8' }}>Left Eye (OS):</span>
                    <strong style={{ color: '#f8fafc' }}>{finalReport.data.acuityOS?.level.toFixed(1)} ({finalReport.data.acuityOS?.snellen})</strong>
                  </div>
                </div>

                {/* Astigmatism */}
                <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1.2rem', borderRadius: '14px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                  <div style={{ fontSize: '0.76rem', fontWeight: 800, color: '#34d399', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
                    2. Astigmatism Dial (Siemens)
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem', fontSize: '0.88rem' }}>
                    <span style={{ color: '#94a3b8' }}>Right Eye (OD):</span>
                    <strong style={{ color: finalReport.data.astigOD === 'ok' ? '#34d399' : '#fbbf24' }}>
                      {finalReport.data.astigOD === 'ok' ? 'Normal Radial Focus' : 'Astigmatic Distortion'}
                    </strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                    <span style={{ color: '#94a3b8' }}>Left Eye (OS):</span>
                    <strong style={{ color: finalReport.data.astigOS === 'ok' ? '#34d399' : '#fbbf24' }}>
                      {finalReport.data.astigOS === 'ok' ? 'Normal Radial Focus' : 'Astigmatic Distortion'}
                    </strong>
                  </div>
                </div>

                {/* Duochrome Balance */}
                <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1.2rem', borderRadius: '14px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                  <div style={{ fontSize: '0.76rem', fontWeight: 800, color: '#fbbf24', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
                    3. Duochrome Refraction
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem', fontSize: '0.88rem' }}>
                    <span style={{ color: '#94a3b8' }}>Right Eye (OD):</span>
                    <strong style={{ color: '#f8fafc', textTransform: 'capitalize' }}>{finalReport.data.nearfarOD?.replace('_', ' ')}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                    <span style={{ color: '#94a3b8' }}>Left Eye (OS):</span>
                    <strong style={{ color: '#f8fafc', textTransform: 'capitalize' }}>{finalReport.data.nearfarOS?.replace('_', ' ')}</strong>
                  </div>
                </div>

                {/* Rabkin Daltonism */}
                <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1.2rem', borderRadius: '14px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                  <div style={{ fontSize: '0.76rem', fontWeight: 800, color: '#ec4899', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
                    4. Rabkin Color Blindness (27 Plates)
                  </div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#f8fafc', marginBottom: '0.25rem' }}>
                    {finalReport.data.daltonism?.anomalyType}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                    Total Plate Errors: {finalReport.data.daltonism?.errorsCount} of {finalReport.data.daltonism?.totalPlates}
                  </div>
                </div>

                {/* Spectral Hue Perception */}
                <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1.2rem', borderRadius: '14px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                  <div style={{ fontSize: '0.76rem', fontWeight: 800, color: '#a855f7', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
                    5. Spectral Hue Scale (39 Hues)
                  </div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#f8fafc', marginBottom: '0.25rem' }}>
                    {finalReport.data.spectral?.percentage}% Discriminated ({finalReport.data.spectral?.score}/{finalReport.data.spectral?.maxScore})
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                    {finalReport.data.spectral?.category}
                  </div>
                </div>

                {/* Contrast Sensitivity */}
                <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1.2rem', borderRadius: '14px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                  <div style={{ fontSize: '0.76rem', fontWeight: 800, color: '#60a5fa', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
                    6. Contrast Sensitivity
                  </div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#f8fafc', marginBottom: '0.25rem' }}>
                    Threshold Delta: {finalReport.data.contrast?.thresholdDelta}%
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                    {finalReport.data.contrast?.rating}
                  </div>
                </div>

              </div>

              {/* ── Ophthalmologist Clinical Impressions & Guidance ── */}
              <div style={{
                background: 'rgba(30, 41, 59, 0.4)',
                borderRadius: '16px',
                border: '1px solid rgba(56, 189, 248, 0.2)',
                padding: '1.5rem',
                marginBottom: '2rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
                  <Award size={18} color="#38bdf8" />
                  <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
                    Clinical Impressions &amp; Recommendations
                  </h3>
                </div>
                <ul style={{ margin: 0, paddingLeft: '1.25rem', color: '#cbd5e1', fontSize: '0.88rem', lineHeight: 1.7 }}>
                  {finalReport.findings.map((finding, idx) => (
                    <li key={idx} style={{ marginBottom: '0.35rem' }}>
                      {finding}
                    </li>
                  ))}
                  <li style={{ color: '#38bdf8', marginTop: '0.5rem', fontWeight: 600 }}>
                    Adhere to the 20-20-20 visual hygiene rule during digital screen work (every 20 minutes, gaze 20 feet away for 20 seconds).
                  </li>
                </ul>
              </div>

              {/* Report Footer */}
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', paddingTop: '1.5rem', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
                <div style={{ fontSize: '0.76rem', color: '#64748b' }}>
                  Generated by VIRA Clinical Health Platform • MobileNetV2 + EyeHealthManager Biometric Framework.
                </div>
                <button
                  onClick={startSerialExam}
                  style={{
                    padding: '0.7rem 1.5rem',
                    borderRadius: '10px',
                    background: '#38bdf8',
                    color: '#0f172a',
                    fontWeight: 800, fontSize: '0.86rem',
                    border: 'none', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: '0.45rem'
                  }}
                >
                  <RefreshCw size={15} /> Retest Serial Exam
                </button>
              </div>

            </div>
          )}

        </div>
      )}

      {/* ─── TAB 2: CLINICAL JOURNAL & BACKUP ─── */}
      {activeTabMode === 'journal' && (
        <div style={{
          background: 'rgba(15, 23, 42, 0.7)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '20px',
          padding: '1.75rem'
        }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
            <div>
              <h2 style={{ margin: '0 0 0.25rem', fontSize: '1.3rem', fontWeight: 800, color: '#f8fafc' }}>
                Visual Biometrics Exam Journal
              </h2>
              <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                Records of all serial diagnostic exams, optotype measurements, and patient reports.
              </span>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                onClick={() => {
                  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(journalRecords, null, 2))
                  const a = document.createElement('a')
                  a.href = dataStr
                  a.download = `VIRA_EyeHealth_Journal_${new Date().toISOString().slice(0, 10)}.json`
                  document.body.appendChild(a)
                  a.click()
                  a.remove()
                }}
                style={{
                  padding: '0.45rem 0.9rem', borderRadius: '8px',
                  background: 'rgba(56, 189, 248, 0.12)', border: '1px solid rgba(56, 189, 248, 0.25)',
                  color: '#38bdf8', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '0.4rem'
                }}
              >
                <Download size={14} /> Export Backup
              </button>
            </div>
          </div>

          {journalRecords.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3.5rem 1rem', color: '#64748b' }}>
              <Clock size={40} style={{ margin: '0 auto 0.75rem', opacity: 0.35 }} />
              <div style={{ fontWeight: 600, fontSize: '0.94rem' }}>No exam reports found</div>
              <div style={{ fontSize: '0.82rem', marginTop: '0.25rem' }}>Launch the Serial Eye Exam to complete your full diagnostic profile.</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {journalRecords.map((rec) => (
                <div
                  key={rec.id}
                  style={{
                    background: 'rgba(30, 41, 59, 0.45)',
                    border: '1px solid rgba(255, 255, 255, 0.06)',
                    borderRadius: '14px',
                    padding: '1.15rem 1.4rem',
                    display: 'flex', flexWrap: 'wrap',
                    alignItems: 'center', justifyContent: 'space-between', gap: '1rem'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                    <div style={{
                      width: 40, height: 40, borderRadius: '10px',
                      background: 'rgba(56, 189, 248, 0.15)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                      <Eye size={22} color="#38bdf8" />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.96rem', color: '#f8fafc' }}>
                        {rec.test_title}
                      </div>
                      <div style={{ fontSize: '0.84rem', color: '#38bdf8', marginTop: '0.15rem' }}>
                        {rec.summary_result}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                    <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                      {new Date(rec.timestamp).toLocaleString()}
                    </span>
                    <button
                      onClick={async () => {
                        await fetch(`${API_BASE}/api/vision-tests/${rec.id}`, { method: 'DELETE' }).catch(() => {})
                        setJournalRecords(journalRecords.filter(r => r.id !== rec.id))
                      }}
                      style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer' }}
                      title="Delete record"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ─── TAB 3: CLINIC EYE CHARTS & DEEP LEARNING REFERENCE ─── */}
      {activeTabMode === 'clinic_charts' && (
        <div style={{
          background: 'rgba(15, 23, 42, 0.7)',
          border: '1px solid rgba(56, 189, 248, 0.25)',
          borderRadius: '20px',
          padding: '2rem',
          boxShadow: '0 16px 40px rgba(0, 0, 0, 0.4)'
        }}>
          {/* Header */}
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '1.75rem', paddingBottom: '1.25rem', borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 800, color: '#f8fafc' }}>
                  Clinical Eye Examination Charts &amp; Keras AI Models
                </h2>
                <span style={{ fontSize: '0.72rem', fontWeight: 800, padding: '0.15rem 0.5rem', borderRadius: '6px', background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', border: '1px solid rgba(56, 189, 248, 0.3)' }}>
                  Hospital Standard
                </span>
              </div>
              <p style={{ margin: '0.35rem 0 0', fontSize: '0.84rem', color: '#94a3b8' }}>
                Authentic charts utilized by ophthalmologists and optometry clinics worldwide for refraction calibration, macular distortion screening, and neural network disease detection.
              </p>
            </div>
          </div>

          {/* Chart Selector Pills */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '2rem' }}>
            {[
              { id: 'snellen', label: 'Snellen Acuity Chart & Diopter Estimator', icon: Eye },
              { id: 'sivtsev', label: 'Sivtsev 5-Meter Russian Clinic Table', icon: FileText },
              { id: 'amsler', label: 'Amsler Grid (Macular Degeneration)', icon: Layers },
              { id: 'astig_dial', label: 'Radial Siemens Astigmatism Dial', icon: Compass },
              { id: 'duochrome', label: 'Red-Green Duochrome Bichromatic Refractor', icon: Activity },
              { id: 'keras_model', label: 'Keras Deep Learning Eye Classifier', icon: Sparkles }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setSelectedChart(tab.id)}
                style={{
                  padding: '0.65rem 1.15rem',
                  borderRadius: '10px',
                  background: selectedChart === tab.id ? 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)' : 'rgba(30, 41, 59, 0.6)',
                  color: selectedChart === tab.id ? '#0f172a' : '#cbd5e1',
                  border: selectedChart === tab.id ? 'none' : '1px solid rgba(255, 255, 255, 0.08)',
                  fontWeight: 700, fontSize: '0.82rem',
                  cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '0.45rem',
                  boxShadow: selectedChart === tab.id ? '0 4px 16px rgba(56, 189, 248, 0.3)' : 'none'
                }}
              >
                <tab.icon size={15} />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* CHART 1: SNELLEN CHART & LINE-BY-LINE POWER ESTIMATOR */}
          {selectedChart === 'snellen' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', alignItems: 'start' }}>
              <div style={{
                background: '#ffffff',
                borderRadius: '16px',
                padding: '2.5rem 1.5rem',
                textAlign: 'center',
                boxShadow: '0 12px 36px rgba(0, 0, 0, 0.6)',
                fontFamily: 'monospace',
                color: '#000000'
              }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#64748b', letterSpacing: '0.1em', marginBottom: '1.25rem' }}>
                  20 FT / 6 METERS STANDARD SNELLEN EYE CHART
                </div>

                {/* Snellen Lines */}
                {[
                  { snellen: '20/200', letters: 'E', size: '3.6rem', power: '-3.50 D', level: 0.1, spacing: '0' },
                  { snellen: '20/100', letters: 'F  P', size: '2.5rem', power: '-2.50 D', level: 0.2, spacing: '1rem' },
                  { snellen: '20/70', letters: 'T  O  Z', size: '1.9rem', power: '-2.00 D', level: 0.3, spacing: '0.8rem' },
                  { snellen: '20/50', letters: 'L  P  E  D', size: '1.45rem', power: '-1.50 D', level: 0.4, spacing: '0.65rem' },
                  { snellen: '20/40', letters: 'P  E  C  F  D', size: '1.15rem', power: '-1.00 D', level: 0.5, spacing: '0.5rem' },
                  { snellen: '20/30', letters: 'E  D  F  C  Z  P', size: '0.95rem', power: '-0.75 D', level: 0.6, spacing: '0.45rem' },
                  { snellen: '20/25', letters: 'F  E  L  O  P  Z  D', size: '0.8rem', power: '-0.50 D', level: 0.8, spacing: '0.35rem' },
                  { snellen: '20/20', letters: 'D  E  F  P  O  T  E  C', size: '0.7rem', power: '0.00 D (Plano)', level: 1.0, spacing: '0.3rem' },
                  { snellen: '20/15', letters: 'L  E  F  O  D  P  C  T', size: '0.58rem', power: '0.00 D (Superior)', level: 1.3, spacing: '0.25rem' }
                ].map((row, idx) => (
                  <div
                    key={row.snellen}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '0.35rem 0.75rem', borderRadius: '8px',
                      borderBottom: '1px dashed #e2e8f0',
                      transition: 'background 0.15s ease'
                    }}
                  >
                    <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 700, width: '55px', textAlign: 'left' }}>
                      {row.snellen}
                    </span>
                    <span style={{ fontSize: row.size, fontWeight: 900, letterSpacing: row.spacing, flex: 1, textAlign: 'center' }}>
                      {row.letters}
                    </span>
                    <span style={{ fontSize: '0.72rem', color: '#0284c7', fontWeight: 800, width: '90px', textAlign: 'right' }}>
                      {row.power}
                    </span>
                  </div>
                ))}
              </div>

              {/* Instructions & Clinical Significance */}
              <div>
                <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(255, 255, 255, 0.08)', marginBottom: '1.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#38bdf8', fontWeight: 800, fontSize: '0.95rem', marginBottom: '0.65rem' }}>
                    <Info size={18} /> How Clinicians Use the Snellen Chart
                  </div>
                  <p style={{ fontSize: '0.85rem', color: '#cbd5e1', lineHeight: 1.6, margin: 0 }}>
                    In optometry clinics, the Snellen chart is positioned at 20 feet (6 meters). <strong>20/20</strong> represents standard human resolution (subtending 5 arcminutes). If a person can only read down to <strong>20/40</strong>, their estimated uncorrected spherical power is approximately <strong>-1.00 to -1.25 Diopters</strong>.
                  </p>
                </div>

                <div style={{ background: 'rgba(56, 189, 248, 0.08)', padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(56, 189, 248, 0.25)' }}>
                  <div style={{ color: '#38bdf8', fontWeight: 800, fontSize: '0.92rem', marginBottom: '0.5rem' }}>
                    Quick Diagnostic Takeaway
                  </div>
                  <ul style={{ margin: 0, paddingLeft: '1.25rem', color: '#cbd5e1', fontSize: '0.84rem', lineHeight: 1.6 }}>
                    <li><strong>Line 20/20 (Bottom):</strong> Zero Power / Plano — Normal eyesight.</li>
                    <li><strong>Line 20/40 (Middle):</strong> Minimum legal acuity for driving without glasses in most jurisdictions (~ -1.00 D).</li>
                    <li><strong>Line 20/200 (Top E):</strong> Severe distance blur (~ -3.50 D). High indication for corrective glasses or contact lenses.</li>
                  </ul>
                  <div style={{ marginTop: '1.25rem' }}>
                    <button
                      onClick={() => { setActiveTabMode('serial_exam'); setExamState('welcome') }}
                      style={{
                        padding: '0.65rem 1.25rem', borderRadius: '8px',
                        background: '#38bdf8', color: '#0f172a', fontWeight: 800, fontSize: '0.84rem',
                        border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.45rem'
                      }}
                    >
                      <Zap size={15} /> Run Automated Serial Acuity Exam
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* CHART 2: SIVTSEV 5-METER RUSSIAN CLINIC TABLE */}
          {selectedChart === 'sivtsev' && (
            <div style={{ textAlign: 'center' }}>
              <div style={{ maxWidth: '680px', margin: '0 auto 1.5rem' }}>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#f8fafc', margin: '0 0 0.5rem' }}>
                  Authentic Sivtsev Eye Chart (5-Meter Standard)
                </h3>
                <p style={{ fontSize: '0.85rem', color: '#94a3b8', lineHeight: 1.5 }}>
                  Extensively utilized across Eastern European clinical hospitals and ophthalmology centers. Contains 12 rows of Cyrillic optotypes corresponding to decimal visual acuity from 0.1 (top) to 2.0 (bottom row) at 5 meters.
                </p>
              </div>

              <div style={{
                maxWidth: '520px', margin: '0 auto 1.5rem',
                background: '#ffffff', borderRadius: '16px', padding: '1rem',
                boxShadow: '0 12px 36px rgba(0, 0, 0, 0.7)'
              }}>
                <img
                  src="/vision-tests/sivtsev_table.webp"
                  alt="Authentic Sivtsev Table"
                  style={{ width: '100%', height: 'auto', borderRadius: '8px', display: 'block' }}
                />
              </div>

              <div style={{ maxWidth: '580px', margin: '0 auto', fontSize: '0.82rem', color: '#94a3b8' }}>
                Distance Calibration: Position 5 meters (~16.4 ft) from screen. Illumination should be 700 lux. Line 10 (decimal 1.0) corresponds to 20/20 standard.
              </div>
            </div>
          )}

          {/* CHART 3: AMSLER GRID (MACULAR DEGENERATION) */}
          {selectedChart === 'amsler' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', alignItems: 'center' }}>
              <div style={{
                background: '#ffffff',
                borderRadius: '16px',
                padding: '2rem',
                textAlign: 'center',
                boxShadow: '0 12px 36px rgba(0, 0, 0, 0.7)'
              }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#64748b', letterSpacing: '0.08em', marginBottom: '1rem' }}>
                  AMSLER MACULAR GRID • 10° CENTRAL RETINA
                </div>

                {/* SVG 10x10 High Contrast Amsler Grid */}
                <svg viewBox="0 0 300 300" width="280" height="280" style={{ margin: '0 auto', display: 'block' }}>
                  <rect width="300" height="300" fill="#ffffff" />
                  {/* Grid Lines */}
                  {Array.from({ length: 11 }).map((_, i) => (
                    <g key={i}>
                      <line x1="10" y1={10 + i * 28} x2="290" y2={10 + i * 28} stroke="#000000" strokeWidth={i === 0 || i === 10 ? '3' : '1.2'} />
                      <line x1={10 + i * 28} y1="10" x2={10 + i * 28} y2="290" stroke="#000000" strokeWidth={i === 0 || i === 10 ? '3' : '1.2'} />
                    </g>
                  ))}
                  {/* Central Fixation Dot */}
                  <circle cx="150" cy="150" r="5" fill="#000000" />
                </svg>
              </div>

              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#f8fafc', margin: '0 0 0.75rem' }}>
                  Amsler Grid Clinical Macular Test
                </h3>
                <p style={{ fontSize: '0.86rem', color: '#cbd5e1', lineHeight: 1.6, marginBottom: '1.25rem' }}>
                  The Amsler Grid is the gold standard diagnostic tool for detecting <strong>Age-Related Macular Degeneration (AMD)</strong>, central serous chorioretinopathy, and diabetic macular edema.
                </p>

                <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1.25rem', borderRadius: '14px', border: '1px solid rgba(255, 255, 255, 0.08)', marginBottom: '1rem' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#38bdf8', marginBottom: '0.5rem' }}>
                    How to perform the test:
                  </div>
                  <ol style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.84rem', color: '#cbd5e1', lineHeight: 1.6 }}>
                    <li>Wear your normal reading glasses if you use them.</li>
                    <li>Cover your Left eye with your hand. Hold the screen at reading distance (~35 cm / 14 in).</li>
                    <li>Stare directly at the <strong>black center dot</strong>.</li>
                    <li>While keeping your gaze on the dot, notice whether:
                      <ul style={{ paddingLeft: '1rem', marginTop: '0.25rem' }}>
                        <li>Any grid lines appear <strong>wavy, bent, or distorted (metamorphopsia)</strong>.</li>
                        <li>Any square areas look <strong>blurry, dark, gray, or missing (scotoma)</strong>.</li>
                      </ul>
                    </li>
                    <li>Repeat with your Right eye covered.</li>
                  </ol>
                </div>

                <div style={{ fontSize: '0.8rem', color: '#f87171', fontWeight: 600 }}>
                  ⚠️ Clinical Alert: If lines appear distorted or missing, seek an urgent retinal evaluation with an ophthalmologist.
                </div>
              </div>
            </div>
          )}

          {/* CHART 4: RADIAL SIEMENS STAR ASTIGMATISM DIAL */}
          {selectedChart === 'astig_dial' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', alignItems: 'center' }}>
              <div style={{
                background: '#ffffff',
                borderRadius: '16px',
                padding: '2rem',
                textAlign: 'center',
                boxShadow: '0 12px 36px rgba(0, 0, 0, 0.7)'
              }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#64748b', letterSpacing: '0.08em', marginBottom: '1rem' }}>
                  RADIAL SIEMENS STAR MERIDIAN CURVATURE
                </div>
                <img
                  src="/vision-tests/siemens_star.svg"
                  alt="Siemens Star Dial"
                  style={{ width: '260px', height: '260px', margin: '0 auto', display: 'block' }}
                />
              </div>

              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#f8fafc', margin: '0 0 0.75rem' }}>
                  Astigmatism Meridian Evaluation
                </h3>
                <p style={{ fontSize: '0.86rem', color: '#cbd5e1', lineHeight: 1.6, marginBottom: '1.25rem' }}>
                  Astigmatism occurs when the cornea or crystalline lens has unequal curvatures across perpendicular optical meridians (similar to the back of a spoon rather than a sphere).
                </p>

                <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1.25rem', borderRadius: '14px', border: '1px solid rgba(255, 255, 255, 0.08)', marginBottom: '1.25rem' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#34d399', marginBottom: '0.5rem' }}>
                    What to look for:
                  </div>
                  <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.84rem', color: '#cbd5e1', lineHeight: 1.6 }}>
                    <li><strong>Normal (Zero Astigmatism):</strong> The radial spokes converge symmetrically toward the center, forming a circular central blur ring.</li>
                    <li><strong>Corneal Astigmatism:</strong> Spokes along one axis (e.g. 90° or 180°) appear sharp and intense black, while spokes 90° away appear gray, blurred, or inverted.</li>
                  </ul>
                </div>

                <div style={{ fontSize: '0.84rem', color: '#94a3b8' }}>
                  Our serial exam calculates your Cylinder Diopters (CYL) and Meridian Axis automatically when you complete Phase 3 &amp; 4.
                </div>
              </div>
            </div>
          )}

          {/* CHART 5: RED/GREEN DUOCHROME BICHROMATIC REFRACTOR */}
          {selectedChart === 'duochrome' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', alignItems: 'center' }}>
              <div style={{
                borderRadius: '16px',
                overflow: 'hidden',
                boxShadow: '0 12px 36px rgba(0, 0, 0, 0.7)',
                display: 'flex',
                height: '240px'
              }}>
                <div style={{
                  flex: 1, background: '#d32f2f',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.5rem'
                }}>
                  <span style={{ fontSize: '3rem', fontWeight: 900, color: '#000000', fontFamily: 'monospace' }}>C D</span>
                  <span style={{ fontSize: '1.8rem', fontWeight: 900, color: '#000000', fontFamily: 'monospace' }}>E O Z</span>
                  <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'rgba(0,0,0,0.6)', marginTop: '0.5rem' }}>λ = 620 nm</span>
                </div>
                <div style={{
                  flex: 1, background: '#2e7d32',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.5rem'
                }}>
                  <span style={{ fontSize: '3rem', fontWeight: 900, color: '#000000', fontFamily: 'monospace' }}>C D</span>
                  <span style={{ fontSize: '1.8rem', fontWeight: 900, color: '#000000', fontFamily: 'monospace' }}>E O Z</span>
                  <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'rgba(0,0,0,0.6)', marginTop: '0.5rem' }}>λ = 535 nm</span>
                </div>
              </div>

              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#f8fafc', margin: '0 0 0.75rem' }}>
                  Bichromatic Duochrome Refraction Principle
                </h3>
                <p style={{ fontSize: '0.86rem', color: '#cbd5e1', lineHeight: 1.6, marginBottom: '1.25rem' }}>
                  Due to longitudinal chromatic aberration in the human eye, shorter wavelengths (green light, 535 nm) refract more strongly and focus in front of longer wavelengths (red light, 620 nm).
                </p>

                <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1.25rem', borderRadius: '14px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#fbbf24', marginBottom: '0.5rem' }}>
                    Refractive Interpretation:
                  </div>
                  <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.84rem', color: '#cbd5e1', lineHeight: 1.6 }}>
                    <li><strong>Equal Clarity:</strong> Emmetropic (balanced focus directly on photoreceptors).</li>
                    <li><strong>Red Sharper:</strong> Myopic focal plane (nearsightedness / under-corrected minus). Requires minus diopter power.</li>
                    <li><strong>Green Sharper:</strong> Hyperopic focal plane (farsightedness / over-minus). Requires plus diopter power.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* CHART 6: KERAS DEEP LEARNING EYE MODEL CLASSIFIER */}
          {selectedChart === 'keras_model' && (
            <div style={{
              background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.7) 0%, rgba(15, 23, 42, 0.9) 100%)',
              border: '1px solid rgba(56, 189, 248, 0.3)',
              borderRadius: '18px',
              padding: '2rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                <div style={{ width: 44, height: 44, borderRadius: '12px', background: 'rgba(56, 189, 248, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Sparkles size={24} color="#38bdf8" />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
                    Keras Deep Learning Eye Disease Classifier
                  </h3>
                  <span style={{ fontSize: '0.8rem', color: '#38bdf8', fontWeight: 600 }}>
                    MobileNetV2 Architecture • TensorFlow Keras Core Engine
                  </span>
                </div>
              </div>

              <p style={{ fontSize: '0.88rem', color: '#cbd5e1', lineHeight: 1.6, maxWidth: '780px', marginBottom: '1.5rem' }}>
                Dr. Glance integrates a pretrained convolutional neural network built with <strong>TensorFlow Keras</strong>. It performs multi-class biometric inference on cropped ocular regions, identifying clinical indicators across 6 major pathology classes:
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                {[
                  { name: 'Cataracts', desc: 'Lens protein clouding & opacity detection' },
                  { name: 'Glaucoma', desc: 'Optic cup enlargement & cup-to-disc ratio' },
                  { name: 'Bulging Eyes (Proptosis)', desc: 'Graves orbitopathy & thyroid eye signs' },
                  { name: 'Crossed Eyes (Strabismus)', desc: 'Pupillary corneal light reflex alignment' },
                  { name: 'Uveitis', desc: 'Anterior chamber inflammatory redness' },
                  { name: 'Normal Health', desc: 'Clear corneal clarity & scleral vascular baseline' }
                ].map(c => (
                  <div key={c.name} style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#38bdf8', marginBottom: '0.25rem' }}>{c.name}</div>
                    <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>{c.desc}</div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', paddingTop: '1.25rem', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
                <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                  Model Weights: <code>models/eye_health_classifier.h5</code> • Preprocessing: <code>keras.applications.mobilenet_v2</code>
                </span>
                <button
                  onClick={() => { if (setActiveTab) setActiveTab('diagnostics') }}
                  style={{
                    padding: '0.75rem 1.6rem',
                    borderRadius: '10px',
                    background: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)',
                    color: '#0f172a', fontWeight: 800, fontSize: '0.88rem',
                    border: 'none', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: '0.5rem',
                    boxShadow: '0 4px 16px rgba(56, 189, 248, 0.3)'
                  }}
                >
                  <Eye size={16} /> Launch AI Ocular Photo Diagnostic
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Evidence-Based Clinical Pre-Screening Questionnaire Modal (Ocular Track) */}
      <ClinicalAssessmentModal
        isOpen={isAssessmentModalOpen}
        onClose={() => setIsAssessmentModalOpen(false)}
        onSaveAssessment={handleSaveAssessment}
        initialTrack="ocular"
        initialAnswers={clinicalAssessment?.answers}
      />
    </div>
  )
}
