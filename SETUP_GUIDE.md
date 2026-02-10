# คู่มือการติดตั้ง NovelBook

## ขั้นตอนการติดตั้ง

### 1. ติดตั้ง Dependencies

```bash
npm install
```

### 2. ตั้งค่า Supabase

#### 2.1 สร้างโปรเจกต์ Supabase

1. ไปที่ [supabase.com](https://supabase.com)
2. สร้างโปรเจกต์ใหม่
3. รอให้โปรเจกต์พร้อมใช้งาน

#### 2.2 รัน Database Schema

1. ไปที่ SQL Editor ใน Supabase Dashboard
2. คัดลอกเนื้อหาจากไฟล์ `supabase/schema.sql`
3. รันสคริปต์

สิ่งที่จะถูกสร้าง:
- ตาราง: profiles, novels, chapters, comments, likes
- Indexes สำหรับประสิทธิภาพ
- Row Level Security (RLS) policies
- Triggers สำหรับ timestamps
- Function สำหรับสร้าง profile เมื่อ user ลงทะเบียน

#### 2.3 เปิดใช้งาน Google OAuth

1. ไปที่ Authentication > Providers
2. เปิด Google provider
3. ตั้งค่า:
   - **Client ID**: จาก Google Cloud Console
   - **Client Secret**: จาก Google Cloud Console
   - **Redirect URL**: `https://[your-project].supabase.co/auth/v1/callback`

วิธีรับ Google OAuth credentials:
1. ไปที่ [Google Cloud Console](https://console.cloud.google.com)
2. สร้าง project ใหม่
3. ไปที่ APIs & Services > Credentials
4. สร้าง OAuth 2.0 credentials
5. ตั้งค่า Authorized redirect URIs:
   - `http://localhost:3000/auth/callback` (สำหรับ development)
   - `https://[your-domain].vercel.app/auth/callback` (สำหรับ production)

#### 2.4 สร้าง Storage Buckets

1. ไปที่ Storage
2. สร้าง bucket ชื่อ `novel-covers`
3. สร้าง bucket ชื่อ `chapter-images`
4. สำหรับทั้งสอง buckets:
   - เปิดใช้งาน Public access
   - เพิ่ม policy สำหรับการอัปโหลด (สำหรับ authenticated users)

Policy สำหรับ novel-covers:
```sql
CREATE POLICY "Public read"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'novel-covers');

CREATE POLICY "Authenticated upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'novel-covers');
```

Policy สำหรับ chapter-images:
```sql
CREATE POLICY "Public read"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'chapter-images');

CREATE POLICY "Authenticated upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'chapter-images');
```

### 3. ตั้งค่า Environment Variables

สร้างไฟล์ `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

หาค่าจาก Supabase Dashboard:
- **Project URL**: Project Settings > API > Project URL
- **Anon Key**: Project Settings > API > anon public key

### 4. รัน Development Server

```bash
npm run dev
```

เปิดเข้า [http://localhost:3000](http://localhost:3000)

## การใช้งาน

### สำหรับผู้อ่าน

1. คลิก "เข้าสู่ระบบ" ที่หน้าแรก
2. เลือกเข้าสู่ระบบด้วย Google
3. เรียกดูรายการนิยาย
4. คลิกที่นิยายเพื่อดูรายละเอียด
5. อ่านตอนนิยาย
6. แสดงความคิดเห็น
7. กด Like นิยายที่ชอบ
8. แชร์ไปยัง Social Media

### สำหรับนักเขียน

1. เข้าสู่ระบบด้วย Google
2. ไปที่หน้า Dashboard
3. คลิก "แก้ไขโปรไฟล์"
4. ตั้งค่านามปากกา
5. กลับไป Dashboard และคลิก "เขียนนิยายใหม่"
6. กรอกข้อมูลนิยาย:
   - ชื่อนิยาย
   - คำอธิบาย
   - หมวดหมู่
   - แท็ก
   - สถานะ (กำลังเขียน/จบแล้ว)
   - รูปปก (ถ้ามี)
7. คลิก "สร้างนิยาย"
8. คลิกที่นิยายเพื่อเพิ่มตอน
9. คลิก "เพิ่มตอนใหม่"
10. เขียนเนื้อหาตอน
11. อัปโหลดรูปภาพประกอบ (ถ้าต้องการ)
12. คลิก "สร้างตอน"

## การ Deploy บน Vercel

### 1. เชื่อมต่อกับ Vercel

```bash
npm install -g vercel
vercel login
```

### 2. Deploy

```bash
vercel
```

หรือผ่าน Vercel Dashboard:
1. Import repository
2. เพิ่ม Environment Variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` (ตั้งเป็น URL ของ production)
3. Deploy

### 3. ตั้งค่า Production Environment

อัปเดต `NEXT_PUBLIC_SITE_URL` เป็น URL ของ production site:
```
https://your-project.vercel.app
```

## การแก้ไขปัญหา

### ปัญหา: ไม่สามารถอัปโหลดรูปภาพได้

ตรวจสอบ:
1. Storage buckets ถูกสร้างแล้วหรือยัง
2. Public access เปิดใช้งานหรือยัง
3. Policy สำหรับการอัปโหลดถูกตั้งค่าหรือยัง

### ปัญหา: Google Login ไม่ทำงาน

ตรวจสอบ:
1. Google OAuth credentials ถูกต้องหรือไม่
2. Redirect URL ตรงกับที่ตั้งค่าใน Google Cloud Console
3. Google provider เปิดใช้งานใน Supabase หรือยัง

### ปัญหา: Database errors

ตรวจสอบ:
1. Schema ถูกรันแล้วหรือยัง
2. RLS policies ถูกตั้งค่าหรือยัง
3. User มีสิทธิ์เข้าถึงข้อมูลหรือไม่

## โครงสร้าง Database

### Tables

**profiles**
- id (UUID) - Primary Key
- email (TEXT)
- name (TEXT)
- pen_name (TEXT)
- avatar_url (TEXT)
- created_at (TIMESTAMP)

**novels**
- id (UUID) - Primary Key
- title (TEXT)
- description (TEXT)
- author_id (UUID) - Foreign Key
- cover_image (TEXT)
- category (TEXT)
- tags (TEXT[])
- status (TEXT)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)

**chapters**
- id (UUID) - Primary Key
- novel_id (UUID) - Foreign Key
- chapter_number (INTEGER)
- title (TEXT)
- content (TEXT)
- images (TEXT[])
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)

