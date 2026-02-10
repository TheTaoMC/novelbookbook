'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Plus, X, Edit, Trash2, BookOpen, Tag } from 'lucide-react'

export default function AdminCategoriesPage() {
  const [novels, setNovels] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [categories, setCategories] = useState<string[]>([])
  const [tags, setTags] = useState<string[]>([])
  const [showAddCategory, setShowAddCategory] = useState(false)
  const [showAddTag, setShowAddTag] = useState(false)
  const [newCategory, setNewCategory] = useState('')
  const [newTag, setNewTag] = useState('')

  useEffect(() => {
    fetchNovels()
  }, [])

  const fetchNovels = async () => {
    const { data, error } = await supabase
      .from('novels')
      .select('category, tags')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching novels:', error)
    } else {
      setNovels(data || [])
      extractCategoriesAndTags(data || [])
    }
    setLoading(false)
  }

  const extractCategoriesAndTags = (novels: any[]) => {
    const categorySet = new Set<string>()
    const tagSet = new Set<string>()

    novels.forEach((novel) => {
      if (novel.category) {
        categorySet.add(novel.category)
      }
      if (novel.tags && Array.isArray(novel.tags)) {
        novel.tags.forEach((tag: string) => {
          if (tag) tagSet.add(tag)
        })
      }
    })

    setCategories(Array.from(categorySet).sort())
    setTags(Array.from(tagSet).sort())
  }

  const handleAddCategory = () => {
    if (!newCategory.trim()) return
    setCategories([...categories, newCategory.trim()].sort())
    setNewCategory('')
    setShowAddCategory(false)
  }

  const handleDeleteCategory = (category: string) => {
    setCategories(categories.filter((c) => c !== category))
  }

  const handleAddTag = () => {
    if (!newTag.trim()) return
    setTags([...tags, newTag.trim()].sort())
    setNewTag('')
    setShowAddTag(false)
  }

  const handleDeleteTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag))
  }

  const getCategoryCount = (category: string) => {
    return novels.filter((n) => n.category === category).length
  }

  const getTagCount = (tag: string) => {
    return novels.filter((n) => n.tags && n.tags.includes(tag)).length
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-8">จัดการหมวดหมู่และ Tags</h1>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-pink-200 border-t-pink-500 mx-auto"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <BookOpen className="w-6 h-6 text-pink-500" />
                <h2 className="text-xl font-bold text-gray-800">หมวดหมู่</h2>
              </div>
              <button
                onClick={() => setShowAddCategory(true)}
                className="flex items-center gap-2 px-4 py-2 bg-pink-500 text-white rounded-lg hover:bg-pink-600 transition-colors"
              >
                <Plus className="w-5 h-5" />
                เพิ่มหมวดหมู่
              </button>
            </div>

            {showAddCategory && (
              <div className="mb-4 p-4 bg-pink-50 rounded-xl">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    placeholder="ชื่อหมวดหมู่..."
                    className="flex-1 px-4 py-2 border-2 border-gray-200 rounded-xl focus:border-pink-400 focus:outline-none"
                    onKeyPress={(e) => e.key === 'Enter' && handleAddCategory()}
                  />
                  <button
                    onClick={handleAddCategory}
                    className="px-4 py-2 bg-pink-500 text-white rounded-lg hover:bg-pink-600"
                  >
                    เพิ่ม
                  </button>
                  <button
                    onClick={() => {
                      setShowAddCategory(false)
                      setNewCategory('')
                    }}
                    className="px-4 py-2 border-2 border-gray-200 rounded-lg hover:bg-gray-50"
                  >
                    ยกเลิก
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-2">
              {categories.map((category) => (
                <div
                  key={category}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-medium text-gray-800">{category}</span>
                    <span className="text-sm text-gray-500">
                      ({getCategoryCount(category)} นิยาย)
                    </span>
                  </div>
                  <button
                    onClick={() => handleDeleteCategory(category)}
                    className="text-red-500 hover:text-red-600"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>

            {categories.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <BookOpen className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p>ยังไม่มีหมวดหมู่</p>
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-6">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <Tag className="w-6 h-6 text-blue-500" />
                <h2 className="text-xl font-bold text-gray-800">Tags</h2>
              </div>
              <button
                onClick={() => setShowAddTag(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                <Plus className="w-5 h-5" />
                เพิ่ม Tag
              </button>
            </div>

            {showAddTag && (
              <div className="mb-4 p-4 bg-blue-50 rounded-xl">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    placeholder="ชื่อ Tag..."
                    className="flex-1 px-4 py-2 border-2 border-gray-200 rounded-xl focus:border-blue-400 focus:outline-none"
                    onKeyPress={(e) => e.key === 'Enter' && handleAddTag()}
                  />
                  <button
                    onClick={handleAddTag}
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                  >
                    เพิ่ม
                  </button>
                  <button
                    onClick={() => {
                      setShowAddTag(false)
                      setNewTag('')
                    }}
                    className="px-4 py-2 border-2 border-gray-200 rounded-lg hover:bg-gray-50"
                  >
                    ยกเลิก
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <div
                  key={tag}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-50 rounded-full hover:bg-blue-100 transition-colors"
                >
                  <span className="text-sm text-blue-600">#{tag}</span>
                  <span className="text-xs text-gray-500">({getTagCount(tag)})</span>
                  <button
                    onClick={() => handleDeleteTag(tag)}
                    className="text-gray-400 hover:text-red-500"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {tags.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Tag className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p>ยังไม่มี Tags</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
