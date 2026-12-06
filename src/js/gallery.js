/* GALETIC — Gallery (load, render, sort, filter) */

import { getClient } from './supabase.js';
import { CONFIG, isConfigured } from './config.js';
import { UI } from './ui.js';
import { Auth } from './auth.js';
import { I18n } from './i18n.js';
import { Favorites } from './favorites.js';
import { Lightbox } from './lightbox.js';

const VIEWS = ['masonry', 'grid', 'editorial'];
const state = { posts: [], filtered: [], view: 'masonry', sort: 'date-desc', favoritesOnly: false, query: '' };

const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch {} }
};

export const Gallery = {
    async init() {
        const view = store.get(CONFIG.cacheKeys.view);
        const sort = store.get(CONFIG.cacheKeys.sort);
        if (VIEWS.includes(view)) state.view = view;
        if (['date-desc', 'date-asc', 'caption-asc'].includes(sort)) state.sort = sort;
        const sel = document.getElementById('sortSelect');
        if (sel) sel.value = state.sort;

        this._bindControls();
        Auth.onUserChange(() => this.render());
        I18n.onChange(() => this.render());
        window.addEventListener('galetic:refresh', () => this.load());
        Favorites.onChange(() => this._updateStats());
        window.addEventListener('galetic:open-id', (e) => {
            const i = state.filtered.findIndex(p => p.id === e.detail);
            if (i >= 0) Lightbox.open(state.filtered, i);
        });
        await this.load();
    },

    async load() {
        const grid = document.getElementById('galleryGrid');
        const error = document.getElementById('errorState');
        if (!grid) return;
        error.hidden = true;
        document.getElementById('emptyState').hidden = true;

        if (!isConfigured()) {
            grid.innerHTML = '';
            document.getElementById('errorTitle').textContent = I18n.t('error.title');
            document.getElementById('errorMessage').textContent = I18n.t('error.setup');
            document.getElementById('btnRetry').hidden = true;
            error.hidden = false;
            grid.setAttribute('aria-busy', 'false');
            return;
        }

        grid.setAttribute('aria-busy', 'true');
        this._showSkeleton();

        try {
            const { data, error: err } = await getClient()
                .from(CONFIG.tableName)
                .select('id,image_url,thumb_url,storage_path,thumb_path,caption,width,height,created_at')
                .order('created_at', { ascending: false });
            if (err) throw err;
            state.posts = data || [];
            this._applyFilter();
        } catch (err) {
            console.error('[Gallery] load failed:', err);
            grid.innerHTML = '';
            document.getElementById('errorTitle').textContent = I18n.t('error.title');
            document.getElementById('errorMessage').textContent = err.message || '';
            document.getElementById('btnRetry').hidden = false;
            error.hidden = false;
        } finally {
            grid.setAttribute('aria-busy', 'false');
        }
    },

    setView(view) {
        state.view = view;
        store.set(CONFIG.cacheKeys.view, view);
        this.render();
    },

    cycleView() {
        const next = VIEWS[(VIEWS.indexOf(state.view) + 1) % VIEWS.length];
        this.setView(next);
        UI.toast(I18n.t(`view.${next}`), 'info', 1400);
    },

    render() {
        const grid = document.getElementById('galleryGrid');
        const empty = document.getElementById('emptyState');
        if (!grid) return;
        if (document.getElementById('errorState').hidden === false) return;

        grid.className = `gallery gallery-${state.view}`;
        grid.innerHTML = '';

        if (state.filtered.length === 0) {
            const filtering = state.query || state.favoritesOnly;
            const text = filtering ? I18n.t('empty.noResult')
                : (Auth.isAdmin() ? I18n.t('empty.textAdmin') : I18n.t('empty.text'));
            document.getElementById('emptyTitle').textContent = filtering ? '' : I18n.t('empty.title');
            document.getElementById('emptyTitle').hidden = !!filtering;
            document.getElementById('emptyText').textContent = text;
            empty.hidden = false;
        } else {
            empty.hidden = true;
            const frag = document.createDocumentFragment();
            state.filtered.forEach((p, i) => frag.appendChild(this._card(p, i)));
            grid.appendChild(frag);
        }
        this._updateStats();
    },

    _card(post, index) {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'photo-card is-loading';
        const caption = post.caption || '';
        card.setAttribute('aria-label', caption || I18n.t('lightbox.untitled'));
        if (post.width && post.height) card.style.setProperty('--ratio', `${post.width} / ${post.height}`);

        const fav = Favorites.has(post.id);
        const loading = index < 6 ? 'eager' : 'lazy';
        card.innerHTML = `
            <img src="${UI.escape(post.thumb_url || post.image_url)}" alt="${UI.escape(caption)}"
                 loading="${loading}" decoding="async"
                 ${post.width ? `width="${post.width}" height="${post.height}"` : ''}>
            ${fav ? '<span class="photo-card-fav" aria-hidden="true"><svg viewBox="0 0 24 24"><use href="#i-heart"/></svg></span>' : ''}
            ${caption ? `<span class="photo-card-caption">${UI.escape(caption)}</span>` : ''}`;

        const img = card.querySelector('img');
        const done = () => card.classList.replace('is-loading', 'is-loaded');
        if (img.complete && img.naturalWidth > 0) done();
        else { img.addEventListener('load', done, { once: true }); img.addEventListener('error', done, { once: true }); }

        card.addEventListener('click', () => Lightbox.open(state.filtered, index));
        return card;
    },

    _showSkeleton() {
        const grid = document.getElementById('galleryGrid');
        grid.className = `gallery gallery-${state.view}`;
        grid.innerHTML = '';
        const ratios = ['3 / 4', '1 / 1', '4 / 5', '3 / 4', '5 / 4', '2 / 3'];
        for (let i = 0; i < 8; i++) {
            const s = document.createElement('div');
            s.className = 'photo-card is-loading is-skeleton';
            s.style.setProperty('--ratio', ratios[i % ratios.length]);
            grid.appendChild(s);
        }
    },

    _applyFilter() {
        let list = [...state.posts];
        if (state.favoritesOnly) list = list.filter(p => Favorites.has(p.id));
        if (state.query) list = list.filter(p => (p.caption || '').toLowerCase().includes(state.query));
        const by = {
            'date-desc': (a, b) => new Date(b.created_at) - new Date(a.created_at),
            'date-asc': (a, b) => new Date(a.created_at) - new Date(b.created_at),
            'caption-asc': (a, b) => (a.caption || '').localeCompare(b.caption || '')
        };
        list.sort(by[state.sort]);
        state.filtered = list;
        this.render();
    },

    _updateStats() {
        const m = document.getElementById('memoryCount');
        const f = document.getElementById('favoriteCount');
        if (m) m.textContent = state.posts.length;
        if (f) f.textContent = state.posts.filter(p => Favorites.has(p.id)).length;
    },

    _bindControls() {
        document.getElementById('sortSelect')?.addEventListener('change', (e) => {
            state.sort = e.target.value;
            store.set(CONFIG.cacheKeys.sort, state.sort);
            this._applyFilter();
        });

        const bar = document.getElementById('searchBar');
        const input = document.getElementById('searchInput');
        const clear = document.getElementById('searchClear');
        const toggleSearch = () => {
            bar.hidden = !bar.hidden;
            document.querySelectorAll('[data-search-toggle]').forEach(b => b.setAttribute('aria-expanded', String(!bar.hidden)));
            if (!bar.hidden) setTimeout(() => input.focus(), 60);
        };
        document.querySelectorAll('[data-search-toggle]').forEach(b => b.addEventListener('click', toggleSearch));
        window.addEventListener('galetic:toggle-search', toggleSearch);

        input?.addEventListener('input', (e) => {
            state.query = e.target.value.toLowerCase().trim();
            clear.hidden = !e.target.value;
            this._applyFilter();
        });
        clear?.addEventListener('click', () => {
            input.value = '';
            state.query = '';
            clear.hidden = true;
            input.focus();
            this._applyFilter();
        });

        document.querySelectorAll('[data-view-toggle]').forEach(b => b.addEventListener('click', () => this.cycleView()));

        document.getElementById('filterFav')?.addEventListener('click', (e) => {
            state.favoritesOnly = !state.favoritesOnly;
            e.currentTarget.setAttribute('aria-pressed', String(state.favoritesOnly));
            this._applyFilter();
        });

        document.getElementById('btnRetry')?.addEventListener('click', () => this.load());
    }
};
