# Carian ID DELIMa SKTBM

Murid memasukkan No. IC dan mendapat ID DELIMa sendiri. Kata laluan tidak dipaparkan.

## Fail

| Fail | Kegunaan |
|---|---|
| `index.html`, `script.js` | Borang carian dan paparan |
| `functions/api/carian.js` | Carian di pelayan, had 30 carian gagal setiap 15 minit |
| `pelayan/Kod.gs` | Salinan kod Apps Script tanpa kunci sebenar |

## Pemasangan

1. Google Sheet "ID DELIMA (DATA GITHUB)": File > Share > Publish to web > **Stop publishing**.
2. Extensions > Apps Script: tampal `pelayan/Kod.gs`, jalankan fungsi `sediakan` dan salin KUNCI daripada Execution log. Kemudian Deploy sebagai Web app (Execute as: Me, Who has access: Anyone).
3. Cloudflare > projek `carian-id-delima-sktbm` > Settings (Production): secret `DELIMA_URL` (pautan `/exec`) dan `DELIMA_KUNCI`, serta ikatan KV `CUBAAN` (sudah ditetapkan).
4. Deployments > Retry deployment supaya secret berkuat kuasa.

## Peraturan keselamatan

Repo ini umum. Jangan muat naik pautan Sheet, kunci, atau data murid. Sejarah repo masih mengandungi pautan CSV lama, jadi langkah 1 wajib.

Senarai penuh untuk guru: guna sistem Carian Maklumat Murid (log masuk diperlukan).
