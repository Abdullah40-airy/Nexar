// Composants UI partagés
import { C } from '../lib/constants'

export function Logo({ size = 1, onClick }) {
  return (
    <div onClick={onClick} style={{ display: 'flex', alignItems: 'center', gap: '.45rem', cursor: onClick ? 'pointer' : 'default' }}>
      <div style={{ width: 32*size, height: 32*size, borderRadius: 10*size, background: `linear-gradient(135deg,${C.red},${C.orange})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: `${size}rem`, color: '#fff', flexShrink: 0 }}>N</div>
      <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: `${1.3*size}rem`, color: '#fff' }}>nexara</span>
    </div>
  )
}

export function Spinner({ size = 18, color = '#fff' }) {
  return <div style={{ width: size, height: size, border: `2px solid rgba(255,255,255,.3)`, borderTop: `2px solid ${color}`, borderRadius: '50%', animation: 'spin .7s linear infinite', flexShrink: 0 }} />
}

export function Badge({ children, color = C.red }) {
  return <span style={{ background: `${color}22`, color, borderRadius: 20, padding: '.2rem .65rem', fontSize: '.72rem', fontWeight: 700 }}>{children}</span>
}

export function StatusBadge({ status }) {
  const map = {
    completed:   [C.green,  '✓ Terminé'],
    in_progress: [C.blue,   '⟳ En cours'],
    pending:     [C.orange, '⏳ En attente'],
    cancelled:   [C.red,    '✕ Annulé'],
    paid:        [C.green,  '✓ Payé'],
    disputed:    [C.yellow, '⚠ Litige'],
  }
  const [col, label] = map[status] || [C.muted, status]
  return <Badge color={col}>{label}</Badge>
}

export function Overlay({ onClose, children }) {
  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.8)', backdropFilter: 'blur(8px)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
      onClick={e => e.target === e.currentTarget && onClose?.()}
    >
      {children}
    </div>
  )
}

export function ModalBox({ children, maxWidth = 440 }) {
  return (
    <div style={{ background: '#12121C', border: `1px solid ${C.border}`, borderRadius: 28, padding: '2.5rem', width: '100%', maxWidth, animation: 'modalIn .3s ease', position: 'relative', maxHeight: '90vh', overflowY: 'auto' }}>
      {children}
    </div>
  )
}

export function SectionTitle({ children }) {
  return <h2 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 'clamp(1.6rem,3.5vw,2.4rem)', marginBottom: '2.5rem', textAlign: 'center' }}>{children}</h2>
}

export function MetricCard({ icon, value, label, sub, color }) {
  return (
    <div className="card" style={{ padding: '1.3rem', transition: 'all .3s' }}
      onMouseOver={e => e.currentTarget.style.borderColor = 'rgba(255,107,107,.3)'}
      onMouseOut={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,.08)'}
    >
      <div style={{ fontSize: '1.5rem', marginBottom: '.5rem' }}>{icon}</div>
      <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: '1.5rem', color }}>{value}</div>
      <div style={{ fontSize: '.78rem', color: C.muted, marginTop: '.2rem' }}>{label}</div>
      {sub && <div style={{ fontSize: '.72rem', color: 'rgba(255,255,255,.22)', marginTop: '.1rem' }}>{sub}</div>}
    </div>
  )
}

export function EmptyState({ icon, message }) {
  return (
    <div style={{ textAlign: 'center', padding: '4rem 2rem', background: 'rgba(255,255,255,.03)', borderRadius: 20, border: `1px solid ${C.border}` }}>
      <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>{icon}</div>
      <p style={{ color: C.muted }}>{message}</p>
    </div>
  )
}

export function Notification({ msg, color }) {
  return (
    <div style={{ position: 'fixed', top: '1.2rem', right: '1.2rem', background: `${color}22`, border: `1px solid ${color}55`, borderRadius: 14, padding: '.75rem 1.2rem', color, fontWeight: 600, fontSize: '.88rem', zIndex: 500, animation: 'slideDown .3s ease', fontFamily: "'Outfit',sans-serif" }}>
      {msg}
    </div>
  )
}
