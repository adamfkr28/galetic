/* ============================================================
   GALETIC — Configuration
   Anon key Supabase bersifat PUBLIK (aman di-commit) karena
   akses dijaga oleh Row Level Security (lihat supabase/schema.sql).
   ============================================================ */

export const CONFIG = {
    // ▼▼ ISI DUA BARIS INI dari Supabase → Project Settings → API ▼▼
    supabaseUrl: 'https://qnaftwhpukgcjxroyswm.supabase.co',
    supabaseAnonKey: 'sb_publishable_7p0vgAkXAArrOa0Qf-dywQ_pRLRdYgz',
    // ▲▲

    // Satu-satunya akun yang boleh upload & hapus foto
    adminEmail: 'amoymimoy55@gmail.com',

    storageBucket: 'photos',
    tableName: 'posts',

    upload: {
        maxFileSize: 15 * 1024 * 1024,   // ukuran file asli yang dipilih (dikompres sebelum upload)
        maxFiles: 10,
        full:  { maxDimension: 1920, quality: 0.84 },
        thumb: { maxDimension: 640,  quality: 0.78 }
    },

    cacheKeys: {
        theme: 'galetic_theme',
        lang: 'galetic_lang',
        favorites: 'galetic_favorites',
        view: 'galetic_view',
        sort: 'galetic_sort'
    }
};

export const isConfigured = () =>
    !CONFIG.supabaseUrl.includes('YOUR_') && !CONFIG.supabaseAnonKey.includes('YOUR_');
