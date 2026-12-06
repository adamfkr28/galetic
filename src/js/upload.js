/* ============================================================
   GALETIC — Upload (admin only)
   Setiap foto dikompres jadi 2 ukuran (full + thumb) di browser,
   jadi galeri cepat tanpa fitur image-transform berbayar.
   ============================================================ */

import { getClient } from './supabase.js';
import { CONFIG } from './config.js';
import { UI } from './ui.js';
import { Auth } from './auth.js';
import { I18n } from './i18n.js';

const state = { files: [], uploading: false };

const loadScript = (src) => new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = src; s.onload = res; s.onerror = () => rej(new Error('Gagal memuat konverter HEIC'));
    document.head.appendChild(s);
});

const isHeic = (f) => /heic|heif/i.test(f.type) || /\.(heic|heif)$/i.test(f.name);

export const Upload = {
    init() {
        document.querySelectorAll('[data-open-upload]').forEach(btn => {
            btn.addEventListener('click', () => {
                if (!Auth.isAdmin()) { UI.showAuthModal(); return; }
                this._reset();
                UI.showUploadModal();
            });
        });

        const dz = document.getElementById('dropZone');
        const input = document.getElementById('fileInput');
        if (!dz || !input) return;

        dz.addEventListener('click', () => input.click());
        dz.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); }
        });
        ['dragenter', 'dragover'].forEach(t => dz.addEventListener(t, (e) => { e.preventDefault(); dz.classList.add('is-dragover'); }));
        ['dragleave', 'drop'].forEach(t => dz.addEventListener(t, (e) => { e.preventDefault(); dz.classList.remove('is-dragover'); }));
        dz.addEventListener('drop', (e) => { if (e.dataTransfer.files.length) this._add(e.dataTransfer.files); });
        input.addEventListener('change', (e) => { if (e.target.files.length) this._add(e.target.files); input.value = ''; });
        document.getElementById('btnUploadConfirm')?.addEventListener('click', () => this._upload());
    },

    _reset() {
        state.files.forEach(f => URL.revokeObjectURL(f.preview));
        state.files = [];
        state.uploading = false;
        document.getElementById('captionInput').value = '';
        document.getElementById('uploadProgress').hidden = true;
        this._renderQueue();
    },

    _add(list) {
        const incoming = [...list];
        const room = CONFIG.upload.maxFiles - state.files.length;
        for (const file of incoming.slice(0, Math.max(room, 0))) {
            if (!file.type.startsWith('image/') && !isHeic(file)) {
                UI.toast(I18n.t('upload.notImage', { name: file.name }), 'error'); continue;
            }
            if (file.size > CONFIG.upload.maxFileSize) {
                UI.toast(I18n.t('upload.tooBig', { name: file.name }), 'error'); continue;
            }
            const preview = isHeic(file) ? '' : URL.createObjectURL(file);
            state.files.push({ file, preview, id: crypto.randomUUID() });
        }
        if (incoming.length > Math.max(room, 0)) UI.toast(I18n.t('upload.maxFiles', { n: CONFIG.upload.maxFiles }), 'info');
        this._renderQueue();
    },

    _renderQueue() {
        const queue = document.getElementById('uploadQueue');
        const has = state.files.length > 0;
        queue.hidden = !has;
        document.getElementById('captionField').hidden = !has;
        document.getElementById('btnUploadConfirm').disabled = !has || state.uploading;

        queue.innerHTML = '';
        state.files.forEach(f => {
            const item = document.createElement('div');
            item.className = 'upload-thumb';
            item.innerHTML = `${f.preview ? `<img src="${f.preview}" alt="">` : '<span class="upload-thumb-heic">HEIC</span>'}
                <button type="button" class="upload-thumb-remove" aria-label="${UI.escape(I18n.t('upload.remove'))}">×</button>`;
            item.querySelector('button').addEventListener('click', () => {
                if (f.preview) URL.revokeObjectURL(f.preview);
                state.files = state.files.filter(x => x.id !== f.id);
                this._renderQueue();
            });
            queue.appendChild(item);
        });
    },

    async _upload() {
        if (state.uploading || !state.files.length) return;
        if (!Auth.isAdmin()) { UI.showAuthModal(); return; }

        state.uploading = true;
        const total = state.files.length;
        const caption = document.getElementById('captionInput').value.trim().slice(0, 120);
        const fill = document.getElementById('progressFill');
        const text = document.getElementById('progressText');
        document.getElementById('uploadProgress').hidden = false;
        document.getElementById('btnUploadConfirm').disabled = true;

        const client = getClient();
        const bucket = client.storage.from(CONFIG.storageBucket);
        const uploaded = [];
        let done = 0;

        try {
            for (const item of state.files) {
                text.textContent = I18n.t('upload.progress', { n: done + 1, total });
                fill.style.width = `${(done / total) * 100}%`;

                let source = item.file;
                if (isHeic(source)) source = await this._heicToJpeg(source);

                const bitmap = await this._decode(source);
                const full = await this._encode(bitmap, CONFIG.upload.full);
                const thumb = await this._encode(bitmap, CONFIG.upload.thumb);
                bitmap.close?.();

                const base = `${new Date().getFullYear()}/${crypto.randomUUID()}`;
                const fullPath = `${base}.jpg`;
                const thumbPath = `${base}_thumb.jpg`;
                const opts = { contentType: 'image/jpeg', cacheControl: '31536000', upsert: false };

                const r1 = await bucket.upload(fullPath, full.blob, opts);
                if (r1.error) throw r1.error;
                uploaded.push(fullPath);
                const r2 = await bucket.upload(thumbPath, thumb.blob, opts);
                if (r2.error) throw r2.error;
                uploaded.push(thumbPath);

                const { error } = await client.from(CONFIG.tableName).insert({
                    image_url: bucket.getPublicUrl(fullPath).data.publicUrl,
                    thumb_url: bucket.getPublicUrl(thumbPath).data.publicUrl,
                    storage_path: fullPath,
                    thumb_path: thumbPath,
                    caption,
                    width: full.width,
                    height: full.height
                });
                if (error) throw error;

                done++;
                uploaded.length = 0;
            }

            fill.style.width = '100%';
            UI.toast(I18n.t('upload.done', { n: total }), 'success');
            setTimeout(() => {
                UI.closeModal('uploadModal');
                this._reset();
                window.dispatchEvent(new CustomEvent('galetic:refresh'));
            }, 500);
        } catch (err) {
            console.error('[Upload]', err);
            if (uploaded.length) await bucket.remove(uploaded).catch(() => {});
            UI.toast(I18n.t('upload.failed', { msg: err.message }), 'error', 6000);
            document.getElementById('uploadProgress').hidden = true;
            if (done > 0) window.dispatchEvent(new CustomEvent('galetic:refresh'));
        } finally {
            state.uploading = false;
            document.getElementById('btnUploadConfirm').disabled = state.files.length === 0;
        }
    },

    async _heicToJpeg(file) {
        if (!window.heic2any) await loadScript('https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js');
        const out = await window.heic2any({ blob: file, toType: 'image/jpeg', quality: 0.9 });
        return Array.isArray(out) ? out[0] : out;
    },

    async _decode(blob) {
        if ('createImageBitmap' in window) {
            try { return await createImageBitmap(blob, { imageOrientation: 'from-image' }); } catch {}
        }
        return new Promise((resolve, reject) => {
            const url = URL.createObjectURL(blob);
            const img = new Image();
            img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
            img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Gambar tidak bisa dibaca')); };
            img.src = url;
        });
    },

    _encode(source, { maxDimension, quality }) {
        const sw = source.width, sh = source.height;
        const ratio = Math.min(1, maxDimension / Math.max(sw, sh));
        const width = Math.round(sw * ratio), height = Math.round(sh * ratio);
        const canvas = document.createElement('canvas');
        canvas.width = width; canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, width, height);
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(source, 0, 0, width, height);
        return new Promise((resolve, reject) => {
            canvas.toBlob(b => b ? resolve({ blob: b, width, height }) : reject(new Error('Kompresi gagal')), 'image/jpeg', quality);
        });
    }
};
