import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

export const RIWAYAT_TABLE = 'riwayat_pkl'
export const DIVISI_TABLE = 'divisi'
export const JENJANG_TABLE = 'jenjang'
export const STORAGE_BUCKET = 'foto-penarikan'
export const MAX_PHOTO_SIZE_BYTES = 2 * 1024 * 1024 // 2 MB
export const ALLOWED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export const DIVISI_OPTIONS = [
  'IT/Pranata Komputer',
  'Kepegawaian',
  'Umum',
  'Keuangan',
]

export const JENJANG_OPTIONS = ['SMK/SMA', 'Mahasiswa']

export const FALLBACK_PHOTO_URL =
  'data:image/svg+xml;charset=UTF-8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="1200" height="675">
      <defs>
        <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#EBF5F0"/>
          <stop offset="100%" stop-color="#A7D7C5"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="675" fill="url(#g)"/>
      <circle cx="600" cy="275" r="76" fill="#2E7D32" fill-opacity="0.14"/>
      <path d="M555 275l45-24 45 24-45 24-45-24zm14 15v26c0 12 14 20 31 20s31-8 31-20v-26l-31 16-31-16z" fill="#1B5E20"/>
      <text x="600" y="405" text-anchor="middle" font-family="Plus Jakarta Sans, Inter, sans-serif" font-size="30" font-weight="700" fill="#1B5E20">
        Dokumentasi PKL &amp; Magang BKD DIY
      </text>
      <text x="600" y="445" text-anchor="middle" font-family="Inter, sans-serif" font-size="18" fill="#2E7D32">
        Badan Kepegawaian Daerah Daerah Istimewa Yogyakarta
      </text>
    </svg>`,
  )

function assertSupabaseClient() {
  if (!supabase) {
    throw new Error(
      'Konfigurasi Supabase belum tersedia. Pastikan VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY sudah diisi pada file .env.',
    )
  }
  return supabase
}

function getFileExtension(file) {
  const mimeToExt = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
  }
  if (mimeToExt[file.type]) {
    return mimeToExt[file.type]
  }
  const parts = file.name.split('.')
  return parts.length > 1 ? parts.pop().toLowerCase() : 'jpg'
}

export function validatePhotoFile(file) {
  if (!file) {
    return { valid: true, error: '' }
  }
  if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: 'Format foto harus JPG, PNG, atau WebP.',
    }
  }
  if (file.size > MAX_PHOTO_SIZE_BYTES) {
    return {
      valid: false,
      error: 'Ukuran foto maksimal 2 MB.',
    }
  }
  return { valid: true, error: '' }
}

const RIWAYAT_SELECT_WITH_RELATIONS =
  '*, divisi_ref:divisi(id, nama), jenjang_ref:jenjang(id, nama)'

function normalizeRiwayatRecord(row) {
  if (!row) return row
  const { divisi_ref: divisiRef, jenjang_ref: jenjangRef, ...rest } = row
  return {
    ...rest,
    divisi: divisiRef?.nama || rest.divisi,
    jenjang: jenjangRef?.nama || rest.jenjang,
  }
}

function isMissingRelationError(error) {
  if (!error) return false
  const message = `${error.message || ''} ${error.details || ''}`.toLowerCase()
  return (
    error.code === 'PGRST200' ||
    error.code === 'PGRST204' ||
    message.includes('relationship') ||
    message.includes('divisi_id') ||
    message.includes('jenjang_id')
  )
}

export async function fetchRiwayatPkl() {
  const client = assertSupabaseClient()
  const { data, error } = await client
    .from(RIWAYAT_TABLE)
    .select(RIWAYAT_SELECT_WITH_RELATIONS)
    .order('created_at', { ascending: false })

  if (error) {
    if (isMissingRelationError(error)) {
      const fallback = await client
        .from(RIWAYAT_TABLE)
        .select('*')
        .order('created_at', { ascending: false })

      if (fallback.error) {
        throw new Error(
          `Gagal memuat data riwayat PKL: ${fallback.error.message}`,
        )
      }
      return fallback.data ?? []
    }
    throw new Error(`Gagal memuat data riwayat PKL: ${error.message}`)
  }

  return (data ?? []).map(normalizeRiwayatRecord)
}

export async function fetchRiwayatPklById(id) {
  const client = assertSupabaseClient()
  const { data, error } = await client
    .from(RIWAYAT_TABLE)
    .select(RIWAYAT_SELECT_WITH_RELATIONS)
    .eq('id', id)
    .maybeSingle()

  if (error) {
    if (isMissingRelationError(error)) {
      const fallback = await client
        .from(RIWAYAT_TABLE)
        .select('*')
        .eq('id', id)
        .maybeSingle()

      if (fallback.error) {
        throw new Error(
          `Gagal memuat detail riwayat PKL: ${fallback.error.message}`,
        )
      }
      return fallback.data
    }
    throw new Error(`Gagal memuat detail riwayat PKL: ${error.message}`)
  }

  return normalizeRiwayatRecord(data)
}

export async function uploadFotoPenarikan(file) {
  const validation = validatePhotoFile(file)
  if (!validation.valid) {
    throw new Error(validation.error)
  }

  const client = assertSupabaseClient()
  const ext = getFileExtension(file)
  const uniqueId =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
  const filePath = `penarikan/${uniqueId}.${ext}`

  const { error: uploadError } = await client.storage
    .from(STORAGE_BUCKET)
    .upload(filePath, file, {
      cacheControl: '3600',
      contentType: file.type,
      upsert: false,
    })

  if (uploadError) {
    throw new Error(`Gagal mengunggah foto penarikan: ${uploadError.message}`)
  }

  const { data } = client.storage.from(STORAGE_BUCKET).getPublicUrl(filePath)
  return data.publicUrl
}

export async function createRiwayatPkl(payload) {
  const client = assertSupabaseClient()
  const { data, error } = await client
    .from(RIWAYAT_TABLE)
    .insert([payload])
    .select(RIWAYAT_SELECT_WITH_RELATIONS)
    .single()

  if (error) {
    if (isMissingRelationError(error)) {
      const { divisi_id: _d, jenjang_id: _j, ...legacyPayload } = payload
      const fallback = await client
        .from(RIWAYAT_TABLE)
        .insert([legacyPayload])
        .select('*')
        .single()

      if (fallback.error) {
        throw new Error(
          `Gagal menyimpan riwayat PKL: ${fallback.error.message}`,
        )
      }
      return fallback.data
    }
    throw new Error(`Gagal menyimpan riwayat PKL: ${error.message}`)
  }

  return normalizeRiwayatRecord(data)
}

function extractStoragePathFromUrl(fotoUrl) {
  if (!fotoUrl || typeof fotoUrl !== 'string') return null
  const marker = `/storage/v1/object/public/${STORAGE_BUCKET}/`
  const markerIndex = fotoUrl.indexOf(marker)
  if (markerIndex === -1) return null
  return decodeURIComponent(fotoUrl.slice(markerIndex + marker.length))
}

export async function deleteRiwayatPkl(item) {
  const client = assertSupabaseClient()

  const { error: deleteError } = await client
    .from(RIWAYAT_TABLE)
    .delete()
    .eq('id', item.id)

  if (deleteError) {
    throw new Error(`Gagal menghapus riwayat PKL: ${deleteError.message}`)
  }

  const storagePath = extractStoragePathFromUrl(item.foto_url)
  if (storagePath) {
    await client.storage.from(STORAGE_BUCKET).remove([storagePath])
  }
}

const adminEmailsRaw = import.meta.env.VITE_ADMIN_EMAILS?.trim() || ''
const configuredAdminEmails = adminEmailsRaw
  .split(',')
  .map((entry) => entry.trim().toLowerCase())
  .filter(Boolean)

export function isAdminUser(user) {
  if (!user) return false
  if (user.app_metadata?.role === 'admin') return true
  const email = user.email?.trim().toLowerCase()
  if (email && configuredAdminEmails.includes(email)) return true
  return false
}

export function getUserDisplayName(user) {
  if (!user) return ''
  const fullName = user.user_metadata?.full_name?.trim()
  if (fullName) return fullName
  if (user.email) return user.email.split('@')[0]
  return 'Pengguna'
}

export async function signInUser(email, password) {
  const client = assertSupabaseClient()
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim(),
    password,
  })

  if (error) {
    if (error.message?.toLowerCase().includes('email not confirmed')) {
      throw new Error(
        'Email belum diverifikasi. Silakan periksa kotak masuk email Anda terlebih dahulu.',
      )
    }
    throw new Error('Email atau kata sandi tidak sesuai. Periksa kembali data Anda.')
  }

  return data.user
}

export async function signUpUser({ fullName, email, password }) {
  const client = assertSupabaseClient()
  const { data, error } = await client.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: {
        full_name: fullName.trim(),
      },
    },
  })

  if (error) {
    const message = error.message?.toLowerCase() || ''
    if (message.includes('already registered') || message.includes('already exists')) {
      throw new Error('Email ini sudah terdaftar. Silakan masuk menggunakan akun Anda.')
    }
    if (message.includes('password')) {
      throw new Error('Kata sandi minimal 6 karakter.')
    }
    throw new Error(`Gagal mendaftar akun: ${error.message}`)
  }

  return {
    user: data.user ?? null,
    session: data.session ?? null,
    needsEmailConfirmation: Boolean(data.user && !data.session),
  }
}

export async function signOutUser() {
  const client = assertSupabaseClient()
  const { error } = await client.auth.signOut()
  if (error) {
    throw new Error(`Gagal keluar dari sesi: ${error.message}`)
  }
}

export async function getCurrentUser() {
  if (!supabase) return null
  const { data } = await supabase.auth.getSession()
  return data.session?.user ?? null
}

export async function signInAdmin(email, password) {
  const client = assertSupabaseClient()
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim(),
    password,
  })

  if (error) {
    throw new Error('Email atau kata sandi admin tidak valid.')
  }

  if (!isAdminUser(data.user)) {
    await client.auth.signOut()
    throw new Error(
      'Akun ini bukan akun Admin BKD DIY. Silakan masuk melalui halaman Login Peserta.',
    )
  }

  return data.user
}

export async function signOutAdmin() {
  return signOutUser()
}

export async function getAdminUser() {
  const user = await getCurrentUser()
  return isAdminUser(user) ? user : null
}

export function subscribeAuthChanges(callback) {
  if (!supabase) return () => {}
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session?.user ?? null)
  })
  return () => subscription.unsubscribe()
}

// ============================================================================
// Master Data CRUD: Divisi & Jenjang/Sekolah
// ============================================================================

function buildFallbackRecords(names) {
  return names.map((nama) => ({ id: `default-${nama}`, nama, isFallback: true }))
}

export async function fetchDivisiList() {
  if (!supabase) return buildFallbackRecords(DIVISI_OPTIONS)

  const { data, error } = await supabase
    .from(DIVISI_TABLE)
    .select('*')
    .order('created_at', { ascending: true })

  if (error) {
    return buildFallbackRecords(DIVISI_OPTIONS)
  }

  return data && data.length > 0 ? data : buildFallbackRecords(DIVISI_OPTIONS)
}

export async function createDivisi(nama) {
  const client = assertSupabaseClient()
  const cleanName = nama.trim()
  const { data, error } = await client
    .from(DIVISI_TABLE)
    .insert([{ nama: cleanName }])
    .select()
    .single()

  if (error) {
    if (error.code === '23505') {
      throw new Error(`Divisi "${cleanName}" sudah ada.`)
    }
    throw new Error(`Gagal menambah divisi: ${error.message}`)
  }

  return data
}

export async function updateDivisi(id, nama, previousNama = '') {
  const client = assertSupabaseClient()
  const cleanName = nama.trim()
  const { data, error } = await client
    .from(DIVISI_TABLE)
    .update({ nama: cleanName })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    if (error.code === '23505') {
      throw new Error(`Divisi "${cleanName}" sudah ada.`)
    }
    throw new Error(`Gagal memperbarui divisi: ${error.message}`)
  }

  const oldName = previousNama.trim()
  if (oldName && oldName !== cleanName) {
    await client
      .from(RIWAYAT_TABLE)
      .update({ divisi: cleanName })
      .eq('divisi', oldName)
  }

  return data
}

export async function deleteDivisi(id) {
  const client = assertSupabaseClient()
  const { error } = await client.from(DIVISI_TABLE).delete().eq('id', id)
  if (error) {
    throw new Error(`Gagal menghapus divisi: ${error.message}`)
  }
}

export async function fetchJenjangList() {
  if (!supabase) return buildFallbackRecords(JENJANG_OPTIONS)

  const { data, error } = await supabase
    .from(JENJANG_TABLE)
    .select('*')
    .order('created_at', { ascending: true })

  if (error) {
    return buildFallbackRecords(JENJANG_OPTIONS)
  }

  return data && data.length > 0 ? data : buildFallbackRecords(JENJANG_OPTIONS)
}

export async function createJenjang(nama) {
  const client = assertSupabaseClient()
  const cleanName = nama.trim()
  const { data, error } = await client
    .from(JENJANG_TABLE)
    .insert([{ nama: cleanName }])
    .select()
    .single()

  if (error) {
    if (error.code === '23505') {
      throw new Error(`Kategori sekolah/jenjang "${cleanName}" sudah ada.`)
    }
    throw new Error(`Gagal menambah kategori sekolah: ${error.message}`)
  }

  return data
}

export async function updateJenjang(id, nama, previousNama = '') {
  const client = assertSupabaseClient()
  const cleanName = nama.trim()
  const { data, error } = await client
    .from(JENJANG_TABLE)
    .update({ nama: cleanName })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    if (error.code === '23505') {
      throw new Error(`Kategori sekolah/jenjang "${cleanName}" sudah ada.`)
    }
    throw new Error(`Gagal memperbarui kategori sekolah: ${error.message}`)
  }

  const oldName = previousNama.trim()
  if (oldName && oldName !== cleanName) {
    await client
      .from(RIWAYAT_TABLE)
      .update({ jenjang: cleanName })
      .eq('jenjang', oldName)
  }

  return data
}

export async function deleteJenjang(id) {
  const client = assertSupabaseClient()
  const { error } = await client.from(JENJANG_TABLE).delete().eq('id', id)
  if (error) {
    throw new Error(`Gagal menghapus kategori sekolah: ${error.message}`)
  }
}
