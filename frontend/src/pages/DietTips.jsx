import React, { useState, useEffect } from 'react'
import {
  Apple, Sun, Info, Heart, ChevronRight, Activity, Zap, BookOpen,
  Video, Mic, Image as ImageIcon, Sparkles, X, Clock, ExternalLink,
  CheckCircle2, ArrowRight, ShieldCheck, Flame
} from 'lucide-react'
import { API_BASE } from '../config/api'

// ─── scanO care Learning Hub Clinical Content ─────────────────────────────────
const LEARNING_ARTICLES = [
  {
    id: 'enamel-truth',
    category: 'Stains & Demineralization',
    tab: 'articles',
    title: 'Teeth Enamel vs Cavities: Unveiling the Truth',
    readTime: '3 min read',
    image: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&q=80&w=500',
    tags: ['Enamel Health', 'Nano-HA', 'Cavities'],
    summary: 'Does acid permanently destroy enamel or can remineralization reverse early micro-lesions? Discover the critical pH 5.5 threshold and how saliva saves teeth.',
    content: `
### The Demineralization vs Remineralization Equilibrium
Enamel is the hardest tissue in the human body, composed of 96% inorganic hydroxyapatite crystals. However, it is not invincible. Whenever you consume carbohydrates or acidic foods, oral biofilm bacteria (*Streptococcus mutans*) ferment sugars into lactic acid.

When the oral pH drops below the **critical threshold of 5.5**, calcium and phosphate ions begin dissolving out of the enamel prism matrix—a process known as **demineralization**.

### Can Early Lesions Be Reversed?
Yes! White spot lesions represent sub-surface demineralization before physical cavitation occurs. During this window:
1. **Salivary Bicarbonate Buffering**: Within 20-30 minutes, healthy resting saliva neutralizes acids and restores pH above 6.8.
2. **Nano-Hydroxyapatite & Fluoride**: Topical bio-available minerals integrate into porous enamel rods, precipitating into fluorapatite, which boasts a superior acid-resistance threshold of pH 4.5.

### Clinical Action Steps
- **Wait 30 minutes** after acidic beverages (coffee, citrus, kombucha) before brushing to avoid abrading softened enamel.
- **Chew xylitol gum** post-meals to stimulate bicarbonate-rich saliva flow.
- Utilize a biomimetic **nano-hydroxyapatite** or high-fluoride toothpaste twice daily.
    `
  },
  {
    id: 'oil-pulling',
    category: 'Extrinsic Stains',
    tab: 'articles',
    title: 'Oil Pulling for Yellow Teeth: A Complete Clinical Guide',
    readTime: '4 min read',
    image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=500',
    tags: ['Oil Pulling', 'Stains', 'Plaque'],
    summary: 'Can virgin coconut or cold-pressed sesame oil break down chromogenic yellow biofilm? The lipid saponification mechanism vs abrasive whitening.',
    content: `
### The Science Behind Ayurvedic Oil Pulling
Oil pulling (*Gandusha* / *Kavalagraha*) involves swishing a tablespoon of pure unrefined oil—most commonly virgin coconut oil or cold-pressed sesame oil—in the mouth for 10 to 15 minutes.

### Does It Actually Whiten Teeth?
Contrary to marketing claims, oil pulling does not chemically bleach dentin like carbamide peroxide. However, it delivers noticeable stain reduction through **lipid saponification and mechanical pellicle clearing**:
- **Saponification Mechanism**: As the oil mixes with alkaline saliva and is swished vigorously, it undergoes mild emulsification, creating a natural surfactant soap that traps lipid-soluble extrinsic stain particles.
- **Lauric Acid Antimicrobial Action**: Virgin coconut oil contains over 45% lauric acid, proven in clinical trials to inhibit *Streptococcus mutans* adhesion and reduce gingival plaque accumulation by up to 38% after 30 days.

### Safe Protocol
1. Swish 1 tablespoon on an empty stomach in the morning for 10-15 minutes.
2. Spit into a trash receptacle (never your plumbing sink to prevent clogging).
3. Rinse thoroughly with warm salty water, then proceed with standard soft-bristle brushing.
    `
  },
  {
    id: 'tea-coffee-stains',
    category: 'Stains & Tannins',
    tab: 'articles',
    title: "Let's Talk About Tea, Coffee & Teeth Stains",
    readTime: '3 min read',
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=500',
    tags: ['Tea Stains', 'Coffee', 'Tannins'],
    summary: 'Why black and green teas stain teeth even faster than dark espresso. Discover the role of polyphenol tannins in salivary pellicle binding.',
    content: `
### Why Tea Stains More Aggressively Than Coffee
Most patients assume dark black coffee is the primary culprit behind extrinsic yellowing. In clinical spectrophotometry, however, **black and green teas produce significantly darker chromogenic staining**.

The explanation lies in **condensed tannins**:
- **Tannin-Pellicle Affinity**: Teas contain high concentrations of astringent tannins (theaflavins and thearubigins). Tannins possess an exceptional chemical affinity for salivary proline-rich proteins that form the acquired enamel pellicle.
- **Surface Porosity**: Acidic beverages temporarily increase microscopic surface roughness, allowing dark chromogens to seat deeply into enamel micro-cracks.

### 4 Practical Prevention Hacks
1. **Add a Splash of Milk**: Bovine casein proteins bind directly to tannins in liquid, preventing them from adhering to your enamel.
2. **Rinse with Plain Water Within 5 Minutes**: A swift water rinse washes away free-floating tannins before they chemically oxidize on the pellicle.
3. **Use a Biodegradable Straw** for iced brews to bypass front incisors entirely.
4. **Avoid Highly Abrasive Charcoal Pastes**: Abrasive charcoal scratches enamel, creating micro-grooves where tannins will permanently lodge later!
    `
  },
  {
    id: 'tetracycline-stains',
    category: 'Intrinsic Pigmentation',
    tab: 'articles',
    title: 'Tetracycline Stains: Everything You Need to Know',
    readTime: '5 min read',
    image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&q=80&w=500',
    tags: ['Tetracycline', 'Intrinsic Stains', 'Aesthetics'],
    summary: 'Chelation of tetracycline antibiotic molecules to hydroxyapatite crystals causes deep grey-brown horizontal banding. Clinical management strategies.',
    content: `
### What Causes Tetracycline Discoloration?
Unlike extrinsic stains from coffee or wine, tetracycline staining is an **intrinsic mineralization anomaly**.

When tetracycline-class antibiotics (doxycycline, minocycline) are administered during odontogenesis (fetal development up to age 8), the antibiotic molecules bind irreversibly with calcium ions to form **tetracycline-orthophosphate complexes** within dentin and enamel.

### Clinical Appearance & Classification
- **Grade I**: Mild, uniform light yellow, brown, or grey discoloration across the crown without banding.
- **Grade II**: Deeper, more generalized yellow-brown or dark grey hue without pronounced striping.
- **Grade III & IV**: Severe dark grey, bluish, or purple horizontal bands and severe structural saturation.

### What Actually Works?
- Over-the-counter whitening strips and abrasive toothpastes **will not resolve** deep dentinal tetracycline bands.
- **In-Office Deep Bleaching (KöR Whitening protocol)**: Extended night-guard carbamide peroxide treatment for 6-10 weeks can significantly lighten Grade I and II cases.
- **Minimally Invasive Porcelain Veneers**: For Grade III/IV horizontal banding, ultra-thin porcelain or composite veneers provide the gold-standard aesthetic camouflage.
    `
  },
  {
    id: 'digital-eye-strain',
    category: 'Ophthalmic Ergonomics',
    tab: 'articles',
    title: 'Digital Eye Strain & The 20-20-20 Rule for Visual Longevity',
    readTime: '4 min read',
    image: 'https://images.unsplash.com/photo-1508873696983-2df5703bc225?auto=format&fit=crop&q=80&w=500',
    tags: ['Eye Strain', '20-20-20 Rule', 'Screen Ergonomics'],
    summary: 'Why screen users blink 66% less, accelerating tear film evaporation. Learn how micro-accommodation breaks preserve retinal and macular stamina.',
    content: `
### The Mechanism of Computer Vision Syndrome (CVS)
Normal resting blink rate is approximately **15 to 20 blinks per minute**. When focusing intently on high-contrast digital displays, that blink rate drops drastically by **over 66% to just 5 to 7 blinks per minute**.

### The Consequences:
1. **Tear Evaporation & Corneal Desiccation**: Incomplete blinks fail to compress the meibomian glands along the eyelid margin. Without the protective lipid top-layer, the aqueous tear film evaporates in seconds, causing stinging, foreign-body sensation, and reflex tearing.
2. **Ciliary Muscle Spasm**: Sustained near-point accommodation locks the ciliary muscles, producing late-afternoon tension headaches and temporary distance blur.

### The 20-20-20 Rule Protocol
Every **20 minutes**, shift your gaze to an object at least **20 feet away** (6 meters) for a full **20 seconds**.
- 20 seconds is the exact duration required for ciliary muscle fibers to completely relax and for tear meniscus distribution to equalize across the cornea.
- Position monitor 20-28 inches away, with top of screen slightly below eye level so eyelids remain partially lowered, reducing ocular surface exposure.
    `
  },
  {
    id: 'dry-eye-tears',
    category: 'Ocular Biomarkers',
    tab: 'articles',
    title: 'Dry Eye Syndrome: Tear Film Osmolarity & Blue Light',
    readTime: '4 min read',
    image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=500',
    tags: ['Dry Eye', 'Tear Film', 'Cornea'],
    summary: 'Explore the lipid, aqueous, and mucin trilaminar tear layers. Why artificial tears with carboxymethylcellulose and warm compresses restore tear break-up time.',
    content: `
### The Trilaminar Tear Film
Your corneal optical clarity depends entirely on a microscopic 3-layer tear film:
1. **Outer Lipid Layer (0.1 µm)**: Secreted by meibomian glands; prevents tear evaporation.
2. **Middle Aqueous Layer (7 µm)**: Secreted by lacrimal glands; carries oxygen and lysozyme enzymes.
3. **Inner Mucin Layer (0.05 µm)**: Produced by conjunctival goblet cells; anchors tears to the hydrophobic corneal epithelium.

### Meibomian Gland Dysfunction (MGD)
Over 85% of modern dry eye cases stem from evaporative dry eye caused by blocked meibomian orifices. When thick, stagnant lipids plug the glands, tears break down in under 5 seconds (normal TBUT > 10s).

### Effective Clinical Remedies
- **Warm Moist Compress (40°C for 5-8 mins)**: Melts hardened meibum, allowing clear oils to flow during blinking.
- **Preservative-Free Lubricating Drops**: Avoid drops with Benzalkonium Chloride (BAK), which damages corneal epithelial microvilli over long-term use.
- **Omega-3 Fatty Acids (EPA/DHA)**: Improves glandular oil quality and attenuates ocular surface cytokines.
    `
  }
]