**comments**
- id (UUID) - Primary Key
- chapter_id (UUID) - Foreign Key
- user_id (UUID) - Foreign Key
- content (TEXT)
- created_at (TIMESTAMP)

**likes**
- id (UUID) - Primary Key
- user_id (UUID) - Foreign Key
- novel_id (UUID) - Foreign Key
- created_at (TIMESTAMP)

## สีธีม Pastel

เว็บไซต์ใช้โทนสี Pastel ตามค่าเริ่มต้น:

- Pastel Pink: `#FFB6C1`
- Pastel Pink Light: `#FFE4E9`
- Pastel Pink Dark: `#E89DA6`
- Pastel Blue: `#AEC6CF`
- Pastel Blue Light: `#D4E5ED`
- Pastel Blue Dark: `#8BAFB9`
- Pastel Purple: `#B39EB5`
- Pastel Yellow: `#FDFD96`
- Pastel Green: `#77DD77`
- Pastel Orange: `#FFB347`

สามารถแก้ไขได้ที่ `tailwind.config.ts`

## การปรับแต่ง

### เปลี่ยนสีธีม

แก้ไข `tailwind.config.ts`:

```typescript
theme: {
  extend: {
    colors: {
      // เพิ่มสีที่ต้องการ
    },
  },
}
```

### เพิ่มหมวดหมู่ใหม่

แก้ไข `app/novels/create/page.tsx`:

```typescript
const CATEGORIES = [
  'โรแมนติก',
  'แฟนตาซี',
  // เพิ่มหมวดหมู่ใหม่ที่นี่
]
```

### เพิ่มแท็กที่ใช้บ่อย

แก้ไข `app/novels/create/page.tsx`:

```typescript
const COMMON_TAGS = [
  'รัก',
  'โรแมนติก',
  // เพิ่มแท็กใหม่ที่นี่
]
```

## การติดต่อ

หากมีปัญหาหรือข้อสงสัย โปรดติดต่อผ่าน:
- GitHub Issues
- Email: support@novelbook.com

## License

MIT
