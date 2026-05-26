import { useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function MyClubs({ navigate }) {
  const [email, setEmail] = useState('')
  const [apps, setApps] = useState(null)
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)

  const STATUS_LABEL = {
    pending: { text: '심사 중', cls: 'bg-yellow-100 text-yellow-700' },
    approved: { text: '승인됨', cls: 'bg-green-100 text-green-700' },
    rejected: { text: '거절됨', cls: 'bg-red-100 text-red-700' },
  }

  const search = async () => {
    if (!email.trim()) return
    setLoading(true)
    const { data, error } = await supabase
      .from('applications')
      .select('*, clubs(name, emoji, category)')
      .eq('applicant_email', email.trim())
      .order('created_at', { ascending: false })
    setApps(error ? [] : (data ?? []))
    setSearched(true)
    setLoading(false)
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">내 신청 현황</h1>
      <p className="text-gray-500 text-sm mb-8">신청 시 입력한 이메일로 조회하세요.</p>

      <div className="flex gap-2 mb-8">
        <input
          type="email"
          placeholder="student@univ.ac.kr"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && search()}
          className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
        />
        <button
          onClick={search}
          disabled={loading}
          className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50 transition-colors"
        >
          {loading ? '조회 중...' : '조회'}
        </button>
      </div>

      {searched && apps !== null && (
        apps.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-4xl mb-3">📭</p>
            <p className="text-gray-500">해당 이메일로 신청한 내역이 없습니다.</p>
            <button
              onClick={() => navigate('clubs')}
              className="mt-6 bg-indigo-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors"
            >
              동아리 찾아보기
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {apps.map((app) => {
              const s = STATUS_LABEL[app.status] ?? STATUS_LABEL.pending
              return (
                <div key={app.id} className="bg-white rounded-2xl border border-gray-100 p-5">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{app.clubs?.emoji}</span>
                      <div>
                        <p className="font-semibold text-gray-900">{app.clubs?.name}</p>
                        <p className="text-xs text-gray-500">{app.clubs?.category}</p>
                      </div>
                    </div>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${s.cls}`}>
                      {s.text}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 line-clamp-2">{app.reason}</p>
                  <p className="text-xs text-gray-400 mt-2">
                    신청일: {new Date(app.created_at).toLocaleDateString('ko-KR')}
                  </p>
                </div>
              )
            })}
          </div>
        )
      )}
    </div>
  )
}
