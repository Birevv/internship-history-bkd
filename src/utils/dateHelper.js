const BULAN_SINGKAT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
]

const BULAN_LENGKAP = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
]

/**
 * Mem-parse string tanggal YYYY-MM-DD secara aman tanpa pergeseran timezone lokal.
 */
function parseIsoDate(dateString) {
  if (!dateString || typeof dateString !== 'string') return null
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateString.trim())
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])

  const date = new Date(Date.UTC(year, month - 1, day))
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null
  }
  return date
}

/**
 * Validasi rentang tanggal PKL: tgl_selesai harus >= tgl_mulai.
 */
export function validateDateRange(tglMulai, tglSelesai) {
  if (!tglMulai || !tglSelesai) {
    return { valid: false, error: 'Tanggal mulai dan tanggal selesai wajib diisi.' }
  }

  const start = parseIsoDate(tglMulai)
  const end = parseIsoDate(tglSelesai)

  if (!start || !end) {
    return { valid: false, error: 'Format tanggal tidak valid.' }
  }

  if (end.getTime() < start.getTime()) {
    return {
      valid: false,
      error: 'Tanggal selesai tidak boleh lebih awal dari tanggal mulai.',
    }
  }

  return { valid: true, error: '' }
}

/**
 * Menghitung durasi PKL dalam format manusiawi:
 * contoh: "2 Bulan 15 Hari", "3 Bulan", "14 Hari", "1 Hari".
 */
export function calculateDurationLabel(tglMulai, tglSelesai) {
  const { valid } = validateDateRange(tglMulai, tglSelesai)
  if (!valid) return ''

  const start = parseIsoDate(tglMulai)
  const end = parseIsoDate(tglSelesai)

  if (start.getTime() === end.getTime()) {
    return '1 Hari'
  }

  let months =
    (end.getUTCFullYear() - start.getUTCFullYear()) * 12 +
    (end.getUTCMonth() - start.getUTCMonth())
  let days = end.getUTCDate() - start.getUTCDate()

  if (days < 0) {
    months -= 1
    const daysInPrevMonth = new Date(
      Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), 0),
    ).getUTCDate()
    days += daysInPrevMonth
  }

  const parts = []
  if (months > 0) parts.push(`${months} Bulan`)
  if (days > 0) parts.push(`${days} Hari`)

  return parts.length > 0 ? parts.join(' ') : '1 Hari'
}

/**
 * Memformat periode PKL:
 * - Tahun sama & bulan berbeda: "Jan - Mar 2026"
 * - Tahun sama & bulan sama: "Jan 2026"
 * - Lintas tahun: "Nov 2025 - Feb 2026"
 */
export function formatPeriodeLabel(tglMulai, tglSelesai) {
  const { valid } = validateDateRange(tglMulai, tglSelesai)
  if (!valid) return ''

  const start = parseIsoDate(tglMulai)
  const end = parseIsoDate(tglSelesai)

  const startMonth = BULAN_SINGKAT[start.getUTCMonth()]
  const endMonth = BULAN_SINGKAT[end.getUTCMonth()]
  const startYear = start.getUTCFullYear()
  const endYear = end.getUTCFullYear()

  if (startYear === endYear) {
    if (startMonth === endMonth) {
      return `${startMonth} ${startYear}`
    }
    return `${startMonth} - ${endMonth} ${endYear}`
  }

  return `${startMonth} ${startYear} - ${endMonth} ${endYear}`
}

/**
 * Mengekstrak tahun 4 digit (prioritas tahun selesai PKL).
 */
export function extractYear(tglMulai, tglSelesai) {
  const end = parseIsoDate(tglSelesai)
  if (end) return String(end.getUTCFullYear())

  const start = parseIsoDate(tglMulai)
  if (start) return String(start.getUTCFullYear())

  return String(new Date().getFullYear())
}

/**
 * Memformat tanggal YYYY-MM-DD menjadi format lengkap bahasa Indonesia:
 * contoh: "5 Januari 2026".
 */
export function formatFullDate(dateString) {
  const date = parseIsoDate(dateString)
  if (!date) return '-'

  const day = date.getUTCDate()
  const month = BULAN_LENGKAP[date.getUTCMonth()]
  const year = date.getUTCFullYear()
  return `${day} ${month} ${year}`
}
