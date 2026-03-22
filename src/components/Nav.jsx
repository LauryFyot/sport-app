import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { supabase } from '../supabase'

export default function Nav() {
  const location = useLocation()
  const navigate = useNavigate()
  const [user, setUser] = useState(null)

  useEffect(() => {
    const initUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
    }

    initUser()

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN') {
        setUser(session?.user || null)
      } else if (event === 'SIGNED_OUT') {
        setUser(null)
      }
    })

    return () => {
      authListener?.subscription?.unsubscribe()
    }
  }, [])

  const navItems = [
    { path: '/', label: 'Accueil', icon: '🏠', requiresAuth: false },
    { path: '/calendar', label: 'Calendrier', icon: '📅', requiresAuth: true },
    { path: '/sessions', label: 'Sessions', icon: '🏃', requiresAuth: true },
    { path: '/exercises', label: 'Exercices', icon: '💪', requiresAuth: true },
    { path: '/profile', label: 'Profil', icon: '👤', requiresAuth: true }
  ]

  return (
    <nav className="bg-slate-800 border-b border-slate-700">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between h-16">
          <div className="flex space-x-8">
            {navItems.map((item) => {
              const isDisabled = item.requiresAuth && !user
              return (
                <Link
                  key={item.path}
                  to={isDisabled ? '#' : item.path}
                  className={`inline-flex items-center px-1 pt-1 text-sm font-medium border-b-2 transition-colors ${
                    isDisabled
                      ? 'border-transparent text-slate-500 cursor-not-allowed'
                      : location.pathname === item.path
                      ? 'border-indigo-500 text-indigo-400'
                      : 'border-transparent text-slate-300 hover:text-white hover:border-slate-600'
                  }`}
                  onClick={isDisabled ? (e) => e.preventDefault() : undefined}
                >
                  <span className="mr-2">{item.icon}</span>
                  {item.label}
                </Link>
              )
            })}
          </div>
          <div className="flex items-center space-x-4">
            <button
              onClick={async () => {
                if (user) {
                  await supabase.auth.signOut()
                  setUser(null)
                  navigate('/login')
                } else {
                  navigate('/login')
                }
              }}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded transition-colors"
            >
              {user ? 'Déconnexion' : 'Connexion'}
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}