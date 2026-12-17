import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import {
  AlertCircle,
  Building2,
  ExternalLink,
  FolderSearch,
  GraduationCap,
  Layers,
  Loader2,
  LogOut,
  Plus,
  RefreshCw,
  School,
  Search,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import AdminMasterCrud from '../components/AdminMasterCrud'
import {
  deleteRiwayatPkl,
  FALLBACK_PHOTO_URL,
} from '../lib/supabase'

export default function AdminDashboardPage({
  adminUser,
  authReady,
  riwayatList,
  divisiList,
  jenjangList,
  loading,
  error,
  onRetry,
  onDeleted,
  onCreateDivisi,
  onUpdateDivisi,
  onDeleteDivisi,
  onCreateJenjang,
  onUpdateJenjang,
  onDeleteJenjang,
  onLogout,
}) {
  const [activeTab, setActiveTab] = useState('riwayat')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedDivisi, setSelectedDivisi] = useState('Semua')
  const [selectedTahun, setSelectedTahun] = useState('Semua')

  const [pendingDelete, setPendingDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  useEffect(() => {
    if (!pendingDelete) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !deleting) {
        setPendingDelete(null)
        setDeleteError('')
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [pendingDelete, deleting])

  const summary = useMemo(() => {
    const uniqueInstansi = new Set(
      riwayatList
        .map((item) => item.instansi?.trim().toLowerCase())
        .filter(Boolean),
    )
    const smkCount = riwayatList.filter((item) => item.jenjang === 'SMK/SMA').length
    const mhsCount = riwayatList.filter(
      (item) => item.jenjang === 'Mahasiswa',
    ).length

    return {
      total: riwayatList.length,
      instansi: uniqueInstansi.size,
      smkCount,
      mhsCount,
    }
  }, [riwayatList])

  const divisiUsage = useMemo(() => {
    return riwayatList.reduce((acc, item) => {
      if (item.divisi) acc[item.divisi] = (acc[item.divisi] || 0) + 1
      return acc
    }, {})
  }, [riwayatList])

  const jenjangUsage = useMemo(() => {
    return riwayatList.reduce((acc, item) => {
      if (item.jenjang) acc[item.jenjang] = (acc[item.jenjang] || 0) + 1
      return acc
    }, {})
  }, [riwayatList])

  const availableYears = useMemo(() => {
    const years = Array.from(
      new Set(riwayatList.map((item) => item.tahun).filter(Boolean)),
    )
    return years.sort((a, b) => Number(b) - Number(a))
  }, [riwayatList])

  const filteredList = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return riwayatList.filter((item) => {
      if (selectedDivisi !== 'Semua' && item.divisi !== selectedDivisi) {
        return false
      }
      if (selectedTahun !== 'Semua' && item.tahun !== selectedTahun) {
        return false
      }
      if (!query) return true

      const haystack = [
        item.nama,
        item.instansi,
        item.divisi,
        item.jenjang,
        item.periode_label,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return haystack.includes(query)
    })
  }, [riwayatList, searchQuery, selectedDivisi, selectedTahun])

  if (!authReady) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-mint-light/70 bg-white p-10 text-sm text-slate-600">
          <Loader2 className="h-5 w-5 animate-spin text-mint-dark" aria-hidden="true" />
          <span>Memeriksa sesi admin...</span>
        </div>
      </section>
    )
  }

  if (!adminUser) {
    return <Navigate to="/admin/login" replace />
  }

  const handleImageError = (event) => {
    if (event.currentTarget.src !== FALLBACK_PHOTO_URL) {
      event.currentTarget.src = FALLBACK_PHOTO_URL
    }
  }

  const handleConfirmDelete = async () => {
    if (!pendingDelete || deleting) return
    setDeleting(true)
    setDeleteError('')

    try {
      await deleteRiwayatPkl(pendingDelete)
      onDeleted?.(pendingDelete)
      setPendingDelete(null)
    } catch (err) {
      setDeleteError(
        err instanceof Error
          ? err.message
          : 'Gagal menghapus riwayat PKL. Silakan coba lagi.',
      )
    } finally {
      setDeleting(false)
    }
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Header Dashboard */}
      <div className="flex flex-col gap-4 rounded-2xl border border-mint-light/80 bg-mint-soft/80 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-mint-deep text-sun">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-mint-deep">
              Dashboard Admin BKD DIY
            </h1>
            <p className="mt-0.5 text-sm text-slate-600">
              Masuk sebagai{' '}
              <span className="font-semibold text-mint-deep">{adminUser.email}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/isi-riwayat"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-sun px-4 py-2 text-sm font-semibold text-mint-deep transition-colors hover:bg-sun-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah Riwayat</span>
          </Link>
          <Link
            to="/"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-mint-light bg-white px-4 py-2 text-sm font-semibold text-mint-deep transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            <span>Galeri Publik</span>
          </Link>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Keluar</span>
          </button>
        </div>
      </div>

      {/* Ringkasan Data */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-3.5 rounded-2xl border border-mint-light/70 bg-white p-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-mint-soft text-mint-dark">
            <Users className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold text-slate-500">Total Riwayat</p>
            <p className="font-display text-2xl font-extrabold text-mint-deep">
              {summary.total}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 rounded-2xl border border-mint-light/70 bg-white p-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-mint-soft text-mint-dark">
            <Building2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold text-slate-500">Instansi Mitra</p>
            <p className="font-display text-2xl font-extrabold text-mint-deep">
              {summary.instansi}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 rounded-2xl border border-mint-light/70 bg-white p-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sun-light text-mint-deep">
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold text-slate-500">
              SMK/SMA &amp; Mahasiswa
            </p>
            <p className="font-display text-lg font-extrabold text-mint-deep">
              {summary.smkCount} Siswa &middot; {summary.mhsCount} Mahasiswa
            </p>
          </div>
        </div>
      </div>

      {/* Tab Menu Manajemen Admin */}
      <div
        role="tablist"
        aria-label="Menu manajemen dashboard admin"
        className="no-scrollbar mt-6 flex items-center gap-2 overflow-x-auto border-b border-mint-light/70 pb-3"
      >
        {[
          { id: 'riwayat', label: 'Riwayat PKL', count: riwayatList.length, icon: Users },
          { id: 'divisi', label: 'Kelola Divisi', count: divisiList.length, icon: Layers },
          { id: 'sekolah', label: 'Kelola Sekolah / Jenjang', count: jenjangList.length, icon: School },
        ].map((tab) => {
          const Icon = tab.icon
          const selected = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark ${
                selected
                  ? 'bg-mint-dark text-white'
                  : 'border border-mint-light/70 bg-white text-slate-700 hover:bg-mint-soft hover:text-mint-deep'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{tab.label}</span>
              <span
                className={`rounded-md px-2 py-0.5 text-xs font-bold ${
                  selected
                    ? 'bg-white/20 text-white'
                    : 'bg-mint-soft text-mint-deep'
                }`}
              >
                {tab.count}
              </span>
            </button>
          )
        })}
      </div>

      {activeTab === 'divisi' ? (
        <div className="mt-6">
          <AdminMasterCrud
            title="Kelola Divisi BKD DIY"
            description="Tambah, ubah, atau hapus daftar divisi penempatan. Perubahan otomatis tampil pada filter galeri dan formulir pengisian riwayat."
            itemLabel="Divisi"
            placeholder="Contoh: Bidang Pengembangan Pegawai"
            items={divisiList}
            usageCountByName={divisiUsage}
            onCreate={onCreateDivisi}
            onUpdate={onUpdateDivisi}
            onDelete={onDeleteDivisi}
          />
        </div>
      ) : activeTab === 'sekolah' ? (
        <div className="mt-6">
          <AdminMasterCrud
            title="Kelola Kategori Sekolah / Jenjang"
            description="Tambah, ubah, atau hapus kategori sekolah/jenjang pendidikan (seperti SMK/SMA, Mahasiswa, Politeknik). Perubahan otomatis tampil di filter galeri dan formulir."
            itemLabel="Sekolah / Jenjang"
            placeholder="Contoh: SMK/SMA, Mahasiswa, Politeknik"
            items={jenjangList}
            usageCountByName={jenjangUsage}
            onCreate={onCreateJenjang}
            onUpdate={onUpdateJenjang}
            onDelete={onDeleteJenjang}
          />
        </div>
      ) : (
        <>
          {/* Toolbar Pencarian & Filter */}
          <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-mint-light/70 bg-white p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <label htmlFor="admin-search" className="sr-only">
            Cari riwayat peserta
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-mint-dark"
            aria-hidden="true"
          />
          <input
            id="admin-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama peserta, instansi, atau divisi..."
            className="min-h-11 w-full rounded-xl border border-mint-light/80 bg-surface py-2 pr-10 pl-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-mint-dark focus:bg-white focus:ring-2 focus:ring-mint-light/60 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Hapus pencarian"
              className="absolute top-1/2 right-2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-mint-soft hover:text-mint-deep"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="admin-filter-divisi" className="sr-only">
            Filter divisi
          </label>
          <select
            id="admin-filter-divisi"
            value={selectedDivisi}
            onChange={(e) => setSelectedDivisi(e.target.value)}
            className="min-h-11 min-w-0 flex-1 cursor-pointer rounded-xl border border-mint-light/80 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 focus:border-mint-dark focus:ring-2 focus:ring-mint-light/60 focus:outline-none sm:flex-none"
          >
            <option value="Semua">Semua Divisi</option>
            {divisiList.map((divisi) => (
              <option key={divisi.id} value={divisi.nama}>
                {divisi.nama}
              </option>
            ))}
          </select>

          <label htmlFor="admin-filter-tahun" className="sr-only">
            Filter tahun
          </label>
          <select
            id="admin-filter-tahun"
            value={selectedTahun}
            onChange={(e) => setSelectedTahun(e.target.value)}
            className="min-h-11 min-w-0 flex-1 cursor-pointer rounded-xl border border-mint-light/80 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 focus:border-mint-dark focus:ring-2 focus:ring-mint-light/60 focus:outline-none sm:flex-none"
          >
            <option value="Semua">Semua Tahun</option>
            {availableYears.map((tahun) => (
              <option key={tahun} value={tahun}>
                Tahun {tahun}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onRetry}
            aria-label="Muat ulang data riwayat"
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-mint-light/80 bg-white text-mint-deep transition-colors hover:bg-mint-soft focus-visible:outline-2 focus-visible:outline-mint-dark"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Konten Daftar Riwayat */}
      <div className="mt-6">
        {loading ? (
          <div className="rounded-2xl border border-mint-light/70 bg-white p-8 text-center text-sm text-slate-600">
            <Loader2
              className="mx-auto h-6 w-6 animate-spin text-mint-dark"
              aria-hidden="true"
            />
            <p className="mt-2">Memuat daftar riwayat PKL...</p>
          </div>
        ) : error ? (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-white p-8 text-center"
          >
            <AlertCircle
              className="mx-auto h-8 w-8 text-red-600"
              aria-hidden="true"
            />
            <p className="mt-3 text-sm font-semibold text-slate-900">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-mint-dark px-4 py-2 text-sm font-semibold text-white hover:bg-mint-deep"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Coba Lagi</span>
            </button>
          </div>
        ) : filteredList.length === 0 ? (
          <div className="rounded-2xl border border-mint-light/70 bg-white p-10 text-center">
            <FolderSearch
              className="mx-auto h-8 w-8 text-mint-dark"
              aria-hidden="true"
            />
            <p className="mt-3 font-display text-base font-bold text-slate-900">
              Tidak ada data riwayat yang cocok
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Ubah kata kunci pencarian atau pilih filter lain.
            </p>
          </div>
        ) : (
          <>
            {/* Tampilan Tabel Desktop */}
            <div className="hidden overflow-hidden rounded-2xl border border-mint-light/70 bg-white md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-mint-light/70 bg-surface text-xs font-semibold text-slate-500">
                    <th className="px-5 py-3.5">Peserta &amp; Instansi</th>
                    <th className="px-4 py-3.5">Divisi &amp; Jenjang</th>
                    <th className="px-4 py-3.5">Periode &amp; Durasi</th>
                    <th className="px-5 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-mint-light/50">
                  {filteredList.map((item) => (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-surface/70"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={item.foto_url || FALLBACK_PHOTO_URL}
                            alt={`Foto ${item.nama}`}
                            onError={handleImageError}
                            className="h-12 w-20 shrink-0 rounded-lg border border-mint-light/60 bg-mint-soft object-cover"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-display font-bold text-slate-900">
                              {item.nama}
                            </p>
                            <p className="truncate text-xs text-slate-600">
                              {item.instansi}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex rounded-lg bg-sun px-2.5 py-0.5 text-xs font-semibold text-mint-deep">
                          {item.divisi}
                        </span>
                        <p className="mt-1 text-xs font-medium text-slate-600">
                          {item.jenjang}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-slate-800">
                          {item.periode_label}
                        </p>
                        <p className="text-xs text-slate-500">
                          {item.durasi_label}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/riwayat/${item.id}`}
                            className="inline-flex min-h-10 items-center rounded-lg border border-mint-light bg-white px-3 py-1.5 text-xs font-semibold text-mint-deep transition-colors hover:bg-mint-soft"
                          >
                            Detail
                          </Link>
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteError('')
                              setPendingDelete(item)
                            }}
                            className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Hapus</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Tampilan Kartu Mobile */}
            <div className="space-y-3 md:hidden">
              {filteredList.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-mint-light/70 bg-white p-4"
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={item.foto_url || FALLBACK_PHOTO_URL}
                      alt={`Foto ${item.nama}`}
                      onError={handleImageError}
                      className="h-14 w-24 shrink-0 rounded-lg border border-mint-light/60 bg-mint-soft object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <h2 className="truncate font-display text-sm font-bold text-slate-900">
                        {item.nama}
                      </h2>
                      <p className="truncate text-xs text-slate-600">
                        {item.instansi}
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        <span className="rounded bg-sun px-2 py-0.5 text-[11px] font-semibold text-mint-deep">
                          {item.divisi}
                        </span>
                        <span className="rounded bg-mint-soft px-2 py-0.5 text-[11px] font-semibold text-mint-deep">
                          {item.jenjang}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-mint-light/50 pt-3 text-xs text-slate-600">
                    <span>
                      {item.periode_label} ({item.durasi_label})
                    </span>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/riwayat/${item.id}`}
                        className="inline-flex min-h-9 items-center rounded-lg border border-mint-light px-3 font-semibold text-mint-deep"
                      >
                        Detail
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteError('')
                          setPendingDelete(item)
                        }}
                        className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 font-semibold text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </div>
        </>
      )}

      {/* Modal Konfirmasi Hapus */}
      {pendingDelete && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="admin-delete-title"
          onClick={() => {
            if (!deleting) setPendingDelete(null)
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 animate-fade-in"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-red-200 bg-white p-6 shadow-xl animate-slide-up"
          >
            <h2
              id="admin-delete-title"
              className="font-display text-lg font-bold text-slate-900"
            >
              Hapus riwayat {pendingDelete.nama}?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Data riwayat PKL dari{' '}
              <span className="font-semibold text-slate-800">
                {pendingDelete.instansi}
              </span>{' '}
              beserta foto penarikannya akan dihapus permanen.
            </p>

            {deleteError && (
              <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                {deleteError}
              </p>
            )}

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setPendingDelete(null)}
                className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Menghapus...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    <span>Ya, Hapus Permanen</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
