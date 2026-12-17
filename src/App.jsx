import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, MotionConfig } from 'motion/react'
import Footer from './components/Footer'
import Navbar from './components/Navbar'
import PageTransition from './components/PageTransition'
import Toast from './components/Toast'
import {
  createDivisi,
  createJenjang,
  deleteDivisi,
  deleteJenjang,
  DIVISI_OPTIONS,
  fetchDivisiList,
  fetchJenjangList,
  fetchRiwayatPkl,
  getCurrentUser,
  getUserDisplayName,
  isAdminUser,
  isSupabaseConfigured,
  JENJANG_OPTIONS,
  signOutUser,
  subscribeAuthChanges,
  updateDivisi,
  updateJenjang,
} from './lib/supabase'
import HomePage from './pages/HomePage'

const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'))
const AdminLoginPage = lazy(() => import('./pages/AdminLoginPage'))
const BukuRiwayatPage = lazy(() => import('./pages/BukuRiwayatPage'))
const CreateRiwayatPage = lazy(() => import('./pages/CreateRiwayatPage'))
const DetailRiwayatPage = lazy(() => import('./pages/DetailRiwayatPage'))
const LoginPage = lazy(() => import('./pages/LoginPage'))
const WelcomeIntro = lazy(() => import('./components/WelcomeIntro'))

function RouteFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto flex min-h-[45vh] max-w-6xl items-center justify-center px-4 text-sm font-medium text-slate-500"
    >
      Memuat halaman...
    </div>
  )
}

const MISSING_ENV_MESSAGE =
  'Variabel lingkungan Supabase belum dikonfigurasi. Pastikan VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY tersedia pada file .env.'

const WELCOME_INTRO_STORAGE_KEY = 'bkd_diy_welcome_intro_seen'

function shouldShowWelcomeIntroInitially() {
  if (typeof window === 'undefined') return false
  if (window.location.pathname !== '/') return false
  try {
    return window.localStorage.getItem(WELCOME_INTRO_STORAGE_KEY) !== 'true'
  } catch {
    return false
  }
}

