'use client'

import { useState } from 'react'
import { Minus, Plus, Sun, Moon, Palette, X } from 'lucide-react'

type FontSize = 'small' | 'medium' | 'large' | 'xlarge'
type Theme = 'normal' | 'pastel' | 'night'

interface ReadingSettingsProps {
  isOpen: boolean
  onClose: () => void
  onFontSizeChange: (size: FontSize) => void
  onThemeChange: (theme: Theme) => void
  currentFontSize: FontSize
  currentTheme: Theme
}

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

export default function ReadingSettings({
  isOpen,
  onClose,
  onFontSizeChange,
  onThemeChange,
  currentFontSize,
  currentTheme,
}: ReadingSettingsProps) {
  const [fontSize, setFontSize] = useState<FontSize>(currentFontSize)
  const [theme, setTheme] = useState<Theme>(currentTheme)

  const handleFontSizeChange = (direction: 'increase' | 'decrease') => {
    const sizes: FontSize[] = ['small', 'medium', 'large', 'xlarge']
    const currentIndex = sizes.indexOf(fontSize)
    let newIndex = currentIndex

    if (direction === 'increase' && currentIndex < sizes.length - 1) {
      newIndex = currentIndex + 1
    } else if (direction === 'decrease' && currentIndex > 0) {
      newIndex = currentIndex - 1
    }

    const newSize = sizes[newIndex]
    setFontSize(newSize)
    onFontSizeChange(newSize)
  }

  const handleThemeChange = (newTheme: Theme) => {
    setTheme(newTheme)
    onThemeChange(newTheme)
  }

  if (!isOpen) return null

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl p-6 w-80">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-gray-800">การตั้งค่าการอ่าน</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Font Size */}
        <div className="mb-6">
          <h4 className="text-sm font-medium text-gray-700 mb-3">ขนาดตัวอักษร</h4>
          <div className="flex items-center gap-4">
            <button
              onClick={() => handleFontSizeChange('decrease')}
              className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors flex items-center justify-center"
              disabled={fontSize === 'small'}
            >
              <Minus className="w-5 h-5 text-gray-600" />
            </button>
            <div className="flex-1 text-center">
              <span
                className="font-bold text-gray-800"
                style={{ fontSize: `${fontSizes[fontSize]}px` }}
              >
                Aa
              </span>
              <p className="text-xs text-gray-500 mt-1">
                {fontSize === 'small' && 'เล็ก'}
                {fontSize === 'medium' && 'ปานกลาง'}
                {fontSize === 'large' && 'ใหญ่'}
                {fontSize === 'xlarge' && 'ใหญ่พิเศษ'}
              </p>
            </div>
            <button
              onClick={() => handleFontSizeChange('increase')}
              className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors flex items-center justify-center"
              disabled={fontSize === 'xlarge'}
            >
              <Plus className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Theme Toggle */}
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-3">ธีมการอ่าน</h4>
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => handleThemeChange('normal')}
              className={`p-4 rounded-xl border-2 transition-all ${
                theme === 'normal'
                  ? 'border-pink-500 bg-pink-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <Sun className="w-6 h-6 mx-auto mb-2 text-yellow-500" />
              <p className="text-xs font-medium text-center">Normal</p>
            </button>
            <button
              onClick={() => handleThemeChange('pastel')}
              className={`p-4 rounded-xl border-2 transition-all ${
                theme === 'pastel'
                  ? 'border-pink-500 bg-pink-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <Palette className="w-6 h-6 mx-auto mb-2 text-pink-400" />
              <p className="text-xs font-medium text-center">Pastel</p>
            </button>
            <button
              onClick={() => handleThemeChange('night')}
              className={`p-4 rounded-xl border-2 transition-all ${
                theme === 'night'
                  ? 'border-pink-500 bg-pink-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <Moon className="w-6 h-6 mx-auto mb-2 text-blue-400" />
              <p className="text-xs font-medium text-center">Night</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