const LEARNING_INFOGRAPHICS = [
  {
    id: 'info-1',
    category: 'Infographics',
    tab: 'infographics',
    title: 'Anatomy of Tooth Enamel & Acid Demineralization Cycle',
    readTime: 'Visual Map',
    image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&q=80&w=500',
    tags: ['Infographic', 'Enamel', 'pH 5.5'],
    summary: 'High-contrast visual schematic of enamel rod prisms, dentinal tubule pathways, and the critical pH 5.5 threshold.',
    content: `
### Key Visual Indicators:
- **Enamel Layer (96% Mineral)**: Hardest biological substance, non-vascular, non-innervated.
- **Dentinoenamel Junction (DEJ)**: The biomechanical shock-absorber boundary.
- **Pulp Cavity**: Vital neurovascular bundle supplying thermal and pain sensation.
- **pH Spectrum**: Water (7.0 - Safe) → Saliva (6.8 - Safe) → Critical Enamel Demineralization Point (5.5) → Coffee (5.0) → Sodas & Citrus (2.5 - Rapid Demineralization).
    `
  },
  {
    id: 'info-2',
    category: 'Infographics',
    tab: 'infographics',
    title: 'The Trilaminar Tear Film & Ocular Surface Barrier',
    readTime: 'Visual Map',
    image: 'https://images.unsplash.com/photo-1508873696983-2df5703bc225?auto=format&fit=crop&q=80&w=500',
    tags: ['Infographic', 'Cornea', 'Lipid Layer'],
    summary: 'Detailed histological view of the lipid-aqueous-mucin barrier and meibomian gland duct anatomy.',
    content: `
### Key Visual Takeaways:
- **Lipid Layer**: Keeps evaporation in check; failure causes 86% of dry eye symptoms.
- **Aqueous Layer**: Delivers vital oxygenation since cornea has no blood vessels.
- **Mucin Glycocalyx**: Bridges smooth optical refraction across microscopic corneal cell boundaries.
    `
  }
]

