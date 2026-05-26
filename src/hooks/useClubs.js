import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

export function useClubs() {
  const [clubs, setClubs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    supabase
      .from('clubs')
      .select('*')
      .order('id')
      .then(({ data, error }) => {
        if (error) setError(error.message)
        else setClubs(data ?? [])
        setLoading(false)
      })
  }, [])

  return { clubs, loading, error }
}

export function useClub(id) {
  const [club, setClub] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!id) return
    supabase
      .from('clubs')
      .select('*')
      .eq('id', id)
      .single()
      .then(({ data, error }) => {
        if (error) setError(error.message)
        else setClub(data)
        setLoading(false)
      })
  }, [id])

  return { club, loading, error }
}
