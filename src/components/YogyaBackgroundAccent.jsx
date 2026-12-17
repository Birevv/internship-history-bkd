/**
 * Latar belakang penuh bernuansa budaya Yogyakarta:
 * Batik Mega Mendung, Gunungan Wayang, Wayang Kulit, dan Tugu Pal Putih Jogja
 * dengan gradasi halus agar teks Hero dan kartu statistik tetap kontras.
 */
export default function YogyaBackgroundAccent() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      <img
        src="/hero-jogja-bg.jpg"
        alt=""
        width="1600"
        height="900"
        fetchPriority="high"
        decoding="async"
        className="h-full w-full object-cover object-center opacity-55 sm:opacity-65 lg:opacity-75"
      />
      {/* Gradasi lembut agar bagian tengah tetap cerah & tepi bawah menyatu dengan surface */}
      <div className="absolute inset-0 bg-gradient-to-b from-mint-soft/20 via-transparent to-surface/90" />
    </div>
  )
}
