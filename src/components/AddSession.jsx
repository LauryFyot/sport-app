import { useState } from 'react'
import SportSessionForm from './SportSessionForm'

const defaultSports = [
  { name: 'natation', emoji: '🏊' },
  { name: 'escalade', emoji: '🧗' },
  { name: 'course', emoji: '🏃' },
  { name: 'musculation', emoji: '💪' }
]

export default function AddSession({ onClose }) {
  const [selectedSport, setSelectedSport] = useState(null)

  if (selectedSport) {
    return (
      <SportSessionForm
        sport={selectedSport}
        onSave={() => {
          setSelectedSport(null)
          onClose()
        }}
        onCancel={() => setSelectedSport(null)}
      />
    )
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-slate-800 rounded-lg p-6 w-full max-w-md">
        <h2 className="text-xl font-bold text-white mb-6">Choisir un sport</h2>

        <div className="grid grid-cols-2 gap-4">
          {defaultSports.map((sport) => (
            <button
              key={sport.name}
              onClick={() => setSelectedSport(sport)}
              className="p-4 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors text-center"
            >
              <div className="text-3xl mb-2">{sport.emoji}</div>
              <div className="text-white font-medium capitalize">{sport.name}</div>
            </button>
          ))}
        </div>

        <div className="flex justify-end mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-600 hover:bg-slate-500 text-white rounded"
          >
            Annuler
          </button>
        </div>
      </div>
    </div>
  )
}