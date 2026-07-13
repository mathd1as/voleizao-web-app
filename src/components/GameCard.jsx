import { useApp } from '../context/AppContext'
import Avatar from './Avatar'
import { DAYS_PT } from '../data/mockData'

function formatDate(isoString) {
  const d = new Date(isoString)
  const day = DAYS_PT[d.getDay()]
  const date = d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
  const time = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  return { day, date, time }
}

export default function GameCard({ game, showConfirm = true }) {
  const { currentUser, toggleConfirmation, getUserById } = useApp()
  const { day, date, time } = formatDate(game.datetime)
  const isConfirmed = game.confirmations.includes(currentUser?.id)
  const confirmedUsers = game.confirmations.map(id => getUserById(id)).filter(Boolean)

  return (
    <div className="bg-[#121214] rounded-2xl border border-[#29292E] overflow-hidden">
      {/* Header stripe */}
      <div className="bg-gradient-to-r from-brand-500 to-brand-600 px-5 py-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white/70 text-xs font-medium uppercase tracking-wider">{day}</p>
            <p className="text-white text-2xl font-bold">{date}</p>
          </div>
          <div className="text-right">
            <p className="text-white/70 text-xs font-medium uppercase tracking-wider">Horário</p>
            <p className="text-white text-2xl font-bold">{time}</p>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="px-5 py-4 space-y-4">
        {/* Location */}
        <div className="flex items-start gap-3">
          <span className="text-brand-400 mt-0.5 flex-shrink-0">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </span>
          <span className="text-[#E1E1E6] text-sm font-medium leading-snug">{game.location}</span>
        </div>

        {/* Notes */}
        {game.notes && (
          <div className="flex items-start gap-3">
            <span className="text-[#7C7C8A] mt-0.5 flex-shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
              </svg>
            </span>
            <span className="text-[#7C7C8A] text-sm">{game.notes}</span>
          </div>
        )}

        {/* Confirmed players */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-semibold text-[#7C7C8A] uppercase tracking-wider">
              Confirmados
            </p>
            <span className="text-sm font-bold text-brand-400">{confirmedUsers.length}</span>
          </div>
          {confirmedUsers.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {confirmedUsers.map(u => (
                <div key={u.id} className="flex items-center gap-1.5 bg-[#202024] rounded-full px-2 py-1">
                  <Avatar user={u} size="xs" />
                  <span className="text-xs text-[#C4C4CC] font-medium">
                    {u.name ? u.name.split(' ')[0] : u.phone}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#7C7C8A] italic">Ninguém confirmou ainda</p>
          )}
        </div>

        {/* Confirm button */}
        {showConfirm && currentUser && (
          <button
            onClick={() => toggleConfirmation(game.id)}
            className={`w-full py-3 rounded-xl font-semibold text-sm transition-all active:scale-95 ${
              isConfirmed
                ? 'bg-[#041f14] text-[#29E0A9] border-2 border-[#0d4a2e]'
                : 'bg-brand-500 text-white shadow-md shadow-brand-900'
            }`}
          >
            {isConfirmed ? '✓ Você está confirmado' : 'Confirmar presença'}
          </button>
        )}
      </div>
    </div>
  )
}
