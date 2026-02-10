'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { BookOpen, Users, TrendingUp, Clock, AlertTriangle } from 'lucide-react'

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({
    totalNovels: 0,
    totalUsers: 0,
    totalLikes: 0,
    totalComments: 0,
    bannedUsers: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    const [novelsRes, usersRes, likesRes, commentsRes] = await Promise.all([
      supabase.from('novels').select('id', { count: 'exact', head: true }),
      supabase.from('profiles').select('id', { count: 'exact', head: true }),
      supabase.from('likes').select('id', { count: 'exact', head: true }),
      supabase.from('comments').select('id', { count: 'exact', head: true }),
    ])

    const bannedRes = await supabase
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .eq('is_banned', true)

    setStats({
      totalNovels: novelsRes.count || 0,
      totalUsers: usersRes.count || 0,
      totalLikes: likesRes.count || 0,
      totalComments: commentsRes.count || 0,
      bannedUsers: bannedRes.count || 0,
    })
    setLoading(false)
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Dashboard</h1>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-pink-200 border-t-pink-500 mx-auto"></div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-gradient-to-r from-pink-400 to-pink-500 p-3 rounded-xl">
                  <BookOpen className="w-6 h-6 text-white" />
                </div>
                <span className="text-sm text-gray-500">นิยายทั้งหมด</span>
              </div>
              <p className="text-3xl font-bold text-gray-800">{stats.totalNovels}</p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-gradient-to-r from-blue-400 to-blue-500 p-3 rounded-xl">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <span className="text-sm text-gray-500">ผู้ใช้ทั้งหมด</span>
              </div>
              <p className="text-3xl font-bold text-gray-800">{stats.totalUsers}</p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-gradient-to-r from-red-400 to-red-500 p-3 rounded-xl">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <span className="text-sm text-gray-500">Like ทั้งหมด</span>
              </div>
              <p className="text-3xl font-bold text-gray-800">{stats.totalLikes}</p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-gradient-to-r from-purple-400 to-purple-500 p-3 rounded-xl">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <span className="text-sm text-gray-500">คอมเมนต์ทั้งหมด</span>
              </div>
              <p className="text-3xl font-bold text-gray-800">{stats.totalComments}</p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-gradient-to-r from-orange-400 to-orange-500 p-3 rounded-xl">
                  <AlertTriangle className="w-6 h-6 text-white" />
                </div>
                <span className="text-sm text-gray-500">ผู้ใช้โดนแบน</span>
              </div>
              <p className="text-3xl font-bold text-gray-800">{stats.bannedUsers}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h2 className="text-xl font-bold text-gray-800 mb-4">การจัดการด่วน</h2>
              <div className="space-y-3">
                <a
                  href="/admin/users?filter=banned"
                  className="flex items-center gap-3 p-4 bg-orange-50 rounded-xl hover:bg-orange-100 transition-colors"
                >
                  <AlertTriangle className="w-5 h-5 text-orange-500" />
                  <div>
                    <p className="font-medium text-gray-800">จัดการผู้ใช้โดนแบน</p>
                    <p className="text-sm text-gray-500">{stats.bannedUsers} ผู้ใช้</p>
                  </div>
                </a>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h2 className="text-xl font-bold text-gray-800 mb-4">สถิติระบบ</h2>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-4 bg-gray-50 rounded-xl">
                  <span className="text-gray-600">นิยายต่อผู้ใช้</span>
                  <span className="font-bold text-gray-800">
                    {stats.totalUsers > 0 ? (stats.totalNovels / stats.totalUsers).toFixed(2) : 0}
                  </span>
                </div>
                <div className="flex justify-between items-center p-4 bg-gray-50 rounded-xl">
                  <span className="text-gray-600">Like ต่อนิยาย</span>
                  <span className="font-bold text-gray-800">
                    {stats.totalNovels > 0 ? (stats.totalLikes / stats.totalNovels).toFixed(2) : 0}
                  </span>
                </div>
                <div className="flex justify-between items-center p-4 bg-gray-50 rounded-xl">
                  <span className="text-gray-600">คอมเมนต์ต่อนิยาย</span>
                  <span className="font-bold text-gray-800">
                    {stats.totalNovels > 0 ? (stats.totalComments / stats.totalNovels).toFixed(2) : 0}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