const LEARNING_VIDEOS = [
  {
    id: 'vid-1',
    category: 'Bite-Sized Video',
    tab: 'videos',
    title: 'Mastering the Modified Bass Brushing Technique',
    readTime: '2 min video',
    image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=500',
    tags: ['Video Masterclass', 'Brushing', 'Dr. Charusila Raval'],
    summary: '45-degree angle bristle insertion into the gingival sulcus, circular vibration, and sweeping motion away from the gumline.',
    content: `
### Video Transcript & Key Steps:
Presented by **Dr. Charusila Raval (BDS, MDS - Oral & Maxillofacial)**:
1. Place toothbrush bristles at a **45-degree angle** directly against the junction where tooth meets gum.
2. Apply gentle vibratory pressure so bristle tips enter the 1-2mm gingival sulcus pocket without stabbing.
3. Perform 10 small circular vibratory pulses to agitate subgingival biofilm.
4. Sweep bristles firmly toward the biting edge.
5. Repeat for all buccal, lingual, and occlusal surfaces for a complete 2 minutes.
    `
  },
  {
    id: 'vid-2',
    category: 'Bite-Sized Video',
    tab: 'videos',
    title: 'Self-Examining Gums for Early Gingival Sulcus Inflammation',
    readTime: '3 min video',
    image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&q=80&w=500',
    tags: ['Video Guide', 'Gums', 'Self-Check'],
    summary: 'How to inspect stippling, papillae sharpness, and marginal erythema using optimal smartphone illumination.',
    content: `
### Video Transcript & Key Steps:
- Healthy gums exhibit **firm stippling** (similar to an orange peel texture) and a knife-edge marginal contour.
- Early gingivitis displays localized **erythema (redness)**, rolled margins, and bleeding on gentle cotton swab touch.
- Reversible within 10-14 days with improved interdental plaque control!
    `
  }
]

