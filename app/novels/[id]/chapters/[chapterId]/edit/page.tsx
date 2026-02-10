'use client'

import { useEffect, useState, use } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Upload, X, Plus } from 'lucide-react'
import Link from 'next/link'

export default function EditChapterPage({ params }: { params: Promise<{ id: string; chapterId: string }> }) {
  const unwrappedParams = use(params)
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [novel, setNovel] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    images: [] as string[],
  })

  const [imageInput, setImageInput] = useState('')

  useEffect(() => {
    const init = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        router.push('/auth/login')
        return
      }
      setUser(session.user)

      const { data: chapter, error: chapterError } = await supabase
        .from('chapters')
        .select('*')
        .eq('id', unwrappedParams.chapterId)
        .single()

      if (chapterError || !chapter) {
        console.error('Error fetching chapter:', chapterError)
        router.push(`/novels/${unwrappedParams.id}`)
        return
      }

      setFormData({
        title: chapter.title,
        content: chapter.content,
        images: chapter.images || [],
      })

      const { data: novelData, error: novelError } = await supabase
        .from('novels')
        .select('*, author_id')
        .eq('id', unwrappedParams.id)
        .single()

      if (novelError || !novelData) {
        console.error('Error fetching novel:', novelError)
        router.push('/')
        return
      }

      if (novelData.author_id !== session.user.id) {
        router.push('/')
        return
      }

      setNovel(novelData)
      setLoading(false)
    }

    init()
  }, [unwrappedParams.id, unwrappedParams.chapterId, router])

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const fileExt = file.name.split('.').pop()
    const fileName = `${Math.random()}.${fileExt}`
    const filePath = `chapter-images/${fileName}`

    const { error: uploadError } = await supabase.storage
      .from('chapter-images')
      .upload(filePath, file)

    if (uploadError) {
      console.error('Error uploading image:', uploadError)
      setMessage('เกิดข้อผิดพลาดในการอัปโหลดรูปภาพ')
      return
    }

    const { data } = supabase.storage
      .from('chapter-images')
      .getPublicUrl(filePath)

    setFormData({ ...formData, images: [...formData.images, data.publicUrl] })
  }

  const removeImage = (imageUrl: string) => {
    setFormData({ ...formData, images: formData.images.filter((img) => img !== imageUrl) })
  }

  const insertImageAtCursor = () => {
    if (!imageInput) return
    const textarea = document.getElementById('chapter-content') as HTMLTextAreaElement
    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const text = textarea.value
    const newText = text.substring(0, start) + `\n[IMAGE:${imageInput}]\n` + text.substring(end)
    setFormData({ ...formData, content: newText })
    setImageInput('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setMessage('')

    if (!formData.title || !formData.content) {
      setMessage('กรุณากรอกข้อมูลให้ครบถ้วน')
      setSubmitting(false)
      return
    }

    const { error } = await supabase
      .from('chapters')
      .update({
        title: formData.title,
        content: formData.content,
        images: formData.images,
        updated_at: new Date().toISOString(),
      })
      .eq('id', unwrappedParams.chapterId)

    if (error) {
      setMessage('เกิดข้อผิดพลาดในการบันทึกข้อมูล')
      console.error('Error updating chapter:', error)
    } else {
      setMessage('บันทึกข้อมูลสำเร็จ!')
      setTimeout(() => {
        router.push(`/novels/${unwrappedParams.id}`)
      }, 1000)
    }

    setSubmitting(false)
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

  return (
    <div className="min-h-screen pastel-gradient">
      <nav className="bg-white/80 backdrop-blur-sm shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <Link href={`/novels/${unwrappedParams.id}`} className="inline-flex items-center gap-2 text-gray-600 hover:text-pastel-pink-dark transition-colors">
            <ArrowLeft className="w-5 h-5" />
            กลับไปนิยาย
          </Link>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-8">
            📝 แก้ไขตอน
          </h1>

          <form onSubmit={handleSubmit}>
            <div className="mb-6">
              <label className="block text-gray-700 font-medium mb-2">
                ชื่อตอน <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="ตั้งชื่อตอนของคุณ..."
                className="w-full pastel-input px-4 py-3 rounded-lg"
                required
              />
            </div>

            <div className="mb-6">
              <label className="block text-gray-700 font-medium mb-2">
                เนื้อหา <span className="text-red-500">*</span>
              </label>
              <textarea
                id="chapter-content"
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                placeholder="เขียนเนื้อหาตอนนี้..."
                className="w-full pastel-input px-4 py-3 rounded-lg min-h-96"
                required
              />
            </div>

            <div className="mb-6">
              <label className="block text-gray-700 font-medium mb-2">
                แทรกรูปภาพ
              </label>
              <div className="flex gap-2 mb-4">
                <input
                  type="text"
                  value={imageInput}
                  onChange={(e) => setImageInput(e.target.value)}
                  placeholder="วาง URL รูปภาพ..."
                  className="flex-1 pastel-input px-4 py-3 rounded-lg"
                />
                <button
                  type="button"
                  onClick={insertImageAtCursor}
                  className="pastel-button text-white px-4 py-3 rounded-lg flex items-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  แทรก
                </button>
              </div>
              <div className="flex items-center gap-4">
                <label className="cursor-pointer pastel-button text-white px-4 py-2 rounded-lg flex items-center gap-2">
                  <Upload className="w-5 h-5" />
                  <span>อัปโหลดรูปภาพ</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
              {formData.images.length > 0 && (
                <div className="mt-4 grid grid-cols-4 gap-2">
                  {formData.images.map((image, index) => (
                    <div key={index} className="relative">
                      <img
                        src={image}
                        alt={`Uploaded ${index}`}
                        className="w-full h-24 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(image)}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {message && (
              <div className={`mb-6 p-4 rounded-lg ${
                message.includes('สำเร็จ')
                  ? 'bg-pastel-green/20 text-green-800'
                  : 'bg-red-100 text-red-800'
              }`}>
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full pastel-button text-white font-medium py-3 px-4 rounded-lg disabled:opacity-50"
            >
              {submitting ? 'กำลังบันทึก...' : 'บันทึกการแก้ไข'}
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}