function App() {
  const location = useLocation()
  const [showWelcomeIntro, setShowWelcomeIntro] = useState(
    shouldShowWelcomeIntroInitially,
  )
  const [riwayatList, setRiwayatList] = useState([])
  const [divisiList, setDivisiList] = useState(() =>
    DIVISI_OPTIONS.map((nama) => ({ id: `default-${nama}`, nama, isFallback: true })),
  )
  const [jenjangList, setJenjangList] = useState(() =>
    JENJANG_OPTIONS.map((nama) => ({ id: `default-${nama}`, nama, isFallback: true })),
  )
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [error, setError] = useState(
    isSupabaseConfigured ? '' : MISSING_ENV_MESSAGE,
  )
  const [currentUser, setCurrentUser] = useState(null)
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured)
  const [toastMessage, setToastMessage] = useState('')

  const adminUser = useMemo(
    () => (isAdminUser(currentUser) ? currentUser : null),
    [currentUser],
  )

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined

    let cancelled = false

    async function fetchInitialData() {
      try {
        const [data, divisiData, jenjangData, sessionUser] = await Promise.all([
          fetchRiwayatPkl(),
          fetchDivisiList(),
          fetchJenjangList(),
          getCurrentUser(),
        ])
        if (!cancelled) {
          setRiwayatList(data)
          setDivisiList(divisiData)
          setJenjangList(jenjangData)
          setCurrentUser(sessionUser)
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
        setCurrentUser(user)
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
      const [data, divisiData, jenjangData] = await Promise.all([
        fetchRiwayatPkl(),
        fetchDivisiList(),
        fetchJenjangList(),
      ])
      setRiwayatList(data)
      setDivisiList(divisiData)
      setJenjangList(jenjangData)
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

  const divisiOptions = useMemo(
    () => divisiList.map((item) => item.nama),
    [divisiList],
  )
  const jenjangOptions = useMemo(
    () => jenjangList.map((item) => item.nama),
    [jenjangList],
  )

  const handleCreated = useCallback((newRecord) => {
    setRiwayatList((prev) => [newRecord, ...prev])
    setToastMessage(`Riwayat PKL ${newRecord.nama} berhasil ditambahkan!`)
  }, [])

  const handleDeleted = useCallback((deletedItem) => {
    setRiwayatList((prev) => prev.filter((item) => item.id !== deletedItem.id))
    setToastMessage(`Riwayat PKL ${deletedItem.nama} berhasil dihapus.`)
  }, [])

  const handleCreateDivisi = useCallback(async (nama) => {
    const created = await createDivisi(nama)
    setDivisiList((prev) => [
      ...prev.filter((item) => !item.isFallback),
      created,
    ])
    setToastMessage(`Divisi "${created.nama}" berhasil ditambahkan.`)
  }, [])

  const handleUpdateDivisi = useCallback(
    async (id, nama) => {
      const previousNama =
        divisiList.find((item) => item.id === id)?.nama ?? ''
      const updated = await updateDivisi(id, nama, previousNama)
      setDivisiList((prev) =>
        prev.map((item) => (item.id === id ? updated : item)),
      )
      if (previousNama !== updated.nama) {
        setRiwayatList((prev) =>
          prev.map((entry) =>
            entry.divisi_id === id ||
            (previousNama && entry.divisi === previousNama)
              ? { ...entry, divisi: updated.nama, divisi_id: id }
              : entry,
          ),
        )
      }
      setToastMessage(`Divisi diperbarui menjadi "${updated.nama}".`)
    },
    [divisiList],
  )

  const handleDeleteDivisi = useCallback(async (item) => {
    await deleteDivisi(item.id)
    setDivisiList((prev) => prev.filter((entry) => entry.id !== item.id))
    setToastMessage(`Divisi "${item.nama}" berhasil dihapus.`)
  }, [])

  const handleCreateJenjang = useCallback(async (nama) => {
    const created = await createJenjang(nama)
    setJenjangList((prev) => [
      ...prev.filter((item) => !item.isFallback),
      created,
    ])
    setToastMessage(`Kategori sekolah "${created.nama}" berhasil ditambahkan.`)
  }, [])

  const handleUpdateJenjang = useCallback(
    async (id, nama) => {
      const previousNama =
        jenjangList.find((item) => item.id === id)?.nama ?? ''
      const updated = await updateJenjang(id, nama, previousNama)
      setJenjangList((prev) =>
        prev.map((item) => (item.id === id ? updated : item)),
      )
      if (previousNama !== updated.nama) {
        setRiwayatList((prev) =>
          prev.map((entry) =>
            entry.jenjang_id === id ||
            (previousNama && entry.jenjang === previousNama)
              ? { ...entry, jenjang: updated.nama, jenjang_id: id }
              : entry,
          ),
        )
      }
      setToastMessage(`Kategori sekolah diperbarui menjadi "${updated.nama}".`)
    },
    [jenjangList],
  )

  const handleDeleteJenjang = useCallback(async (item) => {
    await deleteJenjang(item.id)
    setJenjangList((prev) => prev.filter((entry) => entry.id !== item.id))
    setToastMessage(`Kategori sekolah "${item.nama}" berhasil dihapus.`)
  }, [])

  const handleUserAuthSuccess = useCallback((user, action) => {
    setCurrentUser(user)
    const name = getUserDisplayName(user)
    if (action === 'register') {
      setToastMessage(`Akun ${name} berhasil dibuat. Selamat datang!`)
    } else {
      setToastMessage(`Selamat datang, ${name}!`)
    }
  }, [])

  const handleAdminLogin = useCallback((user) => {
    setCurrentUser(user)
    setToastMessage('Berhasil masuk ke Dashboard Admin BKD DIY.')
  }, [])

  const handleLogout = useCallback(async () => {
    try {
      await signOutUser()
      setCurrentUser(null)
      setToastMessage('Anda telah keluar dari akun.')
    } catch (err) {
      setToastMessage(
        err instanceof Error ? err.message : 'Gagal keluar dari akun.',
      )
    }
  }, [])

  const handleCloseToast = useCallback(() => {
    setToastMessage('')
  }, [])

  const handleCompleteIntro = useCallback(() => {
    setShowWelcomeIntro(false)
    try {
      window.localStorage.setItem(WELCOME_INTRO_STORAGE_KEY, 'true')
    } catch {
      // Abaikan jika browser membatasi akses localStorage
    }
  }, [])

  const handleReplayIntro = useCallback(() => {
    setShowWelcomeIntro(true)
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-surface text-slate-800">
        <Navbar
          currentUser={currentUser}
          adminUser={adminUser}
          onLogout={handleLogout}
        />

        <main className="flex-1">
          <Suspense fallback={<RouteFallback />}>
            <AnimatePresence mode="wait">
              <Routes location={location} key={location.pathname}>
              <Route
                path="/"
                element={
                  <PageTransition>
                    <HomePage
                      riwayatList={riwayatList}
                      divisiOptions={divisiOptions}
                      jenjangOptions={jenjangOptions}
                      loading={loading}
                      error={error}
                      isAuthenticated={Boolean(currentUser)}
                      onRetry={loadRiwayat}
                    />
                  </PageTransition>
                }
              />
              <Route
                path="/buku-riwayat"
                element={
                  <PageTransition>
                    <BukuRiwayatPage
                      riwayatList={riwayatList}
                      loading={loading}
                      error={error}
                      onRetry={loadRiwayat}
                    />
                  </PageTransition>
                }
              />
              <Route
                path="/login"
                element={
                  <PageTransition>
                    <LoginPage
                      currentUser={currentUser}
                      authReady={authReady}
                      onAuthSuccess={handleUserAuthSuccess}
                    />
                  </PageTransition>
                }
              />
              <Route
                path="/isi-riwayat"
                element={
                  <PageTransition>
                    <CreateRiwayatPage
                      key={currentUser?.id || 'guest'}
                      currentUser={currentUser}
                      authReady={authReady}
                      divisiList={divisiList}
                      jenjangList={jenjangList}
                      divisiOptions={divisiOptions}
                      jenjangOptions={jenjangOptions}
                      onCreated={handleCreated}
                    />
                  </PageTransition>
                }
              />
              <Route
                path="/riwayat/:id"
                element={
                  <PageTransition>
                    <DetailRiwayatPage
                      riwayatList={riwayatList}
                      listLoading={loading}
                      isAdmin={Boolean(adminUser)}
                      onDeleted={handleDeleted}
                    />
                  </PageTransition>
                }
              />
              <Route
                path="/admin"
                element={
                  <PageTransition>
                    <AdminDashboardPage
                      adminUser={adminUser}
                      authReady={authReady}
                      riwayatList={riwayatList}
                      divisiList={divisiList}
                      jenjangList={jenjangList}
                      loading={loading}
                      error={error}
                      onRetry={loadRiwayat}
                      onDeleted={handleDeleted}
                      onCreateDivisi={handleCreateDivisi}
                      onUpdateDivisi={handleUpdateDivisi}
                      onDeleteDivisi={handleDeleteDivisi}
                      onCreateJenjang={handleCreateJenjang}
                      onUpdateJenjang={handleUpdateJenjang}
                      onDeleteJenjang={handleDeleteJenjang}
                      onLogout={handleLogout}
                    />
                  </PageTransition>
                }
              />
              <Route
                path="/admin/login"
                element={
                  <PageTransition>
                    <AdminLoginPage
                      adminUser={adminUser}
                      onLoginSuccess={handleAdminLogin}
                    />
                  </PageTransition>
                }
              />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </AnimatePresence>
          </Suspense>
        </main>

        <Footer adminUser={adminUser} onReplayIntro={handleReplayIntro} />

        <Toast message={toastMessage} onClose={handleCloseToast} />

        <Suspense fallback={null}>
          <AnimatePresence>
            {showWelcomeIntro && (
              <WelcomeIntro onComplete={handleCompleteIntro} />
            )}
          </AnimatePresence>
        </Suspense>
      </div>
    </MotionConfig>
  )
}

export default App
