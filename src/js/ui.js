/* GALETIC — UI utilities (toast, modal, confirm) */

import { I18n } from './i18n.js';

let _confirmResolver = null;
let _lastFocus = null;

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[m]));

export const UI = {
    escape: escapeHtml,

    init() {
        document.querySelectorAll('[data-close-modal]').forEach(el => {
            el.addEventListener('click', () => {
                const modal = el.closest('.modal');
                if (modal) this.closeModal(modal.id);
            });
        });
        document.getElementById('confirmOk')?.addEventListener('click', () => this._resolve(true));
        document.getElementById('confirmCancel')?.addEventListener('click', () => this._resolve(false));
    },

    toast(message, type = 'info', duration = 3500) {
        const box = document.getElementById('toastContainer');
        if (!box) return;
        const el = document.createElement('div');
        el.className = `toast is-${type}`;
        el.setAttribute('role', type === 'error' ? 'alert' : 'status');
        el.textContent = message;
        box.appendChild(el);
        setTimeout(() => {
            el.classList.add('is-leaving');
            setTimeout(() => el.remove(), 250);
        }, duration);
    },

    showModal(id) {
        const modal = document.getElementById(id);
        if (!modal) return;
        _lastFocus = document.activeElement;
        modal.hidden = false;
        document.body.style.overflow = 'hidden';
        setTimeout(() => modal.querySelector('input:not([hidden]), button.btn')?.focus(), 40);
        modal._trap = modal._trap || ((e) => {
            if (e.key !== 'Tab') return;
            const items = [...modal.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type=hidden]), select, textarea')]
                .filter(el => el.offsetParent !== null);
            if (!items.length) return;
            const first = items[0], last = items[items.length - 1];
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        });
        modal.addEventListener('keydown', modal._trap);
    },

    closeModal(id) {
        const modal = document.getElementById(id);
        if (!modal || modal.hidden) return;
        modal.hidden = true;
        if (!document.querySelector('.modal:not([hidden])')) document.body.style.overflow = '';
        if (id === 'confirmModal') this._resolve(false);
        _lastFocus?.focus?.();
    },

    closeAllModals() {
        document.querySelectorAll('.modal:not([hidden])').forEach(m => this.closeModal(m.id));
    },

    showAuthModal() { this.showModal('authModal'); },
    showUploadModal() { this.showModal('uploadModal'); },
    showError(msg) { this.toast(msg, 'error', 5000); },

    confirm(message, { title, confirmText } = {}) {
        return new Promise((resolve) => {
            _confirmResolver = resolve;
            document.getElementById('confirmTitle').textContent = title || I18n.t('lightbox.delete');
            document.getElementById('confirmText').textContent = message;
            document.getElementById('confirmOk').textContent = confirmText || I18n.t('common.delete');
            this.showModal('confirmModal');
        });
    },

    _resolve(value) {
        const fn = _confirmResolver;
        _confirmResolver = null;
        const modal = document.getElementById('confirmModal');
        if (modal && !modal.hidden) {
            modal.hidden = true;
            if (!document.querySelector('.modal:not([hidden])') && document.getElementById('lightbox')?.hidden !== false) {
                document.body.style.overflow = '';
            }
        }
        fn?.(value);
    }
};
