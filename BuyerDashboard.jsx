import { useState, useEffect } from 'react'
import { getMyOrders } from '../lib/supabase'
import { fmtXOF } from '../lib/flutterwave'
import { StatusBadge, EmptyState, MetricCard } from '../components/UI'
import { C } from '../lib/constants'

export default function BuyerDashboard() {
  const [orders,  setOrders]  = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getMyOrders('buyer').then(data => { setOrders(data || []); setLoading(false) }).catch(console.error)
  }, [])

  const total    = orders.reduce((s, o) => s + o.amount_xof, 0)
  const done     = orders.filter(o => o.status === 'completed').length
  const inProgress = orders.filter(o => o.status === 'in_progress').length

  return (
    <div className="fade-up">
      <h1 style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:'1.8rem', marginBottom:'.4rem' }}>Mes commandes 🛒</h1>
      <p style={{ color:C.muted, marginBottom:'2rem' }}>Suivez l'état de vos projets.</p>

      {/* Métriques */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))', gap:'1rem', marginBottom:'2rem' }}>
        <MetricCard icon="📦" value={orders.length}    label="Total commandes"  color={C.blue}   />
        <MetricCard icon="✅" value={done}             label="Terminées"        color={C.green}  />
        <MetricCard icon="⟳" value={inProgress}       label="En cours"         color={C.orange} />
        <MetricCard icon="💰" value={fmtXOF(total)}   label="Total dépensé"    color={C.yellow} />
      </div>

      {/* Liste */}
      {loading ? (
        <p style={{ color:C.muted }}>Chargement...</p>
      ) : orders.length === 0 ? (
        <EmptyState icon="📭" message="Aucune commande pour l'instant. Explorez la marketplace !" />
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
          {orders.map(o=>(
            <div key={o.id} className="card" style={{ padding:'1.4rem', display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:'1rem' }}>
              <div>
                <div style={{ fontWeight:700, fontSize:'1rem', marginBottom:'.3rem' }}>{o.service?.title || '—'}</div>
                <div style={{ fontSize:'.8rem', color:C.muted }}>
                  Vendeur: {o.seller?.full_name || '—'} · {new Date(o.created_at).toLocaleDateString('fr-FR')} · {o.payment_method}
                </div>
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:'1rem' }}>
                <div style={{ textAlign:'right' }}>
                  <div style={{ fontWeight:700, color:C.green }}>{fmtXOF(o.amount_xof)}</div>
                  <div style={{ fontSize:'.72rem', color:C.muted }}>Commission: {fmtXOF(o.commission_xof)}</div>
                </div>
                <StatusBadge status={o.status} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
