import { useClubs } from '@/hooks/useClubs'
import ClubCard from '@/components/ClubCard'

export default function Home({ navigate }) {
  const { clubs, loading } = useClubs()

  const featured = clubs.slice(0, 4)
  const totalMembers = clubs.reduce((s, c) => s + (c.member_count ?? 0), 0)
  const recruiting = clubs.filter((c) => c.member_count < c.max_members).length

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-indigo-600 to-violet-600 text-white py-20 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-4xl font-bold mb-4">
            개신대학교 동아리를<br />한 곳에서
          </h1>
          <p className="text-indigo-200 text-lg mb-8">
            관심사에 맞는 동아리를 찾고, 가입 신청부터 활동 관리까지 편리하게
          </p>
          <button
            onClick={() => navigate('clubs')}
            className="bg-white text-indigo-600 font-semibold px-8 py-3 rounded-xl hover:bg-indigo-50 transition-colors"
          >
            동아리 둘러보기
          </button>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 py-8 grid grid-cols-3 gap-4">
          {[
            { label: '등록 동아리', value: clubs.length, unit: '개' },
            { label: '전체 회원', value: totalMembers, unit: '명' },
            { label: '모집 중', value: recruiting, unit: '개' },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-3xl font-bold text-indigo-600">
                {loading ? '—' : s.value}
                <span className="text-lg">{s.unit}</span>
              </p>
              <p className="text-sm text-gray-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured clubs */}
      <section className="max-w-6xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">추천 동아리</h2>
          <button
            onClick={() => navigate('clubs')}
            className="text-sm text-indigo-600 hover:underline"
          >
            전체 보기 →
          </button>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 animate-pulse h-52" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {featured.map((club) => (
              <ClubCard key={club.id} club={club} onClick={() => navigate('detail', club)} />
            ))}
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="bg-indigo-50 py-12 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-xl font-bold text-gray-900 mb-3">동아리 개설을 원하시나요?</h2>
          <p className="text-gray-500 text-sm mb-6">
            학생처에 동아리 개설 신청서를 제출하거나 아래 이메일로 문의하세요.
          </p>
          <a
            href="mailto:student@univ.ac.kr"
            className="inline-block bg-indigo-600 text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors"
          >
            학생처 문의하기
          </a>
        </div>
      </section>
    </div>
  )
}
