import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppProvider, useApp } from './context/AppContext'
import LoginPage        from './pages/LoginPage'
import ProfileSetupPage from './pages/ProfileSetupPage'
import HomePage         from './pages/HomePage'
import SchedulePage     from './pages/SchedulePage'
import ProfilePage      from './pages/ProfilePage'

function ProtectedRoute({ children }) {
  const { currentUser, loading } = useApp()
  if (loading) return <LoadingScreen />
  if (!currentUser) return <Navigate to="/" replace />
  return children
}

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-[#09090A] flex flex-col items-center justify-center gap-3">
      <div className="text-5xl animate-bounce">🏐</div>
      <p className="text-[#7C7C8A] text-sm font-medium">Carregando...</p>
    </div>
  )
}

function AppRoutes() {
  return (
    <div className="max-w-md mx-auto min-h-screen bg-[#09090A]">
      <Routes>
        <Route path="/"         element={<LoginPage />} />
        <Route path="/setup"    element={<ProtectedRoute><ProfileSetupPage /></ProtectedRoute>} />
        <Route path="/home"     element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
        <Route path="/schedule" element={<ProtectedRoute><SchedulePage /></ProtectedRoute>} />
        <Route path="/profile"  element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="*"         element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppRoutes />
      </AppProvider>
    </BrowserRouter>
  )
}
