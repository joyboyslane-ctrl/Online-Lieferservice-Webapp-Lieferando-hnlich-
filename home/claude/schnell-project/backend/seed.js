// seed.js: Befüllt DB mit Admin, User, 8 Restaurants mit vollständigen Speisekarten und Bestellungen
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import User from './models/User.js'
import Restaurant from './models/Restaurant.js'
import Order from './models/Order.js'

import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
dotenv.config({ path: join(__dirname, '../.env') })

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/schnell-delivery'

const RESTAURANTS = [
  {
    name: 'Pizzeria Napoli',
    description: 'Authentische neapolitanische Pizza aus dem Holzofen seit 1998',
    cuisine: ['Pizza', 'Pasta', 'Italienisch'],
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80',
    rating: 4.7, reviewCount: 342, deliveryTime: 25, deliveryFee: 0, minOrder: 12,
    isNew: false, hasDeals: true, isFeatured: true, tags: ['Holzofen', 'Vegane Optionen', 'Familienrestaurant'],
    address: { street: 'Torstraße 14', city: 'Berlin', zip: '10119' },
    menu: [
      { category: 'Pizzen', items: [
        { name: 'Margherita', description: 'Tomatensauce, Büffelmozzarella, frisches Basilikum', price: 9.90, emoji: '🍕', isVegan: false, isPopular: true },
        { name: 'Diavola', description: 'Tomatensauce, Mozzarella, scharfe Salami, Chili', price: 12.90, emoji: '🍕', isSpicy: true },
        { name: 'Quattro Formaggi', description: 'Vier Käsesorten: Mozzarella, Gorgonzola, Parmesan, Ricotta', price: 13.50, emoji: '🍕' },
        { name: 'Vegana', description: 'Tomatensauce, gegrilltes Gemüse, ohne Käse', price: 11.90, emoji: '🍕', isVegan: true },
        { name: 'Prosciutto', description: 'Tomatensauce, Mozzarella, San-Daniele-Schinken, Rucola', price: 14.90, emoji: '🍕', isPopular: true },
      ]},
      { category: 'Pasta', items: [
        { name: 'Spaghetti Carbonara', description: 'Speck, Ei, Pecorino, schwarzer Pfeffer', price: 13.50, emoji: '🍝', isPopular: true },
        { name: 'Penne Arrabbiata', description: 'Scharfe Tomatensauce, Knoblauch, Peperoncini', price: 10.90, emoji: '🍝', isVegan: true, isSpicy: true },
        { name: 'Tagliatelle al Ragù', description: 'Hausgemachte Bolognese, Parmesan', price: 14.50, emoji: '🍝' },
      ]},
      { category: 'Getränke', items: [
        { name: 'Cola / Fanta / Sprite', description: '0,5 Liter', price: 2.90, emoji: '🥤' },
        { name: 'San Pellegrino', description: 'Sparkling Water, 0,75 Liter', price: 3.50, emoji: '💧' },
        { name: 'Birra Moretti', description: 'Italienisches Bier, 0,33 Liter', price: 3.90, emoji: '🍺' },
      ]},
    ],
  },
  {
    name: 'Burger Brothers',
    description: 'Handgemachte Smash Burger mit frischen Zutaten täglich',
    cuisine: ['Burger', 'American', 'Fastfood'],
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80',
    rating: 4.5, reviewCount: 218, deliveryTime: 20, deliveryFee: 1.99, minOrder: 8,
    isNew: true, hasDeals: false, isFeatured: true, tags: ['Smash Burger', 'Craft Saucen'],
    address: { street: 'Kastanienallee 22', city: 'Berlin', zip: '10435' },
    menu: [
      { category: 'Burger', items: [
        { name: 'Classic Smash', description: 'Doppel-Patty, Cheddar, Pickles, BBQ-Sauce', price: 10.90, emoji: '🍔', isPopular: true },
        { name: 'Bacon Crunch', description: 'Doppel-Patty, knuspriger Speck, Jalapeños, Sriracha-Mayo', price: 12.90, emoji: '🍔', isSpicy: true },
        { name: 'Veggie Bomb', description: 'Pflanzliches Patty, Avocado, Tomaten, Salat', price: 11.90, emoji: '🍔', isVegan: true, isPopular: true },
        { name: 'Triple Stack', description: 'Drei Patties, drei Scheiben Cheddar, Signature-Sauce', price: 15.90, emoji: '🍔' },
      ]},
      { category: 'Beilagen', items: [
        { name: 'Smash Fries', description: 'Doppelt frittierte Pommes, Gewürzsalz', price: 3.90, emoji: '🍟', isPopular: true },
        { name: 'Onion Rings', description: 'Knusprige Zwiebelringe, Dip', price: 4.50, emoji: '🧅' },
        { name: 'Coleslaw', description: 'Hausgemachter Krautsalat', price: 2.90, emoji: '🥗' },
      ]},
      { category: 'Getränke', items: [
        { name: 'Craft Cola', description: '0,33 Liter Glasflasche', price: 3.50, emoji: '🥤' },
        { name: 'Milkshake', description: 'Vanilla, Chocolate oder Strawberry', price: 5.90, emoji: '🥛' },
      ]},
    ],
  },
  {
    name: 'Tokyo Garden',
    description: 'Premium Sushi und japanische Küche, täglich frisch vom Markt',
    cuisine: ['Sushi', 'Japanisch', 'Asiatisch'],
    image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=600&q=80',
    rating: 4.9, reviewCount: 156, deliveryTime: 35, deliveryFee: 2.49, minOrder: 20,
    isNew: false, hasDeals: false, isFeatured: true, tags: ['Premium', 'Bio-Fisch', 'Sake'],
    address: { street: 'Prenzlauer Allee 8', city: 'Berlin', zip: '10405' },
    menu: [
      { category: 'Sushi Rolls', items: [
        { name: 'California Roll (8 Stück)', description: 'Surimi, Avocado, Gurke, Sesam', price: 9.90, emoji: '🍣', isPopular: true },
        { name: 'Spicy Tuna Roll (8 Stück)', description: 'Roter Thunfisch, Sriracha, Gurke', price: 13.90, emoji: '🍣', isSpicy: true },
        { name: 'Dragon Roll (8 Stück)', description: 'Garnelen Tempura, Avocado, Unagi-Sauce', price: 15.90, emoji: '🍣', isPopular: true },
        { name: 'Veggie Roll (8 Stück)', description: 'Avocado, Gurke, Karotte, Radieschen', price: 8.90, emoji: '🍣', isVegan: true },
      ]},
      { category: 'Nigiri & Sashimi', items: [
        { name: 'Lachs Nigiri (2 Stück)', description: 'Frischer atlantischer Lachs', price: 5.90, emoji: '🍱' },
        { name: 'Thunfisch Nigiri (2 Stück)', description: 'Premium Roter Thunfisch', price: 6.90, emoji: '🍱' },
        { name: 'Sashimi Mix (9 Stück)', description: 'Lachs, Thun, Gelbschwanz', price: 18.90, emoji: '🍱', isPopular: true },
      ]},
      { category: 'Warme Gerichte', items: [
        { name: 'Miso Ramen', description: 'Reichhaltige Miso-Brühe, Chashu Pork, Nori, Bambussprossen', price: 14.90, emoji: '🍜', isPopular: true },
        { name: 'Chicken Teriyaki Bowl', description: 'Glasiertes Hähnchen, Reis, Sesam, Ingwer', price: 13.90, emoji: '🍚' },
        { name: 'Edamame', description: 'Gesalzene Sojabohnen', price: 4.90, emoji: '🫛', isVegan: true },
      ]},
    ],
  },
  {
    name: 'Istanbul Kebab',
    description: 'Authentischer Döner und türkische Spezialitäten seit 20 Jahren in Berlin',
    cuisine: ['Döner', 'Türkisch', 'Fastfood'],
    image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=600&q=80',
    rating: 4.6, reviewCount: 489, deliveryTime: 15, deliveryFee: 0, minOrder: 6,
    isNew: false, hasDeals: true, isFeatured: true, tags: ['Halal', 'Schnell', 'Klassiker'],
    address: { street: 'Mehringdamm 32', city: 'Berlin', zip: '10961' },
    menu: [
      { category: 'Döner', items: [
        { name: 'Döner im Fladenbrot', description: 'Kalb & Lamm, Salat, Tomate, Zwiebel, Soßen', price: 6.50, emoji: '🥙', isPopular: true },
        { name: 'Döner im Dürüm', description: 'Gerollt in Lavash-Brot, knusprig gegrillt', price: 7.50, emoji: '🌯', isPopular: true },
        { name: 'Veggie Döner', description: 'Gegrilltes Gemüse, Feta, Kräuter', price: 6.50, emoji: '🥙', isVegan: true },
        { name: 'Chicken Döner', description: 'Hähnchenfleisch, frische Kräutersaucen', price: 7.00, emoji: '🥙' },
        { name: 'Döner-Teller', description: 'Fleisch vom Spieß, Pommes, Salat', price: 10.90, emoji: '🍽️' },
      ]},
      { category: 'Beilagen & Extras', items: [
        { name: 'Pommes Frites', description: 'Kross frittiert, Salz', price: 2.90, emoji: '🍟' },
        { name: 'Ayran', description: 'Türkisches Joghurtgetränk, 0,3 Liter', price: 2.00, emoji: '🥛', isPopular: true },
        { name: 'Ezme', description: 'Türkischer scharfer Tomatendip', price: 1.50, emoji: '🫙', isSpicy: true, isVegan: true },
      ]},
    ],
  },
  {
    name: 'Wok Express',
    description: 'Frische asiatische Wok-Küche – schnell, gesund und lecker',
    cuisine: ['Asiatisch', 'Chinesisch', 'Vietnamesisch'],
    image: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=600&q=80',
    rating: 4.3, reviewCount: 203, deliveryTime: 28, deliveryFee: 1.49, minOrder: 10,
    isNew: true, hasDeals: false, isFeatured: true, tags: ['Vegan', 'Glutenfrei möglich', 'Gesund'],
    address: { street: 'Friedrichstraße 101', city: 'Berlin', zip: '10117' },
    menu: [
      { category: 'Wok-Gerichte', items: [
        { name: 'Gemüse-Wok mit Tofu', description: 'Saisonales Gemüse, Tofu, Teriyaki-Sauce, Jasminreis', price: 10.90, emoji: '🥘', isVegan: true, isPopular: true },
        { name: 'Kung Pao Chicken', description: 'Hähnchen, Erdnüsse, Paprika, Sichuan-Chili', price: 12.90, emoji: '🍲', isSpicy: true, isPopular: true },
        { name: 'Beef & Broccoli', description: 'Rindfleisch, Brokkoli, Austernsauce', price: 14.90, emoji: '🥘' },
        { name: 'Pad Thai', description: 'Reisnudeln, Ei, Erdnüsse, Sojasprossen, Limette', price: 11.90, emoji: '🍜' },
      ]},
      { category: 'Gedämpft & Gebraten', items: [
        { name: 'Dim Sum (6 Stück)', description: 'Gemischte gedämpfte Teigtaschen', price: 8.90, emoji: '🥟', isPopular: true },
        { name: 'Frühlingsrollen (3 Stück)', description: 'Knusprig, gefüllt mit Gemüse', price: 5.90, emoji: '🥟', isVegan: true },
        { name: 'Gebratener Reis', description: 'Mit Ei, Lauchzwiebeln und Sojasprossen', price: 8.90, emoji: '🍚', isVegan: true },
      ]},
    ],
  },
  {
    name: 'Taco Loco',
    description: 'Mexikanische Streetfood-Küche – original Rezepte direkt aus Mexico City',
    cuisine: ['Mexikanisch', 'Burritos', 'Tacos'],
    image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&q=80',
    rating: 4.4, reviewCount: 127, deliveryTime: 22, deliveryFee: 0, minOrder: 12,
    isNew: false, hasDeals: true, isFeatured: false, tags: ['Frisch', 'Scharf', 'Streetfood'],
    address: { street: 'Oranienstraße 45', city: 'Berlin', zip: '10969' },
    menu: [
      { category: 'Tacos', items: [
        { name: 'Tacos Al Pastor (3 Stück)', description: 'Mariniertes Schweinefleisch, Ananas, Koriander, Zwiebel', price: 9.90, emoji: '🌮', isPopular: true },
        { name: 'Tacos de Pollo (3 Stück)', description: 'Gegrilltes Hähnchen, Avocado, Salsa Verde', price: 9.90, emoji: '🌮' },
        { name: 'Veggie Tacos (3 Stück)', description: 'Schwarze Bohnen, gegrillte Paprika, Guacamole', price: 8.90, emoji: '🌮', isVegan: true, isPopular: true },
      ]},
      { category: 'Burritos', items: [
        { name: 'Burrito Classic', description: 'Rindfleisch, Reis, Bohnen, Käse, Sour Cream', price: 10.90, emoji: '🌯', isPopular: true },
        { name: 'Burrito Picante', description: 'Scharf mariniertes Hähnchen, Jalapeños, Chipotle-Sauce', price: 11.90, emoji: '🌯', isSpicy: true },
      ]},
      { category: 'Sides & Dips', items: [
        { name: 'Guacamole & Chips', description: 'Frische Avocado, Limette, Koriander', price: 5.90, emoji: '🥑', isVegan: true, isPopular: true },
        { name: 'Churros (5 Stück)', description: 'Mit Zimt-Zucker und Schokoladensauce', price: 4.90, emoji: '🍩' },
      ]},
    ],
  },
  {
    name: 'Green Bowl',
    description: 'Gesunde Buddha Bowls und Salate für bewusste Ernährung',
    cuisine: ['Salate', 'Bowls', 'Vegan'],
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80',
    rating: 4.6, reviewCount: 98, deliveryTime: 20, deliveryFee: 1.99, minOrder: 12,
    isNew: true, hasDeals: false, isFeatured: false, tags: ['Vegan', 'Bio', 'Glutenfrei', 'Gesund'],
    address: { street: 'Bergmannstraße 28', city: 'Berlin', zip: '10961' },
    menu: [
      { category: 'Buddha Bowls', items: [
        { name: 'Green Power Bowl', description: 'Quinoa, Avocado, Spinat, Edamame, Tahini-Dressing', price: 13.90, emoji: '🥗', isVegan: true, isPopular: true },
        { name: 'Mediterranean Bowl', description: 'Couscous, Hummus, Falafel, Gurke, Tomate, Za\'atar', price: 12.90, emoji: '🥗', isVegan: true, isPopular: true },
        { name: 'Protein Bowl', description: 'Hähnchen, Süßkartoffel, Brokkoli, Tahini', price: 14.90, emoji: '🥗' },
        { name: 'Acai Bowl', description: 'Acai, Banane, Granola, frische Früchte', price: 11.90, emoji: '🫐', isVegan: true },
      ]},
      { category: 'Smoothies & Shots', items: [
        { name: 'Green Detox', description: 'Spinat, Gurke, Ingwer, Zitrone, Apfel', price: 5.90, emoji: '🥤', isVegan: true, isPopular: true },
        { name: 'Berry Boost', description: 'Beeren-Mix, Banane, Hafermilch', price: 5.90, emoji: '🫐', isVegan: true },
        { name: 'Ingwer Shot', description: 'Frischer Ingwer, Kurkuma, Zitrone', price: 2.90, emoji: '🟡', isVegan: true },
      ]},
    ],
  },
  {
    name: 'Curry House',
    description: 'Authentische indische Küche aus der Heimat unserer Köche',
    cuisine: ['Indisch', 'Curry', 'Asiatisch'],
    image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600&q=80',
    rating: 4.8, reviewCount: 274, deliveryTime: 30, deliveryFee: 0, minOrder: 15,
    isNew: false, hasDeals: true, isFeatured: true, tags: ['Halal', 'Vegetarisch', 'Scharf'],
    address: { street: 'Sonnenallee 67', city: 'Berlin', zip: '12045' },
    menu: [
      { category: 'Currys', items: [
        { name: 'Butter Chicken', description: 'Zartes Hähnchen in cremiger Tomaten-Butter-Sauce', price: 13.90, emoji: '🍛', isPopular: true },
        { name: 'Palak Paneer', description: 'Indischer Frischkäse in Spinat-Curry', price: 12.90, emoji: '🍛', isVegan: false, isPopular: true },
        { name: 'Chana Masala', description: 'Kichererbsen in würziger Tomaten-Masala-Sauce', price: 11.90, emoji: '🍛', isVegan: true },
        { name: 'Lamb Rogan Josh', description: 'Langsam geschmortes Lamm, Kashmiri-Gewürze', price: 15.90, emoji: '🍛', isSpicy: true },
        { name: 'Daal Makhani', description: 'Schwarze Linsen, Butter, Sahne – über Nacht gekocht', price: 10.90, emoji: '🍛', isVegan: false },
      ]},
      { category: 'Brot & Reis', items: [
        { name: 'Garlic Naan', description: 'Im Tandoor gebackenes Knoblauchbrot', price: 2.90, emoji: '🫓', isPopular: true },
        { name: 'Basmati Reis', description: 'Gedämpfter Basmati-Reis', price: 2.50, emoji: '🍚' },
        { name: 'Samosas (3 Stück)', description: 'Knusprige gefüllte Teigtaschen, Chutney', price: 5.90, emoji: '🥟', isVegan: true, isPopular: true },
      ]},
    ],
  },
]

async function seed() {
  try {
    await mongoose.connect(MONGO_URI)
    console.log('✅ MongoDB verbunden\n')

    // Alte Daten löschen
    await Promise.all([User.deleteMany(), Restaurant.deleteMany(), Order.deleteMany()])
    console.log('🗑️  Alte Daten gelöscht')

    // Admin und User anlegen
    const admin = await User.create({
      name: 'Admin',
      email: 'admin@schnell.de',
      password: 'Admin1234!',
      role: 'admin',
      gdprConsent: true,
      gdprConsentDate: new Date(),
    })

    const customer = await User.create({
      name: 'Max Mustermann',
      email: 'user@schnell.de',
      password: 'User1234!',
      role: 'user',
      gdprConsent: true,
      gdprConsentDate: new Date(),
      address: { street: 'Musterstraße 42', city: 'Berlin', zip: '10115' },
    })
    console.log('👤 2 User erstellt (Admin + Kunde)')

    // Restaurants einfügen
    const restaurants = await Restaurant.insertMany(RESTAURANTS)
    console.log(`🏪 ${restaurants.length} Restaurants erstellt`)

    // Beispiel-Bestellungen
    const pizzeria = restaurants[0]
    const burger = restaurants[1]

    await Order.insertMany([
      {
        user: customer._id,
        restaurant: pizzeria._id,
        restaurantName: pizzeria.name,
        items: [
          { menuItem: pizzeria.menu[0].items[0]._id, name: 'Margherita', price: 9.90, emoji: '🍕', quantity: 2 },
          { menuItem: pizzeria.menu[1].items[0]._id, name: 'Spaghetti Carbonara', price: 13.50, emoji: '🍝', quantity: 1 },
        ],
        deliveryAddress: { name: 'Max Mustermann', street: 'Musterstraße 42', city: 'Berlin', zip: '10115' },
        paymentMethod: 'card',
        subtotal: 33.30, deliveryFee: 0, total: 33.30,
        status: 'delivered', estimatedDelivery: 25,
      },
      {
        user: customer._id,
        restaurant: burger._id,
        restaurantName: burger.name,
        items: [
          { menuItem: burger.menu[0].items[0]._id, name: 'Classic Smash', price: 10.90, emoji: '🍔', quantity: 2 },
          { menuItem: burger.menu[1].items[0]._id, name: 'Smash Fries', price: 3.90, emoji: '🍟', quantity: 2 },
        ],
        deliveryAddress: { name: 'Max Mustermann', street: 'Musterstraße 42', city: 'Berlin', zip: '10115' },
        paymentMethod: 'paypal',
        subtotal: 29.60, deliveryFee: 1.99, total: 31.59,
        status: 'preparing', estimatedDelivery: 20,
      },
      {
        user: customer._id,
        restaurant: restaurants[7]._id,
        restaurantName: restaurants[7].name,
        items: [
          { menuItem: restaurants[7].menu[0].items[0]._id, name: 'Butter Chicken', price: 13.90, emoji: '🍛', quantity: 1 },
          { menuItem: restaurants[7].menu[1].items[0]._id, name: 'Garlic Naan', price: 2.90, emoji: '🫓', quantity: 2 },
        ],
        deliveryAddress: { name: 'Max Mustermann', street: 'Musterstraße 42', city: 'Berlin', zip: '10115' },
        paymentMethod: 'cash',
        subtotal: 19.70, deliveryFee: 0, total: 19.70,
        status: 'pending', estimatedDelivery: 30,
      },
    ])
    console.log('🛵 3 Beispiel-Bestellungen erstellt')

    console.log('\n─────────────────────────────────────────────')
    console.log('✅ Seed abgeschlossen!\n')
    console.log('Login-Daten:')
    console.log('  Admin  →  admin@schnell.de  /  Admin1234!')
    console.log('  User   →  user@schnell.de   /  User1234!')
    console.log('\nRestaurants:')
    restaurants.forEach(r => console.log(`  🏪 ${r.name}`))
    console.log('─────────────────────────────────────────────\n')

    process.exit(0)
  } catch (err) {
    console.error('❌ Seed Fehler:', err)
    process.exit(1)
  }
}

seed()
