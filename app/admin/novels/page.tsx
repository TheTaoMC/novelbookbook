'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Search, Edit, Trash2, BookOpen, Filter } from 'lucide-react'
import Link from 'next/link'

export default function AdminNovelsPage() {
  const [novels, setNovels] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState<'all' | 'ongoing' | 'completed'>('all')

  useEffect(() => {
    fetchNovels()
  }, [filterStatus])

  const fetchNovels = async () => {
    let query = supabase
      .from('novels')
      .select(`
        *,
        profiles:author_id (name, pen_name),
        likes(count),
        chapters(count)
      `)

    if (filterStatus !== 'all') {
      query = query.eq('status', filterStatus)
    }

    const { data, error } = await query.order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching novels:', error)
    } else {
      setNovels(data || [])
    }
    setLoading(false)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('คุณแน่ใจหรือไม่ที่จะลบนิยายนี้?')) return

    const { error } = await supabase
      .from('novels')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting novel:', error)
      alert('เกิดข้อผิดพลาดในการลบนิยาย')
    } else {
      setNovels(novels.filter((n) => n.id !== id))
    }
  }

  const filteredNovels = novels.filter((novel) =>
    novel.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    novel.description.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">จัดการนิยาย</h1>
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="ค้นหานิยาย..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border-2 border-gray-200 rounded-xl focus:border-pink-400 focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="px-4 py-2 border-2 border-gray-200 rounded-xl focus:border-pink-400 focus:outline-none"
            >
              <option value="all">ทั้งหมด</option>
              <option value="ongoing">กำลังเขียน</option>
              <option value="completed">จบแล้ว</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-pink-200 border-t-pink-500 mx-auto"></div>
        </div>
      ) : filteredNovels.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl shadow-sm">
          <BookOpen className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <p className="text-gray-600">ไม่พบนิยาย</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  นิยาย
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  ผู้เขียน
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  หมวดหมู่
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  สถานะ
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  สถิติ
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  จัดการ
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredNovels.map((novel) => (
                <tr key={novel.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {novel.cover_image && (
                        <img
                          src={novel.cover_image}
                          alt={novel.title}
                          className="w-12 h-16 object-cover rounded-lg"
                        />
                      )}
                      <div>
                        <p className="font-medium text-gray-800">{novel.title}</p>
                        <p className="text-sm text-gray-500 line-clamp-1">
                          {novel.description}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-gray-800">
                      {novel.profiles?.pen_name || novel.profiles?.name}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-600">{novel.category}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        novel.status === 'ongoing'
                          ? 'bg-blue-100 text-blue-600'
                          : 'bg-green-100 text-green-600'
                      }`}
                    >
                      {novel.status === 'ongoing' ? 'กำลังเขียน' : 'จบแล้ว'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-600">
                      <p>👍 {novel.likes?.[0]?.count || 0}</p>
                      <p>📖 {novel.chapters?.[0]?.count || 0} ตอน</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <Link
                        href={`/novels/${novel.id}`}
                        target="_blank"
                        className="text-blue-500 hover:text-blue-600"
                      >
                        <BookOpen className="w-5 h-5" />
                      </Link>
                      <button
                        onClick={() => handleDelete(novel.id)}
                        className="text-red-500 hover:text-red-600"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
