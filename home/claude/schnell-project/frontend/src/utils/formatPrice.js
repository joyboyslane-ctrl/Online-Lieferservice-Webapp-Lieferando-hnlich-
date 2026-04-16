// formatPrice: Formatiert Preise als deutschen Euro-Betrag
export const formatPrice = (amount) =>
  new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(amount)
