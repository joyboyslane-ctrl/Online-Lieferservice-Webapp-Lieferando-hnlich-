// ═══════════════════════════════════════════════════════════════════════════
// KUNDEN-KONFIGURATION – Nur diese Datei muss pro Kunde angepasst werden!
// ═══════════════════════════════════════════════════════════════════════════

const customerConfig = {

  // ── FIRMA & BRANDING ─────────────────────────────────────────────────────
  company: {
    name: 'SCHNELL Delivery GmbH',        // ← Firmenname
    shortName: 'SCHNELL',                  // ← Kurzname / App-Name
    tagline: 'Dein Essen. Blitzschnell.',  // ← Slogan unter dem Logo
    logo: null,                            // ← Pfad zu Logo-Datei (z.B. '/logo.png') oder null für Text-Logo
    primaryColor: '#FF5722',               // ← Haupt-Akzentfarbe (HEX)
    city: 'Berlin',                        // ← Lieferstadt (erscheint im Hero)
  },

  // ── KONTAKT & RECHTLICHES ────────────────────────────────────────────────
  legal: {
    companyFull: 'SCHNELL Delivery GmbH',  // ← Vollständiger Firmenname (Impressum)
    street: 'Musterstraße 1',              // ← Straße & Hausnummer
    zip: '10115',                          // ← PLZ
    city: 'Berlin',                        // ← Stadt
    email: 'info@schnell.de',              // ← Allgemeine Kontakt-E-Mail
    privacyEmail: 'datenschutz@schnell.de',// ← Datenschutz-E-Mail
    supportEmail: 'support@schnell.de',    // ← Support-E-Mail
    phone: '+49 (0) 30 123 456 78',        // ← Telefon
    vatId: 'DE123456789',                  // ← USt-IdNr.
    registerCourt: 'Amtsgericht Berlin',   // ← Registergericht
    registerNumber: 'HRB 12345',           // ← Handelsregisternummer
    supervisoryAuthority: 'Berliner Beauftragte für Datenschutz und Informationsfreiheit', // ← Aufsichtsbehörde
    supervisoryAuthorityUrl: 'https://www.datenschutz-berlin.de', // ← URL Aufsichtsbehörde
    dpv: '1.0',                            // ← Datenschutzerklärung Version
    dpvDate: 'Januar 2026',                // ← Datum letzte Aktualisierung
  },

  // ── RESTAURANTS / PRODUKTE ───────────────────────────────────────────────
  // Hier die 3–5 Featured Restaurants des Kunden eintragen
  // Diese erscheinen auf der Startseite (werden auch als Seed-Daten genutzt)
  featuredItems: [
    {
      name: 'Pizzeria Napoli',
      cuisine: ['Pizza', 'Pasta'],
      deliveryTime: 25,
      deliveryFee: 0,
      rating: 4.7,
      image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80',
    },
    {
      name: 'Burger Brothers',
      cuisine: ['Burger', 'American'],
      deliveryTime: 20,
      deliveryFee: 1.99,
      rating: 4.5,
      image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80',
    },
    {
      name: 'Tokyo Garden',
      cuisine: ['Sushi', 'Japanisch'],
      deliveryTime: 35,
      deliveryFee: 2.49,
      rating: 4.9,
      image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=600&q=80',
    },
  ],

  // ── COOKIE-KATEGORIEN (Datenschutz) ──────────────────────────────────────
  // Definiert welche Cookie-Kategorien genutzt werden und was sie tun
  // Pflichtfelder: 'necessary' – alle anderen sind optional
  cookieCategories: [
    {
      id: 'necessary',
      name: 'Technisch notwendig',
      description: 'Diese Cookies sind für den Betrieb der Website erforderlich und können nicht deaktiviert werden. Sie ermöglichen grundlegende Funktionen wie den Warenkorb, die Anmeldung und die Sitzungsverwaltung.',
      required: true,                       // Kann nicht abgelehnt werden
      cookies: [
        { name: 'session_token', purpose: 'Login-Session', duration: 'Sitzung' },
        { name: 'cart', purpose: 'Warenkorb-Inhalt', duration: '7 Tage' },
        { name: 'schnell_gdpr', purpose: 'Cookie-Einwilligung speichern', duration: '1 Jahr' },
      ],
    },
    {
      id: 'functional',
      name: 'Funktional',
      description: 'Diese Cookies ermöglichen erweiterte Funktionen wie gespeicherte Adressen, Spracheinstellungen und personalisierte Inhalte.',
      required: false,
      cookies: [
        { name: 'user_prefs', purpose: 'Benutzereinstellungen', duration: '1 Jahr' },
        { name: 'last_address', purpose: 'Zuletzt verwendete Lieferadresse', duration: '30 Tage' },
      ],
    },
    {
      id: 'analytics',
      name: 'Analyse & Statistik',
      description: 'Diese Cookies helfen uns zu verstehen, wie Besucher unsere Website nutzen. Alle Daten werden anonymisiert erhoben und können nicht auf einzelne Personen zurückgeführt werden.',
      required: false,
      cookies: [
        { name: '_ga', purpose: 'Google Analytics – Seitenbesuche zählen', duration: '2 Jahre' },
        { name: '_ga_*', purpose: 'Google Analytics – Sitzungsdaten', duration: '2 Jahre' },
      ],
    },
    {
      id: 'marketing',
      name: 'Marketing & Personalisierung',
      description: 'Diese Cookies werden verwendet, um Werbung relevanter für dich zu gestalten. Sie können von Drittanbietern gesetzt werden.',
      required: false,
      cookies: [
        { name: '_fbp', purpose: 'Facebook Pixel – Werbemessung', duration: '3 Monate' },
      ],
    },
  ],

  // ── DATENVERARBEITUNGEN (für Datenschutzerklärung) ───────────────────────
  // Welche Daten werden wofür erhoben
  dataProcessing: [
    {
      purpose: 'Bestellabwicklung',
      data: 'Name, Lieferadresse, Bestellinhalt, Zahlungsdaten',
      legalBasis: 'Art. 6 Abs. 1 lit. b DSGVO (Vertragserfüllung)',
      retention: '10 Jahre (steuerrechtliche Aufbewahrungspflicht)',
    },
    {
      purpose: 'Kundenkonto',
      data: 'Name, E-Mail, Passwort (gehasht), Adresse, Bestellhistorie',
      legalBasis: 'Art. 6 Abs. 1 lit. b DSGVO (Vertragserfüllung)',
      retention: 'Bis zur Kontolöschung + 3 Jahre',
    },
    {
      purpose: 'Newsletter (optional)',
      data: 'E-Mail-Adresse',
      legalBasis: 'Art. 6 Abs. 1 lit. a DSGVO (Einwilligung)',
      retention: 'Bis zur Abmeldung',
    },
    {
      purpose: 'Server-Logs & Sicherheit',
      data: 'IP-Adresse, Zeitstempel, Browsertyp',
      legalBasis: 'Art. 6 Abs. 1 lit. f DSGVO (Berechtigte Interessen)',
      retention: '7 Tage',
    },
  ],

  // ── DRITTANBIETER ────────────────────────────────────────────────────────
  thirdParties: [
    {
      name: 'Stripe Inc.',
      purpose: 'Zahlungsabwicklung (Kreditkarte, Apple Pay, Google Pay, PayPal, SEPA)',
      country: 'USA (angemessenes Datenschutzniveau per EU-US Data Privacy Framework)',
      privacyUrl: 'https://stripe.com/privacy',
    },
    {
      name: 'Google LLC',
      purpose: 'Google Fonts (Schriften), Google Pay, optional: Google Analytics',
      country: 'USA (angemessenes Datenschutzniveau per EU-US Data Privacy Framework)',
      privacyUrl: 'https://policies.google.com/privacy',
    },
    {
      name: 'PayPal (Europe) S.à r.l.',
      purpose: 'Zahlungsabwicklung via Stripe',
      country: 'Luxemburg (EU)',
      privacyUrl: 'https://www.paypal.com/de/webapps/mpp/ua/privacy-full',
    },
  ],

}

export default customerConfig
