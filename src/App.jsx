import { useCallback, useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Footer from './components/Footer'
import Navbar from './components/Navbar'
import Toast from './components/Toast'
import {
  fetchRiwayatPkl,
  getAdminUser,
  isSupabaseConfigured,
  signOutAdmin,
  subscribeAuthChanges,
} from './lib/supabase'
import AdminDashboardPage from './pages/AdminDashboardPage'
import AdminLoginPage from './pages/AdminLoginPage'
import CreateRiwayatPage from './pages/CreateRiwayatPage'
import DetailRiwayatPage from './pages/DetailRiwayatPage'
import HomePage from './pages/HomePage'

const MISSING_ENV_MESSAGE =
  'Variabel lingkungan Supabase belum dikonfigurasi. Pastikan VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY tersedia pada file .env.'

function App() {
  const [riwayatList, setRiwayatList] = useState([])
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [error, setError] = useState(
    isSupabaseConfigured ? '' : MISSING_ENV_MESSAGE,
  )
  const [adminUser, setAdminUser] = useState(null)
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured)
  const [toastMessage, setToastMessage] = useState('')

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined

    let cancelled = false

    async function fetchInitialData() {
      try {
        const [data, currentUser] = await Promise.all([
          fetchRiwayatPkl(),
          getAdminUser(),
        ])
        if (!cancelled) {
          setRiwayatList(data)
          setAdminUser(currentUser)
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Terjadi kendala saat mengambil data dari Supabase.',
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
          setAuthReady(true)
        }
      }
    }

    fetchInitialData()
    const unsubscribe = subscribeAuthChanges((user) => {
      if (!cancelled) {
        setAdminUser(user)
        setAuthReady(true)
      }
    })

    return () => {
      cancelled = true
      unsubscribe()
    }
  }, [])

  const loadRiwayat = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setError(MISSING_ENV_MESSAGE)
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')

    try {
      const data = await fetchRiwayatPkl()
      setRiwayatList(data)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Terjadi kendala saat mengambil data dari Supabase.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  const handleCreated = useCallback((newRecord) => {
    setRiwayatList((prev) => [newRecord, ...prev])
    setToastMessage(`Riwayat PKL ${newRecord.nama} berhasil ditambahkan!`)
  }, [])

  const handleDeleted = useCallback((deletedItem) => {
    setRiwayatList((prev) => prev.filter((item) => item.id !== deletedItem.id))
    setToastMessage(`Riwayat PKL ${deletedItem.nama} berhasil dihapus.`)
  }, [])

  const handleAdminLogin = useCallback((user) => {
    setAdminUser(user)
    setToastMessage('Berhasil masuk ke Dashboard Admin BKD DIY.')
  }, [])

  const handleAdminLogout = useCallback(async () => {
    try {
      await signOutAdmin()
      setAdminUser(null)
      setToastMessage('Berhasil keluar dari mode Admin.')
    } catch (err) {
      setToastMessage(
        err instanceof Error ? err.message : 'Gagal keluar dari mode Admin.',
      )
    }
  }, [])

  const handleCloseToast = useCallback(() => {
    setToastMessage('')
  }, [])

  return (
    <div className="flex min-h-screen flex-col bg-surface text-slate-800">
      <Navbar adminUser={adminUser} onLogout={handleAdminLogout} />

      <main className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                riwayatList={riwayatList}
                loading={loading}
                error={error}
                onRetry={loadRiwayat}
              />
            }
          />
          <Route
            path="/isi-riwayat"
            element={<CreateRiwayatPage onCreated={handleCreated} />}
          />
          <Route
            path="/riwayat/:id"
            element={
              <DetailRiwayatPage
                riwayatList={riwayatList}
                listLoading={loading}
                isAdmin={Boolean(adminUser)}
                onDeleted={handleDeleted}
              />
            }
          />
          <Route
            path="/admin"
            element={
              <AdminDashboardPage
                adminUser={adminUser}
                authReady={authReady}
                riwayatList={riwayatList}
                loading={loading}
                error={error}
                onRetry={loadRiwayat}
                onDeleted={handleDeleted}
                onLogout={handleAdminLogout}
              />
            }
          />
          <Route
            path="/admin/login"
            element={
              <AdminLoginPage
                adminUser={adminUser}
                onLoginSuccess={handleAdminLogin}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer adminUser={adminUser} />

      <Toast message={toastMessage} onClose={handleCloseToast} />
    </div>
  )
}

export default App
