import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../supabase'

const toNullableInt = (value) => {
  if (value === '' || value === null || value === undefined) return null
  const parsed = parseInt(value, 10)
  return Number.isNaN(parsed) ? null : parsed
}

const toNullableFloat = (value) => {
  if (value === '' || value === null || value === undefined) return null
  const parsed = parseFloat(value)
  return Number.isNaN(parsed) ? null : parsed
}

const emptyNatationLongueur = {
  nage: 'crawl',
  metres: '',
  temps: '',
  notes: ''
}

const emptyEscaladeItineraire = {
  type: 'voie',
  niveau: '',
  couleur: '',
  essais: '1',
  reussi: false,
  temps: '',
  notes: ''
}

const emptyMusculationExercise = {
  exercice_name: '',
  series: '3',
  repetitions: '10',
  poids_kg: '',
  notes: ''
}

const getInitialSessionData = (sessionToEdit, today) => ({
  date: sessionToEdit?.date || today,
  duration: sessionToEdit?.duration || '',
  notes: sessionToEdit?.notes || '',
  metadata: {
    distance: sessionToEdit?.metadata?.distance ?? '',
    longueurs: sessionToEdit?.metadata?.longueurs ?? '',
    denivele: sessionToEdit?.metadata?.denivele ?? '',
    vitesse: sessionToEdit?.metadata?.vitesse ?? '',
      poids_total: sessionToEdit?.metadata?.poids_total ?? '',
      passages: sessionToEdit?.metadata?.passages ?? [],
      natation_longueurs: sessionToEdit?.metadata?.natation_longueurs ?? []
  }
})

