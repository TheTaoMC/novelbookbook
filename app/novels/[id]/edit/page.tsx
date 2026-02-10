'use client'

import { useEffect, useState, use } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Upload, X } from 'lucide-react'
import Link from 'next/link'

const CATEGORIES = [
  'โรแมนติก',
  'แฟนตาซี',
  'สยองขวัญ',
  'ตลก',
  'ดราม่า',
  'ผจญภัย',
  'ไซไฟ',
  'รักเรื่องจริง',
  'อื่นๆ',
]

const COMMON_TAGS = [
  'รัก',
  'โรแมนติก',
  'คอมเมดี้',
  'ดราม่า',
  'ซึ้ง',
  'น่ารัก',
  'ตลก',
  'แฟนตาซี',
  'ผี',
  'สยองขวัญ',
  'ระทึกขวัญ',
  'สุขภาพ',
  'ครอบครัว',
  'มิตรภาพ',
  'ประโยชน์',
]

export default function EditNovelPage({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params)
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'โรแมนติก',
    tags: [] as string[],
    status: 'ongoing' as 'ongoing' | 'completed',
    coverImage: '',
  })

  const [tagInput, setTagInput] = useState('')

  useEffect(() => {
    const init = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        router.push('/auth/login')
        return
      }
      setUser(session.user)

      const { data: novel, error } = await supabase
        .from('novels')
        .select('*')
        .eq('id', unwrappedParams.id)
        .single()

      if (error || !novel) {
        console.error('Error fetching novel:', error)
        router.push('/dashboard')
        return
      }

      if (novel.author_id !== session.user.id) {
        router.push('/dashboard')
        return
      }

      setFormData({
        title: novel.title,
        description: novel.description,
        category: novel.category,
        tags: novel.tags || [],
        status: novel.status,
        coverImage: novel.cover_image || '',
      })
      setLoading(false)
    }

    init()
  }, [unwrappedParams.id, router])

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const fileExt = file.name.split('.').pop()
    const fileName = `${Math.random()}.${fileExt}`
    const filePath = `covers/${fileName}`

    const { error: uploadError } = await supabase.storage
      .from('novel-covers')
      .upload(filePath, file)

    if (uploadError) {
      console.error('Error uploading image:', uploadError)
      setMessage('เกิดข้อผิดพลาดในการอัปโหลดรูปภาพ')
      return
    }

    const { data } = supabase.storage
      .from('novel-covers')
      .getPublicUrl(filePath)

    setFormData({ ...formData, coverImage: data.publicUrl })
  }

  const addTag = (tag: string) => {
    if (tag && !formData.tags.includes(tag)) {
      setFormData({ ...formData, tags: [...formData.tags, tag] })
    }
    setTagInput('')
  }

  const removeTag = (tag: string) => {
    setFormData({ ...formData, tags: formData.tags.filter((t) => t !== tag) })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setMessage('')

    if (!formData.title || !formData.description) {
      setMessage('กรุณากรอกข้อมูลให้ครบถ้วน')
      setSubmitting(false)
      return
    }

    const { error } = await supabase
      .from('novels')
      .update({
        title: formData.title,
        description: formData.description,
        category: formData.category,
        tags: formData.tags,
        status: formData.status,
        cover_image: formData.coverImage || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', unwrappedParams.id)

    if (error) {
      setMessage('เกิดข้อผิดพลาดในการบันทึกข้อมูล')
      console.error('Error updating novel:', error)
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
            กลับไปหน้านิยาย
          </Link>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-8">
            📝 แก้ไขข้อมูลนิยาย
          </h1>

          <form onSubmit={handleSubmit}>
            <div className="mb-6">
              <label className="block text-gray-700 font-medium mb-2">
                ชื่อนิยาย <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="ตั้งชื่อนิยายของคุณ..."
                className="w-full pastel-input px-4 py-3 rounded-lg"
                required
              />
            </div>

            <div className="mb-6">
              <label className="block text-gray-700 font-medium mb-2">
                คำอธิบาย <span className="text-red-500">*</span>
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="เขียนคำอธิบายสั้นๆ เกี่ยวกับนิยายของคุณ..."
                className="w-full pastel-input px-4 py-3 rounded-lg min-h-32"
                required
              />
            </div>

            <div className="mb-6">
              <label className="block text-gray-700 font-medium mb-2">
                หมวดหมู่
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full pastel-input px-4 py-3 rounded-lg"
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-6">
              <label className="block text-gray-700 font-medium mb-2">
                แท็ก
              </label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addTag(tagInput)
                    }
                  }}
                  placeholder="พิมพ์แท็กแล้วกด Enter..."
                  className="flex-1 pastel-input px-4 py-3 rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => addTag(tagInput)}
                  className="pastel-button text-white px-4 py-3 rounded-lg"
                >
                  เพิ่ม
                </button>
              </div>
              <div className="flex flex-wrap gap-2 mb-3">
                {formData.tags.map((tag) => (
                  <span
                    key={tag}
                    className="bg-pastel-pink text-white px-3 py-1 rounded-full text-sm flex items-center gap-1"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="hover:text-pastel-pink-dark"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {COMMON_TAGS.filter((tag) => !formData.tags.includes(tag)).map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => addTag(tag)}
                    className="bg-pastel-blue-light text-pastel-blue-dark px-3 py-1 rounded-full text-sm hover:bg-pastel-blue transition-colors"
                  >
                    + {tag}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-gray-700 font-medium mb-2">
                สถานะ
              </label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    value="ongoing"
                    checked={formData.status === 'ongoing'}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as 'ongoing' | 'completed' })}
                    className="w-4 h-4"
                  />
                  <span>กำลังเขียน</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    value="completed"
                    checked={formData.status === 'completed'}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as 'ongoing' | 'completed' })}
                    className="w-4 h-4"
                  />
                  <span>จบแล้ว</span>
                </label>
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-gray-700 font-medium mb-2">
                รูปปก
              </label>
              <div className="flex items-center gap-4">
                {formData.coverImage && (
                  <img
                    src={formData.coverImage}
                    alt="Cover preview"
                    className="w-32 h-48 object-cover rounded-lg"
                  />
                )}
                <label className="cursor-pointer pastel-button text-white px-4 py-2 rounded-lg flex items-center gap-2">
                  <Upload className="w-5 h-5" />
                  <span>เปลี่ยนรูปปก</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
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
