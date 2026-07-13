import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { RecaptchaVerifier, signInWithPhoneNumber, initializeRecaptchaConfig } from 'firebase/auth'
import { auth } from '../firebase'
import { useApp } from '../context/AppContext'

function formatPhone(value) {
  const digits = value.replace(/\D/g, '').slice(0, 11)
  if (digits.length <= 2) return digits
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}

export default function LoginPage() {
  const [phone,              setPhone]              = useState('')
  const [otp,                setOtp]                = useState('')
  const [step,               setStep]               = useState('phone') // 'phone' | 'otp'
  const [error,              setError]              = useState('')
  const [loading,            setLoading]            = useState(false)
  const [confirmationResult, setConfirmationResult] = useState(null)

  const recaptchaRef = useRef(null)
  const { currentUser }  = useApp()
  const navigate         = useNavigate()

  useEffect(() => {
    if (currentUser) {
      navigate(currentUser.name ? '/home' : '/setup', { replace: true })
    }
  }, [currentUser])

  async function handleSendOtp(e) {
    e.preventDefault()
    const digits = phone.replace(/\D/g, '')
    if (digits.length < 10) {
      setError('Digite um número válido com DDD')
      return
    }
    setLoading(true)
    setError('')
    try {
      recaptchaRef.current?.clear()
      await initializeRecaptchaConfig(auth)
      recaptchaRef.current = new RecaptchaVerifier(auth, 'recaptcha-container', { size: 'invisible' })
      const result = await signInWithPhoneNumber(auth, `+55${digits}`, recaptchaRef.current)
      setConfirmationResult(result)
      setStep('otp')
    } catch (err) {
      recaptchaRef.current?.clear()
      recaptchaRef.current = null
      const code = err?.code
      if (code === 'auth/too-many-requests') {
        setError('Muitas tentativas. Aguarde e tente novamente.')
      } else if (code === 'auth/invalid-phone-number') {
        setError('Número de telefone inválido.')
      } else {
        setError(`Erro ao enviar SMS: ${err?.code || err?.message}`)
      }
    }
    setLoading(false)
  }

  async function handleVerifyOtp(e) {
    e.preventDefault()
    if (otp.length < 6) {
      setError('Digite o código de 6 dígitos')
      return
    }
    setLoading(true)
    setError('')
    try {
      await confirmationResult.confirm(otp)
      // navigation happens via useEffect watching currentUser
    } catch (err) {
      const code = err?.code
      if (code === 'auth/code-expired') {
        setError('Código expirado. Solicite um novo.')
        setStep('phone')
        setOtp('')
      } else {
        setError('Código incorreto. Tente novamente.')
      }
      setLoading(false)
    }
  }

  function handleResend() {
    setStep('phone')
    setOtp('')
    setError('')
    setConfirmationResult(null)
  }

  return (
    <div className="min-h-screen bg-[#09090A] flex flex-col">
      <div id="recaptcha-container" />

      {/* Hero */}
      <div className="bg-gradient-to-br from-brand-500 to-brand-700 flex-none px-8 pt-20 pb-16 text-center">
        <div className="text-6xl mb-3">🏐</div>
        <h1 className="text-white text-3xl font-extrabold tracking-tight">Voleizão</h1>
        <p className="text-white/70 text-sm mt-1">Seu grupo, seus jogos</p>
      </div>

      {/* Card */}
      <div className="flex-1 px-6 -mt-6">
        <div className="bg-[#121214] rounded-3xl border border-[#29292E] p-6 space-y-5">

          {step === 'phone' ? (
            <>
              <div>
                <h2 className="text-xl font-bold text-[#E1E1E6]">Entrar</h2>
                <p className="text-[#7C7C8A] text-sm mt-0.5">Digite seu número para receber o código</p>
              </div>

              <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#7C7C8A] uppercase tracking-wider mb-1.5">
                    Celular
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7C7C8A]">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                    </span>
                    <input
                      type="tel"
                      inputMode="numeric"
                      placeholder="(11) 99999-9999"
                      value={phone}
                      onChange={e => { setPhone(formatPhone(e.target.value)); setError('') }}
                      disabled={loading}
                      className={`w-full pl-11 pr-4 py-3.5 rounded-xl border text-[#E1E1E6] text-base font-medium transition-colors outline-none focus:ring-2 focus:ring-brand-700 ${
                        error ? 'border-red-800 bg-red-950' : 'border-[#29292E] bg-[#202024] focus:border-brand-500 focus:bg-[#29292E]'
                      }`}
                    />
                  </div>
                  {error && <p className="text-red-500 text-xs mt-1.5">{error}</p>}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-brand-500 text-white py-3.5 rounded-xl font-bold text-base shadow-md shadow-brand-900 active:scale-95 transition-transform disabled:opacity-60 disabled:scale-100"
                >
                  {loading ? 'Enviando...' : 'Enviar código'}
                </button>
              </form>

              <p className="text-center text-xs text-[#7C7C8A]">
                Número novo? Vamos criar seu perfil em segundos.
              </p>
            </>
          ) : (
            <>
              <div>
                <h2 className="text-xl font-bold text-[#E1E1E6]">Verificar código</h2>
                <p className="text-[#7C7C8A] text-sm mt-0.5">
                  Enviamos um SMS para <span className="font-semibold text-[#C4C4CC]">{phone}</span>
                </p>
              </div>

              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#7C7C8A] uppercase tracking-wider mb-1.5">
                    Código de 6 dígitos
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="------"
                    value={otp}
                    onChange={e => { setOtp(e.target.value.replace(/\D/g, '').slice(0, 6)); setError('') }}
                    disabled={loading}
                    autoFocus
                    className={`w-full px-4 py-3.5 rounded-xl border text-[#E1E1E6] text-center text-xl font-bold tracking-widest transition-colors outline-none focus:ring-2 focus:ring-brand-700 ${
                      error ? 'border-red-800 bg-red-950' : 'border-[#29292E] bg-[#202024] focus:border-brand-500 focus:bg-[#29292E]'
                    }`}
                  />
                  {error && <p className="text-red-500 text-xs mt-1.5">{error}</p>}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-brand-500 text-white py-3.5 rounded-xl font-bold text-base shadow-md shadow-brand-900 active:scale-95 transition-transform disabled:opacity-60 disabled:scale-100"
                >
                  {loading ? 'Verificando...' : 'Verificar'}
                </button>
              </form>

              <button
                type="button"
                onClick={handleResend}
                className="w-full text-center text-sm text-brand-500 font-medium py-1"
              >
                Não recebi o código — tentar novamente
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
