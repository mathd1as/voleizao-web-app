import { createContext, useContext, useState, useEffect } from 'react'
import {
  collection, doc, getDoc, setDoc, updateDoc, onSnapshot,
} from 'firebase/firestore'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { db, auth } from '../firebase'

const AppContext = createContext(null)

const USERS = 'users'
const GAMES = 'games'

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null)
  const [users, setUsers]             = useState([])
  const [games, setGames]             = useState([])
  const [loading, setLoading]         = useState(true)

  useEffect(() => {
    let unsubGames = () => {}
    let unsubUsers = () => {}

    const unsubAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      unsubGames()
      unsubUsers()

      if (firebaseUser) {
        const ref  = doc(db, USERS, firebaseUser.uid)
        const snap = await getDoc(ref)

        if (snap.exists()) {
          setCurrentUser({ id: snap.id, ...snap.data() })
        } else {
          const newUser = {
            phone:     firebaseUser.phoneNumber?.replace('+55', '') ?? '',
            name:      '',
            lastName:  '',
            photo:     null,
            createdAt: new Date().toISOString(),
          }
          await setDoc(ref, newUser)
          setCurrentUser({ id: firebaseUser.uid, ...newUser })
        }

        unsubGames = onSnapshot(collection(db, GAMES), snap => {
          setGames(snap.docs.map(d => ({ id: d.id, ...d.data() })))
        })
        unsubUsers = onSnapshot(collection(db, USERS), snap => {
          setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() })))
        })
      } else {
        setCurrentUser(null)
        setGames([])
        setUsers([])
      }

      setLoading(false)
    })

    return () => {
      unsubAuth()
      unsubGames()
      unsubUsers()
    }
  }, [])

  async function logout() {
    await signOut(auth)
  }

  async function updateProfile(updates) {
    await updateDoc(doc(db, USERS, currentUser.id), updates)
    setCurrentUser(prev => ({ ...prev, ...updates }))
  }

  function getWeekBounds(date) {
    const d = new Date(date)
    const day = d.getDay() // 0 = domingo
    const diffToMonday = (day === 0 ? -6 : 1 - day)
    const monday = new Date(d)
    monday.setDate(d.getDate() + diffToMonday)
    monday.setHours(0, 0, 0, 0)
    const sunday = new Date(monday)
    sunday.setDate(monday.getDate() + 6)
    sunday.setHours(23, 59, 59, 999)
    return { monday, sunday }
  }

  async function scheduleGame({ datetime, location, notes }) {
    const WEEKLY_LIMIT = 3
    const { monday, sunday } = getWeekBounds(datetime)

    const gamesThisWeek = games.filter(g => {
      const d = new Date(g.datetime)
      return d >= monday && d <= sunday
    })

    if (gamesThisWeek.length >= WEEKLY_LIMIT) {
      const fmt = d => d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
      throw new Error(`Limite de ${WEEKLY_LIMIT} jogos por semana atingido (${fmt(monday)} – ${fmt(sunday)}).`)
    }

    const id   = `g${Date.now()}`
    const game = {
      datetime,
      location,
      notes:         notes || '',
      scheduledBy:   currentUser.id,
      confirmations: [currentUser.id],
      status:        'upcoming',
      createdAt:     new Date().toISOString(),
    }
    await setDoc(doc(db, GAMES, id), game)
    return { id, ...game }
  }

  async function toggleConfirmation(gameId) {
    const game = games.find(g => g.id === gameId)
    if (!game) return
    const confirmed    = game.confirmations.includes(currentUser.id)
    const confirmations = confirmed
      ? game.confirmations.filter(id => id !== currentUser.id)
      : [...game.confirmations, currentUser.id]
    await updateDoc(doc(db, GAMES, gameId), { confirmations })
  }

  function getUserById(id) {
    return users.find(u => u.id === id)
  }

  const upcomingGames = games
    .filter(g => g.status === 'upcoming' && new Date(g.datetime) > new Date())
    .sort((a, b) => new Date(a.datetime) - new Date(b.datetime))

  const nextGame = upcomingGames[0] || null

  return (
    <AppContext.Provider value={{
      users, games, currentUser, loading,
      upcomingGames, nextGame,
      logout, updateProfile,
      scheduleGame, toggleConfirmation, getUserById,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be inside AppProvider')
  return ctx
}
