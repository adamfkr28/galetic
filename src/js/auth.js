/* ============================================================
   GALETIC — Auth (admin-only)
   Pengunjung bebas melihat. Hanya CONFIG.adminEmail yang bisa
   login, upload, dan hapus. (Penjagaan sebenarnya ada di RLS.)
   ============================================================ */

import { getClient } from './supabase.js';
import { CONFIG } from './config.js';
import { UI } from './ui.js';
import { I18n } from './i18n.js';

let _user = null;
const _listeners = new Set();

const isAdminUser = (u) =>
    !!u?.email && u.email.toLowerCase() === CONFIG.adminEmail.toLowerCase();

export const Auth = {
    async init() {
        const client = getClient();
        const { data: { session } } = await client.auth.getSession();
        await this._accept(session?.user || null, false);
        this._bindAuthModal();

        client.auth.onAuthStateChange((event, session) => {
            // jangan panggil API supabase lain langsung di dalam callback ini
            setTimeout(() => this._accept(session?.user || null, event === 'SIGNED_IN'), 0);
        });
    },

    getUser() { return _user; },
    isLoggedIn() { return !!_user; },
    isAdmin() { return isAdminUser(_user); },

    async _accept(user, announce) {
        if (user && !isAdminUser(user)) {
            // akun lain tidak punya hak apa pun → keluarkan
            await getClient().auth.signOut();
            _user = null;
            if (announce) UI.toast(I18n.t('auth.notAdmin'), 'error', 5000);
        } else {
            _user = user;
            if (announce && user) UI.toast(I18n.t('auth.welcome'), 'success');
        }
        document.body.classList.toggle('is-admin', this.isAdmin());
        this._render();
        _listeners.forEach(fn => fn(_user));
    },

    async signIn(email, password) {
        const { data, error } = await getClient().auth.signInWithPassword({ email, password });
        if (error) throw error;
        return data;
    },

    async signInWithMagicLink(email) {
        const { error } = await getClient().auth.signInWithOtp({
            email,
            options: {
                shouldCreateUser: false,
                emailRedirectTo: location.origin + location.pathname
            }
        });
        if (error) throw error;
    },

    async signOut() {
        await getClient().auth.signOut();
        _user = null;
        document.body.classList.remove('is-admin');
        this._render();
        _listeners.forEach(fn => fn(_user));
    },

    onUserChange(fn) {
        _listeners.add(fn);
        return () => _listeners.delete(fn);
    },

    _render() {
        const slot = document.getElementById('authState');
        if (!slot) return;
        slot.innerHTML = '';

        const btn = document.createElement('button');
        btn.type = 'button';
        if (this.isAdmin()) {
            btn.className = 'auth-link is-admin';
            btn.textContent = I18n.t('auth.signOut');
            btn.addEventListener('click', async () => {
                await this.signOut();
                UI.toast(I18n.t('auth.signedOut'), 'info');
            });
        } else {
            btn.className = 'auth-link';
            btn.textContent = I18n.t('auth.adminLogin');
            btn.addEventListener('click', () => UI.showAuthModal());
        }
        slot.appendChild(btn);
        window.dispatchEvent(new CustomEvent('galetic:auth-rendered'));
    },

    _bindAuthModal() {
        const form = document.getElementById('authForm');
        if (!form) return;

        const errEl = document.getElementById('authError');
        const showError = (msg) => { errEl.textContent = msg; errEl.hidden = false; };
        const hideError = () => { errEl.hidden = true; };

        form.querySelector('[data-toggle-password]')?.addEventListener('click', (e) => {
            const input = document.getElementById('authPassword');
            const show = input.type === 'password';
            input.type = show ? 'text' : 'password';
            e.currentTarget.setAttribute('aria-pressed', String(show));
        });

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            hideError();
            const email = document.getElementById('authEmail').value.trim();
            const password = document.getElementById('authPassword').value;
            if (!email || !password) return showError(I18n.t('auth.fillAll'));

            const btn = document.getElementById('authSubmit');
            const label = btn.textContent;
            btn.disabled = true;
            btn.textContent = I18n.t('common.wait');
            try {
                await this.signIn(email, password);
                UI.closeAllModals();
                form.reset();
            } catch (err) {
                showError(/invalid/i.test(err.message) ? I18n.t('auth.invalid') : err.message);
            } finally {
                btn.disabled = false;
                btn.textContent = label;
            }
        });

        document.getElementById('authMagic')?.addEventListener('click', async () => {
            hideError();
            const email = document.getElementById('authEmail').value.trim();
            if (!email) return showError(I18n.t('auth.enterEmail'));
            try {
                await this.signInWithMagicLink(email);
                UI.toast(I18n.t('auth.magicSent'), 'success', 5000);
            } catch (err) {
                showError(err.message);
            }
        });
    }
};
