// Cloudflare Pages Function: /api/carian
// Menerima satu No. IC dan memulangkan satu rekod TANPA kata laluan.
// Secret di Cloudflare: DELIMA_URL (pautan Apps Script /exec), DELIMA_KUNCI (nilai KUNCI dalam Apps Script).
// Ikatan KV: CUBAAN (kiraan carian yang gagal).
const HAD_GAGAL = 30;      // satu makmal berkongsi satu alamat internet
const TEMPOH_SEKAT = 900;  // saat

const jawab = (status, isi) => new Response(JSON.stringify(isi), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' }
});

export async function onRequestPost({ request, env }) {
    if (request.headers.get('Origin') !== new URL(request.url).origin) return jawab(403, { ralat: 'Permintaan tidak dibenarkan.' });
    if (!env.DELIMA_URL || !env.DELIMA_KUNCI || !env.CUBAAN) return jawab(503, { ralat: 'Sistem belum ditetapkan di Cloudflare. Hubungi pentadbir sistem.' });

    let ic = '';
    try { ic = String(JSON.parse(await request.text()).ic || '').replace(/\D/g, ''); } catch (e) { /* ditolak di bawah */ }
    if (ic.length !== 12) return jawab(400, { ralat: 'No. IC mesti 12 digit.' });

    const alamat = 'gagal:' + (request.headers.get('CF-Connecting-IP') || '-');
    const gagal = Number(await env.CUBAAN.get(alamat)) || 0;
    if (gagal >= HAD_GAGAL) return jawab(429, { ralat: 'Terlalu banyak carian gagal. Cuba semula selepas 15 minit.' });

    try {
        const r = await fetch(env.DELIMA_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({ kunci: env.DELIMA_KUNCI, ic })
        });
        const j = JSON.parse(await r.text());
        if (!j.ok) return jawab(502, { ralat: 'Pangkalan data menolak permintaan. Hubungi pentadbir sistem.' });
        if (!j.murid) {
            await env.CUBAAN.put(alamat, String(gagal + 1), { expirationTtl: TEMPOH_SEKAT });
            return jawab(404, { ralat: 'Rekod tidak dijumpai.' });
        }
        // Senarai medan ditetapkan di sini supaya kata laluan tidak boleh terlepas
        const { nama, tahun, kelas, emel } = j.murid;
        return jawab(200, { nama, tahun, kelas, emel });
    } catch (e) {
        return jawab(502, { ralat: 'Pangkalan data tidak dapat dicapai. Cuba sebentar lagi.' });
    }
}
