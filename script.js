'use strict';
/* CARIAN ID DELIMA
   Carian dibuat di pelayan (/api/carian). Pelayar menerima satu rekod sahaja bagi setiap carian. */
const VERSI = '2.3'; // naik sendiri selepas setiap perubahan pada main (.github/workflows/versi.yml)
const $ = (id) => document.getElementById(id);
const papar = (id, ya) => $(id).classList.toggle('hidden', !ya);

let laluan = '';
function paparLaluan(nampak) {
    $('resLaluan').textContent = !laluan ? 'Hubungi guru kelas' : nampak ? laluan : '••••••••';
    papar('laluanBtns', !!laluan);
    $('togolBtn').innerHTML = `<i class="fa-regular fa-eye${nampak ? '-slash' : ''}"></i>`;
    $('togolBtn').setAttribute('aria-label', nampak ? 'Sembunyi kata laluan' : 'Papar kata laluan');
}
$('togolBtn').addEventListener('click', () => paparLaluan($('resLaluan').textContent !== laluan));

$('versi').textContent = 'v' + VERSI;
$('tahunKini').textContent = new Date().getFullYear(); // berubah sendiri setiap Januari

$('searchForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('searchBtn');
    papar('errorState', false);
    papar('resultState', false);
    papar('loadingState', true);
    btn.disabled = true;
    laluan = '';
    try {
        const res = await fetch('/api/carian', {
            method: 'POST',
            body: JSON.stringify({ ic: $('icInput').value })
        });
        const j = await res.json();
        if (!res.ok) throw new Error(j.ralat);
        $('resNama').textContent = j.nama || '-';
        $('resTahun').textContent = j.tahun || '-';
        $('resKelas').textContent = j.kelas || '-';
        $('resEmail').textContent = j.emel || '-';
        laluan = j.laluan || '';
        paparLaluan(false);
        papar('resultState', true);
    } catch (err) {
        $('errorMessage').textContent = err instanceof TypeError || err instanceof SyntaxError
            ? 'Pelayan tidak dapat dicapai. Semak sambungan internet.' : err.message;
        papar('errorState', true);
    } finally {
        papar('loadingState', false);
        btn.disabled = false;
    }
});

async function salin(teks) {
    try {
        await navigator.clipboard.writeText(teks);
        papar('copyAlert', true);
        setTimeout(() => papar('copyAlert', false), 2500);
    } catch (e) { /* pengguna masih boleh memilih teks sendiri */ }
}
$('copyBtn').addEventListener('click', () => salin($('resEmail').textContent));
$('copyLaluanBtn').addEventListener('click', () => salin(laluan));
