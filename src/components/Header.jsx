export default function Header({ page, navigate }) {
  const navItems = [
    { id: 'home', label: '홈' },
    { id: 'clubs', label: '동아리 목록' },
    { id: 'my', label: '내 신청 현황' },
  ]

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <button
          onClick={() => navigate('home')}
          className="text-xl font-bold text-indigo-600 tracking-tight"
        >
          개신클럽
        </button>
        <nav className="flex gap-1 items-center">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => navigate(item.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                page === item.id
                  ? 'bg-indigo-50 text-indigo-600'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            onClick={() => navigate('admin')}
            className="ml-2 px-3 py-2 rounded-lg text-xs font-medium text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
          >
            관리자
          </button>
        </nav>
      </div>
    </header>
  )
}
