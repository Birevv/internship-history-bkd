-- =============================================================================
-- Schema Database & Storage: Riwayat PKL & Magang — BKD DIY
-- Jalankan file ini di Supabase SQL Editor (https://supabase.com/dashboard)
-- =============================================================================

-- 1. Tabel utama riwayat_pkl
create table if not exists public.riwayat_pkl (
  id uuid primary key default gen_random_uuid(),
  nama text not null,
  instansi text not null,
  jenjang text not null,
  divisi text not null,
  tgl_mulai date not null,
  tgl_selesai date not null,
  periode_label text not null,
  durasi_label text not null,
  tahun text not null,
  kesan text not null,
  foto_url text,
  user_id uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),

  constraint riwayat_pkl_nama_length check (char_length(trim(nama)) between 2 and 120),
  constraint riwayat_pkl_instansi_length check (char_length(trim(instansi)) between 2 and 150),
  constraint riwayat_pkl_jenjang_length check (char_length(trim(jenjang)) between 2 and 100),
  constraint riwayat_pkl_divisi_length check (char_length(trim(divisi)) between 2 and 100),
  constraint riwayat_pkl_date_order check (tgl_selesai >= tgl_mulai),
  constraint riwayat_pkl_periode_not_empty check (char_length(trim(periode_label)) > 0),
  constraint riwayat_pkl_durasi_not_empty check (char_length(trim(durasi_label)) > 0),
  constraint riwayat_pkl_tahun_format check (tahun ~ '^\d{4}$'),
  constraint riwayat_pkl_kesan_length check (char_length(trim(kesan)) between 5 and 400)
);

-- Index untuk mempercepat pengurutan terbaru & filter tahun/divisi
create index if not exists idx_riwayat_pkl_created_at on public.riwayat_pkl (created_at desc);
create index if not exists idx_riwayat_pkl_tahun on public.riwayat_pkl (tahun);
create index if not exists idx_riwayat_pkl_divisi on public.riwayat_pkl (divisi);

-- Pastikan kolom user_id tersedia jika tabel sudah dibuat sebelumnya
alter table public.riwayat_pkl
  add column if not exists user_id uuid references auth.users(id) on delete set null default auth.uid();

-- Helper untuk mengecek peran admin (set via raw_app_meta_data.role = 'admin')
create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

-- 2. Row Level Security (RLS) untuk tabel riwayat_pkl
alter table public.riwayat_pkl enable row level security;

drop policy if exists "Publik dapat melihat riwayat PKL" on public.riwayat_pkl;
create policy "Publik dapat melihat riwayat PKL"
  on public.riwayat_pkl
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Publik dapat menambahkan riwayat PKL" on public.riwayat_pkl;
drop policy if exists "Pengguna terdaftar dapat menambahkan riwayat PKL" on public.riwayat_pkl;
create policy "Pengguna terdaftar dapat menambahkan riwayat PKL"
  on public.riwayat_pkl
  for insert
  to authenticated
  with check (
    auth.uid() is not null
    and char_length(trim(nama)) between 2 and 120
    and char_length(trim(instansi)) between 2 and 150
    and char_length(trim(jenjang)) between 2 and 100
    and char_length(trim(divisi)) between 2 and 100
    and tgl_selesai >= tgl_mulai
    and char_length(trim(kesan)) between 5 and 400
    and tahun ~ '^\d{4}$'
  );

drop policy if exists "Admin dapat memperbarui riwayat PKL" on public.riwayat_pkl;
create policy "Admin dapat memperbarui riwayat PKL"
  on public.riwayat_pkl
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin dapat menghapus riwayat PKL" on public.riwayat_pkl;
create policy "Admin dapat menghapus riwayat PKL"
  on public.riwayat_pkl
  for delete
  to authenticated
  using (public.is_admin());

-- 3. Storage Bucket publik untuk foto bersama penarikan (maks 2 MB, khusus gambar)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'foto-penarikan',
  'foto-penarikan',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Policy Storage untuk bucket foto-penarikan
drop policy if exists "Publik dapat melihat foto penarikan" on storage.objects;
create policy "Publik dapat melihat foto penarikan"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'foto-penarikan');

drop policy if exists "Publik dapat mengunggah foto penarikan" on storage.objects;
drop policy if exists "Pengguna terdaftar dapat mengunggah foto penarikan" on storage.objects;
create policy "Pengguna terdaftar dapat mengunggah foto penarikan"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'foto-penarikan'
    and lower(storage.extension(name)) in ('jpg', 'jpeg', 'png', 'webp')
  );

