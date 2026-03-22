import { useState, useEffect } from 'react'
import { supabase } from '../supabase'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import SportSessionForm from '../components/SportSessionForm'
import AddSession from '../components/AddSession'

export default function Sessions() {
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)
  const [editingSession, setEditingSession] = useState(null)
  const [showAddSession, setShowAddSession] = useState(false)

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)

      if (user) {
        fetchSessions(user)
      } else {
        setLoading(false)
      }
    }
    getUser()
  }, [])

  const fetchSessions = async (currentUser = user) => {
    const activeUser = currentUser || user
    if (!activeUser) {
      setSessions([])
      setLoading(false)
      return
    }

    console.log('Sessions: fetch for user', activeUser.id)

    const { data, error } = await supabase
      .from('sessions')
      .select('*')
      .eq('user_id', activeUser.id)
      .order('date', { ascending: false })

    if (error) {
      console.error('Erreur chargement sessions:', error)
      setSessions([])
    } else {
      console.log('Sessions: returned', data?.length, 'rows', data)
      setSessions(data || [])
    }
    setLoading(false)
  }

  const getSportEmoji = (session) => {
    switch (session.sport) {
      case 'natation': return '🏊'
      case 'escalade': return '🧗'
      case 'course': return '🏃'
      case 'musculation': return '💪'
      default: return '🏃'
    }
  }

  const getSportName = (session) => {
    if (!session.sport) return 'Sport'
    return session.sport.charAt(0).toUpperCase() + session.sport.slice(1)
  }

  const getSportObject = (session) => ({
    name: session.sport,
    emoji: getSportEmoji(session)
  })

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 p-6">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-white mb-6">Mes sessions</h1>
          <div className="text-center text-slate-400">Chargement...</div>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 p-6">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-white mb-6">Mes sessions</h1>
          <div className="text-center text-slate-400">Vous devez être connecté pour voir vos sessions.</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-white">Mes sessions</h1>
          <button
            type="button"
            onClick={() => setShowAddSession(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded"
          >
            Enregistrer une session
          </button>
        </div>

        {sessions.length === 0 ? (
          <div className="text-center text-slate-400 py-12">
            <div className="text-6xl mb-4">🏃</div>
            <p className="text-xl">Aucune session enregistrée</p>
            <p className="text-sm mt-2">Ajoutez votre première session depuis le calendrier !</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {sessions.map((session) => (
              <div
                key={session.id}
                className="bg-slate-800/95 border border-slate-700 rounded-xl p-6 hover:bg-slate-800 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="text-3xl">{getSportEmoji(session)}</div>
                    <div>
                      <h3 className="text-xl font-semibold text-white capitalize">{getSportName(session)}</h3>
                      <p className="text-slate-400">
                        {format(new Date(session.date), 'EEEE dd MMMM yyyy', { locale: fr })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    {session.duration && (
                      <p className="text-slate-300">
                        <span className="font-medium">Durée:</span> {session.duration}
                      </p>
                    )}
                    {session.metadata?.distance && (
                      <p className="text-slate-300">
                        <span className="font-medium">Distance:</span> {session.metadata.distance} {session.sport === 'natation' ? 'm' : 'km'}
                      </p>
                    )}
                  </div>
                </div>

                {/* Affichage des métadonnées spécifiques au sport */}
                <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  {session.sport === 'natation' && session.metadata?.longueurs && (
                    <div className="bg-slate-900/50 p-3 rounded">
                      <span className="text-slate-400">Longueurs:</span>
                      <div className="text-white font-medium">{session.metadata.longueurs}</div>
                    </div>
                  )}
                  {session.sport === 'escalade' && session.metadata?.voies_reussies && (
                    <div className="bg-slate-900/50 p-3 rounded">
                      <span className="text-slate-400">Voies réussies:</span>
                      <div className="text-white font-medium">{session.metadata.voies_reussies}</div>
                    </div>
                  )}
                  {session.sport === 'escalade' && session.metadata?.essais_total && (
                    <div className="bg-slate-900/50 p-3 rounded">
                      <span className="text-slate-400">Essais total:</span>
                      <div className="text-white font-medium">{session.metadata.essais_total}</div>
                    </div>
                  )}
                  {session.sport === 'course' && session.metadata?.denivele && (
                    <div className="bg-slate-900/50 p-3 rounded">
                      <span className="text-slate-400">Dénivelé:</span>
                      <div className="text-white font-medium">{session.metadata.denivele}m</div>
                    </div>
                  )}
                  {session.sport === 'musculation' && session.metadata?.poids_total && (
                    <div className="bg-slate-900/50 p-3 rounded">
                      <span className="text-slate-400">Poids total:</span>
                      <div className="text-white font-medium">{session.metadata.poids_total}kg</div>
                    </div>
                  )}
                </div>

                {/* Affichage des exercices */}
                {session.session_exercises && session.session_exercises.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-slate-700">
                    <h4 className="text-sm font-medium text-slate-300 mb-3">Exercices:</h4>
                    <div className="space-y-2">
                      {session.session_exercises.map((se, index) => (
                        <div key={index} className="bg-slate-900/50 p-3 rounded text-sm">
                          <div className="flex justify-between items-center">
                            <span className="text-white font-medium">{se.exercises?.name}</span>
                            <div className="text-slate-400 text-xs">
                              {se.sets}×{se.reps} {se.weight ? `• ${se.weight}kg` : ''}
                            </div>
                          </div>
                          {se.rest_time && (
                            <div className="text-slate-400 text-xs mt-1">
                              Repos: {se.rest_time}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {session.notes && (
                  <div className="mt-4 pt-4 border-t border-slate-700">
                    <p className="text-slate-300">
                      <span className="font-medium">Notes:</span> {session.notes}
                    </p>
                  </div>
                )}

                <div className="mt-4 pt-4 border-t border-slate-700 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setEditingSession(session)}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded"
                  >
                    Modifier
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {editingSession && (
        <SportSessionForm
          sport={getSportObject(editingSession)}
          mode="edit"
          sessionToEdit={editingSession}
          onSave={() => {
            setEditingSession(null)
            fetchSessions(user)
          }}
          onCancel={() => setEditingSession(null)}
        />
      )}

      {showAddSession && (
        <AddSession
          onClose={() => {
            setShowAddSession(false)
            fetchSessions(user)
          }}
        />
      )}
    </div>
  )
}