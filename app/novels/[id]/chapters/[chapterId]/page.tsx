'use client'

import { useEffect, useState, use } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { ArrowLeft, MessageCircle, Send, Heart, Share2, Edit, Trash2, Settings } from 'lucide-react'
import Link from 'next/link'
import ReadingSettings from '@/components/ReadingSettings'

type FontSize = 'small' | 'medium' | 'large' | 'xlarge'
type Theme = 'normal' | 'pastel' | 'night'

const fontSizes = {
  small: 14,
  medium: 16,
  large: 18,
  xlarge: 20,
}

const themeClasses = {
  normal: 'bg-white text-gray-900',
  pastel: 'bg-[#FFF0F5] text-gray-800',
  night: 'bg-[#1a2332] text-gray-100',
}

export default function ChapterPage({ params }: { params: Promise<{ id: string; chapterId: string }> }) {
  const unwrappedParams = use(params)
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [chapter, setChapter] = useState<any>(null)
  const [novel, setNovel] = useState<any>(null)
  const [comments, setComments] = useState<any[]>([])
  const [commentInput, setCommentInput] = useState('')
  const [submittingComment, setSubmittingComment] = useState(false)
  const [loading, setLoading] = useState(true)

  // Reading settings
  const [showReadingSettings, setShowReadingSettings] = useState(false)
  const [fontSize, setFontSize] = useState<FontSize>('medium')
  const [theme, setTheme] = useState<Theme>('normal')

  useEffect(() => {
    fetchChapter()
    checkUser()
  }, [unwrappedParams.id, unwrappedParams.chapterId])

  useEffect(() => {
    if (chapter && user) {
      saveReadingHistory()
    }
  }, [chapter, user])

  const saveReadingHistory = async () => {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return

    const { data: existingHistory } = await supabase
      .from('reading_history')
      .select('*')
      .eq('user_id', session.user.id)
      .eq('novel_id', unwrappedParams.id)
      .single()

    if (existingHistory) {
      await supabase
        .from('reading_history')
        .update({
          chapter_id: unwrappedParams.chapterId,
          chapter_number: chapter?.chapter_number || 0,
          read_at: new Date().toISOString(),
        })
        .eq('id', existingHistory.id)
    } else {
      await supabase
        .from('reading_history')
        .insert({
          user_id: session.user.id,
          novel_id: unwrappedParams.id,
          chapter_id: unwrappedParams.chapterId,
          chapter_number: chapter?.chapter_number || 0,
          read_at: new Date().toISOString(),
        })
    }
  }

  const checkUser = async () => {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      router.push(`/auth/login?next=/novels/${unwrappedParams.id}/chapters/${unwrappedParams.chapterId}`)
      return
    }
    setUser(session.user)
  }

  const fetchChapter = async () => {
    const { data: chapterData, error: chapterError } = await supabase
      .from('chapters')
      .select('*')
      .eq('id', unwrappedParams.chapterId)
      .single()

    if (chapterError) {
      console.error('Error fetching chapter:', chapterError)
      return
    }

    setChapter(chapterData)

    const { data: novelData } = await supabase
      .from('novels')
      .select('*, profiles:author_id (name, pen_name)')
      .eq('id', unwrappedParams.id)
      .single()

    setNovel(novelData)

    const { data: commentsData } = await supabase
      .from('comments')
      .select('*, profiles:user_id (name, pen_name)')
      .eq('chapter_id', unwrappedParams.chapterId)
      .order('created_at', { ascending: true })

    setComments(commentsData || [])
    setLoading(false)
  }

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !commentInput.trim()) return

    setSubmittingComment(true)

    const { error } = await supabase
      .from('comments')
      .insert({
        chapter_id: unwrappedParams.chapterId,
        user_id: user.id,
        content: commentInput.trim(),
      })

    if (error) {
      console.error('Error submitting comment:', error)
    } else {
      setCommentInput('')
      await fetchChapter()
    }

    setSubmittingComment(false)
  }

  const handleDeleteComment = async (commentId: string) => {
    if (!confirm('คุณแน่ใจหรือไม่ที่จะลบคอมเมนต์นี้?')) return

    const { error } = await supabase
      .from('comments')
      .delete()
      .eq('id', commentId)

    if (error) {
      console.error('Error deleting comment:', error)
    } else {
      setComments(comments.filter((c) => c.id !== commentId))
    }
  }

  const handleShare = async () => {
    const url = window.location.href
    if (navigator.share) {
      await navigator.share({
        title: `${novel?.title} - ตอนที่ ${chapter?.chapter_number}`,
        text: `อ่าน ${novel?.title} ตอนที่ ${chapter?.chapter_number} ที่ NovelBook`,
        url,
      })
    } else {
      navigator.clipboard.writeText(url)
      alert('คัดลอกลิงก์แล้ว!')
    }
  }

  const processContent = (content: string) => {
    return content.split('\n').map((line, index) => {
      if (line.startsWith('[IMAGE:')) {
        const url = line.replace('[IMAGE:', '').replace(']', '')
        return (
          <img
            key={index}
            src={url}
            alt="Chapter content"
            className="w-full my-4 rounded-lg"
          />
        )
      }
      return <p key={index} className="mb-4 leading-relaxed">{line || '\u00A0'}</p>
    })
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

  if (!chapter || !novel) {
    return (
      <div className="min-h-screen pastel-gradient flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">ไม่พบตอน</p>
          <Link href={`/novels/${unwrappedParams.id}`} className="pastel-button inline-block mt-4 px-6 py-2 rounded-lg text-white">
            กลับไปนิยาย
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
          <Link href={`/novels/${unwrappedParams.id}`} className="inline-flex items-center gap-2 text-gray-600 hover:text-pastel-pink-dark transition-colors">
            <ArrowLeft className="w-5 h-5" />
            กลับไปนิยาย
          </Link>
          <div className="flex gap-2">
            <button
              onClick={handleShare}
              className="text-gray-600 hover:text-pastel-blue-dark transition-colors"
            >
              <Share2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className={`${themeClasses[theme]} rounded-2xl shadow-lg p-8 mb-8 transition-colors duration-300`}>
          <div className="mb-6">
            <Link
              href={`/novels/${unwrappedParams.id}`}
              className={`${theme === 'night' ? 'text-pink-300' : 'text-pastel-pink-dark'} hover:underline`}
            >
              {novel.title}
            </Link>
            <h1 className={`text-3xl font-bold mt-2 ${theme === 'night' ? 'text-gray-100' : 'text-gray-800'}`}>
              ตอนที่ {chapter.chapter_number}: {chapter.title}
            </h1>
          </div>

          <div className="prose max-w-none mb-8" style={{ fontSize: `${fontSizes[fontSize]}px` }}>
            {processContent(chapter.content)}
          </div>

          {chapter.images && chapter.images.length > 0 && (
            <div className="grid grid-cols-2 gap-4 mt-6">
              {chapter.images.map((image: string, index: number) => (
                <img
                  key={index}
                  src={image}
                  alt={`Chapter image ${index + 1}`}
                  className="w-full rounded-lg"
                />
              ))}
            </div>
          )}

          <div className={`flex items-center justify-between mt-8 pt-8 border-t ${theme === 'night' ? 'border-gray-700' : 'border-gray-200'}`}>
            <p className={`text-sm ${theme === 'night' ? 'text-gray-400' : 'text-gray-500'}`}>
              อัปเดตเมื่อ {new Date(chapter.updated_at).toLocaleDateString('th-TH')}
            </p>
            {isOwner && (
              <Link
                href={`/novels/${unwrappedParams.id}/chapters/${unwrappedParams.chapterId}/edit`}
                className={`${theme === 'night' ? 'text-pink-300' : 'text-pastel-blue-dark'} hover:underline flex items-center gap-1`}
              >
                <Edit className="w-4 h-4" />
                แก้ไขตอน
              </Link>
            )}
          </div>
        </div>

        <div className={`${themeClasses[theme]} rounded-2xl shadow-lg p-8 transition-colors duration-300`}>
          <h2 className={`text-2xl font-bold mb-6 flex items-center gap-2 ${theme === 'night' ? 'text-gray-100' : 'text-gray-800'}`}>
            <MessageCircle className="w-6 h-6" />
            คอมเมนต์ ({comments.length})
          </h2>

          {user ? (
            <form onSubmit={handleCommentSubmit} className="mb-8">
              <textarea
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder="เขียนคอมเมนต์..."
                className={`w-full px-4 py-3 rounded-lg min-h-24 mb-4 border-2 focus:border-pink-400 focus:outline-none transition-colors ${
                  theme === 'night'
                    ? 'bg-gray-800 border-gray-700 text-gray-100 placeholder-gray-500'
                    : 'bg-white border-gray-200 text-gray-800 placeholder-gray-400'
                }`}
              />
              <button
                type="submit"
                disabled={submittingComment || !commentInput.trim()}
                className="pastel-button text-white px-6 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50"
              >
                <Send className="w-5 h-5" />
                {submittingComment ? 'กำลังส่ง...' : 'ส่งคอมเมนต์'}
              </button>
            </form>
          ) : (
            <div className={`mb-8 text-center py-4 rounded-lg ${
              theme === 'night' ? 'bg-gray-800' : 'bg-pastel-blue-light'
            }`}>
              <p className={`mb-2 ${theme === 'night' ? 'text-gray-300' : 'text-gray-600'}`}>
                เข้าสู่ระบบเพื่อแสดงความคิดเห็น
              </p>
              <Link
                href="/auth/login"
                className="pastel-button inline-block px-6 py-2 rounded-lg text-white"
              >
                เข้าสู่ระบบ
              </Link>
            </div>
          )}

          <div className="space-y-4">
            {comments.length === 0 ? (
              <p className={`text-center py-8 ${theme === 'night' ? 'text-gray-400' : 'text-gray-500'}`}>
                ยังไม่มีคอมเมนต์
              </p>
            ) : (
              comments.map((comment) => (
                <div key={comment.id} className={`border-b pb-4 ${theme === 'night' ? 'border-gray-700' : 'border-gray-100'}`}>
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className={`font-medium ${theme === 'night' ? 'text-gray-100' : 'text-gray-800'}`}>
                        {comment.profiles?.pen_name || 'นักอ่านนิรนาม'}
                      </span>
                      <span className={`text-sm ml-2 ${theme === 'night' ? 'text-gray-400' : 'text-gray-500'}`}>
                        {new Date(comment.created_at).toLocaleString('th-TH')}
                      </span>
                    </div>
                    {user?.id === comment.user_id && (
                      <button
                        onClick={() => handleDeleteComment(comment.id)}
                        className="text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <p className={theme === 'night' ? 'text-gray-300' : 'text-gray-700'}>{comment.content}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </main>

      {/* Reading Settings Button */}
      <button
        onClick={() => setShowReadingSettings(!showReadingSettings)}
        className={`fixed bottom-6 right-6 w-14 h-14 rounded-full shadow-lg hover:shadow-xl transition-all flex items-center justify-center z-40 ${
          theme === 'night'
            ? 'bg-blue-600 text-white hover:bg-blue-700'
            : 'bg-gradient-to-r from-pink-400 to-blue-400 text-white hover:from-pink-500 hover:to-blue-500'
        }`}
      >
        <Settings className="w-6 h-6" />
      </button>

      {/* Reading Settings Modal */}
      <ReadingSettings
        isOpen={showReadingSettings}
        onClose={() => setShowReadingSettings(false)}
        onFontSizeChange={setFontSize}
        onThemeChange={setTheme}
        currentFontSize={fontSize}
        currentTheme={theme}
      />
    </div>
  )
}
