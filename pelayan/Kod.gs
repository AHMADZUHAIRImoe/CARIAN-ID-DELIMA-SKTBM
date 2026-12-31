/**
 * CARIAN ID DELIMA - PELAYAN DATA
 * Dipasang dalam Google Sheet "ID DELIMA (DATA GITHUB)" (Extensions > Apps Script).
 * Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
 * Sheet kekal peribadi: JANGAN guna "Publish to web". Lajur Password tidak pernah dihantar.
 * @OnlyCurrentDoc
 */
var KUNCI = 'GANTI_DENGAN_KOD_RAWAK_SENDIRI'; // sekurang-kurangnya 20 aksara; sama dengan DELIMA_KUNCI di Cloudflare
var NAMA_TAB = 'ID DELIMA MURID & IC';

function doGet() { return ContentService.createTextOutput('Pelayan Carian ID DELIMa aktif.'); }

function doPost(e) {
  var hasil;
  try {
    var p = JSON.parse(e.postData.contents);
    if (KUNCI.indexOf('GANTI_') === 0 || p.kunci !== KUNCI) hasil = { ok: false, ralat: 'Kunci tidak sah.' };
    else hasil = { ok: true, murid: cari_(String(p.ic || '')) };
  } catch (x) {
    hasil = { ok: false, ralat: 'Ralat pelayan.' };
  }
  return ContentService.createTextOutput(JSON.stringify(hasil)).setMimeType(ContentService.MimeType.JSON);
}

/** IC yang disimpan sebagai nombor hilang angka 0 di hadapan; pulihkan kepada 12 digit */
function ic_(v) {
  var d = String(v).replace(/\D/g, '');
  return d && d.length < 12 ? ('000000000000' + d).slice(-12) : d;
}

function cari_(ic) {
  if (!/^\d{12}$/.test(ic)) return null;
  var D = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(NAMA_TAB).getDataRange().getValues();
  var T = D[0].map(function (x) { return String(x).trim().toLowerCase(); });
  var ambil = function (b, nama) { var i = T.indexOf(nama); return i < 0 ? '' : String(b[i]).trim(); };
  for (var i = 1; i < D.length; i++) {
    if (ic_(ambil(D[i], 'ic')) === ic) {
      return { nama: ambil(D[i], 'nama'), tahun: ambil(D[i], 'tahun'), kelas: ambil(D[i], 'kelas'), emel: ambil(D[i], 'emel') };
    }
  }
  return null;
}