drop policy if exists "Admin dapat menghapus foto penarikan" on storage.objects;
create policy "Admin dapat menghapus foto penarikan"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'foto-penarikan' and public.is_admin());

-- 4. Seed data awal (6 alumni realistis dari instansi pendidikan di DIY)
-- Menggunakan pengecekan agar tidak menduplikasi data jika script dijalankan ulang
insert into public.riwayat_pkl (
  nama,
  instansi,
  jenjang,
  divisi,
  tgl_mulai,
  tgl_selesai,
  periode_label,
  durasi_label,
  tahun,
  kesan,
  foto_url
)
select *
from (
  values
    (
      'Raka Pratama Wijaya',
      'SMKN 1 Bantul',
      'SMK/SMA',
      'IT/Pranata Komputer',
      date '2026-01-05',
      date '2026-03-31',
      'Jan - Mar 2026',
      '2 Bulan 26 Hari',
      '2026',
      'Pengalaman PKL di Bidang IT BKD DIY sangat berkesan. Pembimbing sabar mengajarkan pengelolaan sistem kepegawaian, jaringan lokal, hingga praktik pengembangan aplikasi web yang rapi.',
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80'
    ),
    (
      'Nadia Kusuma Putri',
      'Universitas Gadjah Mada',
      'Mahasiswa',
      'Kepegawaian',
      date '2026-01-12',
      date '2026-03-12',
      'Jan - Mar 2026',
      '2 Bulan',
      '2026',
      'Magang di divisi Kepegawaian membuka wawasan saya tentang tata kelola ASN daerah, digitalisasi arsip kepegawaian, serta pelayanan publik yang disiplin dan ramah.',
      'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80'
    ),
    (
      'Dimas Arya Nugroho',
      'Universitas Negeri Yogyakarta',
      'Mahasiswa',
      'IT/Pranata Komputer',
      date '2025-09-01',
      date '2025-12-01',
      'Sep - Des 2025',
      '3 Bulan',
      '2025',
      'Lingkungan kerja sangat suportif bagi mahasiswa magang. Saya mendapat kesempatan membantu dokumentasi sistem informasi internal dan belajar alur kerja tim teknis pemerintahan.',
      'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80'
    ),
    (
      'Siti Rahmawati',
      'SMKN 2 Yogyakarta',
      'SMK/SMA',
      'Keuangan',
      date '2025-07-01',
      date '2025-09-30',
      'Jul - Sep 2025',
      '2 Bulan 29 Hari',
      '2025',
      'Banyak ilmu praktis tentang administrasi keuangan instansi pemerintah, pencatatan dokumen SPJ, dan ketelitian verifikasi berkas. Terima kasih untuk seluruh staf Keuangan BKD DIY.',
      'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80'
    ),
    (
      'Bagas Mahendra',
      'UPN Veteran Yogyakarta',
      'Mahasiswa',
      'Umum',
      date '2025-08-04',
      date '2025-10-18',
      'Agu - Okt 2025',
      '2 Bulan 14 Hari',
      '2025',
      'Di bagian Umum saya belajar manajemen persuratan dinas, koordinasi kegiatan kantor, dan komunikasi profesional lintas bidang. Suasana kerja kekeluargaan membuat betah belajar.',
      'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80'
    ),
    (
      'Aulia Zahra Maharani',
      'SMKN 1 Depok Sleman',
      'SMK/SMA',
      'Kepegawaian',
      date '2024-10-01',
      date '2024-12-31',
      'Okt - Des 2024',
      '2 Bulan 30 Hari',
      '2024',
      'PKL pertama yang penuh pengalaman berharga. Kami dilatih disiplin waktu, kerapian pengarsipan data kepegawaian, serta kerja sama tim yang sangat bermanfaat sebagai bekal dunia kerja.',
      'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=80'
    )
) as seed(
  nama,
  instansi,
  jenjang,
  divisi,
  tgl_mulai,
  tgl_selesai,
  periode_label,
  durasi_label,
  tahun,
  kesan,
  foto_url
)
where not exists (
  select 1 from public.riwayat_pkl limit 1
);

-- =============================================================================
-- 5. Master Data Divisi & Jenjang/Sekolah (dikelola melalui Dashboard Admin)
-- =============================================================================

