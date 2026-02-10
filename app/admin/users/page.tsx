'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Search, Ban, Shield, User, Filter } from 'lucide-react'

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterRole, setFilterRole] = useState<'all' | 'user' | 'admin'>('all')
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'banned'>('all')
  const [selectedUser, setSelectedUser] = useState<any>(null)
  const [showBanModal, setShowBanModal] = useState(false)
  const [banReason, setBanReason] = useState('')

  useEffect(() => {
    fetchUsers()
  }, [filterRole, filterStatus])

  const fetchUsers = async () => {
    let query = supabase.from('profiles').select('*')

    if (filterRole !== 'all') {
      query = query.eq('role', filterRole)
    }

    if (filterStatus === 'banned') {
      query = query.eq('is_banned', true)
    } else if (filterStatus === 'active') {
      query = query.eq('is_banned', false)
    }

    const { data, error } = await query.order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching users:', error)
    } else {
      setUsers(data || [])
    }
    setLoading(false)
  }

  const handleBan = async () => {
    if (!selectedUser) return

    const { error } = await supabase
      .from('profiles')
      .update({
        is_banned: !selectedUser.is_banned,
        ban_reason: selectedUser.is_banned ? null : banReason,
      })
      .eq('id', selectedUser.id)

    if (error) {
      console.error('Error updating user:', error)
      alert('เกิดข้อผิดพลาด')
    } else {
      setShowBanModal(false)
      setBanReason('')
      setSelectedUser(null)
      fetchUsers()
    }
  }

  const handleRoleChange = async (userId: string, newRole: 'user' | 'admin') => {
    const { error } = await supabase
      .from('profiles')
      .update({ role: newRole })
      .eq('id', userId)

    if (error) {
      console.error('Error updating role:', error)
      alert('เกิดข้อผิดพลาด')
    } else {
      fetchUsers()
    }
  }

  const filteredUsers = users.filter((user) =>
    user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (user.pen_name && user.pen_name.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-8">จัดการผู้ใช้</h1>

      <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="ค้นหาผู้ใช้..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border-2 border-gray-200 rounded-xl focus:border-pink-400 focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value as any)}
              className="px-4 py-2 border-2 border-gray-200 rounded-xl focus:border-pink-400 focus:outline-none"
            >
              <option value="all">ทุก Role</option>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="px-4 py-2 border-2 border-gray-200 rounded-xl focus:border-pink-400 focus:outline-none"
            >
              <option value="all">ทุกสถานะ</option>
              <option value="active">ใช้งานอยู่</option>
              <option value="banned">โดนแบน</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-pink-200 border-t-pink-500 mx-auto"></div>
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl shadow-sm">
          <User className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <p className="text-gray-600">ไม่พบผู้ใช้</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  ผู้ใช้
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Role
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  สถานะ
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  วันที่สมัคร
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  จัดการ
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium text-gray-800">
                        {user.name} {user.pen_name && `(${user.pen_name})`}
                      </p>
                      <p className="text-sm text-gray-500">{user.email}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <select
                      value={user.role}
                      onChange={(e) => handleRoleChange(user.id, e.target.value as 'user' | 'admin')}
                      className="px-3 py-1 border-2 border-gray-200 rounded-lg text-sm focus:border-pink-400 focus:outline-none"
                    >
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="px-6 py-4">
                    {user.is_banned ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-600">
                        <Ban className="w-3 h-3" />
                        โดนแบน
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-600">
                        <Shield className="w-3 h-3" />
                        ใช้งานอยู่
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-600">
                      {new Date(user.created_at).toLocaleDateString('th-TH')}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => {
                        setSelectedUser(user)
                        setShowBanModal(true)
                      }}
                      className={`px-4 py-2 rounded-lg text-sm font-medium ${
                        user.is_banned
                          ? 'bg-green-500 text-white hover:bg-green-600'
                          : 'bg-red-500 text-white hover:bg-red-600'
                      }`}
                    >
                      {user.is_banned ? 'ปลดแบน' : 'แบน'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showBanModal && selectedUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              {selectedUser.is_banned ? 'ปลดแบนผู้ใช้' : 'แบนผู้ใช้'}
            </h2>
            {!selectedUser.is_banned && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  เหตุผลการแบน
                </label>
                <textarea
                  value={banReason}
                  onChange={(e) => setBanReason(e.target.value)}
                  placeholder="ระบุเหตุผล..."
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-xl focus:border-pink-400 focus:outline-none min-h-24"
                />
              </div>
            )}
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowBanModal(false)
                  setBanReason('')
                  setSelectedUser(null)
                }}
                className="flex-1 px-4 py-2 border-2 border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleBan}
                disabled={!selectedUser.is_banned && !banReason}
                className={`flex-1 px-4 py-2 rounded-xl text-white font-medium ${
                  selectedUser.is_banned
                    ? 'bg-green-500 hover:bg-green-600'
                    : 'bg-red-500 hover:bg-red-600'
                } disabled:opacity-50`}
              >
                {selectedUser.is_banned ? 'ปลดแบน' : 'แบน'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
