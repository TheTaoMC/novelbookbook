'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Search, X, Filter, ArrowUpDown, BookOpen, Sparkles } from 'lucide-react'
import Link from 'next/link'

export default function SearchPage() {
  const [query, setQuery] = useState('')
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [statusFilter, setStatusFilter] = useState<'all' | 'ongoing' | 'completed'>('all')
  const [sortBy, setSortBy] = useState<'newest' | 'likes' | 'views'>('newest')
  const [novels, setNovels] = useState<any[]>([])
  const [allTags, setAllTags] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [showFilters, setShowFilters] = useState(false)

  useEffect(() => {
    fetchAllTags()
  }, [])

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      searchNovels()
    }, 300)
    return () => clearTimeout(timeoutId)
  }, [query, selectedTags, statusFilter, sortBy])

  const fetchAllTags = async () => {
    const { data } = await supabase
      .from('novels')
      .select('tags')
      .not('tags', 'is', null)

    const tags = new Set<string>()
    data?.forEach((novel) => {
      novel.tags?.forEach((tag: string) => {
        if (tag) tags.add(tag)
      })
    })

    setAllTags(Array.from(tags).sort())
  }

  const searchNovels = async () => {
    setLoading(true)

    let queryBuilder = supabase
      .from('novels')
      .select(`
        *,
        profiles:author_id (name, pen_name),
        likes(count)
      `)

    // Search by title or author name
    if (query) {
      queryBuilder = queryBuilder.or(`title.ilike.%${query}%,profiles.name.ilike.%${query}%,profiles.pen_name.ilike.%${query}%`)
    }

    // Filter by tags
    if (selectedTags.length > 0) {
      queryBuilder = queryBuilder.contains('tags', selectedTags)
    }

    // Filter by status
    if (statusFilter !== 'all') {
      queryBuilder = queryBuilder.eq('status', statusFilter)
    }

    // Sorting
    if (sortBy === 'newest') {
      queryBuilder = queryBuilder.order('created_at', { ascending: false })
    } else if (sortBy === 'likes') {
      queryBuilder = queryBuilder.order('likes', { ascending: false, nullsFirst: false })
    } else if (sortBy === 'views') {
      queryBuilder = queryBuilder.order('created_at', { ascending: false })
    }

    const { data, error } = await queryBuilder.limit(50)

    if (error) {
      console.error('Error searching novels:', error)
    } else {
      setNovels(data || [])
    }

    setLoading(false)
  }

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag))
    } else {
      setSelectedTags([...selectedTags, tag])
    }
  }

  const clearFilters = () => {
    setQuery('')
    setSelectedTags([])
    setStatusFilter('all')
    setSortBy('newest')
  }

  const hasFilters = query || selectedTags.length > 0 || statusFilter !== 'all' || sortBy !== 'newest'

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-blue-50">
      <nav className="bg-white/80 backdrop-blur-sm shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <Link href="/" className="text-2xl font-bold text-pink-500 hover:text-pink-600 transition-colors">
            📚 NovelBook
          </Link>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-6">ค้นหานิยาย</h1>

          {/* Search Bar */}
          <div className="bg-white rounded-2xl shadow-sm p-4 mb-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ค้นหาจากชื่อเรื่อง หรือ นามปากกา..."
                className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-400 focus:outline-none"
              />
            </div>
          </div>

          {/* Filters Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="w-full bg-white rounded-2xl shadow-sm p-4 mb-4 flex items-center justify-between hover:shadow-md transition-shadow"
          >
            <div className="flex items-center gap-3">
              <Filter className="w-5 h-5 text-pink-500" />
              <span className="font-medium text-gray-800">ตัวกรอง</span>
              {hasFilters && (
                <span className="bg-pink-500 text-white text-xs px-2 py-1 rounded-full">
                  {query ? 'ค้นหา' : ''}
                  {selectedTags.length > 0 && `+${selectedTags.length}`}
                  {statusFilter !== 'all' && (statusFilter === 'ongoing' ? ' กำลังเขียน' : ' จบแล้ว')}
                  {sortBy !== 'newest' && ' เรียงลำดับ'}
                </span>
              )}
            </div>
            <ArrowUpDown className={`w-5 h-5 text-gray-400 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
          </button>

          {/* Filters Panel */}
          {showFilters && (
            <div className="bg-white rounded-2xl shadow-sm p-6 mb-4">
              {/* Status Filter */}
              <div className="mb-6">
                <h3 className="font-bold text-gray-800 mb-3">สถานะ</h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => setStatusFilter('all')}
                    className={`px-4 py-2 rounded-lg transition-colors ${
                      statusFilter === 'all'
                        ? 'bg-pink-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    ทั้งหมด
                  </button>
                  <button
                    onClick={() => setStatusFilter('ongoing')}
                    className={`px-4 py-2 rounded-lg transition-colors ${
                      statusFilter === 'ongoing'
                        ? 'bg-pink-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    กำลังเขียน
                  </button>
                  <button
                    onClick={() => setStatusFilter('completed')}
                    className={`px-4 py-2 rounded-lg transition-colors ${
                      statusFilter === 'completed'
                        ? 'bg-pink-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    จบแล้ว
                  </button>
                </div>
              </div>

              {/* Tags Filter */}
              <div className="mb-6">
                <h3 className="font-bold text-gray-800 mb-3">แท็ก</h3>
                <div className="flex flex-wrap gap-2">
                  {allTags.map((tag) => (
                    <button
                      key={tag}
                      onClick={() => toggleTag(tag)}
                      className={`px-3 py-1 rounded-full text-sm transition-colors ${
                        selectedTags.includes(tag)
                          ? 'bg-pink-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      #{tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sorting */}
              <div className="mb-6">
                <h3 className="font-bold text-gray-800 mb-3">เรียงลำดับ</h3>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-xl focus:border-pink-400 focus:outline-none"
                >
                  <option value="newest">นิยายมาใหม่</option>
                  <option value="likes">ยอดไลกสูงสุด</option>
                  <option value="views">ยอดเข้าชมสูงสุด</option>
                </select>
              </div>

              {/* Clear Filters */}
              {hasFilters && (
                <button
                  onClick={clearFilters}
                  className="text-pink-500 hover:text-pink-600 text-sm font-medium"
                >
                  ล้างตัวกรองทั้งหมด
                </button>
              )}
            </div>
          )}
        </div>

        {/* Results */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-pink-200 border-t-pink-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">กำลังค้นหา...</p>
          </div>
        ) : novels.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-sm">
            <div className="mb-6">
              <div className="w-32 h-32 mx-auto bg-gradient-to-br from-pink-100 to-blue-100 rounded-full flex items-center justify-center">
                <BookOpen className="w-16 h-16 text-white/50" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              ไม่พบนิยายที่ค้นหา
            </h2>
            <p className="text-gray-600 mb-4">
              {hasFilters
                ? 'ลองลบล้างตัวกรองหรือค้นหาด้วยคำอื่น'
                : 'ลองค้นหาด้วยคำอื่น'}
            </p>
            <Link
              href="/"
              className="pastel-button inline-block px-6 py-2 rounded-lg text-white font-medium"
            >
              กลับหน้าแรก
            </Link>
          </div>
        ) : (
          <>
            <p className="text-gray-600 mb-4">
              พบ {novels.length} เรื่อง
              {hasFilters && ' ที่ตรงกับคำค้นหา'}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {novels.map((novel) => (
                <Link
                  key={novel.id}
                  href={`/novels/${novel.id}`}
                  className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all transform hover:-translate-y-1"
                >
                  {novel.cover_image ? (
                    <div className="h-48 bg-gradient-to-br from-pink-100 to-blue-100 overflow-hidden">
                      <img
                        src={novel.cover_image}
                        alt={novel.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="h-48 bg-gradient-to-br from-pink-100 to-blue-100 flex items-center justify-center">
                      <BookOpen className="w-16 h-16 text-white/50" />
                    </div>
                  )}
                  <div className="p-4">
                    <h3 className="font-bold text-lg text-gray-800 mb-2 line-clamp-1">
                      {novel.title}
                    </h3>
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                      {novel.description}
                    </p>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm text-pink-500 font-medium">
                        {novel.profiles?.pen_name || 'นักเขียนนิรนาม'}
                      </span>
                      <span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-600">
                        {novel.category}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">❤️ {novel.likes?.[0]?.count || 0}</span>
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          novel.status === 'ongoing'
                            ? 'bg-blue-100 text-blue-600'
                            : 'bg-green-100 text-green-600'
                        }`}
                      >
                        {novel.status === 'ongoing' ? 'กำลังเขียน' : 'จบแล้ว'}
                      </span>
                    </div>
                    <div className="flex gap-2 flex-wrap mt-2">
                      {novel.tags.slice(0, 3).map((tag: string) => (
                        <span
                          key={tag}
                          className="text-xs bg-pink-50 text-pink-500 px-2 py-1 rounded-full"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  )
}