-- Lepas constraint statis lama jika tabel sudah pernah dibuat sebelumnya
alter table public.riwayat_pkl drop constraint if exists riwayat_pkl_jenjang_valid;
alter table public.riwayat_pkl drop constraint if exists riwayat_pkl_divisi_valid;

create table if not exists public.divisi (
  id uuid primary key default gen_random_uuid(),
  nama text not null unique,
  created_at timestamptz not null default now(),
  constraint divisi_nama_length check (char_length(trim(nama)) between 2 and 100)
);

create table if not exists public.jenjang (
  id uuid primary key default gen_random_uuid(),
  nama text not null unique,
  created_at timestamptz not null default now(),
  constraint jenjang_nama_length check (char_length(trim(nama)) between 2 and 100)
);

-- RLS untuk tabel divisi
alter table public.divisi enable row level security;

drop policy if exists "Publik dapat melihat daftar divisi" on public.divisi;
create policy "Publik dapat melihat daftar divisi"
  on public.divisi
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin dapat mengelola divisi" on public.divisi;
create policy "Admin dapat mengelola divisi"
  on public.divisi
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin() and char_length(trim(nama)) between 2 and 100);

-- RLS untuk tabel jenjang (kategori sekolah / pendidikan)
alter table public.jenjang enable row level security;

drop policy if exists "Publik dapat melihat daftar jenjang" on public.jenjang;
create policy "Publik dapat melihat daftar jenjang"
  on public.jenjang
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin dapat mengelola jenjang" on public.jenjang;
create policy "Admin dapat mengelola jenjang"
  on public.jenjang
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin() and char_length(trim(nama)) between 2 and 100);

-- Seed awal master divisi & jenjang (aman dijalankan berulang)
insert into public.divisi (nama)
values
  ('IT/Pranata Komputer'),
  ('Kepegawaian'),
  ('Umum'),
  ('Keuangan')
on conflict (nama) do nothing;

insert into public.jenjang (nama)
values
  ('SMK/SMA'),
  ('Mahasiswa')
on conflict (nama) do nothing;

-- =============================================================================
-- 6. Relasi Dinamis riwayat_pkl -> divisi & jenjang (Foreign Key)
-- =============================================================================

alter table public.riwayat_pkl
  add column if not exists divisi_id uuid references public.divisi(id) on delete set null,
  add column if not exists jenjang_id uuid references public.jenjang(id) on delete set null;

create index if not exists idx_riwayat_pkl_divisi_id on public.riwayat_pkl (divisi_id);
create index if not exists idx_riwayat_pkl_jenjang_id on public.riwayat_pkl (jenjang_id);

-- Hubungkan data riwayat_pkl lama ke ID master divisi & jenjang yang cocok
update public.riwayat_pkl r
set divisi_id = d.id
from public.divisi d
where r.divisi_id is null
  and lower(trim(r.divisi)) = lower(trim(d.nama));

update public.riwayat_pkl r
set jenjang_id = j.id
from public.jenjang j
where r.jenjang_id is null
  and lower(trim(r.jenjang)) = lower(trim(j.nama));

-- Trigger sinkronisasi cadangan: perbarui juga teks divisi/jenjang saat nama master diubah
create or replace function public.sync_riwayat_divisi_on_rename()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.nama is distinct from old.nama then
    update public.riwayat_pkl
    set divisi = new.nama,
        divisi_id = coalesce(divisi_id, new.id)
    where divisi_id = new.id
       or lower(trim(divisi)) = lower(trim(old.nama));
  end if;
  return new;
end;
$$;

drop trigger if exists trg_sync_riwayat_divisi_on_rename on public.divisi;
create trigger trg_sync_riwayat_divisi_on_rename
  after update of nama on public.divisi
  for each row
  execute function public.sync_riwayat_divisi_on_rename();

create or replace function public.sync_riwayat_jenjang_on_rename()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.nama is distinct from old.nama then
    update public.riwayat_pkl
    set jenjang = new.nama,
        jenjang_id = coalesce(jenjang_id, new.id)
    where jenjang_id = new.id
       or lower(trim(jenjang)) = lower(trim(old.nama));
  end if;
  return new;
end;
$$;

drop trigger if exists trg_sync_riwayat_jenjang_on_rename on public.jenjang;
create trigger trg_sync_riwayat_jenjang_on_rename
  after update of nama on public.jenjang
  for each row
  execute function public.sync_riwayat_jenjang_on_rename();
