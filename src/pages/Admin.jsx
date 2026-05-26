import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useClubs } from '@/hooks/useClubs'
import { useCreateClub, useUpdateClub, useDeleteClub, useApplications } from '@/hooks/useAdmin'

const CATEGORIES = ['교양', '학술', '문화', '봉사', '체육', '종교', '기타']

const EMPTY_FORM = {
  name: '', category: 'IT/개발', emoji: '🏫', description: '',
  max_members: 30, president: '', contact: '', schedule: '', room: '',
  activities: '', tags: '',
}

const STATUS_LABEL = {
  pending:  { text: '심사 중', cls: 'bg-yellow-100 text-yellow-700' },
  approved: { text: '승인됨', cls: 'bg-green-100 text-green-700' },
  rejected: { text: '거절됨', cls: 'bg-red-100 text-red-700' },
}

function parseArray(str) {
  return str.split(',').map((s) => s.trim()).filter(Boolean)
}

export default function Admin({ onLogout }) {
  const [tab, setTab] = useState('clubs')
  const { clubs, loading: clubsLoading } = useClubs()
  const { create, loading: creating, error: createError } = useCreateClub()
  const { update, loading: updating } = useUpdateClub()
  const { remove } = useDeleteClub()
  const { apps, loading: appsLoading, fetch: fetchApps, updateStatus } = useApplications()

  const [form, setForm] = useState(EMPTY_FORM)
  const [editId, setEditId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    if (tab === 'applications') fetchApps()
  }, [tab])

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }))

  const openCreate = () => {
    setForm(EMPTY_FORM)
    setEditId(null)
    setShowForm(true)
  }

  const openEdit = (club) => {
    setForm({
      name: club.name,
      category: club.category,
      emoji: club.emoji,
      description: club.description ?? '',
      max_members: club.max_members,
      president: club.president ?? '',
      contact: club.contact ?? '',
      schedule: club.schedule ?? '',
      room: club.room ?? '',
      activities: (club.activities ?? []).join(', '),
      tags: (club.tags ?? []).join(', '),
    })
    setEditId(club.id)
    setShowForm(true)
  }

  const handleSubmit = async () => {
    const payload = {
      ...form,
      max_members: Number(form.max_members),
      activities: parseArray(form.activities),
      tags: parseArray(form.tags),
    }
    let ok
    if (editId) {
      ok = await update(editId, payload)
    } else {
      ok = await create(payload)
    }
    if (ok) {
      setShowForm(false)
      setRefreshKey((k) => k + 1)
    }
  }

  const handleDelete = async (id) => {
    await remove(id)
    setDeleteConfirm(null)
    setRefreshKey((k) => k + 1)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Admin header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xl font-bold text-indigo-600">개신클럽</span>
            <span className="text-sm bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-medium">관리자</span>
          </div>
          <button
            onClick={onLogout}
            className="text-sm text-gray-500 hover:text-red-500 transition-colors"
          >
            로그아웃
          </button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {[
            { id: 'clubs', label: '동아리 관리' },
            { id: 'applications', label: '가입 신청 관리' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-5 py-2 rounded-xl text-sm font-medium transition-colors ${
                tab === t.id ? 'bg-indigo-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-indigo-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* ── 동아리 관리 탭 ── */}
        {tab === 'clubs' && (
          <>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">동아리 목록</h2>
              <button
                onClick={openCreate}
                className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors"
              >
                + 동아리 등록
              </button>
            </div>

            {clubsLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="bg-white rounded-xl h-16 animate-pulse" />
                ))}
              </div>
            ) : clubs.length === 0 ? (
              <div className="text-center py-20 text-gray-400">
                <p className="text-4xl mb-3">🏫</p>
                <p>등록된 동아리가 없습니다.</p>
                <button
                  onClick={openCreate}
                  className="mt-4 text-indigo-600 hover:underline text-sm"
                >
                  첫 번째 동아리 등록하기 →
                </button>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-gray-500 text-xs">
                    <tr>
                      <th className="text-left px-4 py-3">동아리명</th>
                      <th className="text-left px-4 py-3">카테고리</th>
                      <th className="text-left px-4 py-3">회장</th>
                      <th className="text-center px-4 py-3">회원</th>
                      <th className="text-right px-4 py-3">관리</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {clubs.map((club) => (
                      <tr key={club.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-medium text-gray-900">
                          {club.emoji} {club.name}
                        </td>
                        <td className="px-4 py-3 text-gray-500">{club.category}</td>
                        <td className="px-4 py-3 text-gray-500">{club.president || '—'}</td>
                        <td className="px-4 py-3 text-center text-gray-500">
                          {club.member_count}/{club.max_members}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => openEdit(club)}
                            className="text-indigo-600 hover:underline mr-3"
                          >
                            수정
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(club)}
                            className="text-red-500 hover:underline"
                          >
                            삭제
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {/* ── 가입 신청 관리 탭 ── */}
        {tab === 'applications' && (
          <>
            <h2 className="text-lg font-bold text-gray-900 mb-4">가입 신청 목록</h2>
            {appsLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="bg-white rounded-xl h-16 animate-pulse" />
                ))}
              </div>
            ) : apps.length === 0 ? (
              <div className="text-center py-20 text-gray-400">
                <p className="text-4xl mb-3">📭</p>
                <p>아직 가입 신청이 없습니다.</p>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-gray-500 text-xs">
                    <tr>
                      <th className="text-left px-4 py-3">동아리</th>
                      <th className="text-left px-4 py-3">이름</th>
                      <th className="text-left px-4 py-3">이메일</th>
                      <th className="text-left px-4 py-3">지원 동기</th>
                      <th className="text-center px-4 py-3">상태</th>
                      <th className="text-right px-4 py-3">처리</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {apps.map((app) => {
                      const s = STATUS_LABEL[app.status] ?? STATUS_LABEL.pending
                      return (
                        <tr key={app.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap">
                            {app.clubs?.emoji} {app.clubs?.name}
                          </td>
                          <td className="px-4 py-3 text-gray-700">{app.applicant_name}</td>
                          <td className="px-4 py-3 text-gray-500">{app.applicant_email}</td>
                          <td className="px-4 py-3 text-gray-500 max-w-xs">
                            <p className="line-clamp-2">{app.reason}</p>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${s.cls}`}>
                              {s.text}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            {app.status === 'pending' && (
                              <>
                                <button
                                  onClick={() => updateStatus(app.id, 'approved')}
                                  className="text-green-600 hover:underline mr-3"
                                >
                                  승인
                                </button>
                                <button
                                  onClick={() => updateStatus(app.id, 'rejected')}
                                  className="text-red-500 hover:underline"
                                >
                                  거절
                                </button>
                              </>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>

      {/* ── 동아리 등록/수정 폼 모달 ── */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-start justify-center z-50 px-4 py-8 overflow-y-auto">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-xl my-auto">
            <h2 className="text-lg font-bold text-gray-900 mb-5">
              {editId ? '동아리 수정' : '동아리 등록'}
            </h2>

            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="w-20">
                  <label className="block text-xs font-medium text-gray-600 mb-1">이모지</label>
                  <input
                    value={form.emoji}
                    onChange={(e) => set('emoji', e.target.value)}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-center text-xl outline-none focus:border-indigo-400"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-medium text-gray-600 mb-1">동아리명 *</label>
                  <input
                    value={form.name}
                    onChange={(e) => set('name', e.target.value)}
                    placeholder="동아리 이름"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">카테고리 *</label>
                <select
                  value={form.category}
                  onChange={(e) => set('category', e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-indigo-400"
                >
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">소개</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => set('description', e.target.value)}
                  placeholder="동아리 소개글"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { key: 'president', label: '회장', placeholder: '홍길동' },
                  { key: 'contact', label: '연락처', placeholder: 'club@univ.ac.kr' },
                  { key: 'schedule', label: '정기 모임', placeholder: '매주 수요일 오후 6시' },
                  { key: 'room', label: '장소', placeholder: '공학관 B401' },
                ].map(({ key, label, placeholder }) => (
                  <div key={key}>
                    <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
                    <input
                      value={form[key]}
                      onChange={(e) => set(key, e.target.value)}
                      placeholder={placeholder}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  최대 인원 *
                </label>
                <input
                  type="number"
                  min={1}
                  value={form.max_members}
                  onChange={(e) => set('max_members', e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  주요 활동 <span className="text-gray-400">(쉼표로 구분)</span>
                </label>
                <input
                  value={form.activities}
                  onChange={(e) => set('activities', e.target.value)}
                  placeholder="정기 모임, 공연, 대회 참가"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  태그 <span className="text-gray-400">(쉼표로 구분)</span>
                </label>
                <input
                  value={form.tags}
                  onChange={(e) => set('tags', e.target.value)}
                  placeholder="음악, 기타, 공연"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>

            {createError && (
              <p className="text-red-500 text-sm mt-3">오류: {createError}</p>
            )}

            <div className="flex gap-2 mt-6">
              <button
                onClick={() => setShowForm(false)}
                className="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-xl text-sm hover:bg-gray-50"
              >
                취소
              </button>
              <button
                onClick={handleSubmit}
                disabled={creating || updating || !form.name.trim()}
                className="flex-1 bg-indigo-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 disabled:opacity-40 transition-colors"
              >
                {creating || updating ? '저장 중...' : editId ? '수정 완료' : '등록하기'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 삭제 확인 모달 */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
            <h2 className="text-base font-bold text-gray-900 mb-2">동아리 삭제</h2>
            <p className="text-sm text-gray-500 mb-5">
              <span className="font-medium text-gray-800">{deleteConfirm.emoji} {deleteConfirm.name}</span>을(를) 삭제하면 관련 가입 신청도 모두 삭제됩니다. 계속하시겠습니까?
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-xl text-sm hover:bg-gray-50"
              >
                취소
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm.id)}
                className="flex-1 bg-red-500 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-red-600 transition-colors"
              >
                삭제
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
