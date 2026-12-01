import React from 'react'

/**
 * DrGlanceLogo — Warm Botanical Clinical Biometric Brand Lockup
 * Features a crafted burnt-tangerine maple/biometric leaf emblem paired with DR.GLANCE typography.
 */
export default function DrGlanceLogo({
  size = 'md',
  variant = 'horizontal',
  theme = 'warm',
  glow = true,
  className = '',
  style = {},
}) {
  const sizeMap = {
    sm: { mark: 26, title: '0.95rem', subtitle: '0.58rem', gap: '0.55rem' },
    md: { mark: 34, title: '1.1rem', subtitle: '0.62rem', gap: '0.7rem' },
    lg: { mark: 44, title: '1.35rem', subtitle: '0.68rem', gap: '0.85rem' },
    xl: { mark: 58, title: '1.75rem', subtitle: '0.78rem', gap: '1rem' },
  }

  const currentSize = typeof size === 'number'
    ? { mark: size, title: `${size * 0.32}px`, subtitle: `${size * 0.18}px`, gap: '0.7rem' }
    : (sizeMap[size] || sizeMap.md)

  const isDark = theme === 'dark'

  const markSvg = (
    <div
      style={{
        width: currentSize.mark,
        height: currentSize.mark,
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        filter: glow ? 'drop-shadow(0 4px 10px rgba(233, 122, 38, 0.25))' : 'none',
      }}
    >
      <svg
        viewBox="0 0 64 64"
        width={currentSize.mark}
        height={currentSize.mark}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ display: 'block' }}
      >
        <defs>
          <linearGradient id="dg-autumn-leaf" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f59e0b" />
            <stop offset="55%" stopColor="#e97a26" />
            <stop offset="100%" stopColor="#c2410c" />
          </linearGradient>
        </defs>

        {/* Soft Peach Halo */}
        <circle cx="32" cy="32" r="29" fill="#fde9d9" fillOpacity={isDark ? '0.12' : '0.85'} />

        {/* Stylized Autumn Maple Leaf Silhouette */}
        <path
          d="M32 10 L36.5 22 L49 19 L43 29.5 L53 34 L41.5 39.5 L44 48 L33.5 44 V54 H30.5 V44 L20 48 L22.5 39.5 L11 34 L21 29.5 L15 19 L27.5 22 Z"
          fill="url(#dg-autumn-leaf)"
        />
        {/* Crisp Botanical Vein / Medical Spark Core */}
        <path
          d="M32 21 V42 M32 32 L40 26 M32 34 L24 27"
          stroke="#fffaf5"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  )

  if (variant === 'mark') {
    return (
      <div className={`drglance-logo-mark ${className}`} style={{ display: 'inline-flex', ...style }}>
        {markSvg}
      </div>
    )
  }

  const isVertical = variant === 'vertical'

  return (
    <div
      className={`drglance-logo-lockup ${className}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        flexDirection: isVertical ? 'column' : 'row',
        gap: currentSize.gap,
        textAlign: isVertical ? 'center' : 'left',
        ...style,
      }}
    >
      {markSvg}
      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
        <div
          style={{
            fontSize: currentSize.title,
            fontWeight: 800,
            letterSpacing: '0.06em',
            color: isDark ? '#ffffff' : '#1c1917',
            textTransform: 'uppercase',
            display: 'flex',
            alignItems: 'center',
            gap: '0.15rem',
          }}
        >
          <span>DR</span>
          <span style={{ color: '#e97a26' }}>.</span>
          <span>GLANCE</span>
        </div>
        <div
          style={{
            fontSize: currentSize.subtitle,
            fontWeight: 700,
            letterSpacing: '0.12em',
            color: isDark ? '#94a3b8' : '#78716c',
            textTransform: 'uppercase',
            marginTop: '0.15rem',
          }}
        >
          CLINICAL AI BIOMETRICS
        </div>
      </div>
    </div>
  )
}
