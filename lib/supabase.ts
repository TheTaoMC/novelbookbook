import { createBrowserClient } from '@supabase/ssr'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey)

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          name: string
          pen_name: string | null
          avatar_url: string | null
          role: 'user' | 'admin'
          created_at: string
        }
        Insert: {
          id: string
          email: string
          name: string
          pen_name?: string | null
          avatar_url?: string | null
          role?: 'user' | 'admin'
          created_at?: string
        }
        Update: {
          id?: string
          email?: string
          name?: string
          pen_name?: string | null
          avatar_url?: string | null
          role?: 'user' | 'admin'
          created_at?: string
        }
      }
      novels: {
        Row: {
          id: string
          title: string
          description: string
          author_id: string
          cover_image: string | null
          category: string
          tags: string[]
          status: 'ongoing' | 'completed'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description: string
          author_id: string
          cover_image?: string | null
          category: string
          tags?: string[]
          status?: 'ongoing' | 'completed'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string
          author_id?: string
          cover_image?: string | null
          category?: string
          tags?: string[]
          status?: 'ongoing' | 'completed'
          created_at?: string
          updated_at?: string
        }
      }
      chapters: {
        Row: {
          id: string
          novel_id: string
          chapter_number: number
          title: string
          content: string
          images: string[]
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          novel_id: string
          chapter_number: number
          title: string
          content: string
          images?: string[]
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          novel_id?: string
          chapter_number?: number
          title?: string
          content?: string
          images?: string[]
          created_at?: string
          updated_at?: string
        }
      }
      comments: {
        Row: {
          id: string
          chapter_id: string
          user_id: string
          content: string
          created_at: string
        }
        Insert: {
          id?: string
          chapter_id: string
          user_id: string
          content: string
          created_at?: string
        }
        Update: {
          id?: string
          chapter_id?: string
          user_id?: string
          content?: string
          created_at?: string
        }
      }
      likes: {
        Row: {
          id: string
          user_id: string
          novel_id: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          novel_id: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          novel_id?: string
          created_at?: string
        }
      }
      reading_history: {
        Row: {
          id: string
          user_id: string
          novel_id: string
          chapter_id: string
          chapter_number: number
          read_at: string
        }
        Insert: {
          id?: string
          user_id: string
          novel_id: string
          chapter_id: string
          chapter_number: number
          read_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          novel_id?: string
          chapter_id?: string
          chapter_number?: number
          read_at?: string
        }
      }
    }
  }
}
