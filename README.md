# Password Manager - Sistem Manajemen Password Aman

Aplikasi web untuk menyimpan password pengguna dengan aman menggunakan Supabase dan Next.js.

## Teknologi

- **Next.js 14**: Framework React untuk frontend
- **Supabase**: Backend (Auth + PostgreSQL Database)
- **Web Crypto API**: Enkripsi AES-GCM di sisi client

## Fitur

1. Register & Login menggunakan Supabase Auth
2. Dashboard untuk menampilkan password yang tersimpan
3. Form tambah password dengan enkripsi AES-GCM
4. Fitur decrypt password dengan master password
5. Row Level Security (RLS) di Supabase

## Tabel Database

Aplikasi ini menggunakan dua tabel:
- **passwords**: Untuk menyimpan password terenkripsi dengan AES-GCM
- **items**: Untuk menyimpan item sederhana (title, desc) - digunakan di App Directory

Keduanya memiliki Row Level Security (RLS) yang memastikan user hanya bisa mengakses data mereka sendiri.

## Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Supabase Account
1. Daftar/Login ke [Supabase](https://supabase.com)
2. Buat project baru
3. Buka **Settings** → **API**
4. Salin:
   - **Project URL** → untuk `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → untuk `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 3. Konfigurasi Environment Variables
Buat file `.env.local` di root project:
```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

### 4. Setup Database Schema
1. Buka Supabase Dashboard → **SQL Editor**
2. Jalankan SQL dari file `supabase-schema.sql`
3. Klik **Run** untuk membuat tabel `passwords` dan `items` beserta RLS policies

### 5. Jalankan Development Server
```bash
npm run dev
```

### 6. Akses Aplikasi
Buka browser di `http://localhost:3000`
1. Klik **"Daftar di sini"** untuk membuat akun baru
2. Login dengan credentials yang sudah dibuat
3. Mulai gunakan aplikasi!

## Testing

Akses `/test` untuk cek koneksi Supabase.

## Deployment

Deploy ke Vercel dengan environment variables yang sama dengan `.env.local`.

