/* GALETIC — Internationalization (ID / EN) */

import { CONFIG } from './config.js';

const T = {
    id: {
        'welcome.tagline': 'Tempat tenang untuk foto-foto yang kamu sayangi.',
        'welcome.enter': 'Buka galeri',
        'nav.add': 'Tambah foto',
        'nav.search': 'Cari',
        'nav.theme': 'Ganti tema',
        'nav.view': 'Ganti tampilan',
        'nav.music': 'Musik',
        'nav.gallery': 'Galeri',
        'nav.admin': 'Admin',
        'header.title': 'Kenangan kita',
        'header.lede': 'Foto-foto yang disimpan rapi, seperti bunga yang dipetik di musim terbaiknya.',
        'header.memories': 'foto',
        'header.favorites': 'favorit',
        'search.placeholder': 'Cari berdasarkan keterangan…',
        'toolbar.sort': 'Urutkan',
        'sort.dateDesc': 'Terbaru',
        'sort.dateAsc': 'Terlama',
        'sort.captionAsc': 'Keterangan A–Z',
        'filter.favorites': 'Favorit',
        'view.masonry': 'Tampilan: mozaik',
        'view.grid': 'Tampilan: kotak',
        'view.editorial': 'Tampilan: majalah',
        'empty.title': 'Belum ada foto',
        'empty.text': 'Foto pertama akan muncul di sini.',
        'empty.textAdmin': 'Tekan “Tambah foto” untuk mengunggah yang pertama.',
        'empty.noResult': 'Tidak ada foto yang cocok dengan pencarianmu.',
        'error.title': 'Galeri tidak bisa dimuat',
        'error.retry': 'Coba lagi',
        'error.setup': 'Supabase belum diatur. Isi supabaseUrl dan supabaseAnonKey di src/js/config.js, lalu jalankan supabase/schema.sql.',
        'auth.title': 'Masuk admin',
        'auth.subtitle': 'Hanya admin yang bisa menambah dan menghapus foto.',
        'auth.adminLogin': 'Masuk admin',
        'auth.signOut': 'Keluar',
        'auth.signedOut': 'Kamu sudah keluar',
        'auth.email': 'Email',
        'auth.password': 'Kata sandi',
        'auth.submit': 'Masuk',
        'auth.magicLink': 'Kirim tautan masuk ke email',
        'auth.magicSent': 'Tautan masuk terkirim. Cek kotak masuk emailmu.',
        'auth.fillAll': 'Isi email dan kata sandi.',
        'auth.enterEmail': 'Isi emailmu dulu.',
        'auth.invalid': 'Email atau kata sandi salah.',
        'auth.notAdmin': 'Akun ini bukan admin, jadi tidak bisa mengubah galeri.',
        'auth.welcome': 'Selamat datang kembali',
        'upload.title': 'Tambah foto',
        'upload.drop': 'Seret foto ke sini atau ketuk untuk memilih',
        'upload.hint': 'JPG, PNG, WEBP, HEIC · hingga 10 foto',
        'upload.caption': 'Keterangan (opsional)',
        'upload.captionPlaceholder': 'Tulis sesuatu tentang foto ini',
        'upload.submit': 'Unggah',
        'upload.progress': 'Mengunggah {n} dari {total}…',
        'upload.done': '{n} foto terunggah',
        'upload.failed': 'Gagal mengunggah: {msg}',
        'upload.notImage': '{name} bukan gambar',
        'upload.tooBig': '{name} terlalu besar (maks 15 MB)',
        'upload.maxFiles': 'Maksimal {n} foto sekali unggah',
        'upload.remove': 'Hapus dari daftar',
        'lightbox.slideshow': 'Slideshow',
        'lightbox.stop': 'Hentikan',
        'lightbox.favorite': 'Favorit',
        'lightbox.share': 'Bagikan',
        'lightbox.download': 'Unduh',
        'lightbox.delete': 'Hapus foto',
        'lightbox.untitled': 'Tanpa keterangan',
        'lightbox.copied': 'Tautan disalin',
        'lightbox.deleteConfirm': 'Foto ini akan dihapus permanen dan tidak bisa dikembalikan.',
        'lightbox.deleted': 'Foto dihapus',
        'lightbox.deleteFailed': 'Gagal menghapus: {msg}',
        'fav.added': 'Masuk ke favorit',
        'fav.removed': 'Dihapus dari favorit',
        'common.cancel': 'Batal',
        'common.delete': 'Hapus',
        'common.close': 'Tutup',
        'common.wait': 'Mohon tunggu…',
        'install.title': 'Pasang Galetic',
        'install.text': 'Tambahkan ke layar utama agar cepat dibuka.',
        'install.later': 'Nanti saja',
        'install.accept': 'Pasang',
        'footer.rights': 'Hak cipta dilindungi.',
        'skip': 'Lompat ke konten'
    },
    en: {
        'welcome.tagline': 'A quiet place for the photos you treasure.',
        'welcome.enter': 'Open gallery',
        'nav.add': 'Add photo',
        'nav.search': 'Search',
        'nav.theme': 'Toggle theme',
        'nav.view': 'Change layout',
        'nav.music': 'Music',
        'nav.gallery': 'Gallery',
        'nav.admin': 'Admin',
        'header.title': 'Our memories',
        'header.lede': 'Photos kept with care, like flowers picked at their best.',
        'header.memories': 'photos',
        'header.favorites': 'favorites',
        'search.placeholder': 'Search by caption…',
        'toolbar.sort': 'Sort',
        'sort.dateDesc': 'Newest first',
        'sort.dateAsc': 'Oldest first',
        'sort.captionAsc': 'Caption A–Z',
        'filter.favorites': 'Favorites',
        'view.masonry': 'Layout: mosaic',
        'view.grid': 'Layout: grid',
        'view.editorial': 'Layout: editorial',
        'empty.title': 'No photos yet',
        'empty.text': 'The first photo will appear here.',
        'empty.textAdmin': 'Press “Add photo” to upload the first one.',
        'empty.noResult': 'No photos match your search.',
        'error.title': 'Could not load the gallery',
        'error.retry': 'Try again',
        'error.setup': 'Supabase is not set up. Fill in supabaseUrl and supabaseAnonKey in src/js/config.js, then run supabase/schema.sql.',
        'auth.title': 'Admin sign in',
        'auth.subtitle': 'Only the admin can add and delete photos.',
        'auth.adminLogin': 'Admin sign in',
        'auth.signOut': 'Sign out',
        'auth.signedOut': 'You are signed out',
        'auth.email': 'Email',
        'auth.password': 'Password',
        'auth.submit': 'Sign in',
        'auth.magicLink': 'Email me a sign-in link',
        'auth.magicSent': 'Sign-in link sent. Check your inbox.',
        'auth.fillAll': 'Enter your email and password.',
        'auth.enterEmail': 'Enter your email first.',
        'auth.invalid': 'Wrong email or password.',
        'auth.notAdmin': 'This account is not the admin, so it cannot change the gallery.',
        'auth.welcome': 'Welcome back',
        'upload.title': 'Add photos',
        'upload.drop': 'Drop photos here or tap to choose',
        'upload.hint': 'JPG, PNG, WEBP, HEIC · up to 10 photos',
        'upload.caption': 'Caption (optional)',
        'upload.captionPlaceholder': 'Write something about this photo',
        'upload.submit': 'Upload',
        'upload.progress': 'Uploading {n} of {total}…',
        'upload.done': '{n} photos uploaded',
        'upload.failed': 'Upload failed: {msg}',
        'upload.notImage': '{name} is not an image',
        'upload.tooBig': '{name} is too large (max 15 MB)',
        'upload.maxFiles': 'Up to {n} photos per upload',
        'upload.remove': 'Remove from list',
        'lightbox.slideshow': 'Slideshow',
        'lightbox.stop': 'Stop',
        'lightbox.favorite': 'Favorite',
        'lightbox.share': 'Share',
        'lightbox.download': 'Download',
        'lightbox.delete': 'Delete photo',
        'lightbox.untitled': 'No caption',
        'lightbox.copied': 'Link copied',
        'lightbox.deleteConfirm': 'This photo will be deleted permanently and cannot be restored.',
        'lightbox.deleted': 'Photo deleted',
        'lightbox.deleteFailed': 'Could not delete: {msg}',
        'fav.added': 'Added to favorites',
        'fav.removed': 'Removed from favorites',
        'common.cancel': 'Cancel',
        'common.delete': 'Delete',
        'common.close': 'Close',
        'common.wait': 'Please wait…',
        'install.title': 'Install Galetic',
        'install.text': 'Add it to your home screen for quick access.',
        'install.later': 'Not now',
        'install.accept': 'Install',
        'footer.rights': 'All rights reserved.',
        'skip': 'Skip to content'
    }
};