const LEARNING_PODCASTS = [
  {
    id: 'pod-1',
    category: 'Clinical Audio Podcast',
    tab: 'podcasts',
    title: 'Episode 14: The Oral Microbiome & Systemic Cardiovascular Health',
    readTime: '18 min audio',
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=500',
    tags: ['Podcast', 'Microbiome', 'Heart Health'],
    summary: 'How periodontal pathogens like P. gingivalis enter systemic bloodstream capillaries, contributing to arterial atheroma plaques.',
    content: `
### Episode Highlights:
- **Host**: Dr. Glance Clinical AI Research Team
- **Guest**: Dr. Azad Sampada (Specialist in Ocular & Microvascular Biomarkers)
- **Discussion**:
  - The oral cavity harbors over 700 distinct microbial species.
  - Subgingival ulcerations allow anaerobic microbes to seed systemic circulation.
  - Daily flossing and early AI screening reduce inflammatory C-reactive protein (CRP) markers by up to 24%.
    `
  }
]

export default function DietTips({ user }) {
  const [activeTab, setActiveTab] = useState('articles')
  const [selectedArticle, setSelectedArticle] = useState(null)
  const [tips, setTips] = useState(null)
  const [diet, setDiet] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const tipsRes = await fetch(`${API_BASE}/api/diet/tips`)
        const tipsData = await tipsRes.json()
        setTips(tipsData.tips)

        const dietEndpoint = user ? `${API_BASE}/api/diet/diet/${user.user_id}` : `${API_BASE}/api/diet/diet`
        const dietRes = await fetch(dietEndpoint)
        const dietData = await dietRes.json()
        setDiet(dietData.diet)
      } catch (e) {
        console.error("Failed to fetch diet/tips", e)
      } finally {
        setLoading(false)
      }
    }
    fetchAll()
  }, [user])

  const getActiveCards = () => {
    switch (activeTab) {
      case 'articles': return LEARNING_ARTICLES
      case 'infographics': return LEARNING_INFOGRAPHICS
      case 'videos': return LEARNING_VIDEOS
      case 'podcasts': return LEARNING_PODCASTS
      default: return LEARNING_ARTICLES
    }
  }

  return (
    <div className="animate-fade-in" style={{ maxWidth: 1180, margin: '0 auto', paddingBottom: '3.5rem' }}>
      {/* ─── Header matching scanO care "Your Oral Health Learning Hub" ─── */}
      <div style={{ marginBottom: '1.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
          <Sparkles size={16} color="var(--oura-cyan)" />
          <span style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--oura-cyan)' }}>
            EVIDENCE-BASED CLINICAL HUB
          </span>
        </div>
        <h1 className="page-title" style={{ margin: '0 0 0.4rem' }}>
          Your Oral &amp; Vision Health Learning Hub
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', margin: 0 }}>
          Bite-sized videos, clinical infographics, and expert tips tailored for your smile and vision longevity.
        </p>
      </div>

      {/* ─── Category Tabs matching scanO care (Podcasts, Videos, Infographics, Articles) ─── */}
      <div style={{
        display: 'flex', gap: '0.5rem', marginBottom: '2rem', borderBottom: '1px solid rgba(255,255,255,0.08)',
        paddingBottom: '0.75rem', overflowX: 'auto'
      }}>
        {[
          { id: 'articles', label: 'Articles', icon: BookOpen, count: LEARNING_ARTICLES.length },
          { id: 'infographics', label: 'Infographics', icon: ImageIcon, count: LEARNING_INFOGRAPHICS.length },
          { id: 'videos', label: 'Bite-Sized Videos', icon: Video, count: LEARNING_VIDEOS.length },
          { id: 'podcasts', label: 'Podcasts', icon: Mic, count: LEARNING_PODCASTS.length },
          { id: 'superfoods', label: 'Superfoods & Care Routines', icon: Apple, count: null }
        ].map(tab => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.15rem',
                borderRadius: '12px', fontSize: '0.85rem', fontWeight: isActive ? 700 : 500,
                background: isActive ? 'rgba(56, 189, 248, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                border: isActive ? '1.5px solid var(--oura-cyan)' : '1px solid rgba(255, 255, 255, 0.06)',
                color: isActive ? '#ffffff' : 'var(--text-muted)',
                cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all 0.18s ease'
              }}
            >
              <Icon size={16} color={isActive ? 'var(--oura-cyan)' : 'var(--text-muted)'} />
              <span>{tab.label}</span>
              {tab.count !== null && (
                <span style={{
                  fontSize: '0.7rem', padding: '0.1rem 0.4rem', borderRadius: '999px',
                  background: isActive ? 'rgba(56, 189, 248, 0.25)' : 'rgba(255, 255, 255, 0.08)',
                  color: isActive ? '#fff' : 'var(--text-3)'
                }}>
                  {tab.count}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* ─── Cards Grid for Articles, Infographics, Videos & Podcasts ─── */}
      {activeTab !== 'superfoods' && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '1.5rem'
        }}>
          {getActiveCards().map(item => (
            <div
              key={item.id}
              onClick={() => setSelectedArticle(item)}
              style={{
                borderRadius: '16px', overflow: 'hidden',
                background: 'rgba(18, 20, 28, 0.85)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                cursor: 'pointer', display: 'flex', flexDirection: 'column',
                transition: 'all 0.25s ease', transform: 'translateY(0)'
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = 'rgba(56, 189, 248, 0.4)'
                e.currentTarget.style.transform = 'translateY(-3px)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)'
                e.currentTarget.style.transform = 'translateY(0)'
              }}
            >
              {/* Media Thumbnail */}
              <div style={{ position: 'relative', height: '175px', overflow: 'hidden' }}>
                <img
                  src={item.image}
                  alt={item.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <span style={{
                  position: 'absolute', top: 12, left: 12,
                  fontSize: '0.7rem', padding: '0.2rem 0.6rem', borderRadius: '999px',
                  background: 'rgba(9, 10, 15, 0.85)', backdropFilter: 'blur(8px)',
                  color: 'var(--oura-cyan)', fontWeight: 700, border: '1px solid rgba(56, 189, 248, 0.3)'
                }}>
                  {item.category}
                </span>
                <span style={{
                  position: 'absolute', bottom: 10, right: 10,
                  fontSize: '0.68rem', padding: '0.15rem 0.5rem', borderRadius: '6px',
                  background: 'rgba(0,0,0,0.75)', color: '#fff', display: 'flex', alignItems: 'center', gap: '0.25rem'
                }}>
                  <Clock size={11} /> {item.readTime}
                </span>
              </div>

              {/* Card Details */}
              <div style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <h3 style={{ fontSize: '1.05rem', color: '#fff', margin: '0 0 0.5rem', lineHeight: 1.4, fontWeight: 600 }}>
                    {item.title}
                  </h3>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-2)', lineHeight: 1.5, margin: '0 0 1rem' }}>
                    {item.summary}
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '0.75rem' }}>
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    {item.tags.map(tag => (
                      <span key={tag} style={{ fontSize: '0.68rem', padding: '0.15rem 0.45rem', borderRadius: '4px', background: 'rgba(255,255,255,0.04)', color: 'var(--text-3)' }}>
                        #{tag}
                      </span>
                    ))}
                  </div>
                  <span style={{ fontSize: '0.78rem', color: 'var(--oura-cyan)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                    Read <ChevronRight size={14} />
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ─── Superfoods & Care Routines Tab (Integrated seamlessly) ─── */}
      {activeTab === 'superfoods' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '2rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div className="card" style={{ margin: 0 }}>
              <div className="card-header" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem', fontWeight: 600 }}>
                <Apple size={22} color="var(--success)" /> Superfoods For Clinical Remineralization &amp; Vision
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginTop: '1rem' }}>
                <div className="diet-section">
                  <h4 style={{ marginBottom: '1rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                    <Activity size={16} /> For Ocular &amp; Retinal Cells
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {diet?.eye?.map((item, i) => (
                      <div key={i} style={{ background: 'rgba(255,255,255,0.03)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                        <div style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: '0.25rem', color: '#fff' }}>{item.food}</div>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>{item.benefit}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="diet-section">
                  <h4 style={{ marginBottom: '1rem', color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                    <Zap size={16} /> For Enamel &amp; Gingival Sulcus
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {diet?.oral?.map((item, i) => (
                      <div key={i} style={{ background: 'rgba(255,255,255,0.03)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                        <div style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: '0.25rem', color: '#fff' }}>{item.food}</div>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>{item.benefit}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div className="card" style={{ margin: 0 }}>
              <div className="card-header" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem', fontWeight: 600 }}>
                <Sun size={20} color="var(--warning)" /> Daily Clinical Care Regimens
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: '1rem' }}>
                <div>
                  <h5 style={{ color: 'var(--text-muted)', textTransform: 'uppercase', fontSize: '0.72rem', letterSpacing: '1px', marginBottom: '0.5rem', fontWeight: 700 }}>
                    Eye Care Routine
                  </h5>
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {tips?.eye?.map((tip, i) => (
                      <li key={i} style={{ display: 'flex', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-1)' }}>
                        <ChevronRight size={15} color="var(--primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>

                <div style={{ paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                  <h5 style={{ color: 'var(--text-muted)', textTransform: 'uppercase', fontSize: '0.72rem', letterSpacing: '1px', marginBottom: '0.5rem', fontWeight: 700 }}>
                    Oral Cavity Routine
                  </h5>
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {tips?.oral?.map((tip, i) => (
                      <li key={i} style={{ display: 'flex', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-1)' }}>
                        <ChevronRight size={15} color="var(--accent)" style={{ flexShrink: 0, marginTop: '2px' }} />
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="card" style={{ margin: 0, background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.1), rgba(52, 211, 153, 0.08))', border: '1px solid rgba(56, 189, 248, 0.25)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 600, color: '#fff' }}>
                <Heart size={18} color="var(--oura-cyan)" /> Proactive Clinical Tip
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-2)', lineHeight: 1.5, margin: 0 }}>
                Pairing vitamin C with calcium and lutein improves tear osmolarity and reduces gingival sulcular bleeding by up to 22% within 14 days of sustained adherence.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ─── Interactive Clinical Article Reader Modal ─── */}
      {selectedArticle && (
        <div className="modal-overlay" onClick={() => setSelectedArticle(null)}>
          <div
            className="modal-content animate-fade-in"
            onClick={e => e.stopPropagation()}
            style={{ maxWidth: '640px', background: '#0b0e14', border: '1px solid rgba(56, 189, 248, 0.25)', maxHeight: '85vh', overflowY: 'auto' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '0.75rem' }}>
              <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--oura-cyan)', fontWeight: 700 }}>
                {selectedArticle.category} · {selectedArticle.readTime}
              </span>
              <button onClick={() => setSelectedArticle(null)} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ borderRadius: '12px', overflow: 'hidden', maxHeight: '220px', marginBottom: '1.25rem' }}>
              <img src={selectedArticle.image} alt={selectedArticle.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>

            <h2 style={{ fontSize: '1.4rem', color: '#fff', margin: '0 0 0.75rem', lineHeight: 1.3, fontWeight: 700 }}>
              {selectedArticle.title}
            </h2>

            <div style={{
              fontSize: '0.88rem', lineHeight: 1.7, color: 'var(--text-1)',
              background: 'rgba(255,255,255,0.02)', padding: '1.25rem', borderRadius: '12px',
              border: '1px solid rgba(255,255,255,0.05)', whiteSpace: 'pre-line'
            }}>
              {selectedArticle.content}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.25rem' }}>
              <button className="oura-btn" onClick={() => setSelectedArticle(null)}>
                Done Reading
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
