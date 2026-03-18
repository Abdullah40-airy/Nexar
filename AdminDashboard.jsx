import { useState, useEffect } from 'react'
import { getAdminStats, updateConfig } from '../lib/supabase'
import { fmtXOF } from '../lib/flutterwave'
import { MetricCard, StatusBadge, Badge } from '../components/UI'
import { C } from '../lib/constants'

export default function AdminDashboard() {
  const [page,       setPage]       = useState('overview')
  const [stats,      setStats]      = useState(null)
  const [loading,    setLoading]    = useState(true)
  const [commission, setCommission] = useState(10)
  const [plans,      setPlans]      = useState({ sub_starter_xof: 5000, sub_pro_xof: 15000, sub_business_xof: 40000 })
  const [saved,      setSaved]      = useState(false)

  useEffect(() => {
    getAdminStats().then(data => {
      setStats(data)
      if (data.config.commission_rate)    setCommission(parseInt(data.config.commission_rate))
      if (data.config.sub_starter_xof)   setPlans(p => ({ ...p, sub_starter_xof:   parseInt(data.config.sub_starter_xof) }))
      if (data.config.sub_pro_xof)       setPlans(p => ({ ...p, sub_pro_xof:        parseInt(data.config.sub_pro_xof) }))
      if (data.config.sub_business_xof)  setPlans(p => ({ ...p, sub_business_xof:   parseInt(data.config.sub_business_xof) }))
      setLoading(false)
    }).catch(console.error)
  }, [])

  const saveConfig = async () => {
    await Promise.all([
      updateConfig('commission_rate',   commission),
      updateConfig('sub_starter_xof',   plans.sub_starter_xof),
      updateConfig('sub_pro_xof',       plans.sub_pro_xof),
      updateConfig('sub_business_xof',  plans.sub_business_xof),
    ])
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  if (loading) return <p style={{ color: C.muted }}>Chargement...</p>

  const completedOrders = stats.orders.filter(o => o.status === 'completed')
  const totalCommission = completedOrders.reduce((s, o) => s + (o.commission_xof || 0), 0)
  const totalSubs       = stats.subscriptions.filter(s => s.status === 'active').reduce((s, sub) => s + sub.price_xof, 0)
  const totalRevenue    = totalCommission + totalSubs

  return (
    <div className="fade-up">
      <h1 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: '1.8rem', marginBottom: '.4rem' }}>Dashboard Admin ⭐</h1>
      <p style={{ color: C.muted, marginBottom: '1.5rem' }}>Gérez la plateforme Nexara.</p>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '.5rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        {[['overview','📈 Vue d\'ensemble'],['monetization','💳 Monétisation'],['transactions','🔄 Transactions'],['users','👥 Utilisateurs']].map(([p,l]) => (
          <button key={p} className={`tab ${page===p?'on':'off'}`} onClick={() => setPage(p)}>{l}</button>
        ))}
      </div>

      {/* ── Vue d'ensemble ──────────────────────────────────── */}
      {page === 'overview' && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: '1rem', marginBottom: '2rem' }}>
            <MetricCard icon="💰" value={fmtXOF(totalRevenue)}  label="Revenus totaux"  color={C.yellow} sub="ce mois" />
            <MetricCard icon="📊" value={fmtXOF(totalCommission)} label="Commissions"   color={C.green}  sub={`taux: ${commission}%`} />
            <MetricCard icon="🔄" value={fmtXOF(totalSubs)+'/mois'} label="Abonnements" color={C.blue}  sub={`${stats.subscriptions.filter(s=>s.status==='active').length} actifs`} />
            <MetricCard icon="👥" value={stats.users.length}    label="Utilisateurs"    color={C.purple} sub="inscrits" />
            <MetricCard icon="🎯" value={stats.services.length} label="Services"        color={C.orange} sub="publiés" />
            <MetricCard icon="📦" value={stats.orders.length}   label="Transactions"    color={C.red}    sub={`${completedOrders.length} terminées`} />
          </div>

          {/* Répartition */}
          <div className="card" style={{ padding: '1.8rem' }}>
            <h3 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, marginBottom: '1.4rem' }}>Répartition des revenus</h3>
            {totalRevenue > 0 && [
              ['Commissions transactions', totalCommission, C.green],
              ['Abonnements vendeurs',     totalSubs,       C.blue],
            ].map(([label, amount, col]) => (
              <div key={label} style={{ marginBottom: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '.4rem' }}>
                  <span style={{ fontSize: '.9rem' }}>{label}</span>
                  <span style={{ fontWeight: 700, color: col }}>{fmtXOF(amount)} ({Math.round(amount/totalRevenue*100)}%)</span>
                </div>
                <div style={{ height: 7, background: 'rgba(255,255,255,.07)', borderRadius: 4 }}>
                  <div style={{ height: '100%', width: `${amount/totalRevenue*100}%`, background: col, borderRadius: 4, transition: 'width 1s ease' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Monétisation ────────────────────────────────────── */}
      {page === 'monetization' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Commission */}
          <div className="card" style={{ padding: '2rem' }}>
            <h3 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: '1.1rem', marginBottom: '1.3rem' }}>📊 Commission par transaction</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '1rem' }}>
              <div style={{ flex: 1 }}>
                <input type="range" min={1} max={30} value={commission} onChange={e => setCommission(+e.target.value)}
                  style={{ width: '100%', accentColor: C.red, cursor: 'pointer' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', color: C.muted, fontSize: '.72rem', marginTop: '.3rem' }}>
                  <span>1%</span><span>30%</span>
                </div>
              </div>
              <div style={{ background: `linear-gradient(135deg,${C.red},${C.orange})`, borderRadius: 16, padding: '.8rem 1.4rem', fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: '1.8rem', minWidth: 85, textAlign: 'center' }}>
                {commission}%
              </div>
            </div>
            <div style={{ background: 'rgba(255,255,255,.04)', borderRadius: 12, padding: '1rem', display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
              {[[50000,'50k'],[200000,'200k'],[1000000,'1M']].map(([base,label]) => (
                <div key={label}>
                  <div style={{ fontSize: '.75rem', color: C.muted }}>Sur {label} XOF</div>
                  <div style={{ fontWeight: 700, color: C.green }}>{fmtXOF(Math.round(base*commission/100))}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Plans */}
          <div className="card" style={{ padding: '2rem' }}>
            <h3 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: '1.1rem', marginBottom: '1.3rem' }}>⭐ Prix des abonnements (XOF/mois)</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: '1rem', marginBottom: '1.4rem' }}>
              {[['sub_starter_xof',C.blue,'Starter'],['sub_pro_xof',C.red,'Pro'],['sub_business_xof',C.purple,'Business']].map(([key,col,label]) => (
                <div key={key} className="card" style={{ padding: '1.2rem' }}>
                  <div style={{ fontWeight: 700, color: col, marginBottom: '.6rem' }}>{label}</div>
                  <input type="number" className="nx-input" value={plans[key]}
                    onChange={e => setPlans(p => ({ ...p, [key]: +e.target.value }))}
                    style={{ padding: '.6rem .8rem', fontSize: '.9rem' }} />
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <button className="nx-btn" onClick={saveConfig} style={{ padding: '.72rem 1.8rem', fontSize: '.88rem' }}>💾 Sauvegarder</button>
              {saved && <span style={{ color: C.green, fontSize: '.88rem', fontWeight: 600 }}>✓ Sauvegardé !</span>}
            </div>
          </div>
        </div>
      )}

      {/* ── Transactions ────────────────────────────────────── */}
      {page === 'transactions' && (
        <div className="card" style={{ overflow: 'hidden' }}>
          <div style={{ padding: '1.2rem 1.5rem', borderBottom: `1px solid ${C.border}`, display: 'grid', gridTemplateColumns: '2fr 1.5fr 1fr 1fr 100px', gap: '1rem', fontSize: '.75rem', fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: '.08em' }}>
            <span>Service</span><span>Parties</span><span>Montant</span><span>Commission</span><span>Statut</span>
          </div>
          {stats.orders.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: C.muted }}>Aucune transaction.</div>
          ) : stats.orders.map((o, i) => (
            <div key={i} style={{ padding: '1rem 1.5rem', borderBottom: `1px solid ${C.border}`, display: 'grid', gridTemplateColumns: '2fr 1.5fr 1fr 1fr 100px', gap: '1rem', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: '.88rem' }}>{o.service?.title || '—'}</div>
                <div style={{ fontSize: '.75rem', color: C.muted }}>{new Date(o.created_at).toLocaleDateString('fr-FR')}</div>
              </div>
              <div style={{ fontSize: '.8rem', color: C.muted }}>{o.buyer?.full_name || '—'} → {o.seller?.full_name || '—'}</div>
              <div style={{ fontWeight: 600 }}>{fmtXOF(o.amount_xof)}</div>
              <div style={{ fontWeight: 700, color: C.green }}>+{fmtXOF(o.commission_xof)}</div>
              <StatusBadge status={o.status} />
            </div>
          ))}
          <div style={{ padding: '1rem 1.5rem', background: 'rgba(107,203,119,.05)', display: 'flex', justifyContent: 'flex-end', gap: '2rem' }}>
            <span style={{ color: C.muted, fontSize: '.88rem' }}>Total commissions :</span>
            <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, color: C.green }}>
              {fmtXOF(stats.orders.reduce((s,o) => s+(o.commission_xof||0), 0))}
            </span>
          </div>
        </div>
      )}

      {/* ── Utilisateurs ────────────────────────────────────── */}
      {page === 'users' && (
        <div className="card" style={{ overflow: 'hidden' }}>
          <div style={{ padding: '1.2rem 1.5rem', borderBottom: `1px solid ${C.border}`, display: 'grid', gridTemplateColumns: '2fr 2fr 1fr', gap: '1rem', fontSize: '.75rem', fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: '.08em' }}>
            <span>Utilisateur</span><span>Email</span><span>Rôle</span>
          </div>
          {stats.users.map((u, i) => (
            <div key={i} style={{ padding: '1rem 1.5rem', borderBottom: `1px solid ${C.border}`, display: 'grid', gridTemplateColumns: '2fr 2fr 1fr', gap: '1rem', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '.65rem' }}>
                <div style={{ width: 34, height: 34, borderRadius: '50%', background: `linear-gradient(135deg,${C.red},${C.orange})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '.85rem', flexShrink: 0 }}>
                  {(u.full_name || u.email || '?')[0].toUpperCase()}
                </div>
                <span style={{ fontWeight: 600, fontSize: '.9rem' }}>{u.full_name || '—'}</span>
              </div>
              <span style={{ fontSize: '.82rem', color: C.muted }}>{u.email}</span>
              <Badge color={u.role==='admin' ? C.yellow : u.role==='seller' ? C.red : C.blue}>
                {u.role==='admin' ? '⭐ Admin' : u.role==='seller' ? '🎯 Vendeur' : '🛒 Acheteur'}
              </Badge>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
