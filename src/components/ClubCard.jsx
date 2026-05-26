export default function ClubCard({ club, onClick }) {
  const fillRate = Math.round((club.member_count / club.max_members) * 100)
  const isFull = club.member_count >= club.max_members

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-2xl border border-gray-100 p-5 cursor-pointer hover:shadow-md hover:border-indigo-200 transition-all"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{club.emoji}</span>
          <div>
            <h3 className="font-semibold text-gray-900">{club.name}</h3>
            <span className="text-xs text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
              {club.category}
            </span>
          </div>
        </div>
      </div>

      <p className="text-sm text-gray-500 line-clamp-2 mb-4">{club.description}</p>

      <div className="flex flex-wrap gap-1 mb-4">
        {club.tags?.map((tag) => (
          <span key={tag} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
            #{tag}
          </span>
        ))}
      </div>

      <div>
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>회원 현황</span>
          <span>
            {club.member_count}/{club.max_members}명
          </span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-1.5">
          <div
            className={`h-1.5 rounded-full transition-all ${isFull ? 'bg-red-400' : 'bg-indigo-400'}`}
            style={{ width: `${fillRate}%` }}
          />
        </div>
        {isFull && <p className="text-xs text-red-500 mt-1">모집 마감</p>}
      </div>
    </div>
  )
}