export default function SportSessionForm({ sport, onSave, onCancel, mode = 'create', sessionToEdit = null }) {
  const today = new Date().toISOString().split('T')[0]
  const isEditMode = mode === 'edit' && Boolean(sessionToEdit?.id)

  const [sessionData, setSessionData] = useState(getInitialSessionData(sessionToEdit, today))
  const [natationLongueurs, setNatationLongueurs] = useState([])
  const [escaladeItineraires, setEscaladeItineraires] = useState([{ ...emptyEscaladeItineraire }])
  const [musculationExercises, setMusculationExercises] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setSessionData(getInitialSessionData(sessionToEdit, today))

    if (!isEditMode) {
      setNatationLongueurs([])
      setEscaladeItineraires([{ ...emptyEscaladeItineraire }])
      setMusculationExercises([])
      return
    }

    const loadSportDetails = async () => {
      if (sport.name === 'natation') {
        const { data: natation } = await supabase
          .from('session_natation')
          .select('id, total_metres, total_longueurs')
          .eq('session_id', sessionToEdit.id)
          .maybeSingle()

        if (natation) {
          setSessionData((prev) => ({
            ...prev,
            metadata: {
              ...prev.metadata,
              distance: natation.total_metres ?? prev.metadata.distance,
              longueurs: natation.total_longueurs ?? prev.metadata.longueurs
            }
          }))

          const { data: longueurs } = await supabase
            .from('session_natation_longueurs')
            .select('nage, metres, temps, notes, numero')
            .eq('session_natation_id', natation.id)
            .order('numero', { ascending: true })

          setNatationLongueurs(
            (longueurs || []).map((row) => ({
              nage: row.nage || 'crawl',
              metres: row.metres ?? '',
              temps: row.temps || '',
              notes: row.notes || ''
            }))
          )
        } else if (Array.isArray(sessionToEdit?.metadata?.natation_longueurs) && sessionToEdit.metadata.natation_longueurs.length > 0) {
          setNatationLongueurs(sessionToEdit.metadata.natation_longueurs)
        }
      }

      if (sport.name === 'escalade') {
        const { data: escalade } = await supabase
          .from('session_escalade')
          .select('id, total_itineraires')
          .eq('session_id', sessionToEdit.id)
          .maybeSingle()

        if (escalade) {
          const { data: itineraires } = await supabase
            .from('session_escalade_itineraires')
            .select('type, niveau, couleur, essais, reussi, temps, notes, numero')
            .eq('session_escalade_id', escalade.id)
            .order('numero', { ascending: true })

          const mapped = (itineraires || []).map((row) => ({
            type: row.type || 'voie',
            niveau: row.niveau || '',
            couleur: row.couleur || '',
            essais: row.essais ?? '1',
            reussi: Boolean(row.reussi),
            temps: row.temps || '',
            notes: row.notes || ''
          }))

          if (mapped.length > 0) {
            setEscaladeItineraires(mapped)
          } else if (Array.isArray(sessionToEdit?.metadata?.passages) && sessionToEdit.metadata.passages.length > 0) {
            setEscaladeItineraires(sessionToEdit.metadata.passages)
          } else {
            setEscaladeItineraires([{ ...emptyEscaladeItineraire }])
          }
        } else if (Array.isArray(sessionToEdit?.metadata?.passages) && sessionToEdit.metadata.passages.length > 0) {
          setEscaladeItineraires(sessionToEdit.metadata.passages)
        }
      }

      if (sport.name === 'course') {
        const { data: course } = await supabase
          .from('session_course')
          .select('distance_km, denivele_m, vitesse_moyenne_kmh')
          .eq('session_id', sessionToEdit.id)
          .maybeSingle()

        if (course) {
          setSessionData((prev) => ({
            ...prev,
            metadata: {
              ...prev.metadata,
              distance: course.distance_km ?? prev.metadata.distance,
              denivele: course.denivele_m ?? prev.metadata.denivele,
              vitesse: course.vitesse_moyenne_kmh ?? prev.metadata.vitesse
            }
          }))
        }
      }

      if (sport.name === 'musculation') {
        const { data: musculation } = await supabase
          .from('session_musculation')
          .select('id')
          .eq('session_id', sessionToEdit.id)
          .maybeSingle()

        if (musculation) {
          const { data: exercises } = await supabase
            .from('session_musculation_exercises')
            .select('exercice_name, series, repetitions, poids_kg, notes, numero')
            .eq('session_musculation_id', musculation.id)
            .order('numero', { ascending: true })

          setMusculationExercises(
            (exercises || []).map((row) => ({
              exercice_name: row.exercice_name || '',
              series: row.series ?? '3',
              repetitions: row.repetitions ?? '10',
              poids_kg: row.poids_kg ?? '',
              notes: row.notes || ''
            }))
          )
        }
      }
    }

    loadSportDetails()
  }, [isEditMode, sessionToEdit, sport.name, today])

  const escaladeStats = useMemo(() => {
    const voiesReussies = escaladeItineraires.filter((item) => item.reussi).length
    const essaisTotal = escaladeItineraires.reduce((sum, item) => sum + (toNullableInt(item.essais) || 0), 0)
    return { voiesReussies, essaisTotal }
  }, [escaladeItineraires])

  const handleSessionChange = (field, value) => {
    setSessionData((prev) => ({
      ...prev,
      [field]: value
    }))
  }

  const handleMetadataChange = (key, value) => {
    setSessionData((prev) => ({
      ...prev,
      metadata: {
        ...prev.metadata,
        [key]: value
      }
    }))
  }

  const addNatationLongueur = () => {
    setNatationLongueurs((prev) => [...prev, { ...emptyNatationLongueur }])
  }

  const updateNatationLongueur = (index, field, value) => {
    setNatationLongueurs((prev) => prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)))
  }

  const removeNatationLongueur = (index) => {
    setNatationLongueurs((prev) => prev.filter((_, i) => i !== index))
  }

  const addEscaladeItineraire = () => {
    setEscaladeItineraires((prev) => [...prev, { ...emptyEscaladeItineraire }])
  }

  const updateEscaladeItineraire = (index, field, value) => {
    setEscaladeItineraires((prev) => prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)))
  }

  const removeEscaladeItineraire = (index) => {
    setEscaladeItineraires((prev) => prev.filter((_, i) => i !== index))
  }

  const addMusculationExercise = () => {
    setMusculationExercises((prev) => [...prev, { ...emptyMusculationExercise }])
  }

  const updateMusculationExercise = (index, field, value) => {
    setMusculationExercises((prev) => prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)))
  }

  const removeMusculationExercise = (index) => {
    setMusculationExercises((prev) => prev.filter((_, i) => i !== index))
  }

  const buildMetadata = () => {
    if (sport.name === 'natation') {
      return {
        distance: sessionData.metadata.distance,
        longueurs: sessionData.metadata.longueurs,
        natation_longueurs: natationLongueurs
      }
    }

    if (sport.name === 'escalade') {
      return {
        voies_reussies: escaladeStats.voiesReussies,
        essais_total: escaladeStats.essaisTotal,
        passages: escaladeItineraires
      }
    }

    if (sport.name === 'course') {
      return {
        distance: sessionData.metadata.distance,
        denivele: sessionData.metadata.denivele,
        vitesse: sessionData.metadata.vitesse
      }
    }

    if (sport.name === 'musculation') {
      return {
        poids_total: sessionData.metadata.poids_total,
        exercices_total: musculationExercises.length
      }
    }

    return {}
  }

  const upsertNatation = async (sessionId) => {
    const { data: existing } = await supabase
      .from('session_natation')
      .select('id')
      .eq('session_id', sessionId)
      .maybeSingle()

    let natationId = existing?.id

    if (natationId) {
      const { error } = await supabase
        .from('session_natation')
        .update({
          total_metres: toNullableInt(sessionData.metadata.distance),
          total_longueurs: toNullableInt(sessionData.metadata.longueurs)
        })
        .eq('id', natationId)

      if (error) throw error
    } else {
      const { data, error } = await supabase
        .from('session_natation')
        .insert([
          {
            session_id: sessionId,
            total_metres: toNullableInt(sessionData.metadata.distance),
            total_longueurs: toNullableInt(sessionData.metadata.longueurs)
          }
        ])
        .select('id')
        .single()

      if (error) throw error
      natationId = data.id
    }

    const { error: deleteError } = await supabase
      .from('session_natation_longueurs')
      .delete()
      .eq('session_natation_id', natationId)

    if (deleteError) throw deleteError

    if (natationLongueurs.length > 0) {
      const payload = natationLongueurs.map((row, index) => ({
        session_natation_id: natationId,
        numero: index + 1,
        nage: row.nage,
        metres: toNullableInt(row.metres),
        temps: row.temps || null,
        notes: row.notes || null
      }))

      const { error: insertError } = await supabase.from('session_natation_longueurs').insert(payload)
      if (insertError) throw insertError
    }
  }

  const upsertEscalade = async (sessionId) => {
    const { data: existing } = await supabase
      .from('session_escalade')
      .select('id')
      .eq('session_id', sessionId)
      .maybeSingle()

    let escaladeId = existing?.id

    if (escaladeId) {
      const { error } = await supabase
        .from('session_escalade')
        .update({
          total_itineraires: escaladeItineraires.length || null
        })
        .eq('id', escaladeId)

      if (error) throw error
    } else {
      const { data, error } = await supabase
        .from('session_escalade')
        .insert([
          {
            session_id: sessionId,
            total_itineraires: escaladeItineraires.length || null
          }
        ])
        .select('id')
        .single()

      if (error) throw error
      escaladeId = data.id
    }

    const { error: deleteError } = await supabase
      .from('session_escalade_itineraires')
      .delete()
      .eq('session_escalade_id', escaladeId)

    if (deleteError) throw deleteError

    if (escaladeItineraires.length > 0) {
      const payload = escaladeItineraires.map((row, index) => ({
        session_escalade_id: escaladeId,
        numero: index + 1,
        type: row.type,
        niveau: row.niveau || null,
        couleur: row.couleur || null,
        essais: toNullableInt(row.essais),
        reussi: Boolean(row.reussi),
        temps: row.temps || null,
        notes: row.notes || null
      }))

      const { error: insertError } = await supabase.from('session_escalade_itineraires').insert(payload)
      if (insertError) throw insertError
    }
  }

  const upsertCourse = async (sessionId) => {
    const { data: existing } = await supabase
      .from('session_course')
      .select('id')
      .eq('session_id', sessionId)
      .maybeSingle()

    const payload = {
      session_id: sessionId,
      distance_km: toNullableFloat(sessionData.metadata.distance),
      denivele_m: toNullableInt(sessionData.metadata.denivele),
      vitesse_moyenne_kmh: toNullableFloat(sessionData.metadata.vitesse),
      temps_total: sessionData.duration || null,
      notes: sessionData.notes || null
    }

    if (existing?.id) {
      const { error } = await supabase
        .from('session_course')
        .update(payload)
        .eq('id', existing.id)

      if (error) throw error
    } else {
      const { error } = await supabase.from('session_course').insert([payload])
      if (error) throw error
    }
  }

  const upsertMusculation = async (sessionId) => {
    const { data: existing } = await supabase
      .from('session_musculation')
      .select('id')
      .eq('session_id', sessionId)
      .maybeSingle()

    let musculationId = existing?.id

    if (musculationId) {
      const { error } = await supabase
        .from('session_musculation')
        .update({
          total_exercices: musculationExercises.length || null
        })
        .eq('id', musculationId)

      if (error) throw error
    } else {
      const { data, error } = await supabase
        .from('session_musculation')
        .insert([
          {
            session_id: sessionId,
            total_exercices: musculationExercises.length || null
          }
        ])
        .select('id')
        .single()

      if (error) throw error
      musculationId = data.id
    }

    const { error: deleteError } = await supabase
      .from('session_musculation_exercises')
      .delete()
      .eq('session_musculation_id', musculationId)

    if (deleteError) throw deleteError

    const validExercises = musculationExercises.filter((item) => item.exercice_name.trim() !== '')

    if (validExercises.length > 0) {
      const payload = validExercises.map((row, index) => ({
        session_musculation_id: musculationId,
        numero: index + 1,
        exercice_name: row.exercice_name,
        series: toNullableInt(row.series),
        repetitions: toNullableInt(row.repetitions),
        poids_kg: toNullableFloat(row.poids_kg),
        notes: row.notes || null
      }))

      const { error: insertError } = await supabase.from('session_musculation_exercises').insert(payload)
      if (insertError) throw insertError
    }
  }

  const saveSportSpecific = async (sessionId) => {
    if (sport.name === 'natation') return upsertNatation(sessionId)
    if (sport.name === 'escalade') return upsertEscalade(sessionId)
    if (sport.name === 'course') return upsertCourse(sessionId)
    if (sport.name === 'musculation') return upsertMusculation(sessionId)
    return null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const {
        data: { user }
      } = await supabase.auth.getUser()

      if (!user) throw new Error('Utilisateur non connecte')

      const metadata = buildMetadata()
      let sessionId = sessionToEdit?.id

      if (isEditMode) {
        const { error: updateError } = await supabase
          .from('sessions')
          .update({
            date: sessionData.date || today,
            duration: sessionData.duration || null,
            notes: sessionData.notes || null,
            metadata
          })
          .eq('id', sessionToEdit.id)
          .eq('user_id', user.id)

        if (updateError) throw updateError
      } else {
        const { data: session, error: sessionError } = await supabase
          .from('sessions')
          .insert([
            {
              user_id: user.id,
              sport: sport.name,
              date: sessionData.date || today,
              duration: sessionData.duration || null,
              notes: sessionData.notes || null,
              metadata
            }
          ])
          .select('id')
          .single()

        if (sessionError) throw sessionError
        sessionId = session.id
      }

      await saveSportSpecific(sessionId)
      onSave()
    } catch (error) {
      console.error('Erreur sauvegarde session:', error)
      alert('Erreur lors de la sauvegarde: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const renderNatationFields = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="block">
          <span className="text-sm text-slate-400">Distance totale (metres)</span>
          <input
            type="number"
            value={sessionData.metadata.distance}
            onChange={(e) => handleMetadataChange('distance', e.target.value)}
            className="w-full mt-1 p-3 rounded-lg bg-slate-900 border border-slate-600"
            placeholder="2000"
          />
        </label>
        <label className="block">
          <span className="text-sm text-slate-400">Nombre de longueurs</span>
          <input
            type="number"
            value={sessionData.metadata.longueurs}
            onChange={(e) => handleMetadataChange('longueurs', e.target.value)}
            className="w-full mt-1 p-3 rounded-lg bg-slate-900 border border-slate-600"
            placeholder="80"
          />
        </label>
      </div>

      <div className="bg-slate-900/60 p-4 rounded-lg border border-slate-700">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-white">Details longueurs (optionnel)</h3>
          <button type="button" onClick={addNatationLongueur} className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded">
            + Ajouter une longueur
          </button>
        </div>

        <div className="space-y-3">
          {natationLongueurs.map((row, index) => (
            <div key={index} className="grid grid-cols-1 md:grid-cols-5 gap-2 bg-slate-800 p-3 rounded">
              <select
                value={row.nage}
                onChange={(e) => updateNatationLongueur(index, 'nage', e.target.value)}
                className="p-2 rounded bg-slate-900 border border-slate-600 text-sm"
              >
                <option value="crawl">Crawl</option>
                <option value="brasse">Brasse</option>
                <option value="dos">Dos</option>
                <option value="papillon">Papillon</option>
              </select>
              <input
                type="number"
                value={row.metres}
                onChange={(e) => updateNatationLongueur(index, 'metres', e.target.value)}
                className="p-2 rounded bg-slate-900 border border-slate-600 text-sm"
                placeholder="Metres"
              />
              <input
                type="text"
                value={row.temps}
                onChange={(e) => updateNatationLongueur(index, 'temps', e.target.value)}
                className="p-2 rounded bg-slate-900 border border-slate-600 text-sm"
                placeholder="Temps (HH:MM:SS)"
              />
              <input
                type="text"
                value={row.notes}
                onChange={(e) => updateNatationLongueur(index, 'notes', e.target.value)}
                className="p-2 rounded bg-slate-900 border border-slate-600 text-sm"
                placeholder="Notes"
              />
              <button
                type="button"
                onClick={() => removeNatationLongueur(index)}
                className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white text-sm rounded"
              >
                Supprimer
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  const renderEscaladeFields = () => (
    <div className="space-y-4">
      <div className="bg-slate-900/60 p-4 rounded-lg border border-slate-700">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-white">Passages escalade (couleur, cotation, type)</h3>
          <button type="button" onClick={addEscaladeItineraire} className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded">
            + Ajouter un passage
          </button>
        </div>

        <p className="text-xs text-slate-400 mb-3">
          Exemple: bloc bleu, voie 5c, etc. Le champ "essais" peut servir de nombre de tentatives ou de repetitions.
        </p>

        <div className="space-y-3">
          {escaladeItineraires.map((row, index) => (
            <div key={index} className="grid grid-cols-1 md:grid-cols-8 gap-2 bg-slate-800 p-3 rounded">
              <select
                value={row.type}
                onChange={(e) => updateEscaladeItineraire(index, 'type', e.target.value)}
                className="p-2 rounded bg-slate-900 border border-slate-600 text-sm"
              >
                <option value="voie">Voie</option>
                <option value="bloc">Bloc</option>
              </select>
              <input
                type="text"
                value={row.couleur}
                onChange={(e) => updateEscaladeItineraire(index, 'couleur', e.target.value)}
                className="p-2 rounded bg-slate-900 border border-slate-600 text-sm"
                placeholder="Couleur"
              />
              <input
                type="text"
                value={row.niveau}
                onChange={(e) => updateEscaladeItineraire(index, 'niveau', e.target.value)}
                className="p-2 rounded bg-slate-900 border border-slate-600 text-sm"
                placeholder="Niveau (4b, 5c...)"
              />
              <input
                type="number"
                min="1"
                value={row.essais}
                onChange={(e) => updateEscaladeItineraire(index, 'essais', e.target.value)}
                className="p-2 rounded bg-slate-900 border border-slate-600 text-sm"
                placeholder="Essais"
              />
              <label className="flex items-center gap-2 text-sm text-slate-300">
                <input
                  type="checkbox"
                  checked={row.reussi}
                  onChange={(e) => updateEscaladeItineraire(index, 'reussi', e.target.checked)}
                />
                Reussi
              </label>
              <input
                type="text"
                value={row.temps}
                onChange={(e) => updateEscaladeItineraire(index, 'temps', e.target.value)}
                className="p-2 rounded bg-slate-900 border border-slate-600 text-sm"
                placeholder="Temps"
              />
              <input
                type="text"
                value={row.notes}
                onChange={(e) => updateEscaladeItineraire(index, 'notes', e.target.value)}
                className="p-2 rounded bg-slate-900 border border-slate-600 text-sm"
                placeholder="Notes"
              />
              <button
                type="button"
                onClick={() => removeEscaladeItineraire(index)}
                className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white text-sm rounded"
              >
                Supprimer
              </button>
            </div>
          ))}
        </div>

        <div className="mt-3 flex justify-center">
          <button
            type="button"
            onClick={addEscaladeItineraire}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-medium"
          >
            Ajouter un autre passage
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div className="bg-slate-800 rounded p-3">
            <span className="text-slate-400">Voies/Blocs reussis</span>
            <div className="text-white font-semibold">{escaladeStats.voiesReussies}</div>
          </div>
          <div className="bg-slate-800 rounded p-3">
            <span className="text-slate-400">Essais total</span>
            <div className="text-white font-semibold">{escaladeStats.essaisTotal}</div>
          </div>
        </div>
      </div>
    </div>
  )

  const renderCourseFields = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="block">
          <span className="text-sm text-slate-400">Distance (km)</span>
          <input
            type="number"
            step="0.1"
            value={sessionData.metadata.distance}
            onChange={(e) => handleMetadataChange('distance', e.target.value)}
            className="w-full mt-1 p-3 rounded-lg bg-slate-900 border border-slate-600"
            placeholder="10.5"
          />
        </label>
        <label className="block">
          <span className="text-sm text-slate-400">Denivele positif (m)</span>
          <input
            type="number"
            value={sessionData.metadata.denivele}
            onChange={(e) => handleMetadataChange('denivele', e.target.value)}
            className="w-full mt-1 p-3 rounded-lg bg-slate-900 border border-slate-600"
            placeholder="150"
          />
        </label>
        <label className="block">
          <span className="text-sm text-slate-400">Vitesse moyenne (km/h)</span>
          <input
            type="number"
            step="0.1"
            value={sessionData.metadata.vitesse}
            onChange={(e) => handleMetadataChange('vitesse', e.target.value)}
            className="w-full mt-1 p-3 rounded-lg bg-slate-900 border border-slate-600"
            placeholder="12.4"
          />
        </label>
      </div>
    </div>
  )

  const renderMusculationFields = () => (
    <div className="space-y-4">
      <label className="block md:w-1/2">
        <span className="text-sm text-slate-400">Poids total souleve (kg)</span>
        <input
          type="number"
          step="0.5"
          value={sessionData.metadata.poids_total}
          onChange={(e) => handleMetadataChange('poids_total', e.target.value)}
          className="w-full mt-1 p-3 rounded-lg bg-slate-900 border border-slate-600"
          placeholder="2500"
        />
      </label>

      <div className="bg-slate-900/60 p-4 rounded-lg border border-slate-700">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-white">Exercices</h3>
          <button type="button" onClick={addMusculationExercise} className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded">
            + Ajouter un exercice
          </button>
        </div>

        <div className="space-y-3">
          {musculationExercises.map((row, index) => (
            <div key={index} className="grid grid-cols-1 md:grid-cols-6 gap-2 bg-slate-800 p-3 rounded">
              <input
                type="text"
                value={row.exercice_name}
                onChange={(e) => updateMusculationExercise(index, 'exercice_name', e.target.value)}
                className="p-2 rounded bg-slate-900 border border-slate-600 text-sm"
                placeholder="Exercice"
              />
              <input
                type="number"
                min="1"
                value={row.series}
                onChange={(e) => updateMusculationExercise(index, 'series', e.target.value)}
                className="p-2 rounded bg-slate-900 border border-slate-600 text-sm"
                placeholder="Series"
              />
              <input
                type="number"
                min="1"
                value={row.repetitions}
                onChange={(e) => updateMusculationExercise(index, 'repetitions', e.target.value)}
                className="p-2 rounded bg-slate-900 border border-slate-600 text-sm"
                placeholder="Repetitions"
              />
              <input
                type="number"
                step="0.5"
                value={row.poids_kg}
                onChange={(e) => updateMusculationExercise(index, 'poids_kg', e.target.value)}
                className="p-2 rounded bg-slate-900 border border-slate-600 text-sm"
                placeholder="Poids kg"
              />
              <input
                type="text"
                value={row.notes}
                onChange={(e) => updateMusculationExercise(index, 'notes', e.target.value)}
                className="p-2 rounded bg-slate-900 border border-slate-600 text-sm"
                placeholder="Notes"
              />
              <button
                type="button"
                onClick={() => removeMusculationExercise(index)}
                className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white text-sm rounded"
              >
                Supprimer
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  const renderSportSpecificFields = () => {
    switch (sport.name) {
      case 'natation':
        return renderNatationFields()
      case 'escalade':
        return renderEscaladeFields()
      case 'course':
        return renderCourseFields()
      case 'musculation':
        return renderMusculationFields()
      default:
        return null
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
      <div className="bg-slate-800 rounded-lg p-6 w-full max-w-5xl max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold text-white mb-6">
          {isEditMode ? 'Modifier la session' : 'Nouvelle session'} {sport.emoji} {sport.name}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-sm text-slate-400">Date</span>
              <input
                type="date"
                value={sessionData.date}
                onChange={(e) => handleSessionChange('date', e.target.value)}
                className="w-full mt-1 p-3 rounded-lg bg-slate-900 border border-slate-600"
                required
              />
            </label>
            <label className="block">
              <span className="text-sm text-slate-400">Duree (format interval, ex: 00:47:00)</span>
              <input
                type="text"
                value={sessionData.duration}
                onChange={(e) => handleSessionChange('duration', e.target.value)}
                className="w-full mt-1 p-3 rounded-lg bg-slate-900 border border-slate-600"
                placeholder="00:47:00"
              />
            </label>
          </div>

          {renderSportSpecificFields()}

          <label className="block">
            <span className="text-sm text-slate-400">Notes</span>
            <textarea
              value={sessionData.notes}
              onChange={(e) => handleSessionChange('notes', e.target.value)}
              className="w-full mt-1 p-3 rounded-lg bg-slate-900 border border-slate-600"
              rows="3"
              placeholder="Comment s'est passee la session ?"
            />
          </label>

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 bg-slate-600 hover:bg-slate-500 text-white rounded"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded disabled:opacity-50"
            >
              {loading
                ? isEditMode
                  ? 'Mise a jour...'
                  : 'Enregistrement...'
                : isEditMode
                  ? 'Enregistrer les modifications'
                  : 'Enregistrer la session'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
