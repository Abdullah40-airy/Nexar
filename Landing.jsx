import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { SectionTitle } from '../components/UI'
import { CATEGORIES, C } from '../lib/constants'

export default function Landing({ onOpenAuth }) {
  const [search,     setSearch]     = useState('')
  const [hoveredCat, setHoveredCat] = useState(null)
  const navigate = useNavigate()

  return (
    <div style={{ fontFamily: "'Outfit',sans-serif", color: '#fff' }}>

      {/* ── Hero ─────────────────────────────────────────────── */}
      <section style={{ minHeight: '92vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative', padding: '6rem 2rem 4rem', textAlign: 'center', overflow: 'hidden' }}>
        {/* Blobs */}
        {[
          { top:'10%', left:'5%',  size:380, color:'rgba(255,107,107,.13)', delay:'0s' },
          { top:'55%', right:'5%', size:320, color:'rgba(77,150,255,.1)',   delay:'2s' },
          { bottom:'12%', left:'30%', size:280, color:'rgba(107,203,119,.09)', delay:'4s' },
        ].map((b,i) => (
          <div key={i} style={{ position:'absolute', borderRadius:'50%', width:b.size, height:b.size, background:b.color, filter:'blur(80px)', top:b.top, left:b.left, right:b.right, bottom:b.bottom, animation:`float ${8+i*2}s ease-in-out infinite`, animationDelay:b.delay, pointerEvents:'none' }} />
        ))}
        <div style={{ position:'absolute', inset:0, backgroundImage:'linear-gradient(rgba(255,255,255,.02) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.02) 1px,transparent 1px)', backgroundSize:'55px 55px', pointerEvents:'none' }} />

        <div style={{ position:'relative', maxWidth:720, animation:'fadeUp .9s ease' }}>
          <div style={{ display:'inline-flex', alignItems:'center', gap:'.5rem', background:'rgba(255,107,107,.12)', border:'1px solid rgba(255,107,107,.3)', borderRadius:50, padding:'.38rem 1rem', marginBottom:'1.8rem', fontSize:'.82rem', color:C.orange, fontWeight:600 }}>
            <span style={{ animation:'pulse 2s infinite' }}>✦</span> La marketplace des talents — Niger
          </div>

          <h1 style={{ fontFamily:"'Syne',sans-serif", fontSize:'clamp(2.4rem,6.5vw,5rem)', fontWeight:800, lineHeight:1.05, letterSpacing:'-.02em', marginBottom:'1.4rem' }}>
            Trouvez le{' '}
            <span style={{ background:`linear-gradient(135deg,${C.red},${C.orange},${C.yellow})`, backgroundSize:'200% 200%', WebkitBackgroundClip:'text', backgroundClip:'text', WebkitTextFillColor:'transparent', animation:'gradShift 4s ease infinite' }}>service parfait</span>
            <br />en quelques secondes.
          </h1>

          <p style={{ fontSize:'1.05rem', color:C.muted, marginBottom:'2.4rem', lineHeight:1.65 }}>
            Des prestataires qualifiés disponibles maintenant.<br />Paiement 100% Mobile Money (XOF).
          </p>

          {/* Search */}
          <div style={{ display:'flex', maxWidth:540, margin:'0 auto 3rem', background:'rgba(255,255,255,.07)', border:'1px solid rgba(255,255,255,.12)', borderRadius:60, padding:'.4rem .4rem .4rem 1.4rem' }}>
            <input
              value={search} onChange={e=>setSearch(e.target.value)}
              placeholder="Que cherchez-vous ? (développeur, designer...)"
              style={{ flex:1, background:'transparent', border:'none', outline:'none', color:'#fff', fontSize:'.93rem', fontFamily:"'Outfit',sans-serif" }}
              onKeyDown={e => { if(e.key==='Enter') { onOpenAuth('login') } }}
            />
            <button className="nx-btn" style={{ whiteSpace:'nowrap', padding:'.65rem 1.4rem', fontSize:'.9rem' }} onClick={() => onOpenAuth('login')}>Chercher</button>
          </div>

          {/* Stats */}
          <div style={{ display:'flex', gap:'2rem', justifyContent:'center', flexWrap:'wrap' }}>
            {[[C.red,'12k+ Prestataires'],[C.green,'98% Satisfaction'],[C.blue,'40+ Catégories']].map(([col,l])=>(
              <div key={l} style={{ display:'flex', alignItems:'center', gap:'.45rem' }}>
                <div style={{ width:7, height:7, borderRadius:'50%', background:col }} />
                <span style={{ fontSize:'.88rem', color:C.muted, fontWeight:500 }}>{l}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Catégories ───────────────────────────────────────── */}
      <section style={{ padding:'5rem 2rem', maxWidth:1050, margin:'0 auto' }}>
        <SectionTitle>Explorez nos catégories</SectionTitle>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(170px,1fr))', gap:'.9rem' }}>
          {CATEGORIES.map((c,i)=>(
            <div key={i}
              onMouseEnter={()=>setHoveredCat(i)} onMouseLeave={()=>setHoveredCat(null)}
              onClick={()=>onOpenAuth('login')}
              style={{ background:'rgba(255,255,255,.04)', border:`1px solid ${hoveredCat===i ? c.color+'55' : 'rgba(255,255,255,.08)'}`, borderRadius:18, padding:'1.6rem 1rem', textAlign:'center', cursor:'pointer', transition:'all .25s', transform:hoveredCat===i ? 'translateY(-5px)' : 'none' }}>
              <div style={{ fontSize:'2.2rem', marginBottom:'.7rem', filter:hoveredCat===i ? `drop-shadow(0 0 10px ${c.color})` : 'none', transition:'filter .3s' }}>{c.icon}</div>
              <div style={{ fontWeight:600, fontSize:'.9rem', color:hoveredCat===i ? c.color : C.text, transition:'color .25s' }}>{c.id}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Comment ça marche ────────────────────────────────── */}
      <section style={{ padding:'5rem 2rem', background:'rgba(255,255,255,.02)', borderTop:`1px solid ${C.border}`, borderBottom:`1px solid ${C.border}` }}>
        <div style={{ maxWidth:1050, margin:'0 auto' }}>
          <SectionTitle>Comment ça marche ?</SectionTitle>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))', gap:'1.5rem' }}>
            {[
              { num:'01', icon:'🔍', title:'Cherchez', desc:'Parcourez les services ou décrivez votre besoin.', color:C.red },
              { num:'02', icon:'🤝', title:'Connectez', desc:'Choisissez un prestataire et discutez des détails.', color:C.green },
              { num:'03', icon:'💳', title:'Payez',    desc:'Réglez via Mobile Money en toute sécurité.', color:C.blue },
              { num:'04', icon:'🚀', title:'Profitez', desc:'Recevez votre service et évaluez le prestataire.', color:C.purple },
            ].map((s,i)=>(
              <div key={i} style={{ background:'rgba(255,255,255,.03)', border:`1px solid ${C.border}`, borderRadius:22, padding:'2.2rem 1.8rem', textAlign:'center', transition:'all .3s' }}
                onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,.06)'}
                onMouseOut={e=>e.currentTarget.style.background='rgba(255,255,255,.03)'}
              >
                <div style={{ fontSize:'.72rem', fontWeight:700, color:s.color, letterSpacing:'.2em', marginBottom:'.8rem', opacity:.7 }}>{s.num}</div>
                <div style={{ fontSize:'2.5rem', marginBottom:'.8rem' }}>{s.icon}</div>
                <h3 style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:'1.2rem', marginBottom:'.6rem', color:s.color }}>{s.title}</h3>
                <p style={{ color:C.muted, lineHeight:1.65, fontSize:'.9rem' }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────── */}
      <section style={{ padding:'6rem 2rem', textAlign:'center', position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', inset:0, background:'radial-gradient(ellipse at center,rgba(255,107,107,.09) 0%,transparent 70%)', pointerEvents:'none' }} />
        <div style={{ position:'relative', maxWidth:560, margin:'0 auto' }}>
          <h2 style={{ fontFamily:"'Syne',sans-serif", fontSize:'clamp(1.8rem,4.5vw,2.8rem)', fontWeight:800, marginBottom:'1rem' }}>Prêt à commencer ?</h2>
          <p style={{ color:C.muted, marginBottom:'2.2rem', lineHeight:1.65 }}>Rejoignez des milliers d'acheteurs et vendeurs au Niger.</p>
          <div style={{ display:'flex', gap:'1rem', justifyContent:'center', flexWrap:'wrap' }}>
            <button className="nx-btn"     style={{ fontSize:'.95rem', padding:'.88rem 2rem' }} onClick={()=>onOpenAuth('register')}>Je cherche un service</button>
            <button className="nx-btn-out" style={{ fontSize:'.95rem', padding:'.88rem 2rem' }} onClick={()=>onOpenAuth('register')}>Je propose un service</button>
          </div>
          <div style={{ marginTop:'2rem', display:'flex', gap:'1.5rem', justifyContent:'center', flexWrap:'wrap' }}>
            {['🟠 Orange Money','🔴 Airtel Money','🔒 Paiement sécurisé'].map(l=>(
              <span key={l} style={{ display:'flex', alignItems:'center', gap:'.4rem', color:C.muted, fontSize:'.85rem' }}>{l}</span>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
