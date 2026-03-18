import { useState, useEffect } from 'react'
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Navbar   from './components/Navbar'
import Sidebar  from './components/Sidebar'
import AuthModal from './components/AuthModal'
import Landing       from './pages/Landing'
import Marketplace   from './pages/Marketplace'
import BuyerDashboard  from './pages/BuyerDashboard'
import SellerDashboard from './pages/SellerDashboard'
import AdminDashboard  from './pages/AdminDashboard'

// ── Guard pour les routes protégées ──────────────────────────
function PrivateRoute({ children, allowedRoles }) {
  const { user, profile, loading } = useAuth()
  if (loading) return <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', color:'rgba(255,255,255,.5)', fontFamily:"'Outfit',sans-serif" }}>Chargement...</div>
  if (!user)   return <Navigate to="/" replace />
  if (allowedRoles && profile && !allowedRoles.includes(profile.role)) return <Navigate to="/app/marketplace" replace />
  return children
}

// ── Layout avec sidebar ───────────────────────────────────────
function AppLayout({ children }) {
  return (
    <div style={{ display:'flex', minHeight:'100vh' }}>
      <Sidebar />
      <main style={{ flex:1, padding:'2rem', overflowY:'auto', maxHeight:'100vh' }}>
        {children}
      </main>
    </div>
  )
}

// ── Contenu principal ─────────────────────────────────────────
function AppContent() {
  const { user, profile } = useAuth()
  const [authOpen, setAuthOpen] = useState(false)
  const [authMode, setAuthMode] = useState('login')
  const navigate = useNavigate()

  const openAuth = (mode = 'login') => { setAuthMode(mode); setAuthOpen(true) }

  // Rediriger après connexion
  useEffect(() => {
    if (user && profile && window.location.pathname === '/') {
      const dest = profile.role === 'admin' ? '/app/admin' : '/app/marketplace'
      navigate(dest, { replace: true })
    }
  }, [user, profile])

  return (
    <>
      <Routes>
        {/* Landing */}
        <Route path="/" element={
          <>
            <Navbar onOpenAuth={openAuth} />
            <Landing onOpenAuth={openAuth} />
            <footer style={{ padding:'1.5rem 2rem', borderTop:'1px solid rgba(255,255,255,.08)', display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:'1rem', fontFamily:"'Outfit',sans-serif" }}>
              <span style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:'1.1rem', color:'#fff' }}>nexara</span>
              <span style={{ color:'rgba(255,255,255,.2)', fontSize:'.78rem' }}>© 2025 Nexara — Niger (XOF)</span>
            </footer>
          </>
        } />

        {/* App */}
        <Route path="/app/marketplace" element={
          <PrivateRoute>
            <AppLayout><Marketplace /></AppLayout>
          </PrivateRoute>
        } />
        <Route path="/app/orders" element={
          <PrivateRoute allowedRoles={['buyer']}>
            <AppLayout><BuyerDashboard /></AppLayout>
          </PrivateRoute>
        } />
        <Route path="/app/seller" element={
          <PrivateRoute allowedRoles={['seller']}>
            <AppLayout><SellerDashboard /></AppLayout>
          </PrivateRoute>
        } />
        <Route path="/app/admin" element={
          <PrivateRoute allowedRoles={['admin']}>
            <AppLayout><AdminDashboard /></AppLayout>
          </PrivateRoute>
        } />

        {/* Callback Google OAuth */}
        <Route path="/auth/callback" element={<Navigate to="/app/marketplace" replace />} />

        {/* 404 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} defaultMode={authMode} />}
    </>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}
