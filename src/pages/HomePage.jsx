import { useApp } from '../context/AppContext'
import GameCard from '../components/GameCard'
import Avatar from '../components/Avatar'
import BottomNav from '../components/BottomNav'
import { useNavigate } from 'react-router-dom'

export default function HomePage() {
  const { currentUser, nextGame, upcomingGames } = useApp()
  const navigate = useNavigate()
  const firstName = currentUser?.name || 'Jogador'

  return (
    <div className="min-h-screen bg-[#09090A] pb-24">
      {/* Header */}
      <div className="bg-gradient-to-br from-brand-500 to-brand-700 px-5 pt-12 pb-16">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white/70 text-sm">Olá,</p>
            <h1 className="text-white text-2xl font-extrabold">{firstName} 🏐</h1>
          </div>
          <button onClick={() => navigate('/profile')}>
            <Avatar user={currentUser} size="md" className="border-2 border-white/40" />
          </button>
        </div>
      </div>

      <div className="px-5 -mt-8 space-y-5">
        {/* Next game */}
        {nextGame ? (
          <section>
            <p className="text-xs font-semibold text-[#7C7C8A] uppercase tracking-wider mb-3">
              Próximo jogo
            </p>
            <GameCard game={nextGame} showConfirm={true} />
          </section>
        ) : (
          <div className="bg-[#121214] rounded-2xl border border-dashed border-[#29292E] p-8 text-center">
            <div className="text-5xl mb-3">📅</div>
            <p className="text-[#E1E1E6] font-semibold">Nenhum jogo agendado</p>
            <p className="text-[#7C7C8A] text-sm mt-1">Que tal marcar um?</p>
            <button
              onClick={() => navigate('/schedule')}
              className="mt-4 bg-brand-500 text-white px-6 py-2.5 rounded-xl font-semibold text-sm active:scale-95 transition-transform shadow-md shadow-brand-900"
            >
              Agendar jogo
            </button>
          </div>
        )}

        {/* More upcoming games */}
        {upcomingGames.length > 1 && (
          <section>
            <p className="text-xs font-semibold text-[#7C7C8A] uppercase tracking-wider mb-3">
              Outros jogos
            </p>
            <div className="space-y-3">
              {upcomingGames.slice(1).map(game => (
                <GameCard key={game.id} game={game} showConfirm={true} />
              ))}
            </div>
          </section>
        )}
      </div>

      <BottomNav />
    </div>
  )
}
