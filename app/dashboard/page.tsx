'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { BookOpen, PenTool, User, LogOut, Settings, Heart, Shield } from 'lucide-react'
import Link from 'next/link'
import ContinueReading from '@/components/ContinueReading'

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [myNovels, setMyNovels] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkUser()
  }, [])

  const checkUser = async () => {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      router.push('/auth/login')
      return
    }

    setUser(session.user)
    await fetchProfile(session.user.id)
    await fetchMyNovels(session.user.id)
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
    }
  }

  const fetchMyNovels = async (userId: string) => {
    const { data, error } = await supabase
      .from('novels')
      .select('*, likes(count)')
      .eq('author_id', userId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching novels:', error)
    } else {
      setMyNovels(data || [])
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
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
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold text-pastel-pink-dark">
            📚 NovelBook
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-gray-600">
              {profile?.pen_name || profile?.name}
            </span>
            <button
              onClick={handleLogout}
              className="text-gray-600 hover:text-pastel-pink-dark transition-colors"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            ยินดีต้อนรับ, {profile?.pen_name || profile?.name}! 👋
          </h1>
          <p className="text-gray-600">จัดการนิยายและโปรไฟล์ของคุณ</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Link
            href="/novels/create"
            className="pastel-card rounded-2xl p-6 hover:shadow-md transition-shadow text-center"
          >
            <PenTool className="w-12 h-12 mx-auto text-pastel-pink-dark mb-4" />
            <h3 className="font-bold text-lg text-gray-800 mb-2">เขียนนิยายใหม่</h3>
            <p className="text-sm text-gray-600">เริ่มต้นเขียนนิยายเรื่องใหม่</p>
          </Link>

          <Link
            href="/profile"
            className="pastel-card rounded-2xl p-6 hover:shadow-md transition-shadow text-center"
          >
            <User className="w-12 h-12 mx-auto text-pastel-blue-dark mb-4" />
            <h3 className="font-bold text-lg text-gray-800 mb-2">แก้ไขโปรไฟล์</h3>
            <p className="text-sm text-gray-600">ตั้งค่านามปากกาและข้อมูลส่วนตัว</p>
          </Link>

          <Link
            href="/"
            className="pastel-card rounded-2xl p-6 hover:shadow-md transition-shadow text-center"
          >
            <BookOpen className="w-12 h-12 mx-auto text-pastel-purple mb-4" />
            <h3 className="font-bold text-lg text-gray-800 mb-2">อ่านนิยาย</h3>
            <p className="text-sm text-gray-600">ค้นหาและอ่านนิยายที่น่าสนใจ</p>
          </Link>

          {profile?.role === 'admin' && (
            <Link
              href="/admin"
              className="bg-gray-800 rounded-2xl p-6 hover:shadow-md transition-shadow text-center text-white"
            >
              <div className="bg-white/10 w-12 h-12 mx-auto rounded-xl flex items-center justify-center mb-4">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-bold text-lg mb-2">ศูนย์ควบคุม (Admin)</h3>
              <p className="text-sm text-gray-300">จัดการระบบและผู้ใช้งาน</p>
            </Link>
          )}
        </div>

        {user && <ContinueReading userId={user.id} />}

        <section>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <BookOpen className="w-6 h-6" />
              นิยายของฉัน ({myNovels.length})
            </h2>
          </div>

          {myNovels.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl shadow-sm">
              <PenTool className="w-16 h-16 mx-auto text-pastel-blue mb-4" />
              <p className="text-gray-600 mb-4">คุณยังไม่มีนิยายในระบบ</p>
              <Link href="/novels/create" className="pastel-button inline-block px-6 py-2 rounded-lg text-white font-medium">
                เริ่มเขียนนิยาย
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {myNovels.map((novel) => (
                <Link
                  key={novel.id}
                  href={`/novels/${novel.id}`}
                  className="pastel-card rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                >
                  {novel.cover_image && (
                    <div className="h-48 bg-gradient-to-br from-pastel-pink-light to-pastel-blue-light overflow-hidden">
                      <img
                        src={novel.cover_image}
                        alt={novel.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-4">
                    <h4 className="font-bold text-lg text-gray-800 mb-2 line-clamp-1">
                      {novel.title}
                    </h4>
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                      {novel.description}
                    </p>
                    <div className="flex items-center justify-between text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        novel.status === 'ongoing' 
                          ? 'bg-pastel-blue-light text-pastel-blue-dark'
                          : 'bg-pastel-green text-white'
                      }`}>
                        {novel.status === 'ongoing' ? 'กำลังเขียน' : 'จบแล้ว'}
                      </span>
                      <span className="text-pastel-pink-dark flex items-center gap-1">
                        <Heart className="w-4 h-4" />
                        {novel.likes?.[0]?.count || 0}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
