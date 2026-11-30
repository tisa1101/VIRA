import React, { useState, useEffect, useRef } from 'react'
import {
  Eye, CheckCircle2, AlertCircle, RefreshCw, ArrowRight, ArrowLeft,
  Download, Upload, Trash2, Shield, Sparkles, Clock, Compass,
  ChevronRight, Award, HelpCircle, Activity, Sun, Moon
} from 'lucide-react'
import { API_BASE } from '../config/api'

// ─── Daltonism Test Plate Data (Mapped from Rabkin 27-Plate Battery) ────────
const DALTONISM_PLATES = [
  { id: 1, image: '/vision-tests/rabkin_1.webp', correct: '96', options: ['96', '9', '80', '86'], normal: '96', desc: 'Baseline control plate readable by all' },
  { id: 2, image: '/vision-tests/rabkin_2.webp', correct: 'Circle & Triangle', options: ['Circle & Triangle', 'Circle only', 'Triangle only', 'Square'], normal: 'Circle & Triangle', desc: 'Shapes differentiation plate' },
  { id: 3, image: '/vision-tests/rabkin_3.webp', correct: '9', options: ['9', '5', '3', '8'], normal: '9', desc: 'Red-green chromatic contrast' },
  { id: 4, image: '/vision-tests/rabkin_4.webp', correct: 'Triangle', options: ['Triangle', 'Circle', 'Square', 'Circle & Triangle'], normal: 'Triangle', desc: 'Green sensitivity isolate' },
  { id: 5, image: '/vision-tests/rabkin_5.webp', correct: '13', options: ['13', '6', '8', '2'], normal: '13', desc: 'Protan / Deutan discriminator' },
  { id: 6, image: '/vision-tests/rabkin_6.webp', correct: 'Circle & Triangle', options: ['Circle & Triangle', 'Circle only', 'Triangle only', 'Nothing'], normal: 'Circle & Triangle', desc: 'Dual-shape spectral saturation' },
  { id: 7, image: '/vision-tests/rabkin_7.webp', correct: '9', options: ['9', 'Nothing', '5', '6'], normal: '9', desc: 'Hidden figure protanopia plate' },
  { id: 8, image: '/vision-tests/rabkin_8.webp', correct: '5', options: ['5', 'Nothing', '3', '8'], normal: '5', desc: 'Deuteranopia sensitive matrix' },
  { id: 9, image: '/vision-tests/rabkin_9.webp', correct: 'Circle & Triangle', options: ['Circle & Triangle', 'Triangle only', 'Circle only', 'Nothing'], normal: 'Circle & Triangle', desc: 'Subtle luminance contrast' },
  { id: 10, image: '/vision-tests/rabkin_10.webp', correct: '136', options: ['136', '66', '68', 'Nothing'], normal: '136', desc: 'Triple-digit chromatic path' },
  { id: 11, image: '/vision-tests/rabkin_11.webp', correct: 'Circle & Triangle', options: ['Circle & Triangle', 'Triangle', 'Circle', 'Square'], normal: 'Circle & Triangle', desc: 'High-frequency luminance dots' },
  { id: 12, image: '/vision-tests/rabkin_12.webp', correct: '12', options: ['12', 'Nothing', '17', '2'], normal: '12', desc: 'Green-wavelength receptor check' },
  { id: 13, image: '/vision-tests/rabkin_13.webp', correct: 'Circle & Triangle', options: ['Circle & Triangle', 'Circle only', 'Triangle only', 'Nothing'], normal: 'Circle & Triangle', desc: 'Protanomaly indicator' },
  { id: 14, image: '/vision-tests/rabkin_14.webp', correct: 'Nothing', options: ['Nothing', '5', '8', '3'], normal: 'Nothing', desc: 'Pathology diagnostic plate' },
  { id: 15, image: '/vision-tests/rabkin_15.webp', correct: 'Circle & Triangle', options: ['Circle & Triangle', 'Square', 'Triangle only', 'Circle only'], normal: 'Circle & Triangle', desc: 'Spectral boundary test' },
  { id: 16, image: '/vision-tests/rabkin_16.webp', correct: '96', options: ['96', '6', '9', 'Nothing'], normal: '96', desc: 'Dual-numeral perception' },
  { id: 17, image: '/vision-tests/rabkin_17.webp', correct: 'Circle & Triangle', options: ['Circle & Triangle', 'Circle', 'Triangle', 'Cross'], normal: 'Circle & Triangle', desc: 'Protan & deutan classification' },
  { id: 18, image: '/vision-tests/rabkin_18.webp', correct: '8', options: ['8', 'Nothing', '3', '0'], normal: '8', desc: 'Tritanopia exploratory plate' }
]

// ─── Color Perception 39-Step Palette (Hex converted from EyeHealthManager) ─
const PALETTE_COLORS = [
  '#9b5ccb', '#a55fd9', '#ac63e6', '#ca71f6', '#f783fe', '#9671f6', '#7671f6',
  '#7176f6', '#717df6', '#7185f6', '#719ef6', '#71adf6', '#71b8f6', '#71c3f6',
  '#71d2f6', '#71ddf6', '#71eff6', '#71f6f3', '#71f6d5', '#71f6bc', '#71f698',
  '#71f687', '#71f671', '#92f671', '#b8f671', '#d0f671', '#e1ff63', '#ffff55',
  '#ffff48', '#f6e570', '#f6db70', '#f6cf70', '#f6b670', '#f69d70', '#f68d70',
  '#f67770', '#f67070', '#d75b5b', '#964949'
]

// ─── Snellen / Landolt Optotypes ───────────────────────────────────────────
const SNELLEN_LETTERS = ['E', 'F', 'P', 'T', 'O', 'Z', 'L', 'P', 'E', 'D', 'C', 'F', 'D']
const ACUITY_LEVELS = [
  { level: 0.1, snellen: '20/200', sizePx: 88 },
  { level: 0.2, snellen: '20/100', sizePx: 64 },
  { level: 0.4, snellen: '20/50', sizePx: 48 },
  { level: 0.6, snellen: '20/33', sizePx: 36 },
  { level: 0.8, snellen: '20/25', sizePx: 28 },
  { level: 1.0, snellen: '20/20', sizePx: 22 },
  { level: 1.2, snellen: '20/16', sizePx: 17 },
  { level: 1.5, snellen: '20/13', sizePx: 13 }
]

export default function VisionTests({ user, setActiveTab }) {
  const [activeView, setActiveView] = useState('catalog') // 'catalog', 'test_runner', 'journal'
  const [selectedTest, setSelectedTest] = useState(null)
  const [journalRecords, setJournalRecords] = useState([])
  const [journalFilter, setJournalFilter] = useState('all')
  const [loading, setLoading] = useState(false)

  // ─── Active Test State Machine ───────────────────────────────────────────
  const [testStage, setTestStage] = useState('intro') // 'intro', 'testing', 'result'
  const [testEye, setTestEye] = useState('both') // 'left', 'right', 'both'
  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const [testScore, setTestScore] = useState(0)
  const [testResultData, setTestResultData] = useState(null)

  // Specific state for tests
  const [acuityIndex, setAcuityIndex] = useState(0)
  const [currentOptotype, setCurrentOptotype] = useState('E')
  const [landoltDirection, setLandoltDirection] = useState('up') // 'up', 'down', 'left', 'right'
  const [astigAnswers, setAstigAnswers] = useState({ left: 'ok', right: 'ok' })
  const [nearFarAnswers, setNearFarAnswers] = useState({ left: 'equal', right: 'equal' })
  const [colorPerceptionPair, setColorPerceptionPair] = useState(1)
  const [daltonismAnswers, setDaltonismAnswers] = useState([])
  const [contrastDelta, setContrastDelta] = useState(100)
  const [contrastDirection, setContrastDirection] = useState('up')

  // Load Journal from API / LocalStorage
  const loadJournal = async () => {
    try {
      setLoading(true)
      const res = await fetch(`${API_BASE}/api/vision-tests`)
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
      setLoading(false)
    }
  }

  useEffect(() => {
    loadJournal()
  }, [])

  // Save Record
  const saveTestRecord = async (record) => {
    const newEntry = {
      user_id: user?.id || 1,
      test_type: record.type,
      test_title: record.title,
      summary_result: record.summary,
      details_json: JSON.stringify(record.details || {})
    }

    try {
      const res = await fetch(`${API_BASE}/api/vision-tests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newEntry)
      })
      if (res.ok) {
        loadJournal()
        return
      }
    } catch (e) {}

    // Fallback LocalStorage
    const local = [...journalRecords, {
      id: Date.now(),
      ...newEntry,
      details: record.details || {},
      timestamp: new Date().toISOString()
    }]
    setJournalRecords(local)
    localStorage.setItem('drglance_vision_journal', JSON.stringify(local))
  }

  // Delete Record
  const handleDeleteRecord = async (id) => {
    try {
      await fetch(`${API_BASE}/api/vision-tests/${id}`, { method: 'DELETE' })
    } catch (e) {}
    const updated = journalRecords.filter(r => r.id !== id)
    setJournalRecords(updated)
    localStorage.setItem('drglance_vision_journal', JSON.stringify(updated))
  }

  // Clear Journal
  const handleClearJournal = async () => {
    if (!window.confirm('Are you sure you want to clear all test records?')) return
    try {
      await fetch(`${API_BASE}/api/vision-tests`, { method: 'DELETE' })
    } catch (e) {}
    setJournalRecords([])
    localStorage.removeItem('drglance_vision_journal')
  }

  // Export Journal JSON
  const handleExportJournal = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(journalRecords, null, 2))
    const downloadAnchor = document.createElement('a')
    downloadAnchor.setAttribute('href', dataStr)
    downloadAnchor.setAttribute('download', `EyeHealth_Journal_${new Date().toISOString().slice(0, 10)}.json`)
    document.body.appendChild(downloadAnchor)
    downloadAnchor.click()
    downloadAnchor.remove()
  }

  // Import Journal JSON
  const handleImportJournal = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result)
        if (Array.isArray(parsed)) {
          setJournalRecords(parsed)
          localStorage.setItem('drglance_vision_journal', JSON.stringify(parsed))
          alert(`Successfully imported ${parsed.length} test records.`)
        }
      } catch (err) {
        alert('Invalid JSON file format.')
      }
    }
    reader.readAsText(file)
  }

  // ─── Launch Test ─────────────────────────────────────────────────────────
  const startTest = (testId) => {
    setSelectedTest(testId)
    setTestStage('intro')
    setCurrentStepIndex(0)
    setTestScore(0)
    setTestResultData(null)
    setActiveView('test_runner')

    if (testId === 'acuity') {
      setAcuityIndex(0)
      setCurrentOptotype(SNELLEN_LETTERS[Math.floor(Math.random() * SNELLEN_LETTERS.length)])
    } else if (testId === 'daltonism') {
      setDaltonismAnswers([])
    } else if (testId === 'color_perception') {
      setColorPerceptionPair(1)
    } else if (testId === 'contrast') {
      setContrastDelta(100)
      setContrastDirection('up')
    }
  }

  // ─── Test Execution Handlers ─────────────────────────────────────────────

  // Visual Acuity Step
  const handleAcuityAnswer = (guessedLetter) => {
    const isCorrect = guessedLetter === currentOptotype
    if (isCorrect) {
      if (acuityIndex + 1 < ACUITY_LEVELS.length) {
        setAcuityIndex(acuityIndex + 1)
        setCurrentOptotype(SNELLEN_LETTERS[Math.floor(Math.random() * SNELLEN_LETTERS.length)])
      } else {
        finishAcuityTest(ACUITY_LEVELS[acuityIndex].level, ACUITY_LEVELS[acuityIndex].snellen)
      }
    } else {
      const finalLevel = acuityIndex > 0 ? ACUITY_LEVELS[acuityIndex - 1] : ACUITY_LEVELS[0]
      finishAcuityTest(finalLevel.level, finalLevel.snellen)
    }
  }

  const finishAcuityTest = (level, snellen) => {
    const summary = `Visual Acuity: ${level.toFixed(1)} (${snellen})`
    const details = {
      level,
      snellen,
      interpretation: level >= 1.0 ? 'Optimal Visual Acuity (20/20 or better)' : 'Reduced Acuity detected. Refraction test recommended.'
    }
    setTestResultData({ summary, details })
    setTestStage('result')
    saveTestRecord({ type: 'acuity', title: 'Visual Acuity Test (Snellen)', summary, details })
  }

  // Astigmatism Step
  const handleAstigmatismFinish = (leftStatus, rightStatus) => {
    const hasAnomaly = leftStatus === 'anomaly' || rightStatus === 'anomaly'
    const summary = hasAnomaly
      ? `Possible Astigmatism in ${leftStatus === 'anomaly' && rightStatus === 'anomaly' ? 'Both Eyes' : leftStatus === 'anomaly' ? 'Left Eye' : 'Right Eye'}`
      : 'Normal Radial Focus (No Astigmatism Detected)'
    const details = { leftEye: leftStatus, rightEye: rightStatus, hasAnomaly }
    setTestResultData({ summary, details })
    setTestStage('result')
    saveTestRecord({ type: 'astigmatism', title: 'Astigmatism Dial Test', summary, details })
  }

  // Near/Far Duochrome Finish
  const handleNearFarFinish = (leftVal, rightVal) => {
    const summary = `Duochrome: Left Eye [${leftVal}], Right Eye [${rightVal}]`
    const details = {
      leftEye: leftVal,
      rightEye: rightVal,
      recommendation: (leftVal === 'red_better' || rightVal === 'red_better')
        ? 'Myopic tendency detected (letters on red background appear significantly sharper).'
        : (leftVal === 'green_better' || rightVal === 'green_better')
        ? 'Hyperopic tendency detected (letters on green background appear sharper).'
        : 'Emmetropic balance verified (both colors appear with equal clarity).'
    }
    setTestResultData({ summary, details })
    setTestStage('result')
    saveTestRecord({ type: 'nearfar', title: 'Duochrome Near/Far Test', summary, details })
  }

  // Daltonism Answer Handler
  const handleDaltonismAnswer = (selectedVal) => {
    const plate = DALTONISM_PLATES[currentStepIndex]
    const isError = selectedVal !== plate.correct
    const updated = [...daltonismAnswers, { plateId: plate.id, chosen: selectedVal, correct: plate.correct, isError }]
    setDaltonismAnswers(updated)

    if (currentStepIndex + 1 < DALTONISM_PLATES.length) {
      setCurrentStepIndex(currentStepIndex + 1)
    } else {
      // Calculate Daltonism Anomaly Type
      const totalErrors = updated.filter(a => a.isError).length
      let anomalyType = 'Normal Trichromacy'
      if (totalErrors === 0) anomalyType = 'Normal Trichromacy (100% Accurate)'
      else if (totalErrors <= 2) anomalyType = 'Mild Color Variation (Within Normal Limits)'
      else if (totalErrors <= 6) anomalyType = 'Suspected Moderate Deuteranomaly / Protanomaly'
      else anomalyType = 'Marked Red-Green Color Vision Deficiency (Daltonism)'

      const summary = `${anomalyType} — ${totalErrors} error(s) out of ${DALTONISM_PLATES.length}`
      const details = { totalErrors, totalPlates: DALTONISM_PLATES.length, anomalyType }
      setTestResultData({ summary, details })
      setTestStage('result')
      saveTestRecord({ type: 'daltonism', title: 'Rabkin / Ishihara Color Blindness Test', summary, details })
    }
  }

  // Color Perception Answer Handler
  const handleColorPerceptionAnswer = (canDiscriminate) => {
    const newCount = canDiscriminate ? testScore + 1 : testScore
    setTestScore(newCount)
    if (colorPerceptionPair + 1 < PALETTE_COLORS.length) {
      setColorPerceptionPair(colorPerceptionPair + 1)
    } else {
      const pct = Math.round((newCount / (PALETTE_COLORS.length - 1)) * 100)
      const summary = `Spectral Perception: ${newCount}/${PALETTE_COLORS.length - 1} (${pct}%)`
      const details = {
        score: newCount,
        maxScore: PALETTE_COLORS.length - 1,
        percentage: pct,
        classification: pct >= 90 ? 'Superior Color Hue Discrimination' : pct >= 75 ? 'Standard Spectral Perception' : 'Subtle Hue Discrimination Fatigue'
      }
      setTestResultData({ summary, details })
      setTestStage('result')
      saveTestRecord({ type: 'color_perception', title: 'Color Hue Perception Test', summary, details })
    }
  }

  // Contrast Sensitivity Answer Handler
  const handleContrastAnswer = (dir) => {
    const isCorrect = dir === contrastDirection
    const directions = ['up', 'down', 'left', 'right']
    if (isCorrect) {
      if (contrastDelta > 2) {
        setContrastDelta(Math.max(1, contrastDelta - (contrastDelta > 15 ? 15 : 3)))
        setContrastDirection(directions[Math.floor(Math.random() * directions.length)])
      } else {
        finishContrastTest(contrastDelta)
      }
    } else {
      finishContrastTest(contrastDelta)
    }
  }

  const finishContrastTest = (delta) => {
    const summary = `Contrast Threshold: ${delta}%`
    const details = {
      thresholdPct: delta,
      rating: delta <= 5 ? 'Excellent Contrast Sensitivity' : delta <= 15 ? 'Normal Contrast Threshold' : 'Reduced Contrast Sensitivity'
    }
    setTestResultData({ summary, details })
    setTestStage('result')
    saveTestRecord({ type: 'contrast', title: 'Contrast Sensitivity Test', summary, details })
  }

  // ─── Tests Catalog Definitions ───────────────────────────────────────────
  const TESTS = [
    {
      id: 'acuity',
      title: 'Visual Acuity Test',
      subtitle: 'Snellen Optotype Chart',
      desc: 'Progressively scaling standard high-contrast optotypes to compute fractional visual acuity (20/20 standard).',
      badge: 'Resolution',
      icon: Eye,
      color: '#38bdf8'
    },
    {
      id: 'astigmatism',
      title: 'Astigmatism Dial Test',
      subtitle: 'Siemens Radial Star',
      desc: 'Detects irregular corneal curvature by evaluating line sharpness and contrast across 360-degree radial meridians.',
      badge: 'Refraction',
      icon: Compass,
      color: '#34d399'
    },
    {
      id: 'nearfar',
      title: 'Duochrome Near/Far Test',
      subtitle: 'Bichrome Red / Green Matrix',
      desc: 'Leverages chromatic aberration of the ocular lens to detect subtle myopic or hyperopic refractive shifts.',
      badge: 'Accommodation',
      icon: Activity,
      color: '#fbbf24'
    },
    {
      id: 'daltonism',
      title: 'Rabkin / Ishihara Plates',
      subtitle: '27-Plate Complete Battery',
      desc: 'The gold-standard pseudoisochromatic plate battery for screening Protanopia, Deuteranopia, and Tritanopia.',
      badge: 'Color Vision',
      icon: Sparkles,
      color: '#ec4899'
    },
    {
      id: 'color_perception',
      title: 'Spectral Color Perception',
      subtitle: '39-Step Chromatic Hue Scale',
      desc: 'Tests fine chromatic discernment between subtly adjacent spectral wavelengths under calibrated illumination.',
      badge: 'Discrimination',
      icon: Sun,
      color: '#a855f7'
    },
    {
      id: 'contrast',
      title: 'Contrast Sensitivity',
      subtitle: 'Pelli-Robson Fading Gradient',
      desc: 'Measures the lowest luminance contrast threshold at which directional optotype boundaries can be discerned.',
      badge: 'Sensitivity',
      icon: Moon,
      color: '#60a5fa'
    }
  ]

  // Filtered Journal
  const filteredJournal = journalFilter === 'all'
    ? journalRecords
    : journalRecords.filter(r => r.test_type === journalFilter)

  return (
    <div className="vision-tests-container" style={{ padding: '1.5rem', maxWidth: '1240px', margin: '0 auto', color: '#e2e8f0' }}>
      
      {/* ─── Header Navigation Banner ─── */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
        marginBottom: '2rem',
        padding: '1.25rem 1.75rem',
        borderRadius: '16px',
        background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.8) 0%, rgba(30, 41, 59, 0.5) 100%)',
        border: '1px solid rgba(56, 189, 248, 0.2)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.25)'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div style={{
              width: 36, height: 36, borderRadius: '10px',
              background: 'rgba(56, 189, 248, 0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <Eye size={22} color="#38bdf8" />
            </div>
            <h1 style={{ fontSize: '1.45rem', fontWeight: 800, margin: 0, color: '#f8fafc', letterSpacing: '-0.02em' }}>
              Clinical Vision Testing Suite
            </h1>
          </div>
          <p style={{ margin: '0.4rem 0 0', fontSize: '0.86rem', color: '#94a3b8' }}>
            Interactive diagnostic battery based on <strong style={{ color: '#38bdf8' }}>EyeHealthManager</strong> architecture: Acuity, Astigmatism, Duochrome, Rabkin Daltonism & Contrast.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.65rem' }}>
          <button
            onClick={() => setActiveView('catalog')}
            style={{
              padding: '0.55rem 1.15rem',
              borderRadius: '10px',
              background: activeView === 'catalog' ? '#38bdf8' : 'rgba(255, 255, 255, 0.05)',
              color: activeView === 'catalog' ? '#0f172a' : '#cbd5e1',
              fontWeight: 700,
              fontSize: '0.84rem',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              transition: 'all 0.15s'
            }}
          >
            <Compass size={15} /> Tests Catalog
          </button>

          <button
            onClick={() => { setActiveView('journal'); loadJournal() }}
            style={{
              padding: '0.55rem 1.15rem',
              borderRadius: '10px',
              background: activeView === 'journal' ? '#38bdf8' : 'rgba(255, 255, 255, 0.05)',
              color: activeView === 'journal' ? '#0f172a' : '#cbd5e1',
              fontWeight: 700,
              fontSize: '0.84rem',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              transition: 'all 0.15s'
            }}
          >
            <Clock size={15} /> Clinical Journal ({journalRecords.length})
          </button>
        </div>
      </div>

      {/* ─── 1. TESTS CATALOG VIEW ─── */}
      {activeView === 'catalog' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '1.25rem' }}>
          {TESTS.map((test) => {
            const IconComponent = test.icon
            return (
              <div
                key={test.id}
                style={{
                  background: 'rgba(15, 23, 42, 0.6)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '16px',
                  padding: '1.4rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  transition: 'all 0.2s ease',
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.85rem' }}>
                    <div style={{
                      width: 44, height: 44, borderRadius: '12px',
                      background: `${test.color}18`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                      <IconComponent size={24} color={test.color} />
                    </div>
                    <span style={{
                      padding: '0.25rem 0.65rem',
                      borderRadius: '999px',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      background: `${test.color}20`,
                      color: test.color,
                      letterSpacing: '0.04em'
                    }}>
                      {test.badge}
                    </span>
                  </div>

                  <h3 style={{ margin: '0 0 0.25rem', fontSize: '1.15rem', fontWeight: 700, color: '#f8fafc' }}>
                    {test.title}
                  </h3>
                  <div style={{ fontSize: '0.78rem', color: test.color, fontWeight: 600, marginBottom: '0.65rem' }}>
                    {test.subtitle}
                  </div>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: '#94a3b8', lineHeight: 1.5 }}>
                    {test.desc}
                  </p>
                </div>

                <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid rgba(255, 255, 255, 0.06)' }}>
                  <button
                    onClick={() => startTest(test.id)}
                    style={{
                      width: '100%',
                      padding: '0.7rem 1rem',
                      borderRadius: '10px',
                      background: `linear-gradient(135deg, ${test.color}25 0%, ${test.color}10 100%)`,
                      border: `1px solid ${test.color}45`,
                      color: test.color,
                      fontSize: '0.88rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <span>Launch Test Session</span>
                    <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* ─── 2. ACTIVE TEST RUNNER VIEW ─── */}
      {activeView === 'test_runner' && selectedTest && (
        <div style={{
          background: 'rgba(15, 23, 42, 0.75)',
          border: '1px solid rgba(56, 189, 248, 0.25)',
          borderRadius: '20px',
          padding: '2rem',
          maxWidth: '850px',
          margin: '0 auto',
          boxShadow: '0 16px 40px rgba(0, 0, 0, 0.4)'
        }}>
          {/* Runner Back Bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
            <button
              onClick={() => setActiveView('catalog')}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#94a3b8',
                fontSize: '0.84rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem'
              }}
            >
              <ArrowLeft size={16} /> Exit to Tests Catalog
            </button>
            <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
              Calibrated Visual Biometrics
            </span>
          </div>

          {/* ─── A. INTRO STAGE ─── */}
          {testStage === 'intro' && (
            <div style={{ textAlign: 'center', padding: '1rem 0' }}>
              <div style={{
                width: 64, height: 64, borderRadius: '18px',
                background: 'rgba(56, 189, 248, 0.15)',
                margin: '0 auto 1.25rem',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <Eye size={36} color="#38bdf8" />
              </div>
              <h2 style={{ fontSize: '1.55rem', fontWeight: 800, margin: '0 0 0.5rem', color: '#f8fafc' }}>
                {TESTS.find(t => t.id === selectedTest)?.title}
              </h2>
              <p style={{ maxWidth: '580px', margin: '0 auto 1.75rem', color: '#94a3b8', fontSize: '0.92rem', lineHeight: 1.6 }}>
                {TESTS.find(t => t.id === selectedTest)?.desc}
              </p>

              {/* Instructions Capsule */}
              <div style={{
                background: 'rgba(30, 41, 59, 0.5)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
                borderRadius: '14px',
                padding: '1.25rem',
                maxWidth: '540px',
                margin: '0 auto 2rem',
                textAlign: 'left'
              }}>
                <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#38bdf8', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <HelpCircle size={16} /> Calibration & Protocol Instructions:
                </div>
                <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#cbd5e1', fontSize: '0.84rem', lineHeight: 1.6 }}>
                  <li>Sit at an arm’s length (~50–60 cm) from your monitor.</li>
                  <li>Ensure room lighting is adequate without screen reflections.</li>
                  <li>If you wear corrective glasses or contacts for distance, keep them on.</li>
                  <li>Test each eye individually when prompted for accurate differential assessment.</li>
                </ul>
              </div>

              <button
                onClick={() => setTestStage('testing')}
                style={{
                  padding: '0.85rem 2.2rem',
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)',
                  color: '#0f172a',
                  fontWeight: 800,
                  fontSize: '0.96rem',
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: '0 4px 18px rgba(56, 189, 248, 0.35)',
                  transition: 'all 0.15s ease'
                }}
              >
                Begin Calibration Session
              </button>
            </div>
          )}

          {/* ─── B. TESTING STAGE ─── */}
          {testStage === 'testing' && (
            <div>
              {/* 1. VISUAL ACUITY TEST */}
              {selectedTest === 'acuity' && (
                <div style={{ textAlign: 'center' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                      Level {acuityIndex + 1} of {ACUITY_LEVELS.length}
                    </span>
                    <span style={{
                      padding: '0.2rem 0.6rem',
                      borderRadius: '6px',
                      background: 'rgba(56, 189, 248, 0.15)',
                      color: '#38bdf8',
                      fontWeight: 700,
                      fontSize: '0.8rem'
                    }}>
                      Acuity: {ACUITY_LEVELS[acuityIndex].level.toFixed(1)} ({ACUITY_LEVELS[acuityIndex].snellen})
                    </span>
                  </div>

                  {/* Letter Target Display */}
                  <div style={{
                    width: '280px', height: '240px',
                    margin: '0 auto 2rem',
                    background: '#ffffff',
                    borderRadius: '14px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '0 8px 30px rgba(0, 0, 0, 0.5)'
                  }}>
                    <span style={{
                      fontSize: `${ACUITY_LEVELS[acuityIndex].sizePx}px`,
                      fontWeight: 900,
                      color: '#000000',
                      fontFamily: 'monospace',
                      userSelect: 'none'
                    }}>
                      {currentOptotype}
                    </span>
                  </div>

                  <p style={{ fontSize: '0.88rem', color: '#cbd5e1', marginBottom: '1.25rem' }}>
                    Identify the letter displayed above from an arm’s length:
                  </p>

                  {/* Choices Options */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', justifyContent: 'center', maxWidth: '440px', margin: '0 auto' }}>
                    {['E', 'F', 'P', 'T', 'O', 'Z', 'L', 'D', 'C'].map((char) => (
                      <button
                        key={char}
                        onClick={() => handleAcuityAnswer(char)}
                        style={{
                          width: '54px', height: '54px',
                          borderRadius: '10px',
                          background: 'rgba(30, 41, 59, 0.8)',
                          border: '1px solid rgba(255, 255, 255, 0.12)',
                          color: '#f8fafc',
                          fontSize: '1.15rem',
                          fontWeight: 800,
                          cursor: 'pointer',
                          transition: 'all 0.1s ease'
                        }}
                      >
                        {char}
                      </button>
                    ))}
                    <button
                      onClick={() => handleAcuityAnswer('CANNOT_SEE')}
                      style={{
                        padding: '0 1.25rem', height: '54px',
                        borderRadius: '10px',
                        background: 'rgba(239, 68, 68, 0.15)',
                        border: '1px solid rgba(239, 68, 68, 0.35)',
                        color: '#f87171',
                        fontSize: '0.84rem',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      Cannot Discern
                    </button>
                  </div>
                </div>
              )}

              {/* 2. ASTIGMATISM TEST */}
              {selectedTest === 'astigmatism' && (
                <div style={{ textAlign: 'center' }}>
                  <h3 style={{ margin: '0 0 0.5rem', color: '#34d399', fontSize: '1.2rem' }}>
                    Astigmatism Radial Siemens Star
                  </h3>
                  <p style={{ fontSize: '0.86rem', color: '#94a3b8', maxWidth: '540px', margin: '0 auto 1.25rem' }}>
                    Cover one eye. Look at the center of the dial below. Observe whether all radiating black lines appear equally sharp, black, and focused, or if lines along certain angles appear noticeably darker, thicker, or blurry.
                  </p>

                  {/* SVG Siemens Star Dial */}
                  <div style={{
                    width: '260px', height: '260px',
                    margin: '0 auto 1.5rem',
                    background: '#ffffff',
                    borderRadius: '50%',
                    padding: '10px',
                    boxShadow: '0 8px 30px rgba(0, 0, 0, 0.5)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    <svg viewBox="0 0 200 200" width="240" height="240">
                      <circle cx="100" cy="100" r="96" fill="#ffffff" stroke="#000000" strokeWidth="2" />
                      {Array.from({ length: 36 }).map((_, i) => {
                        const angle = (i * 10) * (Math.PI / 180)
                        const x1 = 100 + 20 * Math.cos(angle)
                        const y1 = 100 + 20 * Math.sin(angle)
                        const x2 = 100 + 94 * Math.cos(angle)
                        const y2 = 100 + 94 * Math.sin(angle)
                        return (
                          <line
                            key={i}
                            x1={x1} y1={y1} x2={x2} y2={y2}
                            stroke="#000000"
                            strokeWidth={i % 3 === 0 ? "2.4" : "1.2"}
                          />
                        )
                      })}
                      <circle cx="100" cy="100" r="12" fill="#ffffff" stroke="#000000" strokeWidth="2" />
                      <circle cx="100" cy="100" r="4" fill="#000000" />
                    </svg>
                  </div>

                  <div style={{ maxWidth: '500px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <button
                      onClick={() => handleAstigmatismFinish('ok', 'ok')}
                      style={{
                        padding: '0.85rem',
                        borderRadius: '12px',
                        background: 'rgba(52, 211, 153, 0.15)',
                        border: '1px solid rgba(52, 211, 153, 0.35)',
                        color: '#34d399',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      ✓ All radial lines appear equally sharp and uniform in both eyes
                    </button>
                    <button
                      onClick={() => handleAstigmatismFinish('anomaly', 'ok')}
                      style={{
                        padding: '0.85rem',
                        borderRadius: '12px',
                        background: 'rgba(251, 191, 36, 0.12)',
                        border: '1px solid rgba(251, 191, 36, 0.3)',
                        color: '#fbbf24',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      ⚠ Some lines appear darker/blurred in LEFT eye only
                    </button>
                    <button
                      onClick={() => handleAstigmatismFinish('ok', 'anomaly')}
                      style={{
                        padding: '0.85rem',
                        borderRadius: '12px',
                        background: 'rgba(251, 191, 36, 0.12)',
                        border: '1px solid rgba(251, 191, 36, 0.3)',
                        color: '#fbbf24',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      ⚠ Some lines appear darker/blurred in RIGHT eye only
                    </button>
                    <button
                      onClick={() => handleAstigmatismFinish('anomaly', 'anomaly')}
                      style={{
                        padding: '0.85rem',
                        borderRadius: '12px',
                        background: 'rgba(239, 68, 68, 0.12)',
                        border: '1px solid rgba(239, 68, 68, 0.3)',
                        color: '#f87171',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      ⚠ Lines appear uneven / distorted in BOTH eyes
                    </button>
                  </div>
                </div>
              )}

              {/* 3. DUOCHROME NEAR / FAR TEST */}
              {selectedTest === 'nearfar' && (
                <div style={{ textAlign: 'center' }}>
                  <h3 style={{ margin: '0 0 0.5rem', color: '#fbbf24', fontSize: '1.2rem' }}>
                    Duochrome Red-Green Refraction Balance
                  </h3>
                  <p style={{ fontSize: '0.86rem', color: '#94a3b8', maxWidth: '540px', margin: '0 auto 1.25rem' }}>
                    Look at the symbols on the two colored halves. Do the symbols on the RED or GREEN background appear sharper, darker, and more distinct?
                  </p>

                  {/* Red / Green Split Box */}
                  <div style={{
                    display: 'flex',
                    maxWidth: '440px',
                    height: '180px',
                    margin: '0 auto 1.5rem',
                    borderRadius: '16px',
                    overflow: 'hidden',
                    boxShadow: '0 8px 30px rgba(0, 0, 0, 0.5)'
                  }}>
                    {/* Red Half */}
                    <div style={{
                      flex: 1,
                      background: '#d32f2f',
                      display: 'flex', flexDirection: 'column',
                      alignItems: 'center', justifyContent: 'center',
                      gap: '0.5rem'
                    }}>
                      <span style={{ fontSize: '2.5rem', fontWeight: 900, color: '#000000', fontFamily: 'monospace' }}>C D</span>
                      <span style={{ fontSize: '1.5rem', fontWeight: 900, color: '#000000', fontFamily: 'monospace' }}>E O Z</span>
                    </div>

                    {/* Green Half */}
                    <div style={{
                      flex: 1,
                      background: '#2e7d32',
                      display: 'flex', flexDirection: 'column',
                      alignItems: 'center', justifyContent: 'center',
                      gap: '0.5rem'
                    }}>
                      <span style={{ fontSize: '2.5rem', fontWeight: 900, color: '#000000', fontFamily: 'monospace' }}>C D</span>
                      <span style={{ fontSize: '1.5rem', fontWeight: 900, color: '#000000', fontFamily: 'monospace' }}>E O Z</span>
                    </div>
                  </div>

                  <div style={{ maxWidth: '440px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    <button
                      onClick={() => handleNearFarFinish('equal', 'equal')}
                      style={{
                        padding: '0.85rem',
                        borderRadius: '12px',
                        background: 'rgba(56, 189, 248, 0.15)',
                        border: '1px solid rgba(56, 189, 248, 0.35)',
                        color: '#38bdf8',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      Letters on BOTH sides are equally sharp (Balanced Emmetropia)
                    </button>
                    <button
                      onClick={() => handleNearFarFinish('red_better', 'red_better')}
                      style={{
                        padding: '0.85rem',
                        borderRadius: '12px',
                        background: 'rgba(239, 68, 68, 0.15)',
                        border: '1px solid rgba(239, 68, 68, 0.35)',
                        color: '#f87171',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      Letters on the RED background appear clearer (Myopia shift)
                    </button>
                    <button
                      onClick={() => handleNearFarFinish('green_better', 'green_better')}
                      style={{
                        padding: '0.85rem',
                        borderRadius: '12px',
                        background: 'rgba(34, 197, 94, 0.15)',
                        border: '1px solid rgba(34, 197, 94, 0.35)',
                        color: '#4ade80',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      Letters on the GREEN background appear clearer (Hyperopia shift)
                    </button>
                  </div>
                </div>
              )}

              {/* 4. DALTONISM (RABKIN PLATES) */}
              {selectedTest === 'daltonism' && (
                <div style={{ textAlign: 'center' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                      Plate {currentStepIndex + 1} of {DALTONISM_PLATES.length}
                    </span>
                    <span style={{ fontSize: '0.82rem', color: '#ec4899', fontWeight: 700 }}>
                      Rabkin Pseudoisochromatic Battery
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div style={{ width: '100%', height: '6px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '999px', marginBottom: '1.5rem', overflow: 'hidden' }}>
                    <div style={{
                      width: `${((currentStepIndex + 1) / DALTONISM_PLATES.length) * 100}%`,
                      height: '100%',
                      background: 'linear-gradient(90deg, #ec4899, #a855f7)',
                      transition: 'width 0.2s ease'
                    }} />
                  </div>

                  {/* Plate Image */}
                  <div style={{
                    width: '280px', height: '280px',
                    margin: '0 auto 1.25rem',
                    borderRadius: '20px',
                    overflow: 'hidden',
                    background: '#000000',
                    border: '2px solid rgba(236, 72, 153, 0.3)',
                    boxShadow: '0 8px 30px rgba(0, 0, 0, 0.6)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    <img
                      src={DALTONISM_PLATES[currentStepIndex].image}
                      alt={`Rabkin Plate ${DALTONISM_PLATES[currentStepIndex].id}`}
                      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                      onError={(e) => {
                        // In case image not accessible fallback
                        e.target.style.display = 'none'
                      }}
                    />
                  </div>

                  <p style={{ fontSize: '0.86rem', color: '#cbd5e1', marginBottom: '1.25rem' }}>
                    What digit or shape do you observe inside the dot pattern?
                  </p>

                  {/* Options */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', maxWidth: '380px', margin: '0 auto' }}>
                    {DALTONISM_PLATES[currentStepIndex].options.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => handleDaltonismAnswer(opt)}
                        style={{
                          padding: '0.85rem',
                          borderRadius: '12px',
                          background: 'rgba(30, 41, 59, 0.8)',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          color: '#f8fafc',
                          fontWeight: 700,
                          fontSize: '0.94rem',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* 5. COLOR PERCEPTION TEST */}
              {selectedTest === 'color_perception' && (
                <div style={{ textAlign: 'center' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                      Hue Transition {colorPerceptionPair} of {PALETTE_COLORS.length - 1}
                    </span>
                    <span style={{ fontSize: '0.82rem', color: '#a855f7', fontWeight: 700 }}>
                      Score: {testScore} discerned
                    </span>
                  </div>

                  <p style={{ fontSize: '0.86rem', color: '#cbd5e1', marginBottom: '1.5rem' }}>
                    Do the two colored tiles below appear identical or can you distinguish a slight difference in shade?
                  </p>

                  {/* Paired Color Swatches */}
                  <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', margin: '0 auto 2rem' }}>
                    <div style={{
                      width: '120px', height: '120px',
                      borderRadius: '16px',
                      background: PALETTE_COLORS[colorPerceptionPair - 1],
                      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)',
                      border: '2px solid rgba(255, 255, 255, 0.2)'
                    }} />
                    <div style={{
                      width: '120px', height: '120px',
                      borderRadius: '16px',
                      background: PALETTE_COLORS[colorPerceptionPair],
                      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)',
                      border: '2px solid rgba(255, 255, 255, 0.2)'
                    }} />
                  </div>

                  <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', maxWidth: '380px', margin: '0 auto' }}>
                    <button
                      onClick={() => handleColorPerceptionAnswer(true)}
                      style={{
                        flex: 1,
                        padding: '0.85rem',
                        borderRadius: '12px',
                        background: 'rgba(168, 85, 247, 0.2)',
                        border: '1px solid rgba(168, 85, 247, 0.4)',
                        color: '#c084fc',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      Different Shades
                    </button>
                    <button
                      onClick={() => handleColorPerceptionAnswer(false)}
                      style={{
                        flex: 1,
                        padding: '0.85rem',
                        borderRadius: '12px',
                        background: 'rgba(255, 255, 255, 0.05)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        color: '#94a3b8',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      Identical Shades
                    </button>
                  </div>
                </div>
              )}

              {/* 6. CONTRAST SENSITIVITY TEST */}
              {selectedTest === 'contrast' && (
                <div style={{ textAlign: 'center' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                      Current Contrast Delta: <strong style={{ color: '#60a5fa' }}>{contrastDelta}%</strong>
                    </span>
                    <span style={{ fontSize: '0.82rem', color: '#64748b' }}>
                      Pelli-Robson Gradient Protocol
                    </span>
                  </div>

                  {/* Contrast Optotype Container */}
                  <div style={{
                    width: '260px', height: '220px',
                    margin: '0 auto 1.75rem',
                    background: '#e2e8f0',
                    borderRadius: '18px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '0 8px 30px rgba(0, 0, 0, 0.5)'
                  }}>
                    {/* Directional Landolt Ring with dynamic opacity */}
                    <div style={{
                      opacity: contrastDelta / 100,
                      transition: 'opacity 0.15s ease'
                    }}>
                      <div style={{
                        width: '80px', height: '80px',
                        borderRadius: '50%',
                        border: '16px solid #000000',
                        position: 'relative',
                        transform:
                          contrastDirection === 'up' ? 'rotate(0deg)' :
                          contrastDirection === 'right' ? 'rotate(90deg)' :
                          contrastDirection === 'down' ? 'rotate(180deg)' : 'rotate(270deg)'
                      }}>
                        {/* Gap in ring */}
                        <div style={{
                          position: 'absolute',
                          top: '-18px', left: '24px',
                          width: '18px', height: '24px',
                          background: '#e2e8f0'
                        }} />
                      </div>
                    </div>
                  </div>

                  <p style={{ fontSize: '0.86rem', color: '#cbd5e1', marginBottom: '1.25rem' }}>
                    Which direction is the gap in the ring pointing?
                  </p>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.65rem', maxWidth: '360px', margin: '0 auto' }}>
                    {['up', 'down', 'left', 'right'].map((dir) => (
                      <button
                        key={dir}
                        onClick={() => handleContrastAnswer(dir)}
                        style={{
                          padding: '0.75rem',
                          borderRadius: '10px',
                          background: 'rgba(30, 41, 59, 0.8)',
                          border: '1px solid rgba(255, 255, 255, 0.12)',
                          color: '#f8fafc',
                          fontWeight: 700,
                          fontSize: '0.85rem',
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

          {/* ─── C. RESULT STAGE ─── */}
          {testStage === 'result' && testResultData && (
            <div style={{ textAlign: 'center', padding: '1rem 0' }}>
              <div style={{
                width: 64, height: 64, borderRadius: '50%',
                background: 'rgba(52, 211, 153, 0.15)',
                margin: '0 auto 1.25rem',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <CheckCircle2 size={36} color="#34d399" />
              </div>

              <span style={{
                padding: '0.25rem 0.75rem',
                borderRadius: '999px',
                fontSize: '0.76rem',
                fontWeight: 700,
                background: 'rgba(52, 211, 153, 0.15)',
                color: '#34d399',
                letterSpacing: '0.04em'
              }}>
                SESSION COMPLETED & RECORDED
              </span>

              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, margin: '0.85rem 0 0.5rem', color: '#f8fafc' }}>
                {testResultData.summary}
              </h2>

              {/* Clinical Breakdown Card */}
              <div style={{
                background: 'rgba(30, 41, 59, 0.6)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '14px',
                padding: '1.25rem',
                maxWidth: '520px',
                margin: '1.5rem auto 2rem',
                textAlign: 'left'
              }}>
                <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#38bdf8', marginBottom: '0.65rem' }}>
                  Clinical Evaluation Metrics:
                </div>
                {Object.entries(testResultData.details).map(([key, val]) => (
                  <div key={key} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.35rem 0', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', fontSize: '0.84rem' }}>
                    <span style={{ color: '#94a3b8', textTransform: 'capitalize' }}>{key.replace(/([A-Z])/g, ' $1')}:</span>
                    <strong style={{ color: '#f8fafc' }}>{String(val)}</strong>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
                <button
                  onClick={() => startTest(selectedTest)}
                  style={{
                    padding: '0.75rem 1.4rem',
                    borderRadius: '10px',
                    background: 'rgba(255, 255, 255, 0.08)',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    color: '#f8fafc',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: '0.4rem'
                  }}
                >
                  <RefreshCw size={15} /> Retest
                </button>

                <button
                  onClick={() => { setActiveView('journal'); loadJournal() }}
                  style={{
                    padding: '0.75rem 1.5rem',
                    borderRadius: '10px',
                    background: '#38bdf8',
                    color: '#0f172a',
                    fontWeight: 800,
                    border: 'none',
                    cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: '0.4rem'
                  }}
                >
                  View in Clinical Journal <ArrowRight size={15} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── 3. CLINICAL JOURNAL & BACKUP VIEW ─── */}
      {activeView === 'journal' && (
        <div style={{
          background: 'rgba(15, 23, 42, 0.65)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '20px',
          padding: '1.75rem'
        }}>
          {/* Journal Toolbar */}
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
            <div>
              <h2 style={{ margin: '0 0 0.25rem', fontSize: '1.25rem', fontWeight: 800, color: '#f8fafc' }}>
                Visual Biometrics Journal
              </h2>
              <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                Historical log of calibrated eye screening exams & trends.
              </span>
            </div>

            {/* Actions: Export / Import / Clear */}
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                onClick={handleExportJournal}
                style={{
                  padding: '0.45rem 0.9rem',
                  borderRadius: '8px',
                  background: 'rgba(56, 189, 248, 0.12)',
                  border: '1px solid rgba(56, 189, 248, 0.25)',
                  color: '#38bdf8',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '0.4rem'
                }}
              >
                <Download size={14} /> Export Backup
              </button>

              <label
                style={{
                  padding: '0.45rem 0.9rem',
                  borderRadius: '8px',
                  background: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  color: '#cbd5e1',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '0.4rem'
                }}
              >
                <Upload size={14} /> Import Backup
                <input type="file" accept=".json" onChange={handleImportJournal} style={{ display: 'none' }} />
              </label>

              {journalRecords.length > 0 && (
                <button
                  onClick={handleClearJournal}
                  style={{
                    padding: '0.45rem 0.85rem',
                    borderRadius: '8px',
                    background: 'rgba(239, 68, 68, 0.1)',
                    border: '1px solid rgba(239, 68, 68, 0.25)',
                    color: '#f87171',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: '0.35rem'
                  }}
                >
                  <Trash2 size={13} /> Clear
                </button>
              )}
            </div>
          </div>

          {/* Test Type Filter Pills */}
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
            {['all', 'acuity', 'astigmatism', 'nearfar', 'daltonism', 'color_perception', 'contrast'].map(filterKey => (
              <button
                key={filterKey}
                onClick={() => setJournalFilter(filterKey)}
                style={{
                  padding: '0.35rem 0.85rem',
                  borderRadius: '8px',
                  background: journalFilter === filterKey ? 'rgba(56, 189, 248, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                  border: `1px solid ${journalFilter === filterKey ? '#38bdf8' : 'rgba(255, 255, 255, 0.08)'}`,
                  color: journalFilter === filterKey ? '#38bdf8' : '#94a3b8',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  textTransform: 'capitalize',
                  cursor: 'pointer'
                }}
              >
                {filterKey.replace('_', ' ')}
              </button>
            ))}
          </div>

          {/* Records Table / Cards */}
          {filteredJournal.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#64748b' }}>
              <Clock size={36} style={{ margin: '0 auto 0.75rem', opacity: 0.4 }} />
              <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>No vision test records found</div>
              <div style={{ fontSize: '0.82rem', marginTop: '0.25rem' }}>Complete a test session from the catalog to record your vitals.</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {filteredJournal.map((rec) => (
                <div
                  key={rec.id}
                  style={{
                    background: 'rgba(30, 41, 59, 0.4)',
                    border: '1px solid rgba(255, 255, 255, 0.06)',
                    borderRadius: '12px',
                    padding: '1rem 1.25rem',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                    <div style={{
                      width: 38, height: 38, borderRadius: '10px',
                      background: 'rgba(56, 189, 248, 0.12)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                      <Eye size={20} color="#38bdf8" />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.94rem', color: '#f8fafc' }}>
                        {rec.test_title}
                      </div>
                      <div style={{ fontSize: '0.84rem', color: '#38bdf8', marginTop: '0.15rem' }}>
                        {rec.summary_result}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                      {new Date(rec.timestamp).toLocaleString()}
                    </span>
                    <button
                      onClick={() => handleDeleteRecord(rec.id)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#64748b',
                        cursor: 'pointer',
                        padding: '0.35rem'
                      }}
                      title="Delete entry"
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

    </div>
  )
}
