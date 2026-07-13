import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import Avatar from '../components/Avatar'

export default function ProfileSetupPage() {
  const { currentUser, updateProfile } = useApp()
  const navigate = useNavigate()
  const fileRef  = useRef(null)

  const [name,     setName]     = useState(currentUser?.name     || '')
  const [lastName, setLastName] = useState(currentUser?.lastName || '')
  const [photo,    setPhoto]    = useState(currentUser?.photo    || null)
  const [errors,   setErrors]   = useState({})
  const [loading,  setLoading]  = useState(false)

  function handlePhoto(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => setPhoto(ev.target.result)
    reader.readAsDataURL(file)
  }

  function validate() {
    const errs = {}
    if (!name.trim()) errs.name = 'Nome é obrigatório'
    return errs
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setLoading(true)
    try {
      await updateProfile({ name: name.trim(), lastName: lastName.trim(), photo })
      navigate('/home')
    } catch {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#09090A] flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-br from-brand-500 to-brand-700 px-6 pt-14 pb-8">
        <h1 className="text-white text-2xl font-extrabold">Criar perfil</h1>
        <p className="text-white/70 text-sm mt-1">Conte um pouco sobre você</p>
      </div>

      {/* Photo picker */}
      <div className="flex justify-center -mt-10 mb-2 z-10 relative">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="relative group"
        >
          <Avatar user={{ ...currentUser, photo, name, lastName }} size="xl" />
          <div className="absolute inset-0 rounded-full bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 group-active:opacity-100 transition-opacity">
            <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <div className="absolute bottom-0 right-0 w-7 h-7 bg-brand-500 rounded-full border-2 border-white flex items-center justify-center">
            <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
          </div>
        </button>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
      </div>
      <p className="text-center text-xs text-[#7C7C8A] mb-4">Toque para adicionar foto</p>

      {/* Form */}
      <div className="px-6 pb-8">
        <form onSubmit={handleSubmit} className="bg-[#121214] rounded-2xl border border-[#29292E] p-5 space-y-4">
          <Field
            label="Nome *"
            value={name}
            onChange={e => { setName(e.target.value); setErrors(p => ({ ...p, name: '' })) }}
            placeholder="Ex: João"
            error={errors.name}
            autoComplete="given-name"
          />
          <Field
            label="Sobrenome"
            value={lastName}
            onChange={e => setLastName(e.target.value)}
            placeholder="Ex: Silva"
            autoComplete="family-name"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-500 text-white py-3.5 rounded-xl font-bold text-base shadow-md shadow-brand-900 active:scale-95 transition-transform mt-2 disabled:opacity-60 disabled:scale-100"
          >
            {loading ? 'Salvando...' : 'Salvar e entrar'}
          </button>
        </form>
      </div>
    </div>
  )
}

function Field({ label, value, onChange, placeholder, error, autoComplete }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-[#7C7C8A] uppercase tracking-wider mb-1.5">
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className={`w-full px-4 py-3 rounded-xl border text-[#E1E1E6] text-sm font-medium outline-none transition-colors focus:ring-2 focus:ring-brand-700 ${
          error ? 'border-red-800 bg-red-950' : 'border-[#29292E] bg-[#202024] focus:border-brand-500 focus:bg-[#29292E]'
        }`}
      />
      {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
    </div>
  )
}
