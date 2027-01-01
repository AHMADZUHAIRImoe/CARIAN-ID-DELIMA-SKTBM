// Cloudflare Pages Function: /api/carian
// Menerima satu No. IC dan memulangkan satu rekod sahaja, termasuk kata laluan DELIMa.
// Sesiapa yang ada IC murid boleh melihat kata laluannya, jadi had cubaan di bawah penting untuk menghalang tekaan IC.
// Secret di Cloudflare: DELIMA_URL (pautan Apps Script /exec), DELIMA_KUNCI (nilai KUNCI dalam Apps Script).
// Ikatan KV: CUBAAN (kiraan carian yang gagal).
// Had carian gagal bagi satu alamat internet (satu makmal berkongsi satu alamat)
const HAD = [
    { nama: 'gagal', had: 25, saat: 900, mesej: 'Terlalu banyak carian gagal. Cuba semula selepas 15 minit.' },
    { nama: 'harian', had: 150, saat: 86400, mesej: 'Terlalu banyak carian gagal hari ini. Hubungi guru kelas atau cuba esok.' }
];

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

    const alamat = request.headers.get('CF-Connecting-IP') || '-';
    const kunciKV = (h) => `${h.nama}:${alamat}`;
    const kiraan = await Promise.all(HAD.map(async (h) => Number(await env.CUBAAN.get(kunciKV(h))) || 0));
    const sekat = HAD.findLast((h, i) => kiraan[i] >= h.had);
    if (sekat) return jawab(429, { ralat: sekat.mesej });

    try {
        const r = await fetch(env.DELIMA_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({ kunci: env.DELIMA_KUNCI, ic })
        });
        const j = JSON.parse(await r.text());
        if (!j.ok) return jawab(502, { ralat: 'Pangkalan data menolak permintaan. Hubungi pentadbir sistem.' });
        if (!j.murid) {
            await Promise.all(HAD.map((h, i) => env.CUBAAN.put(kunciKV(h), String(kiraan[i] + 1), { expirationTtl: h.saat })));
            return jawab(404, { ralat: 'Rekod tidak dijumpai.' });
        }
        const { nama, tahun, kelas, emel, laluan } = j.murid;
        return jawab(200, { nama, tahun, kelas, emel, laluan });
    } catch (e) {
        return jawab(502, { ralat: 'Pangkalan data tidak dapat dicapai. Cuba sebentar lagi.' });
    }
}
