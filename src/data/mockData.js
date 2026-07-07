export const DAYS_PT = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']
export const DAYS_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

export const INITIAL_USERS = [
  {
    id: 'u1',
    phone: '11987654321',
    name: 'Rodrigo',
    lastName: 'Lima',
    photo: null,
    createdAt: '2026-01-10',
  },
  {
    id: 'u2',
    phone: '11976543210',
    name: 'Fernanda',
    lastName: 'Costa',
    photo: null,
    createdAt: '2026-01-12',
  },
  {
    id: 'u3',
    phone: '11965432109',
    name: 'Bruno',
    lastName: 'Alves',
    photo: null,
    createdAt: '2026-01-15',
  },
  {
    id: 'u4',
    phone: '11954321098',
    name: 'Camila',
    lastName: 'Souza',
    photo: null,
    createdAt: '2026-02-01',
  },
]

// Next Thursday 20:00
const nextThursday = (() => {
  const d = new Date()
  const day = d.getDay()
  const diff = (4 - day + 7) % 7 || 7
  d.setDate(d.getDate() + diff)
  d.setHours(20, 0, 0, 0)
  return d.toISOString()
})()

export const INITIAL_GAMES = [
  {
    id: 'g1',
    datetime: nextThursday,
    location: 'Quadra do Parque Ibirapuera',
    notes: 'Trazer coletes',
    scheduledBy: 'u1',
    confirmations: ['u1', 'u2', 'u3'],
    status: 'upcoming',
    createdAt: new Date().toISOString(),
  },
]
