/* GALETIC — Theme (auto / light / dark) */

import { CONFIG } from './config.js';

const KEY = CONFIG.cacheKeys.theme;
let _mode = 'auto';
const mq = window.matchMedia('(prefers-color-scheme: dark)');

export const Theme = {
    init() {
        try { _mode = localStorage.getItem(KEY) || 'auto'; } catch {}
        this._apply();
        mq.addEventListener('change', () => { if (_mode === 'auto') this._apply(); });
        document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
            btn.addEventListener('click', () => {
                const isDark = document.documentElement.dataset.theme === 'dark';
                this.set(isDark ? 'light' : 'dark');
            });
        });
    },

    set(mode) {
        _mode = mode;
        try { localStorage.setItem(KEY, mode); } catch {}
        this._apply();
    },

    _apply() {
        const dark = _mode === 'dark' || (_mode === 'auto' && mq.matches);
        document.documentElement.dataset.theme = dark ? 'dark' : 'light';
        document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#111610' : '#F6F7F0');
    }
};
