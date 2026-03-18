import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { getMyOrders, getMyServices, createService, getMySubscription } from '../lib/supabase'
import { fmtXOF } from '../lib/flutterwave'
import { Badge, StatusBadge, EmptyState, MetricCard, Overlay, ModalBox } from '../components/UI'
import { CATEGORIES, PLANS, C } from '../lib/constants'

export default function SellerDashboard() {
  const { user } = useAuth()
  const [page,        setPage]        = useState('orders')
  const [orders,      setOrders]      = useState([])
  const [services,    setServices]    = useState([])
  const [sub,         setSub]         = useState(null)
  const [loading,     setLoading]     = useState(true)
  const [showNew,     setShowNew]     = useState(false)
  const [saving,      setSaving]      = useState(false)
  const [notif,       setNotif]       = useState('')
  const [newSvc, setNewSvc] = useState({ title:'', category:'Développement', price_xof:'', delivery_days:'3', description:'' })

  const notify = (msg) => { setNotif(msg); setTimeout(() => setNotif(''), 3000) }

  useEffect(() => {
    Promise.all([
      getMyOrders('seller'),
      getMyServices(),
      getMySubscription(),
    ]).then(([ord, svc, s]) => {
      setOrders(ord || [])
      setServices(svc || [])
      setSub(s)
      setLoading(false)
    }).catch(console.error)
  }, [])

  const earnings      = orders.filter(o=>o.status==='completed').reduce((s,o)=>s+o.seller_amount_xof, 0)
  const totalOrders   = orders.length
  const activeServices = services.filter(s=>s.is_active).length

  const saveService = async () => {
    if (!newSvc.title || !newSvc.price_xof) return
    setSaving(true)
    try {
      const created = await createService({
        ...newSvc,
        price_xof:     parseInt(newSvc.price_xof),
        delivery_days: parseInt(newSvc.delivery_days),
        is_active:     true,
      })
      setServices(prev => [...prev, created])
      setShowNew(false)
      setNewSvc({ title:'', category:'Développement', price_xof:'', delivery_days:'3', description:'' })
      notify('✅ Service publié avec succès !')
    } catch(e) {
      notify(`❌ ${e.message}`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fade-up">
      <h1 style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:'1.8rem', marginBottom:'.4rem' }}>Espace Vendeur 🎯</h1>
      <p style={{ color:C.muted, marginBottom:'1.5rem' }}>Gérez vos services et commandes.</p>

      {/* Métriques */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))', gap:'1rem', marginBottom:'2rem' }}>
        <MetricCard icon="💰" value={fmtXOF(earnings)}  label="Revenus"          color={C.green}  />
        <MetricCard icon="📦" value={totalOrders}        label="Commandes"        color={C.blue}   />
        <MetricCard icon="🎯" value={activeServices}     label="Services actifs"  color={C.orange} />
        <MetricCard icon="⭐" value={sub?.plan?.toUpperCase() || 'Gratuit'} label="Abonnement" color={sub ? C.yellow : C.muted} />
      </div>

      {/* Tabs */}
      <div style={{ display:'flex', gap:'.5rem', marginBottom:'1.5rem', flexWrap:'wrap' }}>
        {[['orders','📦 Commandes'],['services','🎯 Mes services'],['plans','⭐ Plans']].map(([p,l])=>(
          <button key={p} className={`tab ${page===p?'on':'off'}`} onClick={()=>setPage(p)}>{l}</button>
        ))}
      </div>

      {/* Commandes */}
      {page === 'orders' && (
        loading ? <p style={{ color:C.muted }}>Chargement...</p> :
        orders.length === 0 ? <EmptyState icon="📭" message="Aucune commande reçue." /> :
        <div style={{ display:'flex', flexDirection:'column', gap:'.8rem' }}>
          {orders.map(o=>(
            <div key={o.id} className="card" style={{ padding:'1.2rem', display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:'1rem' }}>
              <div>
                <div style={{ fontWeight:700 }}>{o.service?.title || '—'}</div>
                <div style={{ fontSize:'.8rem', color:C.muted }}>De: {o.buyer?.full_name || '—'} · {new Date(o.created_at).toLocaleDateString('fr-FR')}</div>
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:'1rem' }}>
                <div style={{ textAlign:'right' }}>
                  <div style={{ fontWeight:700, color:C.green }}>{fmtXOF(o.seller_amount_xof)}</div>
                  <div style={{ fontSize:'.72rem', color:C.muted }}>après commission</div>
                </div>
                <StatusBadge status={o.status} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Mes services */}
      {page === 'services' && (
        <div>
          <div style={{ display:'flex', justifyContent:'flex-end', marginBottom:'1rem' }}>
            <button className="nx-btn" style={{ padding:'.65rem 1.4rem', fontSize:'.88rem' }} onClick={()=>setShowNew(true)}>+ Nouveau service</button>
          </div>
          {services.length === 0 ? <EmptyState icon="📭" message="Aucun service publié." /> :
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(240px,1fr))', gap:'1rem' }}>
              {services.map(s=>(
                <div key={s.id} className="card" style={{ padding:'1.3rem' }}>
                  <div style={{ fontSize:'2rem', marginBottom:'.6rem' }}>{s.image_url || '📦'}</div>
                  <Badge color={C.blue}>{s.category}</Badge>
                  <div style={{ fontWeight:700, fontSize:'.95rem', margin:'.5rem 0 .3rem', lineHeight:1.3 }}>{s.title}</div>
                  <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, color:C.green }}>{fmtXOF(s.price_xof)}</div>
                  <div style={{ fontSize:'.75rem', color:C.muted, marginTop:'.3rem' }}>⏱ {s.delivery_days} jours</div>
                </div>
              ))}
            </div>
          }

          {/* Modal nouveau service */}
          {showNew && (
            <Overlay onClose={()=>setShowNew(false)}>
              <ModalBox>
                <h2 style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:'1.4rem', color:'#fff', marginBottom:'1.5rem' }}>Publier un service</h2>
                <div style={{ display:'flex', flexDirection:'column', gap:'.85rem' }}>
                  <input className="nx-input" placeholder="Titre du service *" value={newSvc.title} onChange={e=>setNewSvc(s=>({...s,title:e.target.value}))} />
                  <select className="nx-input" value={newSvc.category} onChange={e=>setNewSvc(s=>({...s,category:e.target.value}))}>
                    {CATEGORIES.map(c=><option key={c.id}>{c.id}</option>)}
                  </select>
                  <input className="nx-input" placeholder="Prix (XOF) *" type="number" value={newSvc.price_xof} onChange={e=>setNewSvc(s=>({...s,price_xof:e.target.value}))} />
                  <input className="nx-input" placeholder="Délai de livraison (jours)" type="number" value={newSvc.delivery_days} onChange={e=>setNewSvc(s=>({...s,delivery_days:e.target.value}))} />
                  <textarea className="nx-input" placeholder="Description du service..." rows={4} value={newSvc.description} onChange={e=>setNewSvc(s=>({...s,description:e.target.value}))} />
                </div>
                <div style={{ display:'flex', gap:'.8rem', marginTop:'1.4rem' }}>
                  <button className="nx-btn" onClick={saveService} disabled={saving} style={{ flex:1, padding:'.85rem', justifyContent:'center' }}>
                    {saving ? 'Publication...' : 'Publier'}
                  </button>
                  <button onClick={()=>setShowNew(false)} className="nx-btn-ghost" style={{ padding:'.85rem 1.2rem' }}>Annuler</button>
                </div>
              </ModalBox>
            </Overlay>
          )}
        </div>
      )}

      {/* Plans */}
      {page === 'plans' && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:'1rem' }}>
          {PLANS.map(p=>(
            <div key={p.id} style={{ background: p.featured ? 'rgba(255,107,107,.06)' : 'rgba(255,255,255,.04)', border:`1.5px solid ${p.featured ? C.red : C.border}`, borderRadius:22, padding:'1.8rem', transition:'transform .3s' }}>
              {p.featured && <Badge color={C.red}>⭐ Populaire</Badge>}
              <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:'1.1rem', color:p.color, margin:'.6rem 0 .3rem' }}>{p.name}</div>
              <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:'1.9rem', marginBottom:'1rem' }}>
                {/* Prix depuis la config Supabase — affiché en dur pour démo */}
                {p.id==='starter'?'5 000':p.id==='pro'?'15 000':'40 000'} XOF
                <span style={{ fontSize:'.8rem', fontWeight:400, color:C.muted }}>/mois</span>
              </div>
              {p.features.map((f,j)=>(
                <div key={j} style={{ display:'flex', gap:'.45rem', fontSize:'.82rem', color:C.muted, marginBottom:'.35rem' }}>
                  <span style={{ color:p.color }}>✓</span>{f}
                </div>
              ))}
              <button className="nx-btn" style={{ width:'100%', marginTop:'1.2rem', padding:'.72rem', fontSize:'.85rem', justifyContent:'center', background: sub?.plan===p.id ? C.green : undefined }}>
                {sub?.plan === p.id ? '✓ Plan actuel' : 'Choisir ce plan'}
              </button>
            </div>
          ))}
        </div>
      )}

      {notif && <div style={{ position:'fixed', top:'1.2rem', right:'1.2rem', background:`${notif.startsWith('✅') ? 'rgba(107,203,119,.15)' : 'rgba(255,107,107,.15)'}`, border:`1px solid ${notif.startsWith('✅') ? 'rgba(107,203,119,.35)' : 'rgba(255,107,107,.35)'}`, borderRadius:14, padding:'.75rem 1.2rem', color: notif.startsWith('✅') ? C.green : C.red, fontWeight:600, fontSize:'.88rem', zIndex:500 }}>{notif}</div>}
    </div>
  )
}
