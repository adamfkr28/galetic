/* GALETIC — PWA install prompt */

let _deferred = null;

export const Install = {
    init() {
        const box = document.getElementById('installPrompt');
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            _deferred = e;
            let dismissed = false;
            try { dismissed = localStorage.getItem('galetic_install_dismissed') === '1'; } catch {}
            if (!dismissed && box) box.hidden = false;
        });
        document.getElementById('installAccept')?.addEventListener('click', async () => {
            if (!_deferred) return;
            _deferred.prompt();
            await _deferred.userChoice;
            _deferred = null;
            box.hidden = true;
        });
        document.getElementById('installDismiss')?.addEventListener('click', () => {
            box.hidden = true;
            try { localStorage.setItem('galetic_install_dismissed', '1'); } catch {}
        });
        window.addEventListener('appinstalled', () => { box.hidden = true; });
    }
};
