/* ============================================================
   GALETIC — Bloom (interaksi bunga, sengaja dibuat tenang)
   1. Ilustrasi hero bergeser lembut mengikuti kursor / sentuhan
   2. Ketuk bunga → kelopak bergoyang sekali
   3. Satu semburan kelopak saat galeri dibuka
   Semua dimatikan bila pengguna memilih "reduce motion".
   ============================================================ */

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

export const Bloom = {
    init() {
        const hero = document.querySelector('.hero');
        const art = document.querySelector('.hero-art');
        if (!hero || !art) return;

        let raf = 0, tx = 0, ty = 0;
        const apply = () => {
            raf = 0;
            art.style.setProperty('--px', tx.toFixed(3));
            art.style.setProperty('--py', ty.toFixed(3));
        };
        const move = (e) => {
            if (reduce.matches) return;
            const r = hero.getBoundingClientRect();
            tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
            ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
            if (!raf) raf = requestAnimationFrame(apply);
        };
        hero.addEventListener('pointermove', move);
        hero.addEventListener('pointerleave', () => { tx = ty = 0; if (!raf) raf = requestAnimationFrame(apply); });

        art.querySelectorAll('[data-flower]').forEach(f => {
            f.addEventListener('click', () => {
                if (reduce.matches) return;
                f.classList.remove('is-swaying');
                void f.getBoundingClientRect();
                f.classList.add('is-swaying');
            });
            f.addEventListener('animationend', (e) => {
                if (e.animationName === 'sway') f.classList.remove('is-swaying');
            });
        });
    },

    burst(x, y) {
        if (reduce.matches) return;
        const colors = ['#E8AE12', '#F4C94A', '#FFFFFF', '#F2D6DA', '#E8AE12', '#FBEAEC'];
        const count = 16;
        for (let i = 0; i < count; i++) {
            const p = document.createElement('span');
            p.className = 'petal-fx';
            const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
            const dist = 90 + Math.random() * 140;
            p.style.cssText = `left:${x}px;top:${y}px;background:${colors[i % colors.length]};` +
                `--dx:${Math.cos(angle) * dist}px;--dy:${Math.sin(angle) * dist - 30}px;` +
                `--rot:${Math.random() * 360 - 180}deg;--d:${900 + Math.random() * 500}ms`;
            document.body.appendChild(p);
            p.addEventListener('animationend', () => p.remove(), { once: true });
        }
    }
};
