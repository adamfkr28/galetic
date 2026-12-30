# 🌻 Galetic

> A minimalist, floral-themed photo gallery inspired by lilies and sunflowers. Built with zero build steps using vanilla HTML, CSS, and JavaScript, powered by **Supabase** and hosted on **GitHub Pages**.

![Vanilla JS](https://img.shields.io/badge/Vanilla-HTML%20%7C%20CSS%20%7C%20JS-F7DF1E?logo=javascript&logoColor=black)
![Supabase](https://img.shields.io/badge/Backend-Supabase-3ECF8E?logo=supabase&logoColor=white)
![GitHub Pages](https://img.shields.io/badge/Hosted%20on-GitHub%20Pages-222222?logo=githubpages&logoColor=white)

---

## ✨ Features

- **Public Viewing, Restricted Admin:** Anyone can browse the gallery freely, while only the designated admin (`amoymimoy55@gmail.com`) can upload and delete photos.
- **Server-Side Security (RLS):** Write and delete permissions are enforced at the database level via Supabase Row Level Security—not just hidden in the UI.
- **Zero Build Step:** Pure HTML, CSS, and JavaScript. No bundler, no `npm install`, no framework overhead.
- **Client-Side Image Optimization:** Uploaded images are automatically compressed in the browser into two sizes (`1920px` full view and `640px` thumbnail) for fast loading without paid image transformation add-ons.
- **iPhone Friendly:** Automatic HEIC-to-standard-format conversion directly in the browser.
- **Lazy-Loaded Audio:** Background track (`musik.mp3`, 5.5 MB) only loads when a visitor clicks the music button.
- **Local Favorites:** Visitors can bookmark favorite photos using their browser's local storage.
- **Accessible Motion:** Animations automatically respect the user's `prefers-reduced-motion` setting.

---

## 🚀 1. Set Up Supabase

1. Create a new project in the [Supabase Dashboard](https://supabase.com/dashboard).
2. Navigate to **SQL Editor → New query**, paste the contents of `supabase/schema.sql`, and click **Run**.
   - This creates the `posts` table, the `photos` storage bucket, and the Row Level Security (RLS) policies allowing public read access and admin-only write/delete access.
3. Navigate to **Authentication → Users → Add user → Create new user**:
   - **Email:** `amoymimoy55@gmail.com`
   - **Password:** Choose a strong password.
   - Check **Auto Confirm User**.
4. Navigate to **Authentication → Sign In / Providers → Email** and disable **Allow new users to sign up** to prevent unauthorized account creation.
5. Navigate to **Project Settings → API**, copy your **Project URL** and **anon public key**, and paste them into `src/js/config.js`:
   ```js
   supabaseUrl: 'YOUR_PROJECT_URL',
   supabaseAnonKey: 'YOUR_ANON_PUBLIC_KEY',
