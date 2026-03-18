import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)

// ── AUTH ──────────────────────────────────────────────────────
export const signUp = async ({ email, password, fullName, role, phone }) => {
  const { data, error } = await supabase.auth.signUp({
    email, password,
    options: { data: { full_name: fullName, role, phone } }
  })
  if (error) throw error
  if (data.user) {
    await supabase.from('profiles').update({ role, full_name: fullName, phone }).eq('id', data.user.id)
  }
  return data
}

export const signIn = async ({ email, password }) => {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data
}

export const signInWithGoogle = async () => {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${window.location.origin}/auth/callback` }
  })
  if (error) throw error
  return data
}

export const signOut = () => supabase.auth.signOut()

export const resetPassword = async (email) => {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`
  })
  if (error) throw error
}

// ── PROFILES ──────────────────────────────────────────────────
export const getProfile = async (userId) => {
  const { data, error } = await supabase
    .from('profiles').select('*').eq('id', userId).single()
  if (error) throw error
  return data
}

export const updateProfile = async (userId, updates) => {
  const { data, error } = await supabase
    .from('profiles').update(updates).eq('id', userId).select().single()
  if (error) throw error
  return data
}

// ── SERVICES ──────────────────────────────────────────────────
export const getServices = async ({ category, search, limit = 20 } = {}) => {
  let q = supabase.from('services')
    .select('*, seller:profiles(id, full_name, avatar_url)')
    .eq('is_active', true).limit(limit)
  if (category && category !== 'Tout') q = q.eq('category', category)
  if (search) q = q.ilike('title', `%${search}%`)
  const { data, error } = await q
  if (error) throw error
  return data
}

export const getMyServices = async () => {
  const { data: { user } } = await supabase.auth.getUser()
  const { data, error } = await supabase
    .from('services').select('*').eq('seller_id', user.id)
  if (error) throw error
  return data
}

export const createService = async (serviceData) => {
  const { data: { user } } = await supabase.auth.getUser()
  const { data, error } = await supabase
    .from('services').insert({ ...serviceData, seller_id: user.id }).select().single()
  if (error) throw error
  return data
}

export const updateService = async (id, updates) => {
  const { data, error } = await supabase
    .from('services').update(updates).eq('id', id).select().single()
  if (error) throw error
  return data
}

export const deleteService = async (id) => {
  const { error } = await supabase.from('services').delete().eq('id', id)
  if (error) throw error
}

// ── ORDERS ────────────────────────────────────────────────────
export const createOrder = async ({ serviceId, sellerId, amountXof, paymentMethod, note }) => {
  const { data: { user } } = await supabase.auth.getUser()
  const { data: cfg } = await supabase
    .from('platform_config').select('value').eq('key', 'commission_rate').single()
  const rate = parseInt(cfg?.value || '10') / 100
  const commissionXof = Math.round(amountXof * rate)

  const { data, error } = await supabase.from('orders').insert({
    service_id: serviceId,
    buyer_id: user.id,
    seller_id: sellerId,
    amount_xof: amountXof,
    commission_xof: commissionXof,
    seller_amount_xof: amountXof - commissionXof,
    payment_method: paymentMethod,
    note,
    status: 'pending'
  }).select().single()
  if (error) throw error
  return data
}

export const updateOrder = async (id, updates) => {
  const { data, error } = await supabase
    .from('orders').update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id).select().single()
  if (error) throw error
  return data
}

export const getMyOrders = async (role = 'buyer') => {
  const { data: { user } } = await supabase.auth.getUser()
  const field = role === 'buyer' ? 'buyer_id' : 'seller_id'
  const { data, error } = await supabase.from('orders')
    .select(`
      *,
      service:services(title, category, image_url),
      buyer:profiles!orders_buyer_id_fkey(full_name, avatar_url),
      seller:profiles!orders_seller_id_fkey(full_name, avatar_url)
    `)
    .eq(field, user.id)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

// ── SUBSCRIPTIONS ─────────────────────────────────────────────
export const getMySubscription = async () => {
  const { data: { user } } = await supabase.auth.getUser()
  const { data } = await supabase
    .from('seller_subscriptions')
    .select('*').eq('seller_id', user.id).eq('status', 'active').single()
  return data
}

export const createSubscription = async ({ plan, priceXof, flwTransactionId }) => {
  const { data: { user } } = await supabase.auth.getUser()
  const expiresAt = new Date()
  expiresAt.setMonth(expiresAt.getMonth() + 1)
  const { data, error } = await supabase.from('seller_subscriptions').insert({
    seller_id: user.id,
    plan, price_xof: priceXof,
    flw_transaction_id: flwTransactionId,
    expires_at: expiresAt.toISOString(),
    status: 'active'
  }).select().single()
  if (error) throw error
  return data
}

// ── ADMIN ─────────────────────────────────────────────────────
export const getAdminStats = async () => {
  const [orders, subs, users, services, config] = await Promise.all([
    supabase.from('orders').select('amount_xof, commission_xof, status, created_at, payment_method'),
    supabase.from('seller_subscriptions').select('price_xof, plan, status, started_at'),
    supabase.from('profiles').select('id, full_name, email, role, created_at'),
    supabase.from('services').select('id, title, category, price_xof, is_active'),
    supabase.from('platform_config').select('key, value'),
  ])
  return {
    orders: orders.data || [],
    subscriptions: subs.data || [],
    users: users.data || [],
    services: services.data || [],
    config: Object.fromEntries((config.data || []).map(c => [c.key, c.value]))
  }
}

export const updateConfig = async (key, value) => {
  const { error } = await supabase.from('platform_config')
    .update({ value: String(value), updated_at: new Date().toISOString() }).eq('key', key)
  if (error) throw error
}
