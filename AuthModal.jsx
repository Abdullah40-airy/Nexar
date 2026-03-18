import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { signIn, signUp, signInWithGoogle, resetPassword } from '../lib/supabase'
import { Logo, Spinner, Overlay, ModalBox } from './UI'
import { C } from '../lib/constants'

export default function AuthModal({ onClose, defaultMode = 'login' }) {
  const [mode, setMode]     = useState(defaultMode)
  const [role, setRole]     = useState('buyer')
  const [loading, setLoading] = useState(false)
  const [error, setError]   = useState('')
  const [success, setSuccess] = useState('')
  const [form, setForm]     = useState({ name: '', email: '', password: '', confirm: '', phone: '' })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const submit = async () => {
    setError(''); setSuccess('')
    if (mode === 'forgot') {
      if (!form.email) return setError('Entrez votre email.')
      setLoading(true)
      try { await resetPassword(form.email); setSuccess('Email de réinitialisation envoyé !') }
      catch (e) { setError(e.message) }
      setLoading(false); return
    }
    if (!form.email || !form.password) return setError('Remplissez tous les champs.')
    if (mode === 'register') {
      if (!form.name)                        return setError('Entrez votre nom.')
      if (form.password !== form.confirm)    return setError('Les mots de passe ne correspondent pas.')
      if (form.password.length < 6)         return setError('Mot de passe trop court (min. 6).')
    }
    setLoading(true)
    try {
      if (mode === 'login') {
        await signIn({ email: form.email, password: form.password })
      } else {
        await signUp({ email: form.email, password: form.password, fullName: form.name, role, phone: form.phone })
        setSuccess('Compte créé ! Vérifiez votre email pour confirmer.')
        setLoading(false); return
      }
      onClose()
    } catch (e) {
      const msgs = {
        'Invalid login credentials': 'Email ou mot de passe incorrect.',
        'Email not confirmed':        'Confirmez votre email avant de vous connecter.',
        'User already registered':    'Un compte existe déjà avec cet email.',
      }
      setError(msgs[e.message] || e.message)
    }
    setLoading(false)
  }

  const handleGoogle = async () => {
    try { await signInWithGoogle() }
    catch (e) { setError(e.message) }
  }

  const inputStyle = { marginBottom: 0 }

  return (
    <Overlay onClose={onClose}>
      <ModalBox>
        {/* Fermer */}
        <button onClick={onClose} style={{ position: 'absolute', top: '1.2rem', right: '1.2rem', background: 'rgba(255,255,255,.07)', border: 'none', color: '#fff', width: 32, height: 32, borderRadius: '50%', cursor: 'pointer', fontSize: '.95rem' }}>✕</button>

        <Logo size={0.9} />

        <h2 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: '1.55rem', marginTop: '1.4rem', marginBottom: '.3rem', color: '#fff' }}>
          {mode === 'login' ? 'Bon retour 👋' : mode === 'register' ? 'Créer un compte' : 'Mot de passe oublié'}
        </h2>
        <p style={{ color: C.muted, fontSize: '.88rem', marginBottom: '1.6rem' }}>
          {mode === 'login' ? 'Connectez-vous à votre espace Nexara.' : mode === 'register' ? 'Rejoignez Nexara gratuitement.' : 'On vous envoie un lien de réinitialisation.'}
        </p>

        {/* Rôle (inscription) */}
        {mode === 'register' && (
          <div style={{ display: 'flex', gap: '.55rem', marginBottom: '1.2rem' }}>
            {[['buyer','🛒 Acheteur'],['seller','🎯 Vendeur']].map(([r,l]) => (
              <button key={r} onClick={() => setRole(r)} style={{ flex: 1, padding: '.65rem', borderRadius: 12, border: `1.5px solid ${role===r ? C.red : 'rgba(255,255,255,.1)'}`, background: role===r ? 'rgba(255,107,107,.1)' : 'transparent', color: role===r ? C.red : C.muted, fontWeight: 600, cursor: 'pointer', fontFamily: "'Outfit',sans-serif", fontSize: '.88rem', transition: 'all .2s' }}>{l}</button>
            ))}
          </div>
        )}

        {/* Champs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '.85rem' }}>
          {mode === 'register' && <input className="nx-input" placeholder="Nom complet" value={form.name} onChange={e=>set('name',e.target.value)} />}
          <input className="nx-input" type="email" placeholder="Email" value={form.email} onChange={e=>set('email',e.target.value)} />
          {mode !== 'forgot' && <input className="nx-input" type="password" placeholder="Mot de passe" value={form.password} onChange={e=>set('password',e.target.value)} onKeyDown={e=>e.key==='Enter'&&submit()} />}
          {mode === 'register' && <>
            <input className="nx-input" type="password" placeholder="Confirmer le mot de passe" value={form.confirm} onChange={e=>set('confirm',e.target.value)} />
            <input className="nx-input" type="tel" placeholder="Téléphone (+227...)" value={form.phone} onChange={e=>set('phone',e.target.value)} />
          </>}
        </div>

        {mode === 'login' && (
          <div style={{ textAlign: 'right', marginTop: '.5rem' }}>
            <span onClick={() => { setMode('forgot'); setError('') }} style={{ color: C.red, fontSize: '.82rem', cursor: 'pointer', fontWeight: 500 }}>Mot de passe oublié ?</span>
          </div>
        )}

        {error   && <div style={{ marginTop: '.8rem', background: 'rgba(255,107,107,.1)', border: '1px solid rgba(255,107,107,.3)', borderRadius: 10, padding: '.65rem 1rem', color: C.red, fontSize: '.83rem' }}>⚠ {error}</div>}
        {success && <div style={{ marginTop: '.8rem', background: 'rgba(107,203,119,.1)', border: '1px solid rgba(107,203,119,.3)', borderRadius: 10, padding: '.65rem 1rem', color: C.green, fontSize: '.83rem' }}>✓ {success}</div>}

        <button className="nx-btn" onClick={submit} disabled={loading} style={{ width: '100%', marginTop: '1.3rem', padding: '.88rem', justifyContent: 'center' }}>
          {loading ? <><Spinner />{mode === 'login' ? 'Connexion...' : mode === 'register' ? 'Création...' : 'Envoi...'}</> : mode === 'login' ? 'Se connecter' : mode === 'register' ? 'Créer mon compte' : 'Envoyer le lien'}
        </button>

        {/* Google */}
        {mode !== 'forgot' && <>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', margin: '1.2rem 0' }}>
            <div style={{ flex: 1, height: 1, background: C.border }} />
            <span style={{ color: C.muted, fontSize: '.8rem' }}>ou</span>
            <div style={{ flex: 1, height: 1, background: C.border }} />
          </div>
          <button onClick={handleGoogle} style={{ width: '100%', background: 'rgba(255,255,255,.06)', border: `1px solid ${C.border}`, borderRadius: 14, padding: '.8rem', color: '#fff', fontFamily: "'Outfit',sans-serif", fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '.7rem', fontSize: '.9rem', transition: 'background .2s' }}
            onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,.1)'}
            onMouseOut={e=>e.currentTarget.style.background='rgba(255,255,255,.06)'}
          >
            <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.29-8.16 2.29-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
            Continuer avec Google
          </button>
        </>}

        <p style={{ textAlign: 'center', marginTop: '1.2rem', color: C.muted, fontSize: '.83rem' }}>
          {mode === 'login'
            ? <>Pas de compte ? <span onClick={()=>{setMode('register');setError('')}} style={{color:C.red,cursor:'pointer',fontWeight:600}}>S'inscrire</span></>
            : mode === 'register'
              ? <>Déjà un compte ? <span onClick={()=>{setMode('login');setError('')}} style={{color:C.red,cursor:'pointer',fontWeight:600}}>Se connecter</span></>
              : <span onClick={()=>{setMode('login');setError('')}} style={{color:C.red,cursor:'pointer',fontWeight:600}}>← Retour</span>
          }
        </p>
      </ModalBox>
    </Overlay>
  )
}
