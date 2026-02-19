'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { motion, AnimatePresence } from 'framer-motion'


type Bookmark = {
  id: string
  title: string
  url: string
  user_id: string
  created_at: string
}

export default function Home() {
  const [session, setSession] = useState<any>(null)
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([])
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)

  // Auth listener
  useEffect(() => {
    supabase.auth.getSession().then(({ data }: any) => {
      setSession(data.session)
    })

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event: any, session: any) => {
        setSession(session)
      }
    )

    return () => {
      listener.subscription.unsubscribe()
    }
  }, [])

  // Fetch + Realtime
  useEffect(() => {
    if (!session) return

    fetchBookmarks()

    const channel = supabase
      .channel('bookmarks')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'bookmarks' },
        (payload) => {
          if (!session) return

          if (payload.eventType === 'INSERT') {
            const newBookmark = payload.new as Bookmark
            if (newBookmark.user_id === session.user.id) {
              setBookmarks((prev) => [newBookmark, ...prev])
            }
          }

          if (payload.eventType === 'DELETE') {
            const deletedBookmark = payload.old as Bookmark
            if (deletedBookmark.user_id === session.user.id) {
              setBookmarks((prev) =>
                prev.filter((b) => b.id !== deletedBookmark.id)
              )
            }
          }
        }
      )
      .subscribe()


    return () => {
      supabase.removeChannel(channel)
    }
  }, [session])

  const fetchBookmarks = async () => {
    const { data } = await supabase
      .from('bookmarks')
      .select('*')
      .order('created_at', { ascending: false })

    setBookmarks(data || [])
  }

  const signIn = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    })
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    setSession(null)
    setBookmarks([])
  }

  const addBookmark = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title || !url) return

    if (!title.trim()) {
      alert("Title is required")
      return
    }

    if (!url.trim()) {
      alert("URL is required")
      return
    }

    try {
      new URL(url)
    } catch {
      alert("Please enter a valid URL (include https://)")
      return
    }

    setLoading(true)

    const { error } = await supabase.from('bookmarks').insert([
      {
        title,
        url,
        user_id: session.user.id,
      },
    ])

    setLoading(false)

    if (!error) {
      setTitle('')
      setUrl('')
    } else {
      alert(error.message)
    }
  }

  const deleteBookmark = async (id: string) => {
    // optimistic update
    setBookmarks((prev) => prev.filter((b) => b.id !== id))

    const { error } = await supabase
      .from('bookmarks')
      .delete()
      .eq('id', id)

    if (error) {
      alert(error.message)
      fetchBookmarks() // fallback reload
    }
  }


  if (!session) {
    return (
      <div className="flex items-center justify-center h-full relative">

        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-indigo-50" />

        {/* Auth Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="relative bg-white shadow-2xl rounded-2xl p-10 w-full max-w-md text-center"
        >
          <h1 className="text-2xl font-bold text-slate-900 mb-3">
            🔖 Bookmark Manager
          </h1>

          <p className="text-slate-500 mb-8">
            Save and manage your private bookmarks securely
          </p>

          <button
            onClick={signIn}
            className="flex items-center justify-center gap-3 w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg transition font-medium"
          >
            <img
              src="https://www.svgrepo.com/show/475656/google-color.svg"
              alt="google"
              className="w-5 h-5"
            />
            Sign in with Google
          </button>

          <p className="text-xs text-slate-400 mt-6">
            Secure authentication powered by Supabase
          </p>
        </motion.div>
      </div>
    )
  }


  return (
    <div className="flex flex-col h-full overflow-hidden">

      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <p className="text-xs text-slate-500">Signed in as</p>
          <p className="font-medium text-slate-900">
            {session.user.email}
          </p>
        </div>

        <button
          onClick={signOut}
          className="px-4 py-2 rounded-md border border-red-200 text-red-600 
             hover:bg-red-50 hover:border-red-300 
             transition text-sm font-medium"
        >
          Sign out
        </button>

      </div>

      {/* MAIN LAYOUT */}
      <div className="flex flex-col md:flex-row gap-6 flex-1 overflow-hidden">

        {/* LEFT — FORM */}
        <div className="md:w-2/5 bg-slate-50 p-6 rounded-xl shadow-sm h-fit">
          <h2 className="text-lg font-semibold mb-4 text-slate-900">
            Add Bookmark
          </h2>

          <form onSubmit={addBookmark} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1">
                Title
              </label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter a Title..."
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-black placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1">
                URL
              </label>
              <input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com"
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-black placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-md transition"
            >
              {loading ? 'Adding...' : 'Add Bookmark'}
            </button>
          </form>
        </div>

        {/* RIGHT — LIST */}
        <div className="md:w-3/5 bg-white p-6 rounded-xl shadow-sm flex flex-col overflow-hidden">

          <h2 className="text-lg font-semibold mb-4 shrink-0 text-slate-900">
            Your Bookmarks
          </h2>

          <div className="flex-1 overflow-y-auto space-y-4 pr-2">

            {bookmarks.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <motion.img
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4 }}
                  src="https://cdn-icons-png.flaticon.com/512/4076/4076549.png"
                  alt="empty"
                  className="w-32 mb-6 opacity-80"
                />
                <p className="text-slate-500 text-lg font-medium">
                  No bookmarks yet
                </p>
                <p className="text-slate-400 text-sm mt-2">
                  Add your first one and start saving 🚀
                </p>
              </div>
            ) : (
              <AnimatePresence mode='popLayout'>
                {bookmarks.map((b) => (
                  <motion.div
                    key={b.id}
                    layout="position"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{
                      opacity: { duration: 0.25 },
                      layout: { duration: 0.45, ease: "easeInOut" }
                    }}


                    className="bg-white border border-slate-200 rounded-xl p-5
             flex justify-between items-center
             hover:shadow-lg transition-all duration-200"
                  >

                    {/* LEFT SIDE */}
                    <div className="flex items-start gap-4 flex-1">

                      <img
                        src={`https://www.google.com/s2/favicons?domain=${new URL(b.url).hostname}&sz=64`}
                        alt="favicon"
                        className="w-10 h-10 rounded-md shrink-0"
                      />

                      <div className="space-y-1">
                        <a
                          href={b.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 font-semibold hover:underline block"
                        >
                          {b.title}
                        </a>

                        <p className="text-sm text-slate-500 break-all leading-relaxed">
                          {b.url}
                        </p>
                      </div>
                    </div>

                    {/* RIGHT SIDE */}
                    <div className="ml-6 shrink-0">
                      <button
                        onClick={() => deleteBookmark(b.id)}
                        className="px-4 py-2 rounded-lg 
             bg-red-50 text-red-600 
             border border-red-200
             hover:bg-red-100 hover:border-red-300
             transition text-sm font-medium"
                      >
                        Delete
                      </button>
                    </div>
                  </motion.div>

                ))}
              </AnimatePresence>
            )}

          </div>
        </div>
      </div>
    </div>
  )
}
