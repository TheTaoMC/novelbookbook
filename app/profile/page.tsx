'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { User, ArrowLeft, Save } from 'lucide-react'
import Link from 'next/link'

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [penName, setPenName] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    checkUser()
  }, [])

  const checkUser = async () => {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      window.location.href = '/auth/login'
      return
    }

    setUser(session.user)
    await fetchProfile(session.user.id)
    setLoading(false)
  }

  const fetchProfile = async (userId: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()

    if (error) {
      console.error('Error fetching profile:', error)
    } else {
      setProfile(data)
      setPenName(data.pen_name || '')
    }
  }

  const handleSave = async () => {
    setSaving(true)
    setMessage('')

    const { error } = await supabase
      .from('profiles')
      .update({ pen_name: penName })
      .eq('id', user.id)

    if (error) {
      setMessage('เกิดข้อผิดพลาดในการบันทึก')
      console.error('Error updating profile:', error)
    } else {
      setMessage('บันทึกโปรไฟล์เรียบร้อย!')
      await fetchProfile(user.id)
    }

    setSaving(false)
  }

  const maskName = (name: string) => {
    if (!name) return ''
    if (name.length <= 3) return '*'.repeat(name.length)
    return '*'.repeat(name.length - 3) + name.slice(-3)
  }

  const maskEmail = (email: string) => {
    if (!email) return ''
    const [local, domain] = email.split('@')
    if (local.length <= 3) return '*'.repeat(local.length) + '@' + domain
    return '*'.repeat(local.length - 3) + local.slice(-3) + '@' + domain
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
          <Link href="/dashboard" className="inline-flex items-center gap-2 text-gray-600 hover:text-pastel-pink-dark transition-colors">
            <ArrowLeft className="w-5 h-5" />
            กลับไปหน้า Dashboard
          </Link>
        </div>
      </nav>

      <main className="max-w-2xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="text-center mb-8">
            <div className="w-24 h-24 bg-gradient-to-br from-pastel-pink to-pastel-blue rounded-full mx-auto mb-4 flex items-center justify-center">
              <User className="w-12 h-12 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">
              {maskName(profile?.name)}
            </h1>
            <p className="text-gray-600">{maskEmail(profile?.email)}</p>
          </div>

          <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
            <div className="mb-6">
              <label className="block text-gray-700 font-medium mb-2">
                นามปากกา
              </label>
              <input
                type="text"
                value={penName}
                onChange={(e) => setPenName(e.target.value)}
                placeholder="ตั้งนามปากกาของคุณ..."
                className="w-full pastel-input px-4 py-3 rounded-lg"
              />
              <p className="text-sm text-gray-500 mt-2">
                นามปากกาจะถูกแสดงแทนชื่อจริงและอีเมลของคุณในที่สาธารณะ (เช่น ตอนคอมเมนต์ หรือ หน้าเขียนนิยาย) เพื่อความปลอดภัยและความเป็นส่วนตัวของคุณ
              </p>
            </div>

            {message && (
              <div className={`mb-6 p-4 rounded-lg ${
                message.includes('เรียบร้อย')
                  ? 'bg-pastel-green/20 text-green-800'
                  : 'bg-red-100 text-red-800'
              }`}>
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="w-full pastel-button text-white font-medium py-3 px-4 rounded-lg flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                  กำลังบันทึก...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  บันทึกข้อมูล
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-gray-200">
            <h3 className="font-bold text-gray-800 mb-4">ข้อมูลบัญชี</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">ชื่อจริง:</span>
                <span className="font-medium text-gray-400">{maskName(profile?.name)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">อีเมล:</span>
                <span className="font-medium text-gray-400">{maskEmail(profile?.email)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">นามปากกา:</span>
                <span className="font-medium">{profile?.pen_name || 'ยังไม่ได้ตั้ง'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">สมัครสมาชิกเมื่อ:</span>
                <span className="font-medium">
                  {new Date(profile?.created_at).toLocaleDateString('th-TH')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
