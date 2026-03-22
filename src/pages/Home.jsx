import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { supabase } from '../supabase'

export default function Home() {
  const [user, setUser] = useState(null)
  const [stats, setStats] = useState({ sessions: 0, sports: 0 })

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      if (user) {
        fetchStats()
      }
    }
    getUser()
  }, [])

  const fetchStats = async () => {
    try {
      // Tester si les nouvelles tables existent
      const { data: sportsData, error: sportsError } = await supabase
        .from('sports')
        .select('name')

      if (sportsError) {
        console.log('Table sports n\'existe pas encore:', sportsError.message)
        // Fallback vers l'ancien schéma
        const { data: sessionsData, error: sessionsError } = await supabase
          .from('sessions')
          .select('id, sport', { count: 'exact' })

        if (!sessionsError && sessionsData) {
          const uniqueSports = new Set(sessionsData.map(s => s.sport)).size
          setStats({
            sessions: sessionsData.length,
            sports: uniqueSports
          })
        }
      } else {
        console.log('Nouveau schéma détecté, sports disponibles:', sportsData)

        // Compter les sessions avec le nouveau schéma
        const { data: sessionsData, error: sessionsError } = await supabase
          .from('sessions')
          .select('id', { count: 'exact' })

        setStats({
          sessions: sessionsError ? 0 : sessionsData?.length || 0,
          sports: sportsData?.length || 0
        })
      }
    } catch (error) {
      console.error('Erreur lors du chargement des stats:', error)
      setStats({ sessions: 0, sports: 0 })
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/20 to-purple-600/20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
              Sport
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
                Tracker
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-slate-300 mb-8 max-w-3xl mx-auto">
              Suivez vos performances sportives, planifiez vos séances et atteignez vos objectifs
              avec notre application complète de suivi sportif.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {user ? (
                <>
                  <Link
                    to="/calendar"
                    className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition-colors"
                  >
                    📅 Accéder à mon calendrier
                  </Link>
                  <Link
                    to="/sessions"
                    className="px-8 py-4 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg transition-colors"
                  >
                    🏃 Voir mes sessions
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition-colors"
                  >
                    🚀 Commencer maintenant
                  </Link>
                  <button className="px-8 py-4 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg transition-colors">
                    📖 En savoir plus
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section (si connecté) */}
      {user && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8">
            <h2 className="text-3xl font-bold text-white text-center mb-8">Vos statistiques</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-4xl mb-2">🏃</div>
                <div className="text-3xl font-bold text-indigo-400">{stats.sessions}</div>
                <div className="text-slate-400">Sessions réalisées</div>
              </div>
              <div className="text-center">
                <div className="text-4xl mb-2">🎯</div>
                <div className="text-3xl font-bold text-purple-400">{stats.sports}</div>
                <div className="text-slate-400">Sports pratiqués</div>
              </div>
              <div className="text-center">
                <div className="text-4xl mb-2">📈</div>
                <div className="text-3xl font-bold text-green-400">En progression</div>
                <div className="text-slate-400">Objectif atteint</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-white mb-4">Fonctionnalités puissantes</h2>
          <p className="text-xl text-slate-400">Tout ce dont vous avez besoin pour optimiser votre pratique sportive</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 text-center">
            <div className="text-4xl mb-4">📅</div>
            <h3 className="text-xl font-semibold text-white mb-2">Calendrier intelligent</h3>
            <p className="text-slate-400">Planifiez vos séances et visualisez votre activité sportive</p>
          </div>

          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 text-center">
            <div className="text-4xl mb-4">📊</div>
            <h3 className="text-xl font-semibold text-white mb-2">Suivi détaillé</h3>
            <p className="text-slate-400">Durée, distance, notes personnalisées pour chaque session</p>
          </div>

          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 text-center">
            <div className="text-4xl mb-4">💪</div>
            <h3 className="text-xl font-semibold text-white mb-2">Catalogue d'exercices</h3>
            <p className="text-slate-400">Découvrez de nouveaux sports et activités</p>
          </div>

          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 text-center">
            <div className="text-4xl mb-4">👤</div>
            <h3 className="text-xl font-semibold text-white mb-2">Profil personnalisé</h3>
            <p className="text-slate-400">Gérez vos informations et suivez vos progrès</p>
          </div>
        </div>
      </div>

      {/* Sports Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-white mb-4">Sports supportés</h2>
          <p className="text-xl text-slate-400">Une large gamme d'activités sportives</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { name: 'Natation', emoji: '🏊', color: 'from-blue-500 to-cyan-500' },
            { name: 'Escalade', emoji: '🧗', color: 'from-orange-500 to-red-500' },
            { name: 'Course à pied', emoji: '🏃', color: 'from-green-500 to-emerald-500' },
            { name: 'Musculation', emoji: '💪', color: 'from-purple-500 to-pink-500' }
          ].map((sport) => (
            <div key={sport.name} className="text-center">
              <div className={`w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br ${sport.color} flex items-center justify-center text-3xl`}>
                {sport.emoji}
              </div>
              <h3 className="text-lg font-semibold text-white">{sport.name}</h3>
            </div>
          ))}
        </div>
      </div>

      {/* CTA Section */}
      {!user && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-8 text-center">
            <h2 className="text-3xl font-bold text-white mb-4">Prêt à commencer ?</h2>
            <p className="text-xl text-indigo-100 mb-8">
              Rejoignez des milliers de sportifs qui optimisent leur pratique avec SportTracker
            </p>
            <Link
              to="/login"
              className="px-8 py-4 bg-white text-indigo-600 font-semibold rounded-lg hover:bg-gray-100 transition-colors"
            >
              Créer mon compte gratuit
            </Link>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-800 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-slate-400">
            <p>&copy; 2026 SportTracker. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}