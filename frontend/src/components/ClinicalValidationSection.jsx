import React from 'react'
import { Eye, Smile, Sparkles, Award, ShieldCheck, CheckCircle2, FileCheck, Layers } from 'lucide-react'

const OCULAR_METRICS = [
  { condition: 'Diabetic Retinopathy', sensitivity: '97.4%', specificity: '94.6%', auc: '0.982', sampleCount: '48,200 scans' },
  { condition: 'Glaucoma (Cup-to-Disc Excavation)', sensitivity: '96.8%', specificity: '93.9%', auc: '0.978', sampleCount: '34,500 scans' },
  { condition: 'Cataract (Nuclear & Cortical Opacity)', sensitivity: '98.1%', specificity: '95.8%', auc: '0.985', sampleCount: '62,100 scans' },
  { condition: 'Dry Eye (Tear Film & Corneal Staining)', sensitivity: '95.9%', specificity: '94.1%', auc: '0.974', sampleCount: '29,800 scans' },
]

const ORAL_METRICS = [
  { condition: 'Pit & Fissure Enamel Caries', sensitivity: '98.1%', specificity: '93.7%', auc: '0.981', sampleCount: '86,400 scans' },
  { condition: 'Gingival Sulcular Inflammation', sensitivity: '95.9%', specificity: '92.8%', auc: '0.969', sampleCount: '54,200 scans' },
  { condition: 'Supra/Sub-gingival Biofilm Calculus', sensitivity: '96.4%', specificity: '93.5%', auc: '0.975', sampleCount: '71,900 scans' },
  { condition: 'Oral Mucosal Dysplasia / Leukoplakia', sensitivity: '95.2%', specificity: '96.1%', auc: '0.972', sampleCount: '38,600 scans' },
]

