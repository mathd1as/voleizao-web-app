import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import BottomNav from '../components/BottomNav'

const TIMES = ['06:00','07:00','08:00','09:00','10:00','11:00','12:00','13:00',
               '14:00','15:00','16:00','17:00','18:00','19:00','20:00','21:00','22:00']

function toLocalDatetimeValue(date) {
  const pad = n => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function getMinDate() {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  return toLocalDatetimeValue(d).split('T')[0]
}

export default function SchedulePage() {
  const { scheduleGame } = useApp()
  const navigate = useNavigate()

  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1)
  const [date,     setDate]     = useState(toLocalDatetimeValue(tomorrow).split('T')[0])
  const [time,     setTime]     = useState('20:00')
  const [location, setLocation] = useState('')
  const [notes,    setNotes]    = useState('')
  const [errors,     setErrors]     = useState({})
  const [limitError, setLimitError] = useState('')
  const [success,    setSuccess]    = useState(false)

  function validate() {
    const errs = {}
    if (!date) errs.date = 'Escolha uma data'
    if (!location.trim()) errs.location = 'Informe o local'
    return errs
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setLimitError('')
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }

    try {
      const datetime = new Date(`${date}T${time}:00`).toISOString()
      await scheduleGame({ datetime, location: location.trim(), notes: notes.trim() })
      setSuccess(true)
      setTimeout(() => navigate('/home'), 1500)
    } catch (err) {
      setLimitError(err.message)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-[#09090A] flex flex-col items-center justify-center gap-4">
        <div className="text-6xl animate-bounce">🏐</div>
        <p className="text-xl font-bold text-[#E1E1E6]">Jogo agendado!</p>
        <p className="text-[#7C7C8A] text-sm">Redirecionando...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#09090A] pb-24">
      {/* Header */}
      <div className="bg-gradient-to-br from-brand-500 to-brand-700 px-5 pt-12 pb-14">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex items-center gap-1 text-white/70 text-sm font-medium mb-3 active:opacity-70"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Voltar
        </button>
        <h1 className="text-white text-2xl font-extrabold">Agendar jogo</h1>
        <p className="text-white/70 text-sm mt-1">Marque um horário para o grupo</p>
      </div>

      <div className="px-5 -mt-6">
        <form
          onSubmit={handleSubmit}
          className="bg-[#121214] rounded-2xl border border-[#29292E] p-5 space-y-5"
        >
          {/* Date */}
          <FormField label="Data *" error={errors.date}>
            <input
              type="date"
              value={date}
              min={getMinDate()}
              onChange={e => { setDate(e.target.value); setErrors(p => ({ ...p, date: '' })) }}
              className={inputCls(errors.date)}
            />
          </FormField>

          {/* Time */}
          <FormField label="Horário">
            <div className="flex gap-2 flex-wrap">
              {TIMES.map(t => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTime(t)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-semibold border transition-colors ${
                    time === t
                      ? 'bg-brand-500 text-white border-brand-500'
                      : 'bg-[#202024] text-[#C4C4CC] border-[#29292E] active:bg-[#29292E]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </FormField>

          {/* Location */}
          <FormField label="Local *" error={errors.location}>
            <input
              type="text"
              value={location}
              onChange={e => { setLocation(e.target.value); setErrors(p => ({ ...p, location: '' })) }}
              placeholder="Ex: Quadra do Parque Ibirapuera"
              className={inputCls(errors.location)}
            />
          </FormField>

          {/* Notes */}
          <FormField label="Observações">
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Ex: Trazer coletes, estacionamento gratuito..."
              rows={3}
              className="w-full px-4 py-3 rounded-xl border border-[#29292E] bg-[#202024] text-[#E1E1E6] text-sm font-medium outline-none resize-none focus:ring-2 focus:ring-brand-700 focus:border-brand-500 focus:bg-[#29292E] transition-colors"
            />
          </FormField>

          {limitError && (
            <div className="bg-red-950 border border-red-800 rounded-xl px-4 py-3 text-red-400 text-sm font-medium">
              🚫 {limitError}
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-brand-500 text-white py-3.5 rounded-xl font-bold text-base shadow-md shadow-brand-900 active:scale-95 transition-transform"
          >
            Agendar jogo
          </button>
        </form>
      </div>

      <BottomNav />
    </div>
  )
}

function FormField({ label, error, children }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-[#7C7C8A] uppercase tracking-wider mb-1.5">
        {label}
      </label>
      {children}
      {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
    </div>
  )
}

function inputCls(error) {
  return `w-full px-4 py-3 rounded-xl border text-[#E1E1E6] text-sm font-medium outline-none transition-colors focus:ring-2 focus:ring-brand-700 ${
    error ? 'border-red-800 bg-red-950' : 'border-[#29292E] bg-[#202024] focus:border-brand-500 focus:bg-[#29292E]'
  }`
}
