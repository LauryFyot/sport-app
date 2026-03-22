import { useState, useEffect } from 'react'
import { supabase } from '../supabase'

export default function Exercises() {
  const [exercises, setExercises] = useState([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      if (user) {
        fetchExercises()
      } else {
        setLoading(false)
      }
    }
    getUser()
  }, [])

  const fetchExercises = async () => {
    const { data, error } = await supabase
      .from('exercises')
      .select(`
        *,
        sports (
          name,
          icon
        )
      `)
      .order('name', { ascending: true })

    if (error) {
      console.error('Erreur chargement exercises:', error)
    } else {
      setExercises(data || [])
    }
    setLoading(false)
  }

  const getDifficultyColor = (difficulty) => {
    switch (difficulty?.toLowerCase()) {
      case 'facile':
        return 'text-green-400 bg-green-900/20'
      case 'moyen':
        return 'text-yellow-400 bg-yellow-900/20'
      case 'difficile':
        return 'text-red-400 bg-red-900/20'
      default:
        return 'text-slate-400 bg-slate-900/20'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 p-6">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-white mb-6">Exercices disponibles</h1>
          <div className="text-center text-slate-400">Chargement...</div>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 p-6">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-white mb-6">Exercices disponibles</h1>
          <div className="text-center text-slate-400">Vous devez être connecté pour voir les exercices.</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-6">Exercices disponibles</h1>

        {exercises.length === 0 ? (
          <div className="text-center text-slate-400 py-12">
            <div className="text-6xl mb-4">💪</div>
            <p className="text-xl">Aucun exercice disponible</p>
            <p className="text-sm mt-2">Les exercices seront ajoutés prochainement !</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {exercises.map((exercise) => (
              <div
                key={exercise.id}
                className="bg-slate-800/95 border border-slate-700 rounded-xl p-6 hover:bg-slate-800 transition-colors"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    {exercise.sports?.icon && (
                      <span className="text-2xl">{exercise.sports.icon}</span>
                    )}
                    <div>
                      <h3 className="text-xl font-semibold text-white">{exercise.name}</h3>
                      {exercise.sports?.name && (
                        <p className="text-sm text-slate-400">{exercise.sports.name}</p>
                      )}
                    </div>
                  </div>
                  {exercise.difficulty && (
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(exercise.difficulty)}`}>
                      {exercise.difficulty}
                    </span>
                  )}
                </div>

                <div className="space-y-2 text-slate-300">
                  {exercise.reps && (
                    <p>
                      <span className="font-medium">Répétitions:</span> {exercise.reps}
                    </p>
                  )}
                  {exercise.rest_time && (
                    <p>
                      <span className="font-medium">Temps de repos:</span> {exercise.rest_time}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}