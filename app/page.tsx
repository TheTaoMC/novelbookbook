'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { BookOpen, Heart, User, PenTool, TrendingUp, Clock, Star, Sparkles } from 'lucide-react'
import Link from 'next/link'

export default function Home() {
  const [heroNovel, setHeroNovel] = useState<any>(null)
  const [trendingNovels, setTrendingNovels] = useState<any[]>([])
  const [newNovels, setNewNovels] = useState<any[]>([])
  const [updatedNovels, setUpdatedNovels] = useState<any[]>([])
  const [completedNovels, setCompletedNovels] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [session, setSession] = useState<any>(null)

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    const init = async () => {
      const { data: { session: currentSession } } = await supabase.auth.getSession()
      setSession(currentSession)
      await fetchAllData()
    }
    init()

    return () => subscription.unsubscribe()
  }, [])

  const fetchAllData = async () => {
    try {
      // Fetch hero novel (featured novel)
      const { data: heroData } = await supabase
        .from('novels')
        .select(`
          *,
          profiles:author_id (name, pen_name)
        `)
        .limit(1)
        .maybeSingle()

      // Fetch trending novels
      const { data: trendingData } = await supabase
        .from('novels')
        .select(`
          *,
          profiles:author_id (name, pen_name)
        `)
        .limit(6)

      // Fetch new arrivals
      const { data: newData } = await supabase
        .from('novels')
        .select(`
          *,
          profiles:author_id (name, pen_name)
        `)
        .order('created_at', { ascending: false })
        .limit(6)

      // Fetch recently updated novels
      const { data: updatedData } = await supabase
        .from('novels')
        .select(`
          *,
          profiles:author_id (name, pen_name)
        `)
        .order('updated_at', { ascending: false })
        .limit(6)

      // Fetch completed novels
      const { data: completedData } = await supabase
        .from('novels')
        .select(`
          *,
          profiles:author_id (name, pen_name)
        `)
        .eq('status', 'completed')
        .limit(6)

      setHeroNovel(heroData)
      setTrendingNovels(trendingData || [])
      setNewNovels(newData || [])
      setUpdatedNovels(updatedData || [])
      setCompletedNovels(completedData || [])
    } catch (err) {
      console.error('Error fetching data:', err)
    } finally {
      setLoading(false)
    }
  }

  const NovelCard = ({ novel }: { novel: any }) => (
    <Link
      href={`/novels/${novel.id}`}
      className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1"
    >
      {novel.cover_image ? (
        <div className="h-48 bg-gradient-to-br from-pink-100 to-blue-100 overflow-hidden relative">
          <img
            src={novel.cover_image}
            alt={novel.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1">
            <Heart className="w-3 h-3 text-pink-400" />
            {novel.likes?.[0]?.count || 0}
          </div>
        </div>
      ) : (
        <div className="h-48 bg-gradient-to-br from-pink-100 to-blue-100 flex items-center justify-center">
          <BookOpen className="w-16 h-16 text-white/50" />
        </div>
      )}
      <div className="p-4">
        <h4 className="font-bold text-gray-800 mb-2 line-clamp-1 group-hover:text-pink-500 transition-colors">
          {novel.title}
        </h4>
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
          {novel.description}
        </p>
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-pink-500 font-medium flex items-center gap-1">
            <User className="w-4 h-4" />
            {novel.profiles?.pen_name || 'นักเขียนนิรนาม'}
          </span>
          <span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-600">
            {novel.category}
          </span>
        </div>
        <div className="flex gap-2 flex-wrap">
          {novel.tags.slice(0, 3).map((tag: string) => (
            <span key={tag} className="text-xs bg-pink-50 text-pink-500 px-2 py-1 rounded-full">
              #{tag}
            </span>
          ))}
        </div>
      </div>
    </Link>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-blue-50">
      <nav className="bg-white/80 backdrop-blur-sm shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold text-pink-500 hover:text-pink-600 transition-colors">
            📚 NovelBook
          </Link>
          <div className="flex gap-4">
            {loading ? (
              <div className="w-20 h-10 bg-gray-100 animate-pulse rounded-lg"></div>
            ) : session ? (
              <Link href="/dashboard" className="bg-gradient-to-r from-pink-400 to-blue-400 text-white px-4 py-2 rounded-lg font-medium hover:from-pink-500 hover:to-blue-500 transition-all shadow-sm hover:shadow-md">
                แดชบอร์ด
              </Link>
            ) : (
              <Link href="/auth/login" className="bg-gradient-to-r from-pink-400 to-blue-400 text-white px-4 py-2 rounded-lg font-medium hover:from-pink-500 hover:to-blue-500 transition-all shadow-sm hover:shadow-md">
                เข้าสู่ระบบ
              </Link>
            )}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {loading ? (
          <div className="text-center py-24">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-pink-200 border-t-pink-500"></div>
            <p className="mt-6 text-gray-600">กำลังโหลด...</p>
          </div>
        ) : (
          <>
            {/* Hero Section */}
            {heroNovel && (
              <section className="mb-12">
                <div className="bg-gradient-to-r from-pink-400 to-blue-400 rounded-3xl p-8 md:p-12 text-white shadow-lg relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2"></div>
                  <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2"></div>
                  <div className="relative z-10 flex flex-col md:flex-row gap-8 items-center">
                    {heroNovel.cover_image && (
                      <div className="w-full md:w-64 h-80 flex-shrink-0">
                        <img
                          src={heroNovel.cover_image}
                          alt={heroNovel.title}
                          className="w-full h-full object-cover rounded-2xl shadow-lg"
                        />
                      </div>
                    )}
                    <div className="flex-1 text-center md:text-left">
                      <div className="flex items-center justify-center md:justify-start gap-2 mb-4">
                        <Sparkles className="w-6 h-6" />
                        <span className="text-sm font-medium bg-white/20 px-3 py-1 rounded-full">
                          นิยายแนะนำประจำสัปดาห์
                        </span>
                      </div>
                      <h2 className="text-3xl md:text-4xl font-bold mb-4">
                        {heroNovel.title}
                      </h2>
                      <p className="text-white/90 mb-4 line-clamp-2">
                        {heroNovel.description}
                      </p>
                      <div className="flex items-center justify-center md:justify-start gap-4 mb-6">
                        <span className="flex items-center gap-2">
                          <User className="w-5 h-5" />
                          {heroNovel.profiles?.pen_name || 'นักเขียนนิรนาม'}
                        </span>
                        <span className="flex items-center gap-2">
                          <Heart className="w-5 h-5" />
                          {heroNovel.likes?.[0]?.count || 0} ถูกใจ
                        </span>
                      </div>
                      <Link
                        href={`/novels/${heroNovel.id}`}
                        className="inline-block bg-white text-pink-500 px-8 py-3 rounded-full font-bold hover:bg-pink-50 transition-colors shadow-lg hover:shadow-xl"
                      >
                        อ่านเลย
                      </Link>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Trending Section */}
            <section className="mb-12">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-gradient-to-r from-pink-400 to-pink-500 p-2 rounded-xl">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-800">
                  นิยายยอดนิยม 🔥
                </h2>
              </div>
              {trendingNovels.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-2xl shadow-sm">
                  <p className="text-gray-600">ยังไม่มีข้อมูล</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {trendingNovels.map((novel) => (
                    <NovelCard key={novel.id} novel={novel} />
                  ))}
                </div>
              )}
            </section>

            {/* New Arrivals Section */}
            <section className="mb-12">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-gradient-to-r from-blue-400 to-blue-500 p-2 rounded-xl">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-800">
                  นิยายมาใหม่ ✨
                </h2>
              </div>
              {newNovels.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-2xl shadow-sm">
                  <p className="text-gray-600">ยังไม่มีข้อมูล</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {newNovels.map((novel) => (
                    <NovelCard key={novel.id} novel={novel} />
                  ))}
                </div>
              )}
            </section>

            {/* Recently Updated Section */}
            <section className="mb-12">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-gradient-to-r from-purple-400 to-purple-500 p-2 rounded-xl">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-800">
                  เพิ่งอัปเดต ⏰
                </h2>
              </div>
              {updatedNovels.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-2xl shadow-sm">
                  <p className="text-gray-600">ยังไม่มีข้อมูล</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {updatedNovels.map((novel) => (
                    <NovelCard key={novel.id} novel={novel} />
                  ))}
                </div>
              )}
            </section>

            {/* Completed Section */}
            <section className="mb-12">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-gradient-to-r from-green-400 to-green-500 p-2 rounded-xl">
                  <Star className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-800">
                  นิยายจบแล้ว ⭐
                </h2>
              </div>
              {completedNovels.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-2xl shadow-sm">
                  <p className="text-gray-600">ยังไม่มีข้อมูล</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {completedNovels.map((novel) => (
                    <NovelCard key={novel.id} novel={novel} />
                  ))}
                </div>
              )}
            </section>

            {/* CTA Section */}
            <section className="text-center py-16 bg-gradient-to-r from-pink-100 to-blue-100 rounded-3xl shadow-sm">
              <h3 className="text-3xl font-bold text-gray-800 mb-4">
                คุณเป็นนักเขียนหรือไม่? ✍️
              </h3>
              <p className="text-gray-600 mb-8 text-lg">
                เริ่มเขียนและแบ่งปันนิยายของคุณกับผู้อ่านทั่วโลก
              </p>
              <Link
                href={session ? "/dashboard" : "/auth/login"}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-pink-400 to-blue-400 text-white px-8 py-4 rounded-full font-bold hover:from-pink-500 hover:to-blue-500 transition-all shadow-lg hover:shadow-xl"
              >
                <PenTool className="w-5 h-5" />
                เริ่มเขียนนิยาย
              </Link>
            </section>
          </>
        )}
      </main>

      <footer className="bg-white/80 backdrop-blur-sm py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center text-gray-600">
          <p>© 2024 NovelBook - เว็บไซต์อ่านนิยายแนวธีม Pastel 🌸</p>
        </div>
      </footer>
    </div>
  )
}
