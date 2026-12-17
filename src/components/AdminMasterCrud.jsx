import { useState } from 'react'
import {
  AlertCircle,
  Check,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react'

export default function AdminMasterCrud({
  title,
  description,
  itemLabel,
  placeholder,
  items,
  usageCountByName,
  onCreate,
  onUpdate,
  onDelete,
}) {
  const [newName, setNewName] = useState('')
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')

  const [editingId, setEditingId] = useState(null)
  const [editingName, setEditingName] = useState('')
  const [savingEdit, setSavingEdit] = useState(false)

  const [confirmDeleteId, setConfirmDeleteId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  const hasFallbackOnly = items.some((item) => item.isFallback)

  const handleCreate = async (event) => {
    event.preventDefault()
    setError('')

    const trimmed = newName.trim()
    if (trimmed.length < 2) {
      setError(`Nama ${itemLabel} minimal 2 karakter.`)
      return
    }

    setCreating(true)
    try {
      await onCreate(trimmed)
      setNewName('')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `Gagal menambahkan ${itemLabel}.`,
      )
    } finally {
      setCreating(false)
    }
  }

  const startEdit = (item) => {
    setError('')
    setConfirmDeleteId(null)
    setEditingId(item.id)
    setEditingName(item.nama)
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditingName('')
  }

  const handleSaveEdit = async (id) => {
    setError('')
    const trimmed = editingName.trim()
    if (trimmed.length < 2) {
      setError(`Nama ${itemLabel} minimal 2 karakter.`)
      return
    }

    setSavingEdit(true)
    try {
      await onUpdate(id, trimmed)
      setEditingId(null)
      setEditingName('')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `Gagal memperbarui ${itemLabel}.`,
      )
    } finally {
      setSavingEdit(false)
    }
  }

  const handleDelete = async (item) => {
    setError('')
    setDeletingId(item.id)
    try {
      await onDelete(item)
      setConfirmDeleteId(null)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `Gagal menghapus ${itemLabel}.`,
      )
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="rounded-2xl border border-mint-light/70 bg-white p-5 sm:p-6">
      <div className="flex flex-col gap-1">
        <h2 className="font-display text-lg font-bold text-mint-deep">{title}</h2>
        <p className="text-sm text-slate-600">{description}</p>
      </div>

      {hasFallbackOnly && (
        <div
          role="status"
          className="mt-4 flex items-start gap-2.5 rounded-xl border border-sun bg-sun-light px-4 py-3 text-xs leading-relaxed text-mint-deep"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Menampilkan data bawaan karena tabel master belum dibuat di Supabase.
            Jalankan bagian <strong>5. Master Data</strong> pada{' '}
            <code>supabase/schema.sql</code> di Supabase SQL Editor untuk mengaktifkan
            simpan, edit, dan hapus permanen.
          </span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* Form Tambah Baru */}
      <form
        onSubmit={handleCreate}
        className="mt-5 flex flex-col gap-2.5 sm:flex-row"
      >
        <label htmlFor={`add-${itemLabel}`} className="sr-only">
          Tambah {itemLabel} baru
        </label>
        <input
          id={`add-${itemLabel}`}
          type="text"
          maxLength={100}
          disabled={creating}
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder={placeholder}
          className="min-h-11 flex-1 rounded-xl border border-mint-light/90 bg-surface px-3.5 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-mint-dark focus:bg-white focus:ring-2 focus:ring-mint-light/60 focus:outline-none disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={creating}
          className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-mint-dark px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-mint-deep disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark"
        >
          {creating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Menyimpan...</span>
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Tambah {itemLabel}</span>
            </>
          )}
        </button>
      </form>

      {/* Daftar Item */}
      <ul className="mt-5 divide-y divide-mint-light/50 rounded-xl border border-mint-light/70">
        {items.map((item) => {
          const isEditing = editingId === item.id
          const isConfirmingDelete = confirmDeleteId === item.id
          const isDeleting = deletingId === item.id
          const usedCount = usageCountByName[item.nama] || 0

          return (
            <li
              key={item.id}
              className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
            >
              {isEditing ? (
                <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
                  <label htmlFor={`edit-${item.id}`} className="sr-only">
                    Ubah nama {itemLabel}
                  </label>
                  <input
                    id={`edit-${item.id}`}
                    type="text"
                    maxLength={100}
                    disabled={savingEdit}
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        handleSaveEdit(item.id)
                      } else if (e.key === 'Escape') {
                        cancelEdit()
                      }
                    }}
                    className="min-h-10 flex-1 rounded-lg border border-mint-dark bg-white px-3 py-1.5 text-sm text-slate-900 focus:ring-2 focus:ring-mint-light/60 focus:outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={savingEdit}
                      onClick={() => handleSaveEdit(item.id)}
                      className="inline-flex min-h-10 cursor-pointer items-center gap-1 rounded-lg bg-mint-dark px-3 py-1.5 text-xs font-semibold text-white hover:bg-mint-deep disabled:opacity-60"
                    >
                      {savingEdit ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>Simpan</span>
                    </button>
                    <button
                      type="button"
                      disabled={savingEdit}
                      onClick={cancelEdit}
                      className="inline-flex min-h-10 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Batal</span>
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold text-slate-900">
                      {item.nama}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Dipakai pada {usedCount} riwayat PKL
                    </p>
                  </div>

                  {isConfirmingDelete ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-red-700">
                        Hapus permanen?
                      </span>
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => handleDelete(item)}
                        className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                      >
                        {isDeleting ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>Ya, Hapus</span>
                      </button>
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => setConfirmDeleteId(null)}
                        className="inline-flex min-h-9 cursor-pointer items-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Batal
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={item.isFallback}
                        onClick={() => startEdit(item)}
                        className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-mint-light bg-white px-3 py-1.5 text-xs font-semibold text-mint-deep transition-colors hover:bg-mint-soft disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        disabled={item.isFallback}
                        onClick={() => {
                          setEditingId(null)
                          setConfirmDeleteId(item.id)
                        }}
                        className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  )}
                </>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
