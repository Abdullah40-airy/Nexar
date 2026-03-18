# 🚀 Nexara — Guide d'installation complet
**Marketplace de services · Niger (XOF) · React + Vite + Supabase + Flutterwave**

---

## 📁 Structure du projet

```
nexara/
├── src/
│   ├── components/
│   │   ├── AuthModal.jsx      ← Connexion / Inscription / Mot de passe oublié
│   │   ├── Navbar.jsx         ← Barre de navigation
│   │   ├── PaymentModal.jsx   ← Paiement Mobile Money
│   │   ├── Sidebar.jsx        ← Menu latéral (après connexion)
│   │   └── UI.jsx             ← Composants partagés
│   ├── context/
│   │   └── AuthContext.jsx    ← Gestion de l'authentification
│   ├── lib/
│   │   ├── constants.js       ← Catégories, plans, couleurs
│   │   ├── flutterwave.js     ← Intégration paiement
│   │   └── supabase.js        ← Toutes les fonctions base de données
│   ├── pages/
│   │   ├── AdminDashboard.jsx ← Dashboard administrateur
│   │   ├── BuyerDashboard.jsx ← Espace acheteur
│   │   ├── Landing.jsx        ← Page d'accueil
│   │   ├── Marketplace.jsx    ← Liste des services
│   │   └── SellerDashboard.jsx← Espace vendeur
│   ├── App.jsx                ← Routes principales
│   ├── index.css              ← Styles globaux
│   └── main.jsx               ← Point d'entrée
├── supabase-schema.sql        ← Base de données (à exécuter dans Supabase)
├── .env.example               ← Variables d'environnement (à remplir)
├── index.html
├── package.json
└── vite.config.js
```

---

## ⚡ Installation en 5 étapes

### Étape 1 — Prérequis

Installez sur votre ordinateur :
- **Node.js** v18+ → https://nodejs.org
- **Git** → https://git-scm.com

---

### Étape 2 — Créer le projet Supabase (base de données + auth)

1. Allez sur **https://supabase.com** → créez un compte
2. Cliquez **"New project"** → nommez-le `nexara`
3. Notez le **mot de passe** de la base de données
4. Une fois le projet créé, allez dans **SQL Editor**
5. Copiez tout le contenu de `supabase-schema.sql` et collez-le
6. Cliquez **"Run"** → vous devriez voir "Success"
7. Allez dans **Settings > API** et notez :
   - `Project URL`
   - `anon public key`

**Activer Google Auth (optionnel) :**
- Allez dans **Authentication > Providers > Google**
- Activez-le et configurez vos clés Google OAuth

---

### Étape 3 — Créer un compte Flutterwave (paiements)

1. Allez sur **https://flutterwave.com** → créez un compte
2. Vérifiez votre identité (1-3 jours)
3. Allez dans **Settings > API** et notez :
   - `Public Key` (commence par `FLWPUBK_TEST-...`)
   - `Secret Key` (ne jamais mettre dans le frontend !)

---

### Étape 4 — Configurer et lancer le projet

```bash
# 1. Aller dans le dossier
cd nexara

# 2. Installer les dépendances
npm install

# 3. Copier et remplir les variables d'environnement
cp .env.example .env
```

Ouvrez `.env` et remplissez :
```env
VITE_SUPABASE_URL=https://VOTRE_PROJET.supabase.co
VITE_SUPABASE_ANON_KEY=votre_anon_key
VITE_FLW_PUBLIC_KEY=FLWPUBK_TEST-votre_cle
```

```bash
# 4. Lancer en mode développement
npm run dev
```

→ Ouvrez **http://localhost:5173** 🎉

---

### Étape 5 — Déployer sur Vercel (gratuit)

```bash
# 1. Construire le projet
npm run build

# 2. Pousser sur GitHub
git init && git add . && git commit -m "Initial commit"
git remote add origin https://github.com/TON_USERNAME/nexara.git
git push -u origin main
```

Ensuite sur **https://vercel.com** :
1. Importez votre dépôt GitHub
2. Ajoutez les variables d'environnement (`VITE_SUPABASE_URL`, etc.)
3. Cliquez **Deploy** → votre site est en ligne ! 🚀

---

## 👤 Comptes et rôles

| Rôle | Accès |
|------|-------|
| `buyer` (défaut) | Marketplace, commandes |
| `seller` | Marketplace, espace vendeur, services, plans |
| `admin` | Dashboard complet, monétisation, transactions, users |

**Pour créer votre compte admin :**
1. Inscrivez-vous normalement sur l'app
2. Dans Supabase > SQL Editor, exécutez :
```sql
update public.profiles set role = 'admin' where email = 'votre@email.com';
```

---

## 💰 Modèle de revenus

| Source | Paramètre | Valeur par défaut |
|--------|-----------|-------------------|
| Commission | `commission_rate` | 10% par transaction |
| Abonnement Starter | `sub_starter_xof` | 5 000 XOF/mois |
| Abonnement Pro | `sub_pro_xof` | 15 000 XOF/mois |
| Abonnement Business | `sub_business_xof` | 40 000 XOF/mois |

Ces valeurs se modifient depuis le **Dashboard Admin > Monétisation**.

---

## 🔒 Sécurité des paiements

La vérification des paiements Flutterwave doit se faire côté serveur.
Créez une **Supabase Edge Function** :

```bash
npm install -g supabase
supabase login
supabase functions new verify-payment
```

Contenu de `supabase/functions/verify-payment/index.ts` :
```typescript
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

serve(async (req) => {
  const { transaction_id, order_id } = await req.json()
  const res = await fetch(
    `https://api.flutterwave.com/v3/transactions/${transaction_id}/verify`,
    { headers: { Authorization: `Bearer ${Deno.env.get('FLW_SECRET_KEY')}` } }
  )
  const data = await res.json()
  if (data.data?.status !== 'successful') {
    return new Response(JSON.stringify({ ok: false }), { status: 400 })
  }
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  await sb.from('orders').update({ status: 'paid', flw_transaction_id: String(transaction_id) }).eq('id', order_id)
  return new Response(JSON.stringify({ ok: true }))
})
```

```bash
supabase secrets set FLW_SECRET_KEY=FLWSECK_TEST-votre_cle_secrete
supabase functions deploy verify-payment
```

---

## 🆘 Support

- Supabase docs : https://supabase.com/docs
- Flutterwave docs : https://developer.flutterwave.com
- Vercel docs : https://vercel.com/docs

---

*Nexara — Niger (XOF) — 2025*
