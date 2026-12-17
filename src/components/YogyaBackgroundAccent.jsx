/**
 * Latar belakang penuh bernuansa budaya Yogyakarta:
 * Batik Mega Mendung, Gunungan Wayang, Wayang Kulit, dan Tugu Pal Putih Jogja
 * dengan gradasi halus di tepi atas & bawah agar menyatu alami tanpa garis potong.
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
      {/* Fade halus tepi atas agar menyatu lembut dengan Navbar */}
      <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-white/75 via-surface/35 to-transparent" />
      {/* Fade halus tepi bawah agar melarut alami ke warna surface Galeri */}
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-surface via-surface/80 to-transparent" />
    </div>
  )
}
