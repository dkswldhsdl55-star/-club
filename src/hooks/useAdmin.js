import { useState } from 'react'
import { supabase } from '@/lib/supabase'

export function useCreateClub() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const create = async (data) => {
    setLoading(true)
    setError(null)
    const { error } = await supabase.from('clubs').insert(data)
    if (error) setError(error.message)
    setLoading(false)
    return !error
  }

  return { create, loading, error }
}

export function useUpdateClub() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const update = async (id, data) => {
    setLoading(true)
    setError(null)
    const { error } = await supabase.from('clubs').update(data).eq('id', id)
    if (error) setError(error.message)
    setLoading(false)
    return !error
  }

  return { update, loading, error }
}

export function useDeleteClub() {
  const [loading, setLoading] = useState(false)

  const remove = async (id) => {
    setLoading(true)
    await supabase.from('clubs').delete().eq('id', id)
    setLoading(false)
  }

  return { remove, loading }
}

export function useApplications(clubId) {
  const [apps, setApps] = useState([])
  const [loading, setLoading] = useState(false)

  const fetch = async () => {
    setLoading(true)
    const query = supabase
      .from('applications')
      .select('*, clubs(name, emoji)')
      .order('created_at', { ascending: false })
    if (clubId) query.eq('club_id', clubId)
    const { data } = await query
    setApps(data ?? [])
    setLoading(false)
  }

  const updateStatus = async (id, status) => {
    await supabase.from('applications').update({ status }).eq('id', id)
    setApps((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)))
  }

  return { apps, loading, fetch, updateStatus }
}
