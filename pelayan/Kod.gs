/**
 * CARIAN ID DELIMA - PELAYAN DATA
 * Dipasang dalam Google Sheet "ID DELIMA (DATA GITHUB)" (Extensions > Apps Script).
 * 1. Pilih fungsi "sediakan" dan tekan Run. Salin KUNCI yang keluar dalam Execution log.
 * 2. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Salin pautan /exec.
 * Kunci dijana sendiri dan disimpan dalam Script Properties, bukan dalam kod ini.
 * Kunci terdedah: jalankan "tukarKunci", kemudian kemas kini DELIMA_KUNCI di Cloudflare.
 * Sheet kekal peribadi: JANGAN guna "Publish to web". Hanya satu rekod dihantar bagi setiap carian.
 * @OnlyCurrentDoc
 */
var NAMA_TAB = 'ID DELIMA MURID & IC';

/** Jalankan sekali semasa pemasangan: semak Sheet dan papar kunci */
function sediakan() {
  var D = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(NAMA_TAB);
  if (!D) throw new Error('Tab "' + NAMA_TAB + '" tidak dijumpai.');
  var simpanan = PropertiesService.getScriptProperties();
  if (!simpanan.getProperty('KUNCI')) simpanan.setProperty('KUNCI', Utilities.getUuid() + Utilities.getUuid());
  Logger.log('Rekod: ' + (D.getLastRow() - 1));
  Logger.log('KUNCI: ' + simpanan.getProperty('KUNCI'));
}
function tukarKunci() {
  PropertiesService.getScriptProperties().deleteProperty('KUNCI');
  sediakan();
}

function doGet() { return ContentService.createTextOutput('Pelayan Carian ID DELIMa aktif.'); }

function doPost(e) {
  var hasil;
  try {
    var p = JSON.parse(e.postData.contents);
    var kunci = PropertiesService.getScriptProperties().getProperty('KUNCI');
    if (!kunci || p.kunci !== kunci) hasil = { ok: false, ralat: 'Kunci tidak sah.' };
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
      return { nama: ambil(D[i], 'nama'), tahun: ambil(D[i], 'tahun'), kelas: ambil(D[i], 'kelas'), emel: ambil(D[i], 'emel'), laluan: ambil(D[i], 'password') };
    }
  }
  return null;
}
