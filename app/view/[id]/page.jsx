"use client"

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)

export default function ViewItemPage() {
  const params = useParams()
  const router = useRouter()
  const id = params?.id
  const [item, setItem] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const run = async () => {
      const { data: userData } = await supabase.auth.getUser()
      if (!userData?.user) {
        router.push('/auth/login')
        return
      }
      if (!id) return
      const { data } = await supabase
        .from('items')
        .select('title, desc, created_at')
        .eq('id', id)
        .single()
      setItem(data || null)
      setLoading(false)
    }
    run()
  }, [id, router])

  const handleDelete = async () => {
    if (!confirm('Apakah Anda yakin ingin menghapus item ini?')) return
    
    setDeleting(true)
    setError('')
    
    const { error } = await supabase
      .from('items')
      .delete()
      .eq('id', id)
    
    setDeleting(false)
    
    if (error) {
      setError(error.message)
      return
    }
    
    router.push('/dashboard')
  }

  return (
    <div className="space-y-4">
      <div className="card">
        <div className="flex items-center justify-between">
          <Link href="/dashboard" className="text-blue-600 hover:underline">
            ← Kembali ke Dashboard
          </Link>
          <div className="flex gap-2">
            <Link href={`/edit/${id}`} className="text-blue-600 hover:underline">
              ✏️ Edit
            </Link>
            <button 
              onClick={handleDelete}
              disabled={deleting}
              className="text-red-600 hover:underline disabled:opacity-50"
            >
              {deleting ? 'Menghapus...' : '🗑️ Hapus'}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="card bg-red-50 border-red-200">
          <div className="text-red-600 text-sm">{error}</div>
        </div>
      )}

      <div className="card">
        {loading ? (
          <div className="muted">Memuat...</div>
        ) : !item ? (
          <div className="text-red-600">Data tidak ditemukan</div>
        ) : (
          <div className="space-y-4">
            <div>
              <h2 className="text-2xl font-bold mb-2">{item.title}</h2>
              <div className="muted text-xs">Dibuat: {new Date(item.created_at).toLocaleString('id-ID')}</div>
            </div>
            
            <div className="border-t pt-4">
              <div className="text-sm font-medium text-gray-700 mb-2">Deskripsi:</div>
              <div className="whitespace-pre-wrap text-gray-900">
                {item.desc || (
                  <span className="text-gray-400 italic">Tidak ada deskripsi</span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}



