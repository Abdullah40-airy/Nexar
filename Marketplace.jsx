import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { getServices } from '../lib/supabase'
import { fmtXOF } from '../lib/flutterwave'
import { Badge, EmptyState, Overlay, ModalBox } from '../components/UI'
import PaymentModal from '../components/PaymentModal'
import { CATEGORIES, C } from '../lib/constants'

export default function Marketplace() {
  const { user } = useAuth()
  const [services, setServices] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [search,   setSearch]   = useState('')
  const [cat,      setCat]      = useState('Tout')
  const [selected, setSelected] = useState(null)
  const [paying,   setPaying]   = useState(null)
  const [notif,    setNotif]    = useState('')

  const allCats = ['Tout', ...CATEGORIES.map(c => c.id)]

  const load = async () => {
    setLoading(true)
    try {
      const data = await getServices({ category: cat !== 'Tout' ? cat : undefined, search })
      setServices(data)
    } catch(e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [cat, search])

  const notify = (msg) => { setNotif(msg); setTimeout(() => setNotif(''), 3000) }

  return (
    <div className="fade-up">
      <h1 style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:'1.8rem', marginBottom:'.4rem' }}>Marketplace 🛍️</h1>
      <p style={{ color:C.muted, marginBottom:'2rem' }}>Trouvez le prestataire idéal pour votre projet.</p>

      {/* Filtres */}
      <div style={{ display:'flex', gap:'.8rem', marginBottom:'1.5rem', flexWrap:'wrap', alignItems:'center' }}>
        <input className="nx-input" placeholder="🔍 Rechercher un service..." value={search} onChange={e=>setSearch(e.target.value)} style={{ maxWidth:280 }} />
        <div style={{ display:'flex', gap:'.4rem', flexWrap:'wrap' }}>
          {allCats.map(c=>(
            <button key={c} className={`tab ${cat===c ? 'on' : 'off'}`} onClick={()=>setCat(c)}>{c}</button>
          ))}
        </div>
      </div>

      {/* Grille */}
      {loading ? (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:'1rem' }}>
          {[1,2,3,4,5,6].map(i=>(
            <div key={i} style={{ background:'rgba(255,255,255,.04)', border:`1px solid ${C.border}`, borderRadius:20, height:340, animation:'pulse 1.5s ease-in-out infinite' }} />
          ))}
        </div>
      ) : services.length === 0 ? (
        <EmptyState icon="🔍" message="Aucun service trouvé. Essayez une autre recherche." />
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:'1rem' }}>
          {services.map(s=>(
            <div key={s.id} className="service-card card" style={{ cursor:'pointer' }} onClick={()=>setSelected(s)}>
              <div style={{ background:`linear-gradient(135deg,rgba(255,107,107,.15),rgba(255,159,67,.1))`, padding:'1.8rem', fontSize:'3rem', textAlign:'center' }}>
                {s.image_url || '📦'}
              </div>
              <div style={{ padding:'1.2rem' }}>
                <Badge color={C.blue}>{s.category}</Badge>
                <h3 style={{ fontWeight:700, fontSize:'1rem', margin:'.6rem 0 .4rem', lineHeight:1.3 }}>{s.title}</h3>
                <p style={{ fontSize:'.82rem', color:C.muted, marginBottom:'.8rem', lineHeight:1.55 }}>{s.description}</p>
                <div style={{ display:'flex', alignItems:'center', gap:'.5rem', marginBottom:'.8rem' }}>
                  {s.rating > 0 && <><span style={{ color:C.yellow, fontSize:'.9rem' }}>★</span><span style={{ fontWeight:700, fontSize:'.88rem' }}>{s.rating}</span><span style={{ color:C.muted, fontSize:'.8rem' }}>({s.reviews_count || 0})</span></>}
                  <span style={{ color:C.muted, fontSize:'.8rem', marginLeft:'auto' }}>⏱ {s.delivery_days}j</span>
                </div>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <span style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:'1.1rem', color:C.green }}>{fmtXOF(s.price_xof)}</span>
                  {user ? (
                    <button className="nx-btn" style={{ padding:'.5rem 1.1rem', fontSize:'.82rem' }} onClick={e=>{e.stopPropagation();setPaying(s)}}>Commander</button>
                  ) : (
                    <Badge color={C.muted}>Connexion requise</Badge>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal détail */}
      {selected && (
        <Overlay onClose={()=>setSelected(null)}>
          <ModalBox maxWidth={500}>
            <div style={{ fontSize:'3rem', textAlign:'center', marginBottom:'1rem' }}>{selected.image_url || '📦'}</div>
            <Badge color={C.blue}>{selected.category}</Badge>
            <h2 style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:'1.4rem', margin:'.7rem 0 .5rem' }}>{selected.title}</h2>
            <p style={{ color:C.muted, lineHeight:1.65, marginBottom:'1rem' }}>{selected.description}</p>
            <div style={{ display:'flex', gap:'1.5rem', marginBottom:'1.5rem', flexWrap:'wrap' }}>
              <div><div style={{ fontSize:'.75rem', color:C.muted }}>Note</div><div style={{ fontWeight:700, color:C.yellow }}>★ {selected.rating || 'Nouveau'}</div></div>
              <div><div style={{ fontSize:'.75rem', color:C.muted }}>Livraison</div><div style={{ fontWeight:700 }}>{selected.delivery_days} jours</div></div>
              <div><div style={{ fontSize:'.75rem', color:C.muted }}>Vendeur</div><div style={{ fontWeight:700 }}>{selected.seller?.full_name || '—'}</div></div>
              <div><div style={{ fontSize:'.75rem', color:C.muted }}>Prix</div><div style={{ fontWeight:700, color:C.green }}>{fmtXOF(selected.price_xof)}</div></div>
            </div>
            <div style={{ display:'flex', gap:'.8rem' }}>
              {user ? (
                <button className="nx-btn" style={{ flex:1, padding:'.88rem', justifyContent:'center' }} onClick={()=>{setSelected(null);setPaying(selected)}}>Commander — {fmtXOF(selected.price_xof)}</button>
              ) : (
                <button className="nx-btn" style={{ flex:1, padding:'.88rem', justifyContent:'center' }} onClick={()=>setSelected(null)}>Connexion pour commander</button>
              )}
              <button onClick={()=>setSelected(null)} className="nx-btn-ghost" style={{ padding:'.88rem 1.2rem' }}>✕</button>
            </div>
          </ModalBox>
        </Overlay>
      )}

      {/* Payment modal */}
      {paying && (
        <PaymentModal
          service={paying}
          onClose={()=>setPaying(null)}
          onSuccess={()=>{ setPaying(null); notify('✅ Commande confirmée !'); load() }}
        />
      )}

      {/* Notification */}
      {notif && <div style={{ position:'fixed', top:'1.2rem', right:'1.2rem', background:'rgba(107,203,119,.15)', border:'1px solid rgba(107,203,119,.35)', borderRadius:14, padding:'.75rem 1.2rem', color:C.green, fontWeight:600, fontSize:'.88rem', zIndex:500, animation:'slideDown .3s ease' }}>{notif}</div>}
    </div>
  )
}
