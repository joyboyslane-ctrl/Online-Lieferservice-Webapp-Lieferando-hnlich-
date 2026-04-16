# SCHNELL⚡ – Lieferplattform Template

> Portfolio-Template · Senior-Level · DSGVO-konform · React + Node.js  
> Perfekt um Restaurants & Lieferketten eine neue Website anzubieten

---

## Features

- **Modernes UI** – Warmes Food-Delivery Design (Lieferando/UberEats-Niveau), Framer Motion
- **Restaurantliste** – Kategorien, Filter, Suche, Bewertungen, Lieferzeit-Anzeige
- **Speisekarte** – Vollständige Menüs mit Kategorien, Vegan/Scharf/Beliebt-Badges
- **Warenkorb** – Restaurant-Switch-Warnung, Mindestbestellwert-Progress
- **Bestelltracking** – Live-Status: Ausstehend → Bestätigt → Zubereitung → Unterwegs → Geliefert
- **Auth** – JWT + Silent Refresh + 2FA (TOTP) + DSGVO-konform
- **Admin-Panel** – Dashboard, Bestellstatus ändern, Restaurantverwaltung
- **DSGVO** – Cookie-Modal, Datenschutzerklärung, Account-Löschung (Art. 17)

---

## Tech-Stack

| Bereich    | Technologien                                        |
|------------|-----------------------------------------------------|
| Frontend   | React 18, Vite, Tailwind CSS, Framer Motion         |
| Backend    | Node.js, Express.js, MongoDB + Mongoose             |
| Auth       | JWT (Access + Refresh), bcrypt, speakeasy (2FA)     |
| E-Mail     | Nodemailer                                          |
| Sicherheit | Helmet, CORS, Rate-Limiting, express-validator      |

---

## Setup

```bash
# 1. ZIP entpacken → in Ordner wechseln
cd schnell-project

# 2. .env erstellen (PowerShell)
Copy-Item .env.example .env

# 3. Dependencies installieren
npm run install:all

# 4. MongoDB starten (muss installiert sein)
net start MongoDB

# 5. Testdaten einfügen
cd backend && npm run seed && cd ..

# 6. Starten
npm run dev
```

→ Browser: **http://localhost:5173**

---

## Test-Zugänge

| Rolle | E-Mail | Passwort |
|-------|--------|----------|
| Admin | admin@schnell.de | Admin1234! |
| User  | user@schnell.de  | User1234!  |

---

## Für Kundenpräsentationen anpassen

1. **Name**: `SCHNELL` in `index.html`, `Header.jsx`, `Footer.jsx` ersetzen
2. **Farben**: `--brand: #FF5722` in `globals.css` ändern
3. **Logo**: In `Header.jsx` anpassen
4. **Restaurants**: Eigene Daten in `seed.js` eintragen, dann `npm run seed`
5. **Datenschutz**: Firmendaten in `PrivacyPolicy.jsx` aktualisieren
6. **Domain**: `CLIENT_URL` in `.env` auf echte Domain setzen

---

## Projektstruktur

```
schnell-project/
├── frontend/src/
│   ├── components/     → Header, Footer, CartDrawer, RestaurantCard, GDPRModal
│   ├── pages/          → Home, Restaurants, RestaurantDetail, Cart, Checkout, OrderTracking
│   ├── context/        → AuthContext, CartContext
│   ├── hooks/          → useAuth, useCart
│   └── services/       → api, authService, restaurantService, orderService
│
└── backend/
    ├── controllers/    → auth, restaurant, order, admin
    ├── models/         → User, Restaurant, Order
    ├── routes/         → auth, restaurant, order, admin
    ├── middleware/      → authMiddleware, errorMiddleware
    ├── utils/          → db, logger, generateToken, emailService, twoFactorService
    └── seed.js         → 8 Restaurants + Speisekarten + Testbestellungen
```

---

MIT License · Frei für Portfolio und Kundenprojekte
