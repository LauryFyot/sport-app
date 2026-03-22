import { useEffect, useState } from 'react'
import { supabase } from '../supabase'

export default function Profile() {
  const [profile, setProfile] = useState({
    full_name: '',
    avatar_url: '',
    status: '',
    age: '',
    weight: ''
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [isEditing, setIsEditing] = useState(false)

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        setMessage('Tu dois être connecté pour modifier ton profil')
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single()

      if (error && error.code !== 'PGRST116') {
        setMessage(`Erreur lecture profil : ${error.message}`)
      } else if (data) {
        setProfile({
          full_name: data.full_name ?? '',
          avatar_url: data.avatar_url ?? '',
          status: data.status ?? '',
          age: data.age ?? '',
          weight: data.weight ?? ''
        })
      }
      setLoading(false)
    }

    fetchProfile()
  }, [])

  const handleChange = (key, value) => {
    setProfile((p) => ({ ...p, [key]: value }))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setMessage('')

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setMessage('Utilisateur non connecté')
      setSaving(false)
      return
    }

    const payload = {
      user_id: user.id,
      full_name: profile.full_name,
      avatar_url: profile.avatar_url,
      status: profile.status,
      age: profile.age ? Number(profile.age) : null,
      weight: profile.weight ? Number(profile.weight) : null,
      updated_at: new Date().toISOString()
    }

    const { error } = await supabase
      .from('profiles')
      .upsert(payload, { onConflict: 'user_id', returning: 'representation' })

    if (error) {
      // Traite le cas unique en double (surtout si la contrainte vient d'être ajoutée)
      if (error.code === '23505') {
        setMessage('Conflit unique détecté, réessaye. Si le problème persiste, vérifie la table profiles.')
      } else {
        setMessage(`Erreur sauvegarde : ${error.message}`)
      }
    } else {
      setMessage('Profil mis à jour 👍')
    }

    setSaving(false)
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center p-6">Chargement du profil...</div>

  return (
    <div className="min-h-screen flex justify-center items-start bg-slate-950 p-6">
      <div className="w-full max-w-lg bg-slate-800/95 border border-slate-700 rounded-2xl p-6 space-y-4 text-white">
        <h1 className="text-2xl font-bold">Mon profil</h1>

        {message && <p className="text-sm text-slate-300">{message}</p>}

        {!isEditing ? (
          // Mode affichage
          <div className="space-y-4">
            <div>
              <span className="text-sm text-slate-400">Nom complet</span>
              <p className="text-lg">{profile.full_name || 'Non défini'}</p>
            </div>

            <div>
              <span className="text-sm text-slate-400">URL avatar</span>
              <p className="text-lg break-all">{profile.avatar_url || 'Non défini'}</p>
            </div>

            <div>
              <span className="text-sm text-slate-400">Statut</span>
              <p className="text-lg">{profile.status || 'Non défini'}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-sm text-slate-400">Âge</span>
                <p className="text-lg">{profile.age ? `${profile.age} ans` : 'Non défini'}</p>
              </div>

              <div>
                <span className="text-sm text-slate-400">Poids</span>
                <p className="text-lg">{profile.weight ? `${profile.weight} kg` : 'Non défini'}</p>
              </div>
            </div>

            <button
              onClick={() => setIsEditing(true)}
              className="w-full py-3 rounded-lg bg-indigo-500 hover:bg-indigo-600 transition"
            >
              Éditer mon profil
            </button>
          </div>
        ) : (
          // Mode édition
          <form onSubmit={handleSave} className="space-y-4">
            <label className="block">
              <span className="text-sm text-slate-400">Nom complet</span>
              <input
                type="text"
                value={profile.full_name}
                onChange={(e) => handleChange('full_name', e.target.value)}
                className="w-full mt-1 p-3 rounded-lg bg-slate-900 border border-slate-600"
                placeholder="Claire Dupont"
              />
            </label>

            <label className="block">
              <span className="text-sm text-slate-400">URL avatar</span>
              <input
                type="url"
                value={profile.avatar_url}
                onChange={(e) => handleChange('avatar_url', e.target.value)}
                className="w-full mt-1 p-3 rounded-lg bg-slate-900 border border-slate-600"
                placeholder="https://..."
              />
            </label>

            <label className="block">
              <span className="text-sm text-slate-400">Statut (phrase courte)</span>
              <input
                type="text"
                value={profile.status}
                onChange={(e) => handleChange('status', e.target.value)}
                className="w-full mt-1 p-3 rounded-lg bg-slate-900 border border-slate-600"
                placeholder="Prêt pour une session escalade"
              />
            </label>

            <div className="grid grid-cols-2 gap-4">
              <label className="block">
                <span className="text-sm text-slate-400">Âge</span>
                <input
                  type="number"
                  value={profile.age}
                  onChange={(e) => handleChange('age', e.target.value)}
                  className="w-full mt-1 p-3 rounded-lg bg-slate-900 border border-slate-600"
                  min="0"
                  max="120"
                  placeholder="30"
                />
              </label>

              <label className="block">
                <span className="text-sm text-slate-400">Poids (kg)</span>
                <input
                  type="number"
                  value={profile.weight}
                  onChange={(e) => handleChange('weight', e.target.value)}
                  className="w-full mt-1 p-3 rounded-lg bg-slate-900 border border-slate-600"
                  min="0"
                  max="250"
                  placeholder="70"
                />
              </label>
            </div>

            <div className="flex space-x-2">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 py-3 rounded-lg bg-indigo-500 hover:bg-indigo-600 transition"
              >
                {saving ? 'Enregistrement...' : 'Enregistrer'}
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-3 rounded-lg bg-gray-600 hover:bg-gray-700 transition"
              >
                Annuler
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
