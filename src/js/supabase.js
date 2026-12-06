/* GALETIC — Supabase client singleton */

let _client = null;

export function initSupabase(url, key) {
    if (_client) return _client;
    if (!window.supabase) throw new Error('Supabase SDK gagal dimuat. Periksa koneksi internet.');
    _client = window.supabase.createClient(url, key, {
        auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true,
            flowType: 'pkce'
        }
    });
    return _client;
}

export function getClient() {
    if (!_client) throw new Error('Supabase belum diinisialisasi');
    return _client;
}
