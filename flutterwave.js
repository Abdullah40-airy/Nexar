// Intégration Flutterwave — Mobile Money Niger (XOF)

const FLW_PUBLIC_KEY = import.meta.env.VITE_FLW_PUBLIC_KEY

export const OPERATORS = [
  { code: 'mobilemoneyfranco', name: 'Orange Money', icon: '🟠', country: 'NE' },
  { code: 'mobilemoneyfranco', name: 'Airtel Money',  icon: '🔴', country: 'NE' },
]

/**
 * Ouvre le widget de paiement Flutterwave
 */
export const initPayment = ({ amount, orderId, customer, onSuccess, onError }) => {
  const open = () => {
    window.FlutterwaveCheckout({
      public_key: FLW_PUBLIC_KEY,
      tx_ref:     `NEXARA-${orderId}-${Date.now()}`,
      amount,
      currency:   'XOF',
      payment_options: 'mobilemoneyfranco',
      customer: {
        email:        customer.email,
        phone_number: customer.phone,
        name:         customer.name,
      },
      customizations: {
        title:       'Nexara',
        description: 'Paiement sécurisé de service',
        logo:        `${window.location.origin}/logo.png`,
      },
      meta: { order_id: orderId },
      callback: (response) => {
        if (response.status === 'successful') onSuccess(response.transaction_id)
        else onError(new Error(`Paiement échoué: ${response.status}`))
      },
      onclose: () => console.log('Widget fermé'),
    })
  }

  if (window.FlutterwaveCheckout) { open(); return }

  const script = document.createElement('script')
  script.src = 'https://checkout.flutterwave.com/v3.js'
  script.onload = open
  script.onerror = () => onError(new Error('Impossible de charger Flutterwave'))
  document.head.appendChild(script)
}

// Formater un montant en XOF
export const fmtXOF = (amount) =>
  new Intl.NumberFormat('fr-NE', { style: 'currency', currency: 'XOF', minimumFractionDigits: 0 }).format(amount)
