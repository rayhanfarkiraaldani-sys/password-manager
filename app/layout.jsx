export const metadata = {
  title: 'Password Manager',
  description: 'Next.js + Supabase Password Manager',
}

import './globals.css'

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-gray-50 text-gray-900">
        <div className="max-w-2xl mx-auto p-4">
          <h1 className="text-xl font-semibold mb-4">Password Manager</h1>
          {children}
        </div>
      </body>
    </html>
  )
}






