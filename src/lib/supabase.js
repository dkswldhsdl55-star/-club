import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!url || !key) {
  console.warn('Supabase 환경 변수가 설정되지 않았습니다. .env.local을 확인하세요.')
}

export const supabase = createClient(url ?? '', key ?? '')
