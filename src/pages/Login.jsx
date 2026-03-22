import { useState, useEffect } from 'react'
import { supabase } from '../supabase'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSignup, setIsSignup] = useState(false)
  const [usePasswordLogin, setUsePasswordLogin] = useState(true)
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(false)

  const signInWithEmail = async (e) => {
    e.preventDefault()
    setLoading(true)

    if (isSignup) {
      if (!password) {
        setStatus('Merci de saisir un mot de passe pour créer un compte.')
        setLoading(false)
        return
      }
      setStatus('Création de compte...')
      const { error } = await supabase.auth.signUp({ email, password })
      if (error) {
        setStatus(`Erreur création compte : ${error.message}`)
      } else {
        setStatus('Compte créé ! Vérifie ton email pour confirmer.')
      }
    } else {
      if (usePasswordLogin) {
        if (!password) {
          setStatus('Merci de saisir le mot de passe pour te connecter.')
          setLoading(false)
          return
        }
        setStatus('Connexion avec mot de passe...')
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) {
          setStatus(`Erreur connexion : ${error.message}`)
        } else {
          setStatus('Connecté !')
        }
      } else {
        setStatus('Envoi du lien magique...')
        const { error } = await supabase.auth.signInWithOtp({ email })
        if (error) {
          setStatus(`Erreur connexion : ${error.message}`)
        } else {
          setStatus('Email envoyé ! Vérifie ta boîte mail.')
        }
      }
    }

    setLoading(false)
  }

  const signInWithGoogle = async () => {
    setLoading(true)
    setStatus('Redirection vers Google...')
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin } })
    if (error) {
      setStatus(`Erreur OAuth : ${error.message}`)
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 text-white p-6">
      <div className="w-full max-w-md bg-slate-800/95 rounded-2xl p-8 shadow-2xl border border-slate-700">
        <h1 className="text-3xl font-bold text-center mb-4">SportTracker</h1>
        <p className="text-sm text-slate-300 mb-2">
          {isSignup ? 'Crée un compte ou connecte-toi' : 'Connecte-toi pour suivre tes séances.'}
        </p>

        <form onSubmit={signInWithEmail} className="space-y-4">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Adresse email"
            className="w-full rounded-lg px-4 py-3 bg-slate-900 border border-slate-600 text-white"
            required
          />

          {(isSignup || usePasswordLogin) && (
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mot de passe"
              className="w-full rounded-lg px-4 py-3 bg-slate-900 border border-slate-600 text-white"
              required
            />
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg py-3 bg-indigo-500 hover:bg-indigo-600 transition"
          >
            {loading
              ? 'Chargement...'
              : isSignup
              ? 'Créer un compte'
              : usePasswordLogin
              ? 'Se connecter avec mot de passe'
              : 'Se connecter avec magic link'}
          </button>
        </form>

        {!isSignup && (
          <div className="mt-3 text-center text-slate-300">
            <button
              type="button"
              onClick={() => setUsePasswordLogin((prev) => !prev)}
              className="text-sm underline"
            >
              {usePasswordLogin ? 'Utiliser un lien magique (email)' : 'Connexion avec mot de passe'}
            </button>
          </div>
        )}

        <div className="my-4 text-center text-sm text-slate-400">ou</div>

        <button
          onClick={signInWithGoogle}
          disabled={loading}
          className="w-full rounded-lg py-3 bg-red-500 hover:bg-red-600 transition"
        >
          Connexion Google
        </button>

        <button
          onClick={() => setIsSignup(!isSignup)}
          className="w-full mt-3 rounded-lg py-3 bg-slate-700 hover:bg-slate-600 transition text-sm"
        >
          {isSignup ? 'J’ai déjà un compte, se connecter par email' : 'Pas de compte ? S’inscrire'}
        </button>

        <p className="mt-4 text-sm text-slate-200">{status}</p>
      </div>
    </div>
  )
}