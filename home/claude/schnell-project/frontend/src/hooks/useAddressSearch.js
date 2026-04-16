// useAddressSearch: Echtzeit-Adresssuche via OpenStreetMap Nominatim – kostenlos, kein API-Key
import { useState, useCallback, useRef } from 'react'

export const useAddressSearch = () => {
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const debounceRef = useRef(null)

  const search = useCallback((query) => {
    if (!query || query.length < 3) { setResults([]); return }
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(async () => {
      setLoading(true)
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?` +
          `q=${encodeURIComponent(query)}&format=json&addressdetails=1&limit=6&countrycodes=de&accept-language=de`,
          { headers: { 'Accept-Language': 'de' } }
        )
        const data = await res.json()
        setResults(data.map(r => ({
          displayName: r.display_name,
          shortName: [r.address.road, r.address.house_number].filter(Boolean).join(' ') ||
                     r.address.suburb || r.address.city_district || r.display_name.split(',')[0],
          city: r.address.city || r.address.town || r.address.village || r.address.county || '',
          zip: r.address.postcode || '',
          street: [r.address.road, r.address.house_number].filter(Boolean).join(' '),
          lat: r.lat,
          lon: r.lon,
        })))
      } catch { setResults([]) }
      finally { setLoading(false) }
    }, 350)
  }, [])

  const clear = () => setResults([])
  return { results, loading, search, clear }
}
