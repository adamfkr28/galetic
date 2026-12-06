/* ============================================================
   GALETIC — entry point
   ============================================================ */

import { CONFIG, isConfigured } from './src/js/config.js';
import { initSupabase } from './src/js/supabase.js';
import { I18n } from './src/js/i18n.js';
import { Theme } from './src/js/theme.js';
import { UI } from './src/js/ui.js';
import { Auth } from './src/js/auth.js';
import { Favorites } from './src/js/favorites.js';
import { Lightbox } from './src/js/lightbox.js';
import { Upload } from './src/js/upload.js';
import { Gallery } from './src/js/gallery.js';
import { Install } from './src/js/install.js';
import { Bloom } from './src/js/bloom.js';

const $ = (id) => document.getElementById(id);

async function bootstrap() {
    await I18n.init();
    Theme.init();
    UI.init();
    Bloom.init();
    initWelcome();
    initMusic();
    initShortcuts();
    initBottomNav();
    Favorites.init();
    Install.init();
    registerServiceWorker();

    try {
        if (isConfigured()) {
            initSupabase(CONFIG.supabaseUrl, CONFIG.supabaseAnonKey);
            await Auth.init();
        } else {
            document.querySelectorAll('[data-open-upload]').forEach(b => b.remove());
        }
        Lightbox.init();
        Upload.init();
        await Gallery.init();
        openFromHash();
    } catch (err) {
        console.error('[Bootstrap]', err);
        UI.showError(err.message);
    }
}

function openFromHash() {
    const m = location.hash.match(/^#photo-(.+)$/);
    if (!m) return;
    window.dispatchEvent(new CustomEvent('galetic:open-id', { detail: m[1] }));
}

/* ---------- Welcome ---------- */
function initWelcome() {
    const overlay = $('welcomeOverlay');
    const btn = $('btnEnter');
    let seen = false;
    try { seen = sessionStorage.getItem('galetic_welcomed') === '1'; } catch {}
    if (seen || location.hash.startsWith('#photo-')) {
        overlay.remove();
        return;
    }
    document.body.style.overflow = 'hidden';
    btn.addEventListener('click', () => {
        const r = btn.getBoundingClientRect();
        Bloom.burst(r.left + r.width / 2, r.top + r.height / 2);
        overlay.classList.add('is-hidden');
        document.body.style.overflow = '';
        try { sessionStorage.setItem('galetic_welcomed', '1'); } catch {}
        setTimeout(() => overlay.remove(), 700);
        window.__galeticMusic?.play();
    });
}

/* ---------- Music (dimuat hanya saat diminta) ---------- */
function initMusic() {
    const btn = $('musicToggle');
    const audio = $('bgMusic');
    if (!btn || !audio) return;
    let playing = false;
    const set = (v) => { playing = v; btn.setAttribute('aria-pressed', String(v)); };
    const play = async () => {
        try {
            if (!audio.src) audio.src = 'musik.mp3';
            audio.volume = 0.35;
            await audio.play();
            set(true);
        } catch { set(false); }
    };
    btn.addEventListener('click', () => { if (playing) { audio.pause(); set(false); } else play(); });
    window.__galeticMusic = { play };
}

/* ---------- Shortcuts ---------- */
function initShortcuts() {
    document.addEventListener('keydown', (e) => {
        const tag = document.activeElement?.tagName;
        const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            window.dispatchEvent(new CustomEvent('galetic:toggle-search'));
        } else if (e.key === 'Escape') {
            UI.closeAllModals();
            if (!$('searchBar').hidden && document.activeElement === $('searchInput')) {
                window.dispatchEvent(new CustomEvent('galetic:toggle-search'));
            }
        } else if (!typing && !e.metaKey && !e.ctrlKey && !e.altKey && $('lightbox').hidden) {
            if (e.key === '1') Gallery.setView('masonry');
            if (e.key === '2') Gallery.setView('grid');
            if (e.key === '3') Gallery.setView('editorial');
        }
    });
}

/* ---------- Bottom nav (mobile) ---------- */
function initBottomNav() {
    $('bottomHome')?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    $('bottomAdmin')?.addEventListener('click', async () => {
        if (!isConfigured()) return;
        if (Auth.isAdmin()) {
            const ok = await UI.confirm(I18n.t('auth.signOut') + '?', { title: I18n.t('auth.signOut'), confirmText: I18n.t('auth.signOut') });
            if (ok) { await Auth.signOut(); UI.toast(I18n.t('auth.signedOut'), 'info'); }
        } else UI.showAuthModal();
    });
}

function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (location.protocol !== 'https:' && location.hostname !== 'localhost') return;
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}

bootstrap();
