import { useState } from 'react'
import { useClubs } from '@/hooks/useClubs'
import ClubCard from '@/components/ClubCard'

const CATEGORIES = ['전체', '교양', '학술', '문화', '봉사', '체육', '종교']

export default function ClubList({ navigate }) {
  const { clubs, loading, error } = useClubs()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('전체')

  const filtered = clubs.filter((c) => {
    const matchCat = category === '전체' || c.category === category
    const matchSearch =
      c.name.includes(search) ||
      c.description?.includes(search) ||
      c.tags?.some((t) => t.includes(search))
    return matchCat && matchSearch
  })

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">동아리 목록</h1>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <input
          type="text"
          placeholder="동아리명, 태그로 검색..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
        />
        <div className="flex gap-2 flex-wrap">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                category === cat
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:border-indigo-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-sm mb-6">
          데이터를 불러오는 데 실패했습니다: {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 animate-pulse h-52" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-4xl mb-3">🔍</p>
          <p>검색 결과가 없습니다.</p>
        </div>
      ) : (
        <>
          <p className="text-sm text-gray-500 mb-4">총 {filtered.length}개의 동아리</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((club) => (
              <ClubCard key={club.id} club={club} onClick={() => navigate('detail', club)} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
