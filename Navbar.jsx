import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Logo } from './UI'
import { C } from '../lib/constants'

export default function Navbar({ onOpenAuth }) {
  const { user, profile, logout } = useAuth()
  const navigate = useNavigate()
  const [scrolled] = useState(false)

  return (
    <nav style={{
      padding: '1rem 2rem',
      position: 'sticky', top: 0, zIndex: 50,
      background: 'rgba(8,8,15,.92)',
      backdropFilter: 'blur(20px)',
      borderBottom: `1px solid ${C.border}`,
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    }}>
      <Logo onClick={() => navigate(user ? '/app/marketplace' : '/')} />

      <div style={{ display: 'flex', gap: '.75rem', alignItems: 'center' }}>
        {user ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: '.6rem' }}>
              <div style={{ width: 34, height: 34, borderRadius: '50%', background: `linear-gradient(135deg,${C.red},${C.orange})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '.9rem', flexShrink: 0 }}>
                {(profile?.full_name || user.email)[0].toUpperCase()}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '.85rem', fontWeight: 600, color: '#fff' }}>{profile?.full_name || user.email}</span>
                <span style={{ fontSize: '.72rem', color: C.muted }}>
                  {profile?.role === 'admin' ? '⭐ Admin' : profile?.role === 'seller' ? '🎯 Vendeur' : '🛒 Acheteur'}
                </span>
              </div>
            </div>
            <button className="nx-btn-ghost" onClick={logout} style={{ color: C.red, borderColor: 'rgba(255,107,107,.2)', fontSize: '.82rem' }}>
              Déconnexion
            </button>
          </>
        ) : (
          <>
            <button className="nx-btn-out" style={{ padding: '.5rem 1.2rem', fontSize: '.85rem' }} onClick={() => onOpenAuth('login')}>Connexion</button>
            <button className="nx-btn"     style={{ padding: '.55rem 1.3rem', fontSize: '.85rem' }} onClick={() => onOpenAuth('register')}>S'inscrire</button>
          </>
        )}
      </div>
    </nav>
  )
}
