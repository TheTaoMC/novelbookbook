'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { BookOpen, Clock, ArrowRight } from 'lucide-react'
import Link from 'next/link'

interface ContinueReadingProps {
  userId: string
}

export default function ContinueReading({ userId }: ContinueReadingProps) {
  const [readingHistory, setReadingHistory] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchReadingHistory()
  }, [userId])

  const fetchReadingHistory = async () => {
    const { data, error } = await supabase
      .from('reading_history')
      .select(`
        *,
        novels:novel_id (title, cover_image, profiles:author_id (name, pen_name)),
        chapters:chapter_id (title)
      `)
      .eq('user_id', userId)
      .order('read_at', { ascending: false })
      .limit(5)

    if (error) {
      console.error('Error fetching reading history:', error)
    } else {
      setReadingHistory(data || [])
    }
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-gray-200 rounded w-1/3"></div>
          <div className="h-20 bg-gray-100 rounded-xl"></div>
        </div>
      </div>
    )
  }

  if (readingHistory.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <BookOpen className="w-6 h-6" />
          อ่านค้างไว้
        </h2>
        <div className="text-center py-8 text-gray-500">
          <BookOpen className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <p>ยังไม่มีประวัติการอ่าน</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm p-6">
      <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
        <BookOpen className="w-6 h-6" />
        อ่านค้างไว้
      </h2>
      <div className="space-y-3">
        {readingHistory.map((history) => (
          <Link
            key={history.id}
            href={`/novels/${history.novel_id}/chapters/${history.chapter_id}`}
            className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors group"
          >
            {history.novels?.cover_image && (
              <img
                src={history.novels.cover_image}
                alt={history.novels.title}
                className="w-16 h-20 object-cover rounded-lg"
              />
            )}
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-gray-800 mb-1 line-clamp-1">
                {history.novels?.title}
              </h3>
              <p className="text-sm text-gray-600 mb-1 line-clamp-1">
                ตอนที่ {history.chapter_number}: {history.chapters?.title}
              </p>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Clock className="w-3 h-3" />
                <span>
                  {new Date(history.read_at).toLocaleDateString('th-TH', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-pink-500 transition-colors" />
          </Link>
        ))}
      </div>
    </div>
  )
}
