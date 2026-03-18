-- ============================================================
-- NEXARA — Schéma Supabase complet
-- Copier/coller dans : Supabase > SQL Editor > New query
-- ============================================================

-- ── PROFILES ─────────────────────────────────────────────────
create table public.profiles (
  id           uuid references auth.users on delete cascade primary key,
  email        text unique not null,
  full_name    text,
  avatar_url   text,
  role         text check (role in ('buyer','seller','admin')) default 'buyer',
  bio          text,
  phone        text,
  location     text default 'Niger',
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

-- ── SERVICES ─────────────────────────────────────────────────
create table public.services (
  id             uuid primary key default gen_random_uuid(),
  seller_id      uuid references public.profiles(id) on delete cascade,
  title          text not null,
  description    text,
  category       text not null,
  price_xof      integer not null,
  delivery_days  integer default 3,
  is_active      boolean default true,
  image_url      text,
  rating         numeric(2,1) default 0,
  reviews_count  integer default 0,
  created_at     timestamptz default now(),
  updated_at     timestamptz default now()
);

-- ── ORDERS ───────────────────────────────────────────────────
create table public.orders (
  id                  uuid primary key default gen_random_uuid(),
  service_id          uuid references public.services(id),
  buyer_id            uuid references public.profiles(id),
  seller_id           uuid references public.profiles(id),
  amount_xof          integer not null,
  commission_xof      integer not null,
  seller_amount_xof   integer not null,
  status              text check (status in ('pending','paid','in_progress','completed','cancelled','disputed')) default 'pending',
  flw_transaction_id  text,
  payment_method      text,
  note                text,
  created_at          timestamptz default now(),
  updated_at          timestamptz default now()
);

-- ── SUBSCRIPTIONS ────────────────────────────────────────────
create table public.seller_subscriptions (
  id                  uuid primary key default gen_random_uuid(),
  seller_id           uuid references public.profiles(id) on delete cascade,
  plan                text check (plan in ('starter','pro','business')) not null,
  price_xof           integer not null,
  status              text check (status in ('active','cancelled','expired')) default 'active',
  flw_transaction_id  text,
  started_at          timestamptz default now(),
  expires_at          timestamptz,
  created_at          timestamptz default now()
);

-- ── REVIEWS ──────────────────────────────────────────────────
create table public.reviews (
  id           uuid primary key default gen_random_uuid(),
  order_id     uuid references public.orders(id) unique,
  reviewer_id  uuid references public.profiles(id),
  seller_id    uuid references public.profiles(id),
  rating       integer check (rating between 1 and 5),
  comment      text,
  created_at   timestamptz default now()
);

-- ── PLATFORM CONFIG ──────────────────────────────────────────
create table public.platform_config (
  key        text primary key,
  value      text not null,
  updated_at timestamptz default now()
);

insert into public.platform_config (key, value) values
  ('commission_rate',    '10'),
  ('sub_starter_xof',   '5000'),
  ('sub_pro_xof',       '15000'),
  ('sub_business_xof',  '40000'),
  ('flw_currency',       'XOF'),
  ('platform_name',      'Nexara');

-- ── ROW LEVEL SECURITY ───────────────────────────────────────
alter table public.profiles              enable row level security;
alter table public.services              enable row level security;
alter table public.orders                enable row level security;
alter table public.reviews               enable row level security;
alter table public.seller_subscriptions  enable row level security;
alter table public.platform_config       enable row level security;

-- Profiles
create policy "Profiles publics"   on public.profiles for select using (true);
create policy "Modifier son profil" on public.profiles for update using (auth.uid() = id);
create policy "Créer son profil"   on public.profiles for insert with check (auth.uid() = id);

-- Services
create policy "Services publics"   on public.services for select using (is_active = true);
create policy "Voir ses services"  on public.services for select using (auth.uid() = seller_id);
create policy "Créer service"      on public.services for insert with check (auth.uid() = seller_id);
create policy "Modifier service"   on public.services for update using (auth.uid() = seller_id);
create policy "Supprimer service"  on public.services for delete using (auth.uid() = seller_id);

-- Orders
create policy "Voir ses commandes"  on public.orders for select using (auth.uid() = buyer_id or auth.uid() = seller_id);
create policy "Créer commande"      on public.orders for insert with check (auth.uid() = buyer_id);
create policy "Modifier commande"   on public.orders for update using (auth.uid() = buyer_id or auth.uid() = seller_id);

-- Subscriptions
create policy "Voir son abonnement"  on public.seller_subscriptions for select using (auth.uid() = seller_id);
create policy "Créer abonnement"     on public.seller_subscriptions for insert with check (auth.uid() = seller_id);

-- Config (lecture publique)
create policy "Config publique" on public.platform_config for select using (true);

-- ── TRIGGER : créer profil à l'inscription ───────────────────
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)),
    new.raw_user_meta_data->>'avatar_url',
    coalesce(new.raw_user_meta_data->>'role', 'buyer')
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ── TRIGGER : mettre à jour updated_at ───────────────────────
create or replace function public.set_updated_at()
returns trigger as $$
begin new.updated_at = now(); return new; end;
$$ language plpgsql;

create trigger set_profiles_updated_at before update on public.profiles for each row execute procedure public.set_updated_at();
create trigger set_services_updated_at before update on public.services  for each row execute procedure public.set_updated_at();
create trigger set_orders_updated_at   before update on public.orders    for each row execute procedure public.set_updated_at();

-- ── EXEMPLE DE DONNÉES (optionnel) ───────────────────────────
-- Décommentez après avoir créé votre premier compte admin
/*
update public.profiles set role = 'admin' where email = 'votre@email.com';
*/
