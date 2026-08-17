import { useEffect, useState } from 'react'

const STORAGE_KEY = 'orbit:favorites'

export function useFavorites() {
  const [ids, setIds] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      return raw ? JSON.parse(raw) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids))
    } catch {
      // storage unavailable — favorites just live in memory
    }
  }, [ids])

  const isFavorite = (id) => ids.includes(id)

  const toggleFavorite = (id) => {
    setIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  return { ids, isFavorite, toggleFavorite, count: ids.length }
}
