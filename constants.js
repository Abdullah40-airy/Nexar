export const CATEGORIES = [
  { id: 'Développement', icon: '💻', color: '#FF6B6B' },
  { id: 'Design',        icon: '🎨', color: '#FFD93D' },
  { id: 'Photo & Vidéo',icon: '📸', color: '#6BCB77' },
  { id: 'Rédaction',    icon: '✍️', color: '#4D96FF' },
  { id: 'Marketing',    icon: '📈', color: '#FF6BCD' },
  { id: 'Artisanat',    icon: '🔧', color: '#FF9F43' },
  { id: 'Musique',      icon: '🎵', color: '#A29BFE' },
  { id: 'Traduction',   icon: '🌐', color: '#00CEC9' },
  { id: 'Éducation',    icon: '📚', color: '#FD79A8' },
  { id: 'Autres',       icon: '⚡', color: '#636E72' },
]

export const PLANS = [
  {
    id: 'starter', name: 'Starter', priceKey: 'sub_starter_xof',
    color: '#4D96FF', featured: false,
    features: ['5 services actifs', 'Support email', 'Badge vendeur', 'Statistiques de base'],
  },
  {
    id: 'pro', name: 'Pro', priceKey: 'sub_pro_xof',
    color: '#FF6B6B', featured: true,
    features: ['Services illimités', 'Support prioritaire', 'Badge Pro', 'Statistiques avancées', 'Mise en avant dans les résultats'],
  },
  {
    id: 'business', name: 'Business', priceKey: 'sub_business_xof',
    color: '#A29BFE', featured: false,
    features: ['Tout Pro +', 'Manager dédié', 'API access', 'Mise en avant automatique', 'Rapports personnalisés'],
  },
]

export const C = {
  bg:     '#08080F',
  card:   'rgba(255,255,255,0.04)',
  border: 'rgba(255,255,255,0.08)',
  red:    '#FF6B6B',
  orange: '#FF9F43',
  green:  '#6BCB77',
  blue:   '#4D96FF',
  yellow: '#FFD93D',
  purple: '#A29BFE',
  muted:  'rgba(255,255,255,0.45)',
  text:   'rgba(255,255,255,0.88)',
}
