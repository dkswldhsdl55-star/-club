import { useState } from 'react'
import { supabase } from '@/lib/supabase'

export function useApply(clubId) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)

  const apply = async ({ name, email, reason }) => {
    setLoading(true)
    setError(null)

    const { error } = await supabase.from('applications').insert({
      club_id: clubId,
      applicant_name: name,
      applicant_email: email,
      reason,
    })

    if (error) setError(error.message)
    else setSuccess(true)

    setLoading(false)
  }

  return { apply, loading, error, success }
}
