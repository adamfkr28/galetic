/* GALETIC — Lightbox (keyboard, swipe, slideshow, admin delete) */

import { getClient } from './supabase.js';
import { CONFIG } from './config.js';
import { UI } from './ui.js';
import { Auth } from './auth.js';
import { I18n } from './i18n.js';
import { Favorites } from './favorites.js';

const state = { list: [], index: 0, zoomed: false, timer: null, lastFocus: null };
const $ = (id) => document.getElementById(id);

export const Lightbox = {
    init() {
        $('lbClose').addEventListener('click', () => this.close());
        $('lbPrev').addEventListener('click', () => this.go(-1));
        $('lbNext').addEventListener('click', () => this.go(1));
        $('lbSlideshow').addEventListener('click', () => this._toggleSlideshow());

        $('lbImage').addEventListener('click', (e) => {
            state.zoomed = !state.zoomed;
            const r = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.transformOrigin = `${((e.clientX - r.left) / r.width * 100).toFixed(1)}% ${((e.clientY - r.top) / r.height * 100).toFixed(1)}%`;
            $('lbStage').classList.toggle('is-zoomed', state.zoomed);
        });

        $('lbFavorite').addEventListener('click', () => {
            const post = state.list[state.index];
            if (!post) return;
            const on = Favorites.toggle(post.id);
            $('lbFavorite').setAttribute('aria-pressed', String(on));
            UI.toast(I18n.t(on ? 'fav.added' : 'fav.removed'), 'info', 1400);
        });

        $('lbShare').addEventListener('click', () => this._share());
        $('lbDownload').addEventListener('click', () => this._download());
        $('lbDelete').addEventListener('click', () => this._delete());

        document.addEventListener('keydown', (e) => {
            if ($('lightbox').hidden || !$('confirmModal').hidden) return;
            if (e.key === 'Escape') this.close();
            else if (e.key === 'ArrowLeft') this.go(-1);
            else if (e.key === 'ArrowRight') this.go(1);
            else if (e.key === ' ' && document.activeElement?.tagName !== 'BUTTON') { e.preventDefault(); this._toggleSlideshow(); }
        });

        let sx = 0, sy = 0;
        const stage = $('lbStage');
        stage.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
        stage.addEventListener('touchend', (e) => {
            if (state.zoomed) return;
            const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
            if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) this.go(dx < 0 ? 1 : -1);
            else if (dy > 110 && Math.abs(dy) > Math.abs(dx)) this.close();
        }, { passive: true });

        Auth.onUserChange(() => { if (!$('lightbox').hidden) this._render(); });
        I18n.onChange(() => { if (!$('lightbox').hidden) this._render(); });
    },

    open(list, index) {
        state.list = list;
        state.index = index;
        state.lastFocus = document.activeElement;
        const lb = $('lightbox');
        lb.hidden = false;
        document.body.style.overflow = 'hidden';
        this._render();
        $('lbClose').focus();
    },

    close() {
        const lb = $('lightbox');
        if (lb.hidden) return;
        lb.hidden = true;
        document.body.style.overflow = '';
        this._stopSlideshow();
        state.zoomed = false;
        $('lbStage').classList.remove('is-zoomed');
        state.lastFocus?.focus?.();
    },

    go(step) {
        const next = state.index + step;
        if (next < 0 || next >= state.list.length) return;
        state.index = next;
        this._render();
    },

    _render() {
        const post = state.list[state.index];
        if (!post) return;

        state.zoomed = false;
        $('lbStage').classList.remove('is-zoomed');
        $('lbStage').classList.add('is-busy');

        const img = $('lbImage');
        img.onload = img.onerror = () => $('lbStage').classList.remove('is-busy');
        img.src = post.image_url;
        img.alt = post.caption || '';
        if (img.complete) $('lbStage').classList.remove('is-busy');

        $('lbCaption').textContent = post.caption || I18n.t('lightbox.untitled');
        $('lbDate').textContent = new Date(post.created_at).toLocaleDateString(I18n.getLang() === 'id' ? 'id-ID' : 'en-US', {
            day: 'numeric', month: 'long', year: 'numeric'
        });
        $('lbCount').textContent = `${state.index + 1} / ${state.list.length}`;
        $('lbFavorite').setAttribute('aria-pressed', String(Favorites.has(post.id)));
        $('lbDelete').hidden = !Auth.isAdmin();
        $('lbPrev').disabled = state.index === 0;
        $('lbNext').disabled = state.index === state.list.length - 1;

        // preload tetangga
        [state.index + 1, state.index - 1].forEach(i => {
            if (state.list[i]) new Image().src = state.list[i].image_url;
        });
    },

    async _share() {
        const post = state.list[state.index];
        if (!post) return;
        const url = `${location.origin}${location.pathname}#photo-${post.id}`;
        try {
            if (navigator.share) await navigator.share({ title: 'Galetic', text: post.caption || '', url });
            else { await navigator.clipboard.writeText(url); UI.toast(I18n.t('lightbox.copied'), 'success', 1800); }
        } catch (err) {
            if (err.name !== 'AbortError') UI.toast(err.message, 'error');
        }
    },

    async _download() {
        const post = state.list[state.index];
        if (!post) return;
        try {
            const blob = await (await fetch(post.image_url)).blob();
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = `galetic-${post.id.slice(0, 8)}.jpg`;
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        } catch {
            window.open(post.image_url, '_blank', 'noopener');
        }
    },

    async _delete() {
        const post = state.list[state.index];
        if (!post || !Auth.isAdmin()) return;
        const ok = await UI.confirm(I18n.t('lightbox.deleteConfirm'), { title: I18n.t('lightbox.delete') });
        if (!ok) return;

        try {
            const client = getClient();
            const { error } = await client.from(CONFIG.tableName).delete().eq('id', post.id);
            if (error) throw error;
            const paths = [post.storage_path, post.thumb_path].filter(Boolean);
            if (paths.length) await client.storage.from(CONFIG.storageBucket).remove(paths);

            UI.toast(I18n.t('lightbox.deleted'), 'success');
            state.list.splice(state.index, 1);
            if (!state.list.length) this.close();
            else { state.index = Math.min(state.index, state.list.length - 1); this._render(); }
            window.dispatchEvent(new CustomEvent('galetic:refresh'));
        } catch (err) {
            UI.toast(I18n.t('lightbox.deleteFailed', { msg: err.message }), 'error', 6000);
        }
    },

    _toggleSlideshow() {
        if (state.timer) return this._stopSlideshow();
        $('lbSlideshow').setAttribute('aria-pressed', 'true');
        $('lbSlideshowLabel').textContent = I18n.t('lightbox.stop');
        state.timer = setInterval(() => {
            if (state.index < state.list.length - 1) this.go(1);
            else this._stopSlideshow();
        }, 3800);
    },

    _stopSlideshow() {
        clearInterval(state.timer);
        state.timer = null;
        $('lbSlideshow').setAttribute('aria-pressed', 'false');
        $('lbSlideshowLabel').textContent = I18n.t('lightbox.slideshow');
    }
};