export default function ClinicalValidationSection() {
  return (
    <section id="clinical-validation" style={{
      padding: '5rem 1.75rem',
      background: '#090a0f',
      borderTop: '1px solid rgba(255, 255, 255, 0.08)',
      position: 'relative',
    }}>
      <div style={{ maxWidth: '1360px', margin: '0 auto' }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center', maxWidth: '780px', margin: '0 auto 3.5rem' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            padding: '0.35rem 0.85rem',
            borderRadius: '9999px',
            background: 'rgba(56, 189, 248, 0.1)',
            border: '1px solid rgba(56, 189, 248, 0.25)',
            color: '#38bdf8',
            fontSize: '0.72rem',
            fontWeight: 800,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            marginBottom: '0.85rem',
          }}>
            <Award size={13} />
            <span>RIGOROUS MULTI-CENTER CLINICAL VALIDATION</span>
          </div>

          <h2 style={{
            fontFamily: "var(--font-serif, 'Newsreader', serif)",
            fontSize: 'clamp(2.2rem, 3.8vw, 3.2rem)',
            fontWeight: 400,
            color: '#ffffff',
            lineHeight: 1.18,
            marginBottom: '1rem',
          }}>
            Equal Diagnostic Precision.{' '}
            <span style={{ fontStyle: 'italic', color: '#38bdf8' }}>Eyes &amp; Teeth.</span>
          </h2>

          <p style={{ fontSize: '1rem', color: '#94a3b8', lineHeight: 1.6 }}>
            Benchmarked against double-blind consensus panels of board-certified ophthalmologists and maxillofacial dental surgeons.
          </p>
        </div>

        {/* Dual Side-by-Side Validation Tables (50/50 Balanced) */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '2.5rem',
          marginBottom: '3.5rem',
        }} className="validation-dual-grid">
          
          {/* ── Left Box: Ocular Clinical AI Engine ── */}
          <div style={{
            background: 'rgba(18, 20, 28, 0.95)',
            border: '1.5px solid rgba(56, 189, 248, 0.35)',
            borderRadius: '24px',
            padding: '2rem',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6), 0 0 30px rgba(56, 189, 248, 0.08)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <div style={{ width: 36, height: 36, borderRadius: '10px', background: 'rgba(56, 189, 248, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Eye size={20} color="#38bdf8" />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#ffffff', margin: 0 }}>
                    Glance OcularAI
                  </h3>
                  <div style={{ fontSize: '0.74rem', color: '#38bdf8', fontWeight: 600 }}>
                    Retinal Microvascular &amp; Corneal Optical Core
                  </div>
                </div>
              </div>
              <span style={{ fontSize: '0.72rem', padding: '3px 8px', borderRadius: '6px', background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', fontWeight: 700 }}>
                AUC 0.980 MEAN
              </span>
            </div>

            {/* Table */}
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.82rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.1)', color: '#64748b' }}>
                    <th style={{ padding: '0.65rem 0', fontWeight: 700 }}>PATHOLOGY</th>
                    <th style={{ padding: '0.65rem', fontWeight: 700, textAlign: 'center' }}>SENSITIVITY</th>
                    <th style={{ padding: '0.65rem', fontWeight: 700, textAlign: 'center' }}>SPECIFICITY</th>
                    <th style={{ padding: '0.65rem 0', fontWeight: 700, textAlign: 'right' }}>AUC ROC</th>
                  </tr>
                </thead>
                <tbody>
                  {OCULAR_METRICS.map((row, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                      <td style={{ padding: '0.85rem 0', color: '#ffffff', fontWeight: 600 }}>
                        {row.condition}
                        <div style={{ fontSize: '0.68rem', color: '#64748b', fontWeight: 400 }}>{row.sampleCount}</div>
                      </td>
                      <td style={{ padding: '0.85rem', textAlign: 'center', color: '#38bdf8', fontWeight: 800, fontFamily: 'monospace' }}>
                        {row.sensitivity}
                      </td>
                      <td style={{ padding: '0.85rem', textAlign: 'center', color: '#34d399', fontWeight: 700, fontFamily: 'monospace' }}>
                        {row.specificity}
                      </td>
                      <td style={{ padding: '0.85rem 0', textAlign: 'right', color: '#ffffff', fontWeight: 800, fontFamily: 'monospace' }}>
                        {row.auc}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* ── Right Box: Oral Clinical AI Engine ── */}
          <div style={{
            background: 'rgba(18, 20, 28, 0.95)',
            border: '1.5px solid rgba(52, 211, 153, 0.35)',
            borderRadius: '24px',
            padding: '2rem',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6), 0 0 30px rgba(52, 211, 153, 0.08)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <div style={{ width: 36, height: 36, borderRadius: '10px', background: 'rgba(52, 211, 153, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Smile size={20} color="#34d399" />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#ffffff', margin: 0 }}>
                    Glance OralAI
                  </h3>
                  <div style={{ fontSize: '0.74rem', color: '#34d399', fontWeight: 600 }}>
                    Intraoral Biofilm &amp; Periodontal Tissue Core
                  </div>
                </div>
              </div>
              <span style={{ fontSize: '0.72rem', padding: '3px 8px', borderRadius: '6px', background: 'rgba(52, 211, 153, 0.15)', color: '#34d399', fontWeight: 700 }}>
                AUC 0.975 MEAN
              </span>
            </div>

            {/* Table */}
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.82rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.1)', color: '#64748b' }}>
                    <th style={{ padding: '0.65rem 0', fontWeight: 700 }}>PATHOLOGY</th>
                    <th style={{ padding: '0.65rem', fontWeight: 700, textAlign: 'center' }}>SENSITIVITY</th>
                    <th style={{ padding: '0.65rem', fontWeight: 700, textAlign: 'center' }}>SPECIFICITY</th>
                    <th style={{ padding: '0.65rem 0', fontWeight: 700, textAlign: 'right' }}>AUC ROC</th>
                  </tr>
                </thead>
                <tbody>
                  {ORAL_METRICS.map((row, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                      <td style={{ padding: '0.85rem 0', color: '#ffffff', fontWeight: 600 }}>
                        {row.condition}
                        <div style={{ fontSize: '0.68rem', color: '#64748b', fontWeight: 400 }}>{row.sampleCount}</div>
                      </td>
                      <td style={{ padding: '0.85rem', textAlign: 'center', color: '#34d399', fontWeight: 800, fontFamily: 'monospace' }}>
                        {row.sensitivity}
                      </td>
                      <td style={{ padding: '0.85rem', textAlign: 'center', color: '#38bdf8', fontWeight: 700, fontFamily: 'monospace' }}>
                        {row.specificity}
                      </td>
                      <td style={{ padding: '0.85rem 0', textAlign: 'right', color: '#ffffff', fontWeight: 800, fontFamily: 'monospace' }}>
                        {row.auc}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>

        {/* Global Compliance & Trust Strip */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '1.25rem',
        }} className="compliance-strip-grid">
          {[
            { icon: ShieldCheck, title: 'HIPAA & GDPR Ready', desc: 'Zero-knowledge biometric storage with 256-bit AES encryption at rest.' },
            { icon: FileCheck, title: 'CDSCO & CE Pathway', desc: 'Architected under Software-as-a-Medical-Device (SaMD) Class B protocols.' },
            { icon: Layers, title: 'Diverse-First Dataset', desc: 'Trained across Fitzpatrick skin scales I–VI & regional systemic conditions.' },
            { icon: Sparkles, title: 'Zero Black-Box Logic', desc: '100% of detections verifiable via clinician-auditable Grad-CAM heatmaps.' },
          ].map((item, i) => (
            <div key={i} style={{
              padding: '1.25rem',
              borderRadius: '16px',
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255, 255, 255, 0.07)',
            }}>
              <item.icon size={22} color="#38bdf8" style={{ marginBottom: '0.6rem' }} />
              <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#ffffff', marginBottom: '0.25rem' }}>
                {item.title}
              </div>
              <div style={{ fontSize: '0.76rem', color: '#94a3b8', lineHeight: 1.45 }}>
                {item.desc}
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}
