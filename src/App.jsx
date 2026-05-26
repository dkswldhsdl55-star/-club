import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import Header from '@/components/Header'
import Home from '@/pages/Home'
import ClubList from '@/pages/ClubList'
import ClubDetail from '@/pages/ClubDetail'
import MyClubs from '@/pages/MyClubs'
import Admin from '@/pages/Admin'
import AdminLogin from '@/pages/AdminLogin'

export default function App() {
  const [page, setPage] = useState('home')
  const [selectedClub, setSelectedClub] = useState(null)
  const [session, setSession] = useState(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, s) => setSession(s))
    return () => subscription.unsubscribe()
  }, [])

  const navigate = (target, club = null) => {
    setPage(target)
    setSelectedClub(club)
    window.scrollTo(0, 0)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('home')
  }

  // /admin 경로
  if (page === 'admin') {
    if (!session) return <AdminLogin onLogin={() => navigate('admin')} />
    return <Admin onLogout={handleLogout} />
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header page={page} navigate={navigate} />
      <main>
        {page === 'home'   && <Home navigate={navigate} />}
        {page === 'clubs'  && <ClubList navigate={navigate} />}
        {page === 'detail' && <ClubDetail club={selectedClub} navigate={navigate} />}
        {page === 'my'     && <MyClubs navigate={navigate} />}
      </main>
    </div>
  )
}
