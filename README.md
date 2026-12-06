# Galetic

Galeri foto bertema bunga lily dan bunga matahari. Pengunjung bebas melihat; **hanya admin
(`amoymimoy55@gmail.com`) yang bisa upload dan hapus foto**. Tanpa build step: HTML + CSS + JS biasa,
database dan storage di Supabase, hosting di GitHub Pages.

## 1. Siapkan Supabase (database baru)

1. Buat project baru di <https://supabase.com/dashboard>.
2. **SQL Editor → New query** → tempel isi `supabase/schema.sql` → **Run**.
   Ini membuat tabel `posts`, bucket `photos`, dan aturan keamanan (RLS): semua orang boleh melihat,
   hanya admin yang boleh menulis/menghapus (dicek di server, bukan hanya di tampilan).
3. **Authentication → Users → Add user → Create new user**: email `amoymimoy55@gmail.com`,
   isi password, centang **Auto Confirm User**.
4. **Authentication → Sign In / Providers → Email**: matikan **Allow new users to sign up**
   (supaya tidak ada orang lain yang bisa membuat akun).
5. **Project Settings → API**: salin **Project URL** dan **anon public key**, lalu isi di
   `src/js/config.js` (`supabaseUrl`, `supabaseAnonKey`). Anon key memang publik dan aman di-commit.

## 2. Deploy ke GitHub Pages

```bash
git init -b main
git add .
git commit -m "Galetic"
git remote add origin https://github.com/<username>/<repo>.git
git push -u origin main
```

Lalu di GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
Workflow `.github/workflows/pages.yml` akan deploy otomatis setiap push ke `main`.
Situs live di `https://<username>.github.io/<repo>/`.

Terakhir, di Supabase **Authentication → URL Configuration** isi **Site URL** dan **Redirect URLs**
dengan alamat GitHub Pages di atas (diperlukan untuk tautan masuk lewat email).

## Cara pakai admin

Tekan **Masuk admin** → email + password (atau kirim tautan masuk ke email) → tombol **Tambah foto**
muncul. Buka foto lalu tekan ikon tempat sampah untuk menghapus. Akun selain admin otomatis dikeluarkan.

## Catatan teknis

- Setiap foto dikompres di browser menjadi dua ukuran (1920 px dan 640 px thumbnail), jadi galeri
  cepat tanpa fitur transformasi gambar berbayar. HEIC dari iPhone dikonversi otomatis.
- `musik.mp3` (5,5 MB) hanya dimuat saat tombol musik ditekan.
- Favorit disimpan di browser masing-masing pengunjung.
- Gerakan animasi otomatis berhenti bagi pengguna dengan pengaturan *reduce motion*.
