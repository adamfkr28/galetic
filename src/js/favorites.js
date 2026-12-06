/* GALETIC — Favorites (disimpan di browser pengunjung) */

import { CONFIG } from './config.js';

const KEY = CONFIG.cacheKeys.favorites;
let _set = new Set();
const _listeners = new Set();

export const Favorites = {
    init() {
        try { _set = new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch { _set = new Set(); }
    },
    has(id) { return _set.has(String(id)); },
    toggle(id) {
        id = String(id);
        _set.has(id) ? _set.delete(id) : _set.add(id);
        try { localStorage.setItem(KEY, JSON.stringify([..._set])); } catch {}
        _listeners.forEach(fn => fn(_set));
        return _set.has(id);
    },
    onChange(fn) { _listeners.add(fn); }
};
