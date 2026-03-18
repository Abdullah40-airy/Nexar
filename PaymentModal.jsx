import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { createOrder, updateOrder } from '../lib/supabase'
import { initPayment, fmtXOF, OPERATORS } from '../lib/flutterwave'
import { Spinner, Overlay, ModalBox } from './UI'
import { C } from '../lib/constants'

export default function PaymentModal({ service, onClose, onSuccess }) {
  const { user, profile } = useAuth()
  const [operator, setOperator] = useState(OPERATORS[0].name)
  const [phone, setPhone]       = useState(profile?.phone || '')
  const [step, setStep]         = useState(1) // 1=form, 2=processing, 3=success
  const [error, setError]       = useState('')
  const commission = Math.round(service.price_xof * 0.1)

  const pay = async () => {
    if (!phone || phone.length < 8) return setError('Entrez un numéro valide.')
    setError('')
    try {
      // Créer la commande en attente
      const order = await createOrder({
        serviceId: service.id,
        sellerId: service.seller_id,
        amountXof: service.price_xof,
        paymentMethod: operator,
        note: '',
      })
      setStep(2)
      // Lancer le paiement Flutterwave
      initPayment({
        amount: service.price_xof,
        orderId: order.id,
        customer: { email: user.email, phone, name: profile?.full_name || user.email },
        onSuccess: async (transactionId) => {
          await updateOrder(order.id, { status: 'paid', flw_transaction_id: String(transactionId) })
          setStep(3)
          setTimeout(() => { onSuccess(); onClose() }, 2000)
        },
        onError: async (e) => {
          await updateOrder(order.id, { status: 'cancelled' })
          setError(e.message); setStep(1)
        },
      })
    } catch (e) {
      setError(e.message); setStep(1)
    }
  }

  return (
    <Overlay onClose={step !== 2 ? onClose : undefined}>
      <ModalBox maxWidth={420}>
        {step === 1 && <>
          <h2 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: '1.4rem', color: '#fff', marginBottom: '.4rem' }}>💳 Paiement Mobile Money</h2>

          {/* Résumé commande */}
          <div style={{ background: 'rgba(255,255,255,.04)', borderRadius: 14, padding: '1rem', marginBottom: '1.5rem' }}>
            <div style={{ fontSize: '.82rem', color: C.muted, marginBottom: '.3rem' }}>{service.title}</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: '1.4rem', color: C.green }}>{fmtXOF(service.price_xof)}</span>
              <span style={{ fontSize: '.75rem', color: C.muted }}>Commission: {fmtXOF(commission)}</span>
            </div>
          </div>

          {/* Opérateur */}
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '.82rem', color: C.muted, marginBottom: '.4rem', fontWeight: 500 }}>Opérateur</label>
            <div style={{ display: 'flex', gap: '.6rem' }}>
              {OPERATORS.map(op => (
                <button key={op.name} onClick={() => setOperator(op.name)}
                  style={{ flex: 1, padding: '.75rem', borderRadius: 12, border: `1.5px solid ${operator===op.name ? C.red : 'rgba(255,255,255,.1)'}`, background: operator===op.name ? 'rgba(255,107,107,.1)' : 'transparent', color: operator===op.name ? C.red : C.muted, fontWeight: 600, cursor: 'pointer', fontFamily: "'Outfit',sans-serif", fontSize: '.85rem', transition: 'all .2s' }}>
                  {op.icon} {op.name}
                </button>
              ))}
            </div>
          </div>

          {/* Téléphone */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', fontSize: '.82rem', color: C.muted, marginBottom: '.4rem', fontWeight: 500 }}>Numéro de téléphone</label>
            <input className="nx-input" placeholder="+227 90 00 00 00" value={phone} onChange={e=>setPhone(e.target.value)} type="tel" />
          </div>

          {error && <div style={{ marginBottom: '1rem', background: 'rgba(255,107,107,.1)', border: '1px solid rgba(255,107,107,.3)', borderRadius: 10, padding: '.65rem 1rem', color: C.red, fontSize: '.83rem' }}>⚠ {error}</div>}

          <button className="nx-btn" onClick={pay} style={{ width: '100%', padding: '.88rem', justifyContent: 'center' }}>
            Payer {fmtXOF(service.price_xof)}
          </button>
          <button onClick={onClose} style={{ width: '100%', marginTop: '.7rem', background: 'transparent', border: 'none', color: C.muted, cursor: 'pointer', fontFamily: "'Outfit',sans-serif", padding: '.5rem' }}>Annuler</button>
        </>}

        {step === 2 && (
          <div style={{ textAlign: 'center', padding: '2.5rem 0' }}>
            <div style={{ width: 60, height: 60, border: `3px solid ${C.red}`, borderTop: '3px solid transparent', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 1.5rem' }} />
            <h3 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: '1.3rem', color: '#fff', marginBottom: '.5rem' }}>Traitement en cours...</h3>
            <p style={{ color: C.muted, fontSize: '.9rem' }}>Confirmation de paiement {operator}</p>
          </div>
        )}

        {step === 3 && (
          <div style={{ textAlign: 'center', padding: '2.5rem 0' }}>
            <div style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>✅</div>
            <h3 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: '1.4rem', color: C.green, marginBottom: '.5rem' }}>Paiement réussi !</h3>
            <p style={{ color: C.muted, fontSize: '.9rem' }}>Votre commande est confirmée. Le vendeur a été notifié.</p>
          </div>
        )}
      </ModalBox>
    </Overlay>
  )
}