let _lang = 'id';
const _listeners = new Set();

export const I18n = {
    async init() {
        let stored = null;
        try { stored = localStorage.getItem(CONFIG.cacheKeys.lang); } catch {}
        _lang = stored || (navigator.language?.startsWith('en') ? 'en' : 'id');
        this.apply();
        document.querySelectorAll('[data-action="toggle-lang"]').forEach(btn => {
            btn.addEventListener('click', () => this.setLang(_lang === 'id' ? 'en' : 'id'));
        });
    },

    t(key, vars) {
        let s = T[_lang]?.[key] ?? T.en[key] ?? key;
        if (vars) for (const k in vars) s = s.replace(`{${k}}`, vars[k]);
        return s;
    },

    setLang(lang) {
        _lang = lang;
        try { localStorage.setItem(CONFIG.cacheKeys.lang, lang); } catch {}
        this.apply();
        _listeners.forEach(fn => fn(lang));
    },

    onChange(fn) { _listeners.add(fn); },
    getLang() { return _lang; },

    apply() {
        document.documentElement.lang = _lang;
        document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = this.t(el.dataset.i18n); });
        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => { el.placeholder = this.t(el.dataset.i18nPlaceholder); });
        document.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', this.t(el.dataset.i18nAria)); });
        document.querySelectorAll('[data-lang-label]').forEach(el => { el.textContent = _lang.toUpperCase(); });
    }
};
