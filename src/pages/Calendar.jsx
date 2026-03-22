import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay } from 'date-fns'
import { fr } from 'date-fns/locale'
import { supabase } from '../supabase'
import AddSession from '../components/AddSession'

export default function Calendar() {
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [sessions, setSessions] = useState([])
  const [user, setUser] = useState(null)
  const [showAddSession, setShowAddSession] = useState(false)
  const [selectedDate, setSelectedDate] = useState(null)

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
    }
    getUser()
  }, [])

  useEffect(() => {
    if (user) {
      fetchSessions()
    }
  }, [user, currentMonth])

  const fetchSessions = async () => {
    if (!user) {
      console.log('fetchSessions: user not available')
      return
    }

    const start = startOfMonth(currentMonth)
    const end = endOfMonth(currentMonth)

    const { data, error } = await supabase
      .from('sessions')
      .select('*')
      .gte('date', start.toISOString().split('T')[0])
      .lte('date', end.toISOString().split('T')[0])
      .eq('user_id', user.id)

    if (error) {
      console.error('fetchSessions error:', error)
      setSessions([])
    } else {
      console.log('fetchSessions: found', data.length, 'sessions', data)
      setSessions(data)
    }
  }

  const days = eachDayOfInterval({ start: startOfMonth(currentMonth), end: endOfMonth(currentMonth) })

  const sessionDateSet = useMemo(() => {
    return new Set(sessions.map(session => {
      if (!session?.date) return null
      return String(session.date).split('T')[0]
    }).filter(Boolean))
  }, [sessions])

  const hasSession = (day) => {
    const dayKey = format(day, 'yyyy-MM-dd')
    return sessionDateSet.has(dayKey)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
  }

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Mon Suivi Sportif</h1>
        <div className="space-x-2">
          <Link to="/profile" className="px-4 py-2 bg-indigo-500 text-white rounded">Profil</Link>
          <button onClick={() => setShowAddSession(true)} className="px-4 py-2 bg-blue-500 text-white rounded">Ajouter Séance</button>
        </div>
      </div>
      <div className="flex justify-between mb-4">
        <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))}>
          Précédent
        </button>
        <h2>{format(currentMonth, 'MMMM yyyy', { locale: fr })}</h2>
        <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))}>
          Suivant
        </button>
      </div>
      <div className="grid grid-cols-7 gap-2">
        {['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'].map(day => (
          <div key={day} className="text-center font-semibold">{day}</div>
        ))}
        {days.map(day => {
          const dayClass = isSameMonth(day, currentMonth) ? 'bg-white' : 'bg-gray-100'
          const has = hasSession(day)
          const dayKey = format(day, 'yyyy-MM-dd')
          return (
            <div
              key={dayKey}
              onClick={() => has && setSelectedDate(dayKey)}
              className={`p-2 border cursor-pointer ${dayClass} ${has ? 'bg-green-600 text-white font-bold' : ''} ${has ? 'hover:bg-green-700' : 'hover:bg-gray-200'}`}
            >
              {format(day, 'd')}
            </div>
          )
        })}
      </div>
      {showAddSession && <AddSession onClose={() => {
        setShowAddSession(false)
        setTimeout(() => fetchSessions(), 500)
      }} />}

      {selectedDate && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">Séance du {selectedDate}</h3>
            <button
              onClick={() => setSelectedDate(null)}
              className="mb-4 px-3 py-2 bg-gray-300 rounded"
            >
              Fermer
            </button>
            <ul className="space-y-3">
              {sessions.filter(s => String(s.date).split('T')[0] === selectedDate).map((s) => (
                <li key={s.id} className="border p-3 rounded bg-slate-50">
                  <strong>{s.sport}</strong> : {s.duration || 'Durée non spécifiée'}, {s.distance ?? 'distance non spécifiée'} km
                  <div className="text-sm text-slate-600">{s.notes || 'Pas de notes'}</div>
                </li>
              ))}
            </ul>
            {sessions.filter(s => String(s.date).split('T')[0] === selectedDate).length === 0 && (
              <p>Aucune séance trouvée pour cette date.</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}