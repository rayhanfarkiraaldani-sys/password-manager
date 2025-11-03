"use client"

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)

export default function EditPage() {
  const router = useRouter()
  const params = useParams()
  const id = params?.id
  const [title, setTitle] = useState('')
  const [desc, setDesc] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingItem, setLoadingItem] = useState(true)

  useEffect(() => {
    const loadItem = async () => {
      const { data: userData } = await supabase.auth.getUser()
      if (!userData?.user) {
        router.push('/auth/login')
        return
      }
      
      if (!id) return
      
      const { data, error } = await supabase
        .from('items')
        .select('title, desc')
        .eq('id', id)
        .single()
      
      if (error) {
        setError('Gagal memuat data')
        setLoadingItem(false)
        return
      }
      
      if (data) {
        setTitle(data.title)
        setDesc(data.desc || '')
      }
      
      setLoadingItem(false)
    }
    
    loadItem()
  }, [id, router])

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    
    const { error } = await supabase
      .from('items')
      .update({ title, desc })
      .eq('id', id)
    
    setLoading(false)
    
    if (error) {
      setError(error.message)
      return
    }
    
    router.push(`/view/${id}`)
  }

  if (loadingItem) {
    return (
      <div className="card">
        <div className="muted">Memuat...</div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="card">
        <Link href={`/view/${id}`} className="text-blue-600 hover:underline">
          ← Kembali
        </Link>
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold mb-4">Edit Item</h2>
        <form onSubmit={onSubmit} className="space-y-3">
          <div>
            <label className="label">Title</label>
            <input 
              className="input" 
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
              required 
            />
          </div>
          <div>
            <label className="label">Deskripsi</label>
            <textarea 
              className="input" 
              rows={4} 
              value={desc} 
              onChange={(e) => setDesc(e.target.value)} 
            />
          </div>
          {error && <div className="text-red-600 text-sm">{error}</div>}
          <div className="flex gap-2">
            <button className="btn" type="submit" disabled={loading}>
              {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
            <Link 
              href={`/view/${id}`} 
              className="inline-flex items-center justify-center rounded-md bg-gray-600 text-white px-4 py-2 text-sm font-medium hover:bg-gray-700"
            >
              Batal
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}

