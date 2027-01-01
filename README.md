# Carian ID DELIMa SKTBM

Murid memasukkan No. IC dan mendapat ID DELIMa serta kata laluan sendiri.

**Risiko yang diterima:** sesiapa yang ada IC murid boleh melihat kata laluannya. Galakkan murid menukar kata laluan selepas log masuk kali pertama.

## Fail

| Fail | Kegunaan |
|---|---|
| `index.html`, `script.js` | Borang carian dan paparan |
| `functions/api/carian.js` | Carian di pelayan, had carian gagal bagi satu alamat internet: 25 setiap 15 minit, 150 sehari |
| `pelayan/Kod.gs` | Salinan kod Apps Script tanpa kunci sebenar |

## Pemasangan

1. Google Sheet "ID DELIMA (DATA GITHUB)": File > Share > Publish to web > **Stop publishing**.
2. Extensions > Apps Script: tampal `pelayan/Kod.gs`, jalankan fungsi `sediakan` dan salin KUNCI daripada Execution log. Kemudian Deploy sebagai Web app (Execute as: Me, Who has access: Anyone).
3. Cloudflare > projek `carian-id-delima-sktbm` > Settings (Production): secret `DELIMA_URL` (pautan `/exec`) dan `DELIMA_KUNCI`, serta ikatan KV `CUBAAN` (sudah ditetapkan).
4. Deployments > Retry deployment supaya secret berkuat kuasa.

## Versi

- **v2.3** (2 Januari 2027): nombor versi naik sendiri.
- **v2.2** (2 Januari 2027): versi dan Unit ICT dipindahkan ke footer.
- **v2.1** (2 Januari 2027): kata laluan dipaparkan semula, had carian gagal.
- **v2.0** (2 Januari 2027): carian di pelayan, pautan CSV dibuang.

## Peraturan keselamatan

Repo ini umum. Jangan muat naik pautan Sheet, kunci, atau data murid. Sejarah repo masih mengandungi pautan CSV lama, jadi langkah 1 wajib.

Senarai penuh untuk guru: guna sistem Carian Maklumat Murid (log masuk diperlukan).

## Versi pada footer

- Tahun berubah sendiri setiap Januari.
- Nombor versi (`VERSI` dalam `script.js`) naik sendiri apabila fail laman di cabang `main` berubah. Perubahan README tidak dikira.
- Untuk versi besar, tukar `VERSI` sendiri. Semak tab **Actions** di GitHub jika versi tidak naik.
