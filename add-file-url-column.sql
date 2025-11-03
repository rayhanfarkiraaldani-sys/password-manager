-- Migration: Tambahkan kolom file_url ke tabel items
-- Jalankan script ini jika tabel items sudah ada tapi belum punya kolom file_url

-- Tambahkan kolom file_url jika belum ada
ALTER TABLE items 
ADD COLUMN IF NOT EXISTS file_url text;


