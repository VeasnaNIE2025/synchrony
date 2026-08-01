import { useEffect, useRef } from 'react'

/**
 * InstallBanner – bottom-of-screen slide-up banner that prompts
 * the user to install the app as a PWA.
 */
export default function InstallBanner({ onInstall, onDismiss }) {
  const bannerRef = useRef(null)

  // Animate in on mount
  useEffect(() => {
    const el = bannerRef.current
    if (!el) return
    requestAnimationFrame(() => {
      el.style.transform = 'translateY(0)'
      el.style.opacity = '1'
    })
  }, [])

  return (
    <div
      ref={bannerRef}
      role="dialog"
      aria-label="Install App"
      style={{
        position: 'fixed',
        bottom: 24,
        left: '50%',
        transform: 'translateX(-50%) translateY(120px)',
        opacity: 0,
        transition: 'transform 0.45s cubic-bezier(0.22,1,0.36,1), opacity 0.35s ease',
        zIndex: 9998,
        width: 'calc(100% - 40px)',
        maxWidth: 460,
        borderRadius: 20,
        padding: '16px 20px',
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4c1d95 100%)',
        boxShadow: '0 12px 48px rgba(99,102,241,0.45), 0 2px 8px rgba(0,0,0,0.3)',
        border: '1px solid rgba(139,92,246,0.4)',
      }}
    >
      {/* Icon */}
      <div style={{
        flexShrink: 0,
        width: 48, height: 48, borderRadius: 14,
        background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: '0 4px 16px rgba(99,102,241,0.5)',
      }}>
        <svg width="24" height="24" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
        </svg>
      </div>

      {/* Text */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontWeight: 800, fontSize: '0.92rem', color: '#fff', marginBottom: 2 }}>
          Install App / ដំឡើង App
        </p>
        <p style={{ fontSize: '0.75rem', color: 'rgba(196,181,253,0.9)', lineHeight: 1.4 }}>
          ដំឡើង​ app នៅ​លើ​ឧបករណ៍​របស់​អ្នក​សម្រាប់​ប្រើ​ offline
        </p>
      </div>

      {/* Install button */}
      <button
        id="pwa-install-btn"
        onClick={onInstall}
        style={{
          flexShrink: 0,
          padding: '8px 18px',
          borderRadius: 99,
          background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
          border: 'none',
          color: '#fff',
          fontWeight: 700,
          fontSize: '0.8rem',
          cursor: 'pointer',
          boxShadow: '0 4px 14px rgba(99,102,241,0.5)',
          transition: 'transform 0.15s, box-shadow 0.15s',
          fontFamily: 'inherit',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.transform = 'scale(1.05)'
          e.currentTarget.style.boxShadow = '0 6px 20px rgba(99,102,241,0.65)'
        }}
        onMouseLeave={e => {
          e.currentTarget.style.transform = 'scale(1)'
          e.currentTarget.style.boxShadow = '0 4px 14px rgba(99,102,241,0.5)'
        }}
      >
        ដំឡើង
      </button>

      {/* Dismiss */}
      <button
        id="pwa-dismiss-btn"
        onClick={onDismiss}
        aria-label="Dismiss install banner"
        style={{
          flexShrink: 0,
          width: 28, height: 28,
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.1)',
          border: 'none',
          color: 'rgba(196,181,253,0.8)',
          cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'background 0.15s',
        }}
        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
        onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
      >
        <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  )
}
