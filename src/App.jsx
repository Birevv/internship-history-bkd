import { useCallback, useEffect, useMemo, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Footer from './components/Footer'
import Navbar from './components/Navbar'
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
  getAdminUser,
  isSupabaseConfigured,
  JENJANG_OPTIONS,
  signOutAdmin,
  subscribeAuthChanges,
  updateDivisi,
  updateJenjang,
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
  const [adminUser, setAdminUser] = useState(null)
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured)
  const [toastMessage, setToastMessage] = useState('')

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined

    let cancelled = false

    async function fetchInitialData() {
      try {
        const [data, divisiData, jenjangData, currentUser] = await Promise.all([
          fetchRiwayatPkl(),
          fetchDivisiList(),
          fetchJenjangList(),
          getAdminUser(),
        ])
        if (!cancelled) {
          setRiwayatList(data)
          setDivisiList(divisiData)
          setJenjangList(jenjangData)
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

  const handleUpdateDivisi = useCallback(async (id, nama) => {
    const updated = await updateDivisi(id, nama)
    setDivisiList((prev) =>
      prev.map((item) => (item.id === id ? updated : item)),
    )
    setToastMessage(`Divisi diperbarui menjadi "${updated.nama}".`)
  }, [])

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

  const handleUpdateJenjang = useCallback(async (id, nama) => {
    const updated = await updateJenjang(id, nama)
    setJenjangList((prev) =>
      prev.map((item) => (item.id === id ? updated : item)),
    )
    setToastMessage(`Kategori sekolah diperbarui menjadi "${updated.nama}".`)
  }, [])

  const handleDeleteJenjang = useCallback(async (item) => {
    await deleteJenjang(item.id)
    setJenjangList((prev) => prev.filter((entry) => entry.id !== item.id))
    setToastMessage(`Kategori sekolah "${item.nama}" berhasil dihapus.`)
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
                divisiOptions={divisiOptions}
                jenjangOptions={jenjangOptions}
                loading={loading}
                error={error}
                onRetry={loadRiwayat}
              />
            }
          />
          <Route
            path="/isi-riwayat"
            element={
              <CreateRiwayatPage
                divisiOptions={divisiOptions}
                jenjangOptions={jenjangOptions}
                onCreated={handleCreated}
              />
            }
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
