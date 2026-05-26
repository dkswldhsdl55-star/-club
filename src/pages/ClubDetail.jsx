import { useState } from 'react'
import { useApply } from '@/hooks/useApply'

export default function ClubDetail({ club, navigate }) {
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', reason: '' })
  const { apply, loading, error, success } = useApply(club?.id)

  if (!club) {
    return (
      <div className="text-center py-20 text-gray-400">
        <p>동아리 정보를 찾을 수 없습니다.</p>
        <button onClick={() => navigate('clubs')} className="mt-4 text-indigo-600 hover:underline">
          목록으로 돌아가기
        </button>
      </div>
    )
  }

  const fillRate = Math.round((club.member_count / club.max_members) * 100)
  const isFull = club.member_count >= club.max_members

  const handleApply = async () => {
    if (!form.name.trim() || !form.email.trim() || !form.reason.trim()) return
    await apply(form)
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <button
        onClick={() => navigate('clubs')}
        className="text-sm text-gray-500 hover:text-indigo-600 mb-6 flex items-center gap-1"
      >
        ← 목록으로
      </button>

      {/* Header card */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-4">
        <div className="flex items-center gap-4 mb-4">
          <span className="text-5xl">{club.emoji}</span>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{club.name}</h1>
            <span className="text-sm text-indigo-600 bg-indigo-50 px-3 py-0.5 rounded-full">
              {club.category}
            </span>
          </div>
        </div>
        <p className="text-gray-600 mb-5">{club.description}</p>

        <div className="flex flex-wrap gap-1 mb-5">
          {club.tags?.map((tag) => (
            <span key={tag} className="text-sm bg-gray-100 text-gray-600 px-3 py-1 rounded-full">
              #{tag}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm mb-5">
          {[
            { label: '회장', value: club.president },
            { label: '연락처', value: club.contact },
            { label: '정기 모임', value: club.schedule },
            { label: '장소', value: club.room },
          ].map(({ label, value }) => (
            <div key={label} className="bg-gray-50 rounded-xl p-3">
              <p className="text-gray-400 text-xs mb-1">{label}</p>
              <p className="font-medium text-gray-800">{value}</p>
            </div>
          ))}
        </div>

        <div className="mb-5">
          <div className="flex justify-between text-sm text-gray-500 mb-1.5">
            <span>회원 현황</span>
            <span>
              {club.member_count}/{club.max_members}명 ({fillRate}%)
            </span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div
              className={`h-2 rounded-full ${isFull ? 'bg-red-400' : 'bg-indigo-400'}`}
              style={{ width: `${fillRate}%` }}
            />
          </div>
        </div>

        {success ? (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center text-green-700 font-medium">
            ✅ 가입 신청이 완료되었습니다! 동아리 회장의 승인을 기다려주세요.
          </div>
        ) : isFull ? (
          <button disabled className="w-full bg-gray-100 text-gray-400 py-3 rounded-xl font-medium cursor-not-allowed">
            모집이 마감되었습니다
          </button>
        ) : (
          <button
            onClick={() => setShowModal(true)}
            className="w-full bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-colors"
          >
            가입 신청하기
          </button>
        )}
      </div>

      {/* Activities */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h2 className="font-bold text-gray-900 mb-4">주요 활동</h2>
        <ul className="space-y-2">
          {club.activities?.map((act) => (
            <li key={act} className="flex items-center gap-2 text-gray-600 text-sm">
              <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full flex-shrink-0" />
              {act}
            </li>
          ))}
        </ul>
      </div>

      {/* Apply modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-lg font-bold text-gray-900 mb-1">가입 신청</h2>
            <p className="text-sm text-gray-500 mb-4">{club.name}에 가입을 신청합니다.</p>

            {[
              { key: 'name', label: '이름', placeholder: '홍길동', type: 'text' },
              { key: 'email', label: '이메일', placeholder: 'student@univ.ac.kr', type: 'email' },
            ].map(({ key, label, placeholder, type }) => (
              <div key={key} className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                <input
                  type={type}
                  value={form[key]}
                  onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                  placeholder={placeholder}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            ))}

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">지원 동기</label>
              <textarea
                rows={4}
                value={form.reason}
                onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))}
                placeholder="이 동아리에 지원하는 이유를 작성해주세요."
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 resize-none"
              />
            </div>

            {error && (
              <p className="text-red-500 text-sm mb-3">오류: {error}</p>
            )}

            <div className="flex gap-2">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-xl text-sm hover:bg-gray-50"
              >
                취소
              </button>
              <button
                onClick={handleApply}
                disabled={loading || !form.name.trim() || !form.email.trim() || !form.reason.trim()}
                className="flex-1 bg-indigo-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? '신청 중...' : '신청하기'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
