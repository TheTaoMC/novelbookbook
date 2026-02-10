'use client'

import { useEffect, useState, use } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { BookOpen, Heart, MessageCircle, Share2, ArrowLeft, Edit, Trash2, Play } from 'lucide-react'
import Link from 'next/link'

export default function NovelDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params)
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [novel, setNovel] = useState<any>(null)
  const [chapters, setChapters] = useState<any[]>([])
  const [readingHistory, setReadingHistory] = useState<any>(null)
  const [isLiked, setIsLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchNovel()
    checkUser()
  }, [unwrappedParams.id])

  const checkUser = async () => {
    const { data: { session } } = await supabase.auth.getSession()
    setUser(session?.user || null)
  }

  const fetchReadingHistory = async () => {
    if (!user) return

    const { data } = await supabase
      .from('reading_history')
      .select('*')
      .eq('user_id', user.id)
      .eq('novel_id', unwrappedParams.id)
      .single()

    setReadingHistory(data)
  }

  const fetchNovel = async () => {
    const { data: novelData, error: novelError } = await supabase
      .from('novels')
      .select(`
        *,
        profiles:author_id (name, pen_name),
        likes(count)
      `)
      .eq('id', unwrappedParams.id)
      .single()

    if (novelError) {
      console.error('Error fetching novel:', novelError)
      return
    }

    setNovel(novelData)
    setLikeCount(novelData.likes?.[0]?.count || 0)

    const { data: chaptersData } = await supabase
      .from('chapters')
      .select('*')
      .eq('novel_id', unwrappedParams.id)
      .order('chapter_number', { ascending: true })

    setChapters(chaptersData || [])

    if (user) {
      const { data: likeData } = await supabase
        .from('likes')
        .select('*')
        .eq('user_id', user.id)
        .eq('novel_id', unwrappedParams.id)
        .single()

      setIsLiked(!!likeData)
      await fetchReadingHistory()
    }

    setLoading(false)
  }

  const handleLike = async () => {
    if (!user) {
      router.push('/auth/login')
      return
    }

    if (isLiked) {
      await supabase
        .from('likes')
        .delete()
        .eq('user_id', user.id)
        .eq('novel_id', unwrappedParams.id)
      setIsLiked(false)
      setLikeCount(likeCount - 1)
    } else {
      await supabase
        .from('likes')
        .insert({ user_id: user.id, novel_id: unwrappedParams.id })
      setIsLiked(true)
      setLikeCount(likeCount + 1)
    }
  }

  const handleShare = async () => {
    const url = window.location.href
    if (navigator.share) {
      await navigator.share({
        title: novel.title,
        text: `อ่านนิยาย "${novel.title}" ที่ NovelBook`,
        url,
      })
    } else {
      navigator.clipboard.writeText(url)
      alert('คัดลอกลิงก์แล้ว!')
    }
  }

  const handleDelete = async () => {
    if (!confirm('คุณแน่ใจหรือไม่ที่จะลบนิยายนี้?')) return

    const { error } = await supabase
      .from('novels')
      .delete()
      .eq('id', unwrappedParams.id)

    if (error) {
      console.error('Error deleting novel:', error)
      alert('เกิดข้อผิดพลาดในการลบนิยาย')
    } else {
      router.push('/dashboard')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen pastel-gradient flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-pastel-pink border-t-transparent mx-auto"></div>
          <p className="mt-4 text-gray-600">กำลังโหลด...</p>
        </div>
      </div>
    )
  }

  if (!novel) {
    return (
      <div className="min-h-screen pastel-gradient flex items-center justify-center">
        <div className="text-center">
          <BookOpen className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <p className="text-gray-600">ไม่พบนิยาย</p>
          <Link href="/" className="pastel-button inline-block mt-4 px-6 py-2 rounded-lg text-white">
            กลับหน้าแรก
          </Link>
        </div>
      </div>
    )
  }

  const isOwner = user?.id === novel.author_id

  return (
    <div className="min-h-screen pastel-gradient">
      <nav className="bg-white/80 backdrop-blur-sm shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="inline-flex items-center gap-2 text-gray-600 hover:text-pastel-pink-dark transition-colors">
            <ArrowLeft className="w-5 h-5" />
            กลับ
          </Link>
          <div className="flex gap-2">
            {isOwner && (
              <>
                <Link
                  href={`/novels/${novel.id}/edit`}
                  className="text-gray-600 hover:text-pastel-blue-dark transition-colors"
                >
                  <Edit className="w-5 h-5" />
                </Link>
                <button
                  onClick={handleDelete}
                  className="text-gray-600 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-8">
          {novel.cover_image && (
            <div className="h-64 bg-gradient-to-br from-pastel-pink-light to-pastel-blue-light">
              <img
                src={novel.cover_image}
                alt={novel.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <div className="p-8">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-800 mb-2">
                  {novel.title}
                </h1>
                <p className="text-pastel-pink-dark font-medium">
                  โดย {novel.profiles?.pen_name || 'นักเขียนนิรนาม'}
                </p>
              </div>
              <span className={`px-3 py-1 rounded-full text-sm ${
                novel.status === 'ongoing'
                  ? 'bg-pastel-blue-light text-pastel-blue-dark'
                  : 'bg-pastel-green text-white'
              }`}>
                {novel.status === 'ongoing' ? 'กำลังเขียน' : 'จบแล้ว'}
              </span>
            </div>

            <p className="text-gray-600 mb-6">{novel.description}</p>

            <div className="flex flex-wrap gap-2 mb-6">
              {novel.tags.map((tag: string) => (
                <span
                  key={tag}
                  className="bg-pastel-pink-light text-pastel-pink-dark px-3 py-1 rounded-full text-sm"
                >
                  #{tag}
                </span>
              ))}
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={handleLike}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                  isLiked
                    ? 'bg-pastel-pink text-white'
                    : 'bg-pastel-pink-light text-pastel-pink-dark hover:bg-pastel-pink hover:text-white'
                }`}
              >
                <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
                {likeCount}
              </button>
              <button
                onClick={handleShare}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-pastel-blue-light text-pastel-blue-dark hover:bg-pastel-blue hover:text-white transition-colors"
              >
                <Share2 className="w-5 h-5" />
                แชร์
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <BookOpen className="w-6 h-6" />
              บททั้งหมด ({chapters.length})
            </h2>
            <div className="flex gap-2">
              {readingHistory && readingHistory.chapter_id && (
                <Link
                  href={`/novels/${novel.id}/chapters/${readingHistory.chapter_id}`}
                  className="pastel-button text-white px-4 py-2 rounded-lg flex items-center gap-2"
                >
                  <Play className="w-5 h-5" />
                  อ่านต่อจากตอนที่ {readingHistory.chapter_number}
                </Link>
              )}
              {isOwner && (
                <Link
                  href={`/novels/${novel.id}/chapters/create`}
                  className="pastel-button text-white px-4 py-2 rounded-lg"
                >
                  + เพิ่มตอนใหม่
                </Link>
              )}
            </div>
          </div>

          {chapters.length === 0 ? (
            <div className="text-center py-12 text-gray-600">
              <BookOpen className="w-16 h-16 mx-auto text-gray-300 mb-4" />
              <p>ยังไม่มีตอนในนิยายนี้</p>
            </div>
          ) : (
            <div className="space-y-3">
              {chapters.map((chapter) => (
                <Link
                  key={chapter.id}
                  href={`/novels/${novel.id}/chapters/${chapter.id}`}
                  className="block p-4 rounded-lg border-2 border-pastel-blue-light hover:border-pastel-blue hover:shadow-sm transition-all"
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-bold text-gray-800">
                        ตอนที่ {chapter.chapter_number}: {chapter.title}
                      </h3>
                      <p className="text-sm text-gray-500 mt-1">
                        {new Date(chapter.created_at).toLocaleDateString('th-TH')}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <MessageCircle className="w-4 h-4" />
                      <span>คอมเมนต์</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
