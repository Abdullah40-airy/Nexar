import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Logo } from './UI'
import { C } from '../lib/constants'

const NAV = {
  admin:  [
    { path: '/app/admin',       icon: '📈', label: 'Vue d\'ensemble' },
    { path: '/app/marketplace', icon: '🛍️', label: 'Marketplace' },
  ],
  seller: [
    { path: '/app/marketplace', icon: '🛍️', label: 'Marketplace' },
    { path: '/app/seller',      icon: '🎯', label: 'Mon espace' },
  ],
  buyer:  [
    { path: '/app/marketplace', icon: '🛍️', label: 'Marketplace' },
    { path: '/app/orders',      icon: '🛒', label: 'Mes commandes' },
  ],
}

export default function Sidebar() {
  const { user, profile, logout } = useAuth()
  const navigate  = useNavigate()
  const { pathname } = useLocation()
  const items = NAV[profile?.role] || NAV.buyer

  return (
    <aside style={{ width: 230, minHeight: '100vh', background: 'rgba(255,255,255,.02)', borderRight: `1px solid ${C.border}`, padding: '1.5rem 1rem', display: 'flex', flexDirection: 'column', position: 'sticky', top: 0, height: '100vh', overflowY: 'auto', flexShrink: 0 }}>
      <div style={{ marginBottom: '2rem', paddingLeft: '.4rem' }}>
        <Logo onClick={() => navigate('/')} />
      </div>

      <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '.25rem' }}>
        {items.map(n => (
          <button key={n.path} className={`sidebar-item ${pathname === n.path ? 'active' : ''}`} onClick={() => navigate(n.path)}>
            <span style={{ fontSize: '1.1rem' }}>{n.icon}</span>
            <span>{n.label}</span>
          </button>
        ))}
      </nav>

      <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '.65rem', padding: '.5rem', borderRadius: 12, marginBottom: '.5rem' }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: `linear-gradient(135deg,${C.red},${C.orange})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, flexShrink: 0 }}>
            {(profile?.full_name || user?.email || '?')[0].toUpperCase()}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: '.85rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{profile?.full_name || user?.email}</div>
            <div style={{ fontSize: '.7rem', color: C.muted }}>
              {profile?.role === 'admin' ? '⭐ Admin' : profile?.role === 'seller' ? '🎯 Vendeur' : '🛒 Acheteur'}
            </div>
          </div>
        </div>
        <button className="nx-btn-ghost" onClick={logout} style={{ width: '100%', color: C.red, borderColor: 'rgba(255,107,107,.2)', fontSize: '.82rem' }}>
          ← Déconnexion
        </button>
      </div>
    </aside>
  )
}
