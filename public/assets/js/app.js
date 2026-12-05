/**
 * assets/js/app.js
 * E-SPPD Dinas Kesehatan Kota Tangerang Selatan
 * Aplikasi Pengelolaan SPPD, Kontrol Pagu Anggaran, Cetak Dokumen Resmi & Rekap
 */

// Endpoint API mengarah langsung ke Laravel Local MySQL Backend (/api)
const API_URL = "/api/gas";
const API_BASE = "/api";
const LOGO_TANGSEL = "https://upload.wikimedia.org/wikipedia/commons/e/e1/Lambang_Kota_Tangerang_Selatan.png";

let stateSppd = [];
var statePegawai = window.statePegawai || [];
let stateWilayah = [];
let stateHargaHarian = [];
let selectedIds = new Set();
let sppdCurrentPage = 1;
let sppdRowsPerPage = 10;
let wilayahCurrentPage = 1;
let wilayahRowsPerPage = 10;
let uangHarianCurrentPage = 1;
let uangHarianRowsPerPage = 10;

const DEFAULT_PAGU = {
  perUp: 100000000,
  perTup: 100000000,
  perTriwulan: 210871900,
  perTrimester: 250000000,
  paguMurniTotal: 836371900,
  paguPerubahanTotal: 883371900,
  maxLimitPegawaiPerUp: 106,
  maxLimitPegawaiPerTahun: 106,
  npd: {
    pagu_murni_total: 836371900,
    pagu_perubahan_total: 883371900,
    tol: { murni: 0, perubahan: 0, tw: [7500000, 7500000, 7500000, 7500000], ak: [5002500, 4529000, 7500000, 0], tup: 0 },
    luar: { murni: 686371900, perubahan: 783371900, tw: [105000000, 260000000, 162000000, 159371900], ak: [64909500, 115552152, 271300951, 0], tup: 0 },
    dalam: { murni: 150000000, perubahan: 100000000, tw: [25000000, 42000000, 42000000, 41000000], ak: [7000000, 6900000, 9200000, 0], tup: 0 }
  }
};

// Standar Biaya Transportasi Perjalanan Dinas (Asal: Tangerang Selatan -> Tujuan, Satuan: PP)
const STANDAR_BIAYA_TRANSPORT = [
  // 1. Banten
  { label: 'Kabupaten Lebak', biaya: 1110000, keywords: ['kabupaten lebak', 'kab. lebak', 'kab lebak', 'lebak', 'rangkasbitung'] },
  { label: 'Kabupaten Pandeglang', biaya: 1082000, keywords: ['kabupaten pandeglang', 'kab. pandeglang', 'kab pandeglang', 'pandeglang'] },
  { label: 'Kabupaten Serang', biaya: 694000, keywords: ['kabupaten serang', 'kab. serang', 'kab serang'] },
  { label: 'Kota Serang', biaya: 694000, keywords: ['kota serang', 'serang'] },
  { label: 'Kabupaten Tangerang', biaya: 500000, keywords: ['kabupaten tangerang', 'kab. tangerang', 'kab tangerang', 'tigaraksa'] },
  { label: 'Kota Cilegon', biaya: 940000, keywords: ['kota cilegon', 'cilegon', 'merak'] },
  { label: 'Kota Tangerang', biaya: 300000, keywords: ['kota tangerang'] },

  // 2. Jawa Barat
  { label: 'Kab/Kota Bekasi, Kab/Kota Bogor, Kota Depok', biaya: 572000, keywords: ['kabupaten bekasi', 'kab. bekasi', 'kab bekasi', 'kota bekasi', 'bekasi', 'cikarang', 'kabupaten bogor', 'kab. bogor', 'kab bogor', 'kota bogor', 'bogor', 'cibinong', 'kota depok', 'depok'] },
  { label: 'Kab. Karawang, Kab. Purwakarta, Kab. Cianjur', biaya: 700000, keywords: ['kabupaten karawang', 'kab. karawang', 'kab karawang', 'karawang', 'kabupaten purwakarta', 'kab. purwakarta', 'kab purwakarta', 'purwakarta', 'kabupaten cianjur', 'kab. cianjur', 'kab cianjur', 'cianjur'] },
  { label: 'Kab. Subang, Kab/Kota Bandung, Kota Cimahi, Kab. Bandung Barat, Kab/Kota Sukabumi', biaya: 900000, keywords: ['kabupaten subang', 'kab. subang', 'kab subang', 'subang', 'kabupaten bandung barat', 'kab. bandung barat', 'kab bandung barat', 'bandung barat', 'lembang', 'ngamprah', 'kabupaten bandung', 'kab. bandung', 'kab bandung', 'kota bandung', 'bandung', 'soreang', 'kota cimahi', 'cimahi', 'kabupaten sukabumi', 'kab. sukabumi', 'kab sukabumi', 'kota sukabumi', 'sukabumi', 'pelabuhanratu'] },
  { label: 'Kab/Kota Tasikmalaya, Kab. Garut, Kab. Majalengka, Kab. Sumedang, Kab. Indramayu', biaya: 1200000, keywords: ['kabupaten tasikmalaya', 'kab. tasikmalaya', 'kab tasikmalaya', 'kota tasikmalaya', 'tasikmalaya', 'tasik', 'kabupaten garut', 'kab. garut', 'kab garut', 'garut', 'kabupaten majalengka', 'kab. majalengka', 'kab majalengka', 'majalengka', 'kabupaten sumedang', 'kab. sumedang', 'kab sumedang', 'sumedang', 'kabupaten indramayu', 'kab. indramayu', 'kab indramayu', 'indramayu'] },
  { label: 'Kab/Kota Cirebon, Kab. Kuningan, Kab. Ciamis, Kota Banjar, Kota Pangandaran', biaya: 1400000, keywords: ['kabupaten cirebon', 'kab. cirebon', 'kab cirebon', 'kota cirebon', 'cirebon', 'sumber', 'kabupaten kuningan', 'kab. kuningan', 'kab kuningan', 'kuningan', 'kabupaten ciamis', 'kab. ciamis', 'kab ciamis', 'ciamis', 'kota banjar', 'banjar', 'kabupaten pangandaran', 'kab. pangandaran', 'kota pangandaran', 'pangandaran'] },

  // 3 - 9. Provinsi Lainnya
  { label: 'DKI Jakarta', biaya: 572000, keywords: ['dki jakarta', 'jakarta pusat', 'jakarta selatan', 'jakarta barat', 'jakarta timur', 'jakarta utara', 'kepulauan seribu', 'jakarta', 'dki'] },
  { label: 'Lampung', biaya: 2500000, keywords: ['bandar lampung', 'kota metro', 'lampung selatan', 'lampung tengah', 'lampung utara', 'lampung barat', 'lampung timur', 'lampung', 'tanggamus', 'pesawaran', 'pringsewu'] },
  { label: 'DIY (Yogyakarta)', biaya: 2500000, keywords: ['daerah istimewa yogyakarta', 'di yogyakarta', 'd.i. yogyakarta', 'yogyakarta', 'jogjakarta', 'jogja', 'yogya', 'sleman', 'bantul', 'kulon progo', 'gunungkidul', 'gunung kidul', 'diy'] },
  { label: 'Jawa Tengah', biaya: 2000000, keywords: ['jawa tengah', 'jateng', 'semarang', 'surakarta', 'solo', 'magelang', 'pekalongan', 'tegal', 'salatiga', 'banyumas', 'purwokerto', 'cilacap', 'kebumen', 'purworejo', 'wonosobo', 'temanggung', 'kendal', 'demak', 'grobogan', 'pati', 'kudus', 'jepara', 'rembang', 'blora', 'sragen', 'karanganyar', 'wonogiri', 'sukoharjo', 'klaten', 'boyolali', 'brebes', 'pemalang', 'batang', 'purbalingga', 'banjarnegara'] },
  { label: 'Jawa Timur', biaya: 3500000, keywords: ['jawa timur', 'jatim', 'surabaya', 'malang', 'batu', 'sidoarjo', 'gresik', 'mojokerto', 'pasuruan', 'probolinggo', 'banyuwangi', 'jember', 'kediri', 'blitar', 'madiun', 'tulungagung', 'ponorogo', 'pacitan', 'trenggalek', 'nganjuk', 'jombang', 'bojonegoro', 'tuban', 'lamongan', 'lumajang', 'bondowoso', 'situbondo', 'ngawi', 'magetan', 'bangkalan', 'sampang', 'pamekasan', 'sumenep', 'madura'] },
  { label: 'Sumatera Selatan', biaya: 3000000, keywords: ['sumatera selatan', 'sumsel', 'palembang', 'prabumulih', 'lubuklinggau', 'lubuk linggau', 'pagar alam', 'pagaralam', 'banyuasin', 'ogan ilir', 'ogan komering', 'muara enim', 'lahat', 'musi'] },
  { label: 'Bali', biaya: 5500000, keywords: ['provinsi bali', 'pulau bali', 'denpasar', 'badung', 'gianyar', 'tabanan', 'buleleng', 'singaraja', 'klungkung', 'bangli', 'karangasem', 'jembrana', 'kuta', 'ubud', 'nusa dua', 'sanur', 'bali'] }
];

const DAFTAR_KOTA_STANDAR_TRANSPORT = [
  'Kabupaten Lebak', 'Kabupaten Pandeglang', 'Kabupaten Serang', 'Kabupaten Tangerang', 'Kota Cilegon', 'Kota Serang', 'Kota Tangerang',
  'Kabupaten Bekasi', 'Kota Bekasi', 'Kabupaten Bogor', 'Kota Bogor', 'Kota Depok',
  'Kabupaten Karawang', 'Kabupaten Purwakarta', 'Kabupaten Cianjur',
  'Kabupaten Subang', 'Kabupaten Bandung', 'Kota Bandung', 'Kota Cimahi', 'Kabupaten Bandung Barat', 'Kabupaten Sukabumi', 'Kota Sukabumi',
  'Kabupaten Tasikmalaya', 'Kota Tasikmalaya', 'Kabupaten Garut', 'Kabupaten Majalengka', 'Kabupaten Sumedang', 'Kabupaten Indramayu',
  'Kabupaten Cirebon', 'Kota Cirebon', 'Kabupaten Kuningan', 'Kabupaten Ciamis', 'Kota Banjar', 'Kota Pangandaran',
  'DKI Jakarta', 'Lampung', 'DIY', 'Jawa Tengah', 'Jawa Timur', 'Sumatera Selatan', 'Bali'
];

function getStandarBiayaTransport(kotaKab, tempatTujuan = '') {
  const rawKota = String(kotaKab || '').toLowerCase().trim().replace(/\s+/g, ' ');
  const rawTujuan = String(tempatTujuan || '').toLowerCase().trim().replace(/\s+/g, ' ');
  const combined = `${rawKota} ${rawTujuan}`.trim();

  if (!combined) return null;

  // Jika tujuan murni Tangerang Selatan (asal keberangkatan), tidak dikenakan limit tabel luar kota kecuali ada kota tujuan lain
  if ((rawKota === 'tangerang selatan' || rawKota === 'kota tangerang selatan' || rawKota === 'tangsel') && !rawTujuan) {
    return null;
  }

  // Cari pencocokan pada kolom kota_kabupaten terlebih dahulu (urutkan keyword terpanjang agar spesifik, misal "kabupaten tangerang" sebelum "tangerang")
  const checkText = (txt) => {
    if (!txt) return null;
    // Abaikan kata "tangerang selatan" agar tidak salah terdeteksi sebagai "tangerang" atau "sumatera selatan"
    const cleaned = txt.replace(/kota\s+tangerang\s+selatan|tangerang\s+selatan|tangsel/g, '').trim();
    if (!cleaned) return null;

    let bestMatch = null;
    let bestKeywordLen = 0;

    for (const group of STANDAR_BIAYA_TRANSPORT) {
      for (const kw of group.keywords) {
        const escapedKw = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`(^|[^a-z0-9])${escapedKw}([^a-z0-9]|$)`, 'i');
        if (regex.test(cleaned)) {
          if (kw.length > bestKeywordLen) {
            bestKeywordLen = kw.length;
            bestMatch = {
              label: group.label,
              biaya: group.biaya,
              matchedKeyword: kw
            };
          }
        }
      }
    }
    return bestMatch;
  };

  return checkText(rawKota) || checkText(rawTujuan) || null;
}

function cekApakahTransportBbmMelebihiPagu(biayaTransport, biayaBbm, kotaKab, tempatTujuan = '') {
  const standar = getStandarBiayaTransport(kotaKab, tempatTujuan);
  const trans = Number(biayaTransport || 0);
  const bbm = Number(biayaBbm || 0);
  const totalTransBbm = trans + bbm;

  if (!standar) {
    return {
      hasStandard: false,
      isExceeded: false,
      totalTransBbm,
      maxPagu: 0,
      selisih: 0,
      labelTujuan: ''
    };
  }

  const isExceeded = totalTransBbm > standar.biaya;
  return {
    hasStandard: true,
    isExceeded,
    totalTransBbm,
    maxPagu: standar.biaya,
    selisih: Math.max(0, totalTransBbm - standar.biaya),
    labelTujuan: standar.label
  };
}

let PAGU_CONFIG = JSON.parse(localStorage.getItem('SPPD_PAGU_CONFIG_V2') || 'null') || DEFAULT_PAGU;
if (typeof PAGU_CONFIG.perTup === 'undefined') {
  PAGU_CONFIG.perTup = DEFAULT_PAGU.perTup;
}
PAGU_CONFIG.maxLimitPegawaiPerUp = 106;
PAGU_CONFIG.maxLimitPegawaiPerTahun = 106;

window.addEventListener('DOMContentLoaded', () => {
  // Bersihkan seluruh cache lokal & URL lama agar hanya menggunakan data live dari Netlify Proxy
  localStorage.removeItem('SPPD_GAS_API_URL');
  localStorage.removeItem('LOCAL_CACHE_SPPD');
  localStorage.removeItem('LOCAL_CACHE_PEGAWAI');
  localStorage.removeItem('LOCAL_CACHE_PEGAWAI_V1');
  localStorage.removeItem('LOCAL_CACHE_PEGAWAI_V2');
  localStorage.removeItem('LOCAL_CACHE_PEGAWAI_V3');

  ensureTupOptionsInSelects();
  ensureBulkEditUI();
  setupInputHistoryAutocomplete();
  loadInitialData();

  if (window.innerWidth < 768 && localStorage.getItem('SPPD_MOBILE_DASH_COLLAPSED') === 'true') {
    toggleMobileDashboard(false);
  }
});

// Pastikan opsi "TUP" selalu tersedia di dropdown filterUp dan no_up
function ensureTupOptionsInSelects() {
  const filterUp = document.getElementById('filterUp');
  if (filterUp && !Array.from(filterUp.options).some(o => o.value === 'TUP')) {
    const opt = document.createElement('option');
    opt.value = 'TUP';
    opt.textContent = 'TUP (Tambahan Uang Persediaan)';
    filterUp.appendChild(opt);
  }

  const noUp = document.getElementById('no_up');
  if (noUp && !Array.from(noUp.options).some(o => o.value === 'TUP')) {
    const opt = document.createElement('option');
    opt.value = 'TUP';
    opt.textContent = 'TUP (Pencairan TUP)';
    noUp.appendChild(opt);
  }
}

// Buat tombol & modal Edit Massal (Bulk Edit) secara dinamis jika belum ada di index.html
function ensureBulkEditUI() {
  const batchBar = document.getElementById('batchActionBar');
  if (batchBar && !document.getElementById('btnOpenBulkEdit')) {
    const btnWrap = batchBar.querySelector('div:last-child');
    if (btnWrap) {
      const btn = document.createElement('button');
      btn.id = 'btnOpenBulkEdit';
      btn.type = 'button';
      btn.onclick = openBulkEditModal;
      btn.className = 'px-3.5 py-1.5 rounded-lg text-xs font-bold bg-rose-500 hover:bg-rose-400 text-white transition shadow flex items-center gap-1';
      btn.innerHTML = '✏️ Edit Massal UP / Jenis';
      btnWrap.prepend(btn);
    }
  }

  if (!document.getElementById('modalBulkEdit')) {
    const upOptions = Array.from({ length: 20 }, (_, i) => `<option value="UP ${i + 1}">UP ${i + 1} (Pencairan Tahap ${i + 1})</option>`).join('') +
      `<option value="TUP">TUP (Tambahan Uang Persediaan)</option>`;

    const modalHtml = `
      <div id="modalBulkEdit" class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 hidden items-center justify-center p-4 no-print">
        <div class="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
          <div class="px-6 py-4 bg-teal-900 text-white flex justify-between items-center">
            <h3 class="font-bold text-base">✏️ Edit Massal Kelompok UP & Jenis Perjalanan</h3>
            <button type="button" onclick="closeBulkEditModal()" class="text-teal-200 hover:text-white text-xl leading-none">×</button>
          </div>
          <form onsubmit="submitBulkEdit(event)" class="p-6 space-y-4 text-xs">
            <div class="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
              Data yang akan diubah sekaligus: <strong id="bulkEditCountText">0 baris terpilih</strong>.
              <p class="mt-1 text-[11px] text-amber-700">Pilih bagian yang ingin diubah (biarkan "-- Tidak Diubah --" jika hanya ingin mengubah salah satu).</p>
            </div>
            <div>
              <label class="block font-bold text-slate-700 uppercase mb-1">Ubah Kelompok / No. UP Pencairan Menjadi:</label>
              <select id="bulk_no_up" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white font-semibold text-emerald-700">
                <option value="">-- Tidak Diubah --</option>
                ${upOptions}
              </select>
            </div>
            <div>
              <label class="block font-bold text-slate-700 uppercase mb-1">Ubah Jenis Perjalanan Dinas Menjadi:</label>
              <select id="bulk_jenis_perjalanan" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white font-semibold text-slate-800">
                <option value="">-- Tidak Diubah --</option>
                <option value="Dalam Daerah">Dalam Daerah (5.1.02.04.001.00003)</option>
                <option value="Luar Daerah">Luar Daerah / Biasa (5.1.02.04.001.00001)</option>
                <option value="E-Tol">Belanja Jasa Jalan / E-Tol (5.1.02.02.01.0054)</option>
              </select>
            </div>
            <div class="flex justify-end space-x-2 pt-3 border-t border-slate-200">
              <button type="button" onclick="closeBulkEditModal()" class="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold">Batal</button>
              <button type="submit" id="btnSubmitBulkEdit" class="px-5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-bold shadow">💾 Terapkan Perubahan Massal</button>
            </div>
          </form>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
  }
}

function openBulkEditModal() {
  const targets = getTargetItemsForDoc();
  if (targets.length === 0) {
    if (typeof twAlert === 'function') {
      twAlert('Tidak Ada Data', 'Centang minimal 1 baris data di tabel (atau tampilkan data melalui filter) untuk diedit secara massal!', 'warning');
    } else {
      alert('Centang minimal 1 baris data terlebih dahulu!');
    }
    return;
  }

  const labelMode = selectedIds.size > 0
    ? `${selectedIds.size} data yang dicentang`
    : `Seluruh ${targets.length} data yang tampil di filter saat ini`;

  document.getElementById('bulkEditCountText').textContent = labelMode;
  document.getElementById('bulk_no_up').value = '';
  document.getElementById('bulk_jenis_perjalanan').value = '';

  const modal = document.getElementById('modalBulkEdit');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeBulkEditModal() {
  const modal = document.getElementById('modalBulkEdit');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

async function submitBulkEdit(e) {
  e.preventDefault();
  const newUp = document.getElementById('bulk_no_up').value;
  const newJenis = document.getElementById('bulk_jenis_perjalanan').value;

  if (!newUp && !newJenis) {
    twAlert('Pilih Perubahan', 'Silakan pilih Kelompok UP atau Jenis Perjalanan yang ingin diubah terlebih dahulu.', 'warning');
    return;
  }

  const targets = getTargetItemsForDoc();
  if (targets.length === 0) return;

  const infoPerubahan = [
    newUp ? `Kelompok Pencairan ➔ ${newUp}` : null,
    newJenis ? `Jenis Perjalanan ➔ ${newJenis}` : null
  ].filter(Boolean).join('\n');

  const ok = await twConfirm(
    'Konfirmasi Edit Massal',
    `Apakah Anda yakin ingin mengubah ${targets.length} data sekaligus?\n\n${infoPerubahan}`,
    { type: 'warning', confirmText: 'Ya, Ubah Semua', cancelText: 'Batal' }
  );
  if (!ok) return;

  const btn = document.getElementById('btnSubmitBulkEdit');
  btn.disabled = true;
  const originalText = btn.textContent;

  let sukses = 0;
  let gagal = 0;

  for (let i = 0; i < targets.length; i++) {
    const item = targets[i];
    btn.textContent = `⏳ Memproses (${i + 1}/${targets.length})...`;

    const updatedPayload = {
      ...item,
      no_up: newUp ? newUp : (item.no_up || 'UP 1'),
      jenis_perjalanan: newJenis ? newJenis : item.jenis_perjalanan
    };

    try {
      const res = await callBackend('updateSppd', updatedPayload);
      if (res && res.status === 'success') {
        sukses++;
      } else {
        gagal++;
      }
    } catch (err) {
      console.error('Gagal update item:', item.id, err);
      gagal++;
    }
  }

  btn.disabled = false;
  btn.textContent = originalText;
  closeBulkEditModal();
  await loadInitialData();

  if (gagal === 0) {
    twAlert('Edit Massal Berhasil', `${sukses} data berhasil diperbarui secara serentak.`, 'success');
  } else {
    twAlert('Selesai dengan Catatan', `Berhasil: ${sukses} data, Gagal: ${gagal} data.`, 'warning');
  }
}

function getPaguTotals() {
  const n = PAGU_CONFIG.npd || DEFAULT_PAGU.npd;
  const totTolTw = (n.tol && Array.isArray(n.tol.tw) ? n.tol.tw : DEFAULT_PAGU.npd.tol.tw).reduce((a, b) => a + Number(b || 0), 0);
  const totLuarTw = (n.luar && Array.isArray(n.luar.tw) ? n.luar.tw : DEFAULT_PAGU.npd.luar.tw).reduce((a, b) => a + Number(b || 0), 0);
  const totDalamTw = (n.dalam && Array.isArray(n.dalam.tw) ? n.dalam.tw : DEFAULT_PAGU.npd.dalam.tw).reduce((a, b) => a + Number(b || 0), 0);

  // Rincian Pagu Murni & Pagu Perubahan sesuai ketetapan Dinkes Tangsel
  const luarMurni = Number((n.luar && typeof n.luar.murni !== 'undefined') ? n.luar.murni : 686371900) || 686371900;
  const luarPerubahan = Number((n.luar && typeof n.luar.perubahan !== 'undefined') ? n.luar.perubahan : 783371900) || 783371900;
  const dalamMurni = Number((n.dalam && typeof n.dalam.murni !== 'undefined') ? n.dalam.murni : 150000000) || 150000000;
  const dalamPerubahan = Number((n.dalam && typeof n.dalam.perubahan !== 'undefined') ? n.dalam.perubahan : 100000000) || 100000000;
  const tolMurni = Number((n.tol && typeof n.tol.murni !== 'undefined') ? n.tol.murni : 0);
  const tolPerubahan = Number((n.tol && typeof n.tol.perubahan !== 'undefined') ? n.tol.perubahan : 0);

  const murniTotal = luarMurni + dalamMurni + tolMurni;
  const perubahanTotal = luarPerubahan + dalamPerubahan + tolPerubahan;
  const etolActive = tolPerubahan > 0 ? tolPerubahan : (tolMurni > 0 ? tolMurni : totTolTw);

  return {
    etol: etolActive,
    etolTw: totTolTw,
    tolMurni,
    tolPerubahan,
    luarMurni,
    luarPerubahan,
    luarTw: totLuarTw,
    luarDaerah: luarPerubahan,
    dalamMurni,
    dalamPerubahan,
    dalamTw: totDalamTw,
    dalamDaerah: dalamPerubahan,
    murniTotal,
    perubahanTotal,
    totalMurniPlusTol: murniTotal + (tolMurni > 0 ? 0 : totTolTw),
    totalPerubahanPlusTol: perubahanTotal + (tolPerubahan > 0 ? 0 : totTolTw),
    total: perubahanTotal
  };
}

async function callBackend(action, payload = null) {
  const headers = {
    'Accept': 'application/json',
    'Content-Type': 'application/json'
  };
  if (window.CSRF_TOKEN) {
    headers['X-CSRF-TOKEN'] = window.CSRF_TOKEN;
  }

  if (action === 'init') {
    const res = await fetch(`${API_URL}?action=init`, { method: 'GET', headers });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  }
  if (action === 'getPegawai') {
    const res = await fetch(`${API_BASE}/pegawai`, { method: 'GET', headers });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  }
  if (action === 'createSppd') {
    const res = await fetch(`${API_BASE}/sppd`, { method: 'POST', headers, body: JSON.stringify(payload) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
    return data;
  }
  if (action === 'updateSppd') {
    const res = await fetch(`${API_BASE}/sppd/${encodeURIComponent(payload.id)}`, { method: 'PUT', headers, body: JSON.stringify(payload) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
    return data;
  }
  if (action === 'deleteSppd') {
    const res = await fetch(`${API_BASE}/sppd/${encodeURIComponent(payload.id)}`, { method: 'DELETE', headers });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
    return data;
  }
  if (action === 'createPegawai') {
    const res = await fetch(`${API_BASE}/pegawai`, { method: 'POST', headers, body: JSON.stringify(payload) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
    return data;
  }
  if (action === 'updatePegawai') {
    const targetNip = payload.old_nip || payload.nip;
    const res = await fetch(`${API_BASE}/pegawai/${encodeURIComponent(targetNip)}`, { method: 'PUT', headers, body: JSON.stringify(payload) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
    return data;
  }
  if (action === 'deletePegawai') {
    const res = await fetch(`${API_BASE}/pegawai/${encodeURIComponent(payload.nip)}`, { method: 'DELETE', headers });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
    return data;
  }
  if (action === 'getWilayah') {
    const res = await fetch(`${API_BASE}/wilayah`, { method: 'GET', headers });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  }
  if (action === 'createWilayah') {
    const res = await fetch(`${API_BASE}/wilayah`, { method: 'POST', headers, body: JSON.stringify(payload) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
    return data;
  }
  if (action === 'updateWilayah') {
    const res = await fetch(`${API_BASE}/wilayah/${encodeURIComponent(payload.id)}`, { method: 'PUT', headers, body: JSON.stringify(payload) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
    return data;
  }
  if (action === 'deleteWilayah') {
    const res = await fetch(`${API_BASE}/wilayah/${encodeURIComponent(payload.id)}`, { method: 'DELETE', headers });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
    return data;
  }
  if (action === 'getHargaHarian') {
    const res = await fetch(`${API_BASE}/harga-harian`, { method: 'GET', headers });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  }
  if (action === 'createHargaHarian') {
    const res = await fetch(`${API_BASE}/harga-harian`, { method: 'POST', headers, body: JSON.stringify(payload) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
    return data;
  }
  if (action === 'updateHargaHarian') {
    const res = await fetch(`${API_BASE}/harga-harian/${encodeURIComponent(payload.id)}`, { method: 'PUT', headers, body: JSON.stringify(payload) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
    return data;
  }
  if (action === 'deleteHargaHarian') {
    const res = await fetch(`${API_BASE}/harga-harian/${encodeURIComponent(payload.id)}`, { method: 'DELETE', headers });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
    return data;
  }
  if (action === 'savePagu') {
    const res = await fetch(`${API_BASE}/pagu`, { method: 'POST', headers, body: JSON.stringify(payload) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
    return data;
  }

  const res = await fetch(API_URL, {
    method: 'POST',
    headers,
    body: JSON.stringify({ action, payload })
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.json();
}

function perbaikiGelarEYD(teks) {
  if (!teks) return '';
  let s = String(teks).trim().replace(/\s+/g, ' ');
  s = s.replace(/^dr\b\.?\s*/i, (m) => m[0] === 'd' ? 'dr. ' : 'Dr. ');
  s = s.replace(/^drs\b\.?\s*/i, 'Drs. ');
  s = s.replace(/^dra\b\.?\s*/i, 'Dra. ');
  s = s.replace(/^ir\b\.?\s*/i, 'Ir. ');
  s = s.replace(/^prof\b\.?\s*/i, 'Prof. ');
  s = s.replace(/^apt\b\.?\s*/i, 'apt. ');
  s = s.replace(/^ns\b\.?\s*/i, 'Ns. ');
  s = s.replace(/^h\b\.?\s+/i, 'H. ');
  s = s.replace(/^hj\b\.?\s+/i, 'Hj. ');

  const kamusGelar = [
    { reg: /\bS\.?\s*Km\.?(?=,|$|\s)/gi, val: 'S.K.M.' },
    { reg: /\bM\.?\s*Km\.?(?=,|$|\s)/gi, val: 'M.K.M.' },
    { reg: /\bM\.?\s*Kes\.?(?=,|$|\s)/gi, val: 'M.Kes.' },
    { reg: /\bM\.?\s*Si\.?(?=,|$|\s)/gi, val: 'M.Si.' },
    { reg: /\bS\.?\s*Ip\.?(?=,|$|\s)/gi, val: 'S.I.P.' },
    { reg: /\bS\.?\s*E\.?(?=,|$|\s)/gi, val: 'S.E.' },
    { reg: /\bM\.?\s*A\.?(?=,|$|\s)/gi, val: 'M.A.' },
    { reg: /\bA\.?\s*Md\.?\s*Farm\.?(?=,|$|\s)/gi, val: 'A.Md.Farm.' }
  ];
  kamusGelar.forEach(item => { s = s.replace(item.reg, item.val); });
  return s;
}

function hapusSemuaGelar(namaLengkap) {
  if (!namaLengkap) return '';
  let bersih = String(namaLengkap).trim();
  if (bersih.includes(',')) bersih = bersih.split(',')[0].trim();
  const regexGelarDepan = /^(prof\.?|dr\.?|drs\.?|dra\.?|ir\.?|apt\.?|ns\.?|h\.?|hj\.?|st\.?|sst\.?)\s+/i;
  while (regexGelarDepan.test(bersih)) {
    bersih = bersih.replace(regexGelarDepan, '').trim();
  }
  const regexGelarTanpaKoma = /\s+(S\.?K\.?M\.?|M\.?K\.?M\.?|M\.?Kes\.?|M\.?Si\.?|S\.?I\.?P\.?|S\.?E\.?|M\.?A\.?|S\.?H\.?|S\.?Kep\.?|A\.?Md\.?(?:Farm|Keb|Kep|AK)?\.?)$/i;
  while (regexGelarTanpaKoma.test(bersih)) {
    bersih = bersih.replace(regexGelarTanpaKoma, '').trim();
  }
  return bersih;
}

function toSentenceCase(str) {
  if (!str) return '';
  const s = String(str).trim();
  if (!s) return '';
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
}

function toTitleCase(str) {
  if (!str) return '';
  return String(str)
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .map(word => {
      if (!word) return '';
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
}

function parseDateForSort(dateStr) {
  if (!dateStr) return 0;
  const s = String(dateStr).trim();
  const parts = s.split(/[-/]/);
  if (parts.length === 3) {
    if (parts[0].length === 4) {
      // YYYY-MM-DD
      const y = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10) - 1;
      const d = parseInt(parts[2], 10);
      return new Date(y, m, d).getTime() || 0;
    } else {
      // DD-MM-YYYY
      const d = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10) - 1;
      const y = parseInt(parts[2], 10);
      return new Date(y, m, d).getTime() || 0;
    }
  }
  const dObj = new Date(s);
  return isNaN(dObj.getTime()) ? 0 : dObj.getTime();
}

function formatTanggalIndo(dateStr) {
  if (!dateStr) return '-';
  const bulan = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

  // Jika input berupa format string YYYY-MM-DD atau DD-MM-YYYY
  const parts = String(dateStr).trim().split(/[-/]/);
  if (parts.length === 3) {
    let y, m, d;
    if (parts[0].length === 4) {
      // Format YYYY-MM-DD
      y = parseInt(parts[0], 10);
      m = parseInt(parts[1], 10) - 1;
      d = parseInt(parts[2], 10);
    } else {
      // Format DD-MM-YYYY atau sejenisnya
      d = parseInt(parts[0], 10);
      m = parseInt(parts[1], 10) - 1;
      y = parseInt(parts[2], 10);
    }
    if (!isNaN(y) && !isNaN(m) && !isNaN(d) && m >= 0 && m < 12) {
      const dayFormatted = String(d).padStart(2, '0');
      return `${dayFormatted}-${bulan[m]}-${y}`;
    }
  }

  const dObj = new Date(dateStr);
  if (isNaN(dObj.getTime())) return dateStr;
  const day = String(dObj.getDate()).padStart(2, '0');
  const monthName = bulan[dObj.getMonth()];
  const year = dObj.getFullYear();
  return `${day}-${monthName}-${year}`;
}

function normalizeNamaKey(rawNama) {
  return hapusSemuaGelar(String(rawNama || '')).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function findPegawaiMaster(nip, rawNama = '') {
  const list = Array.isArray(statePegawai) && statePegawai.length > 0 ? statePegawai : (window.statePegawai || []);
  const nipClean = String(nip || '').trim();
  const namaKey = normalizeNamaKey(rawNama);
  const namaNoSpace = namaKey.replace(/\s+/g, '');

  let byNip = null;
  if (nipClean && nipClean !== '-') {
    byNip = list.find(p => String(p.nip || '').trim() === nipClean) || null;
  }

  // Jika ditemukan via NIP dan namanya cocok (atau nama belum diisi), gunakan langsung
  if (byNip) {
    if (!namaKey) return byNip;
    const pKey = normalizeNamaKey(byNip.nama_tanpa_gelar || byNip.nama);
    if (pKey === namaKey || pKey.replace(/\s+/g, '') === namaNoSpace) {
      return byNip;
    }
  }

  // Cari berdasarkan nama tanpa gelar jika NIP kosong atau NIP tidak cocok dengan nama
  if (namaKey) {
    const byNama = list.find(p => {
      const pKey = normalizeNamaKey(p.nama_tanpa_gelar || p.nama);
      return pKey === namaKey || (namaNoSpace.length >= 6 && pKey.replace(/\s+/g, '') === namaNoSpace);
    });
    if (byNama) return byNama;
  }

  return byNip;
}

function resolveNoRekeningPegawai(itemOrNip, rawNama = '') {
  let directRek = '';
  let nip = '';
  let nama = rawNama;

  if (itemOrNip && typeof itemOrNip === 'object') {
    directRek = String(itemOrNip.no_rekening || '').trim();
    nip = String(itemOrNip.nip || '').trim();
    nama = itemOrNip.nama || rawNama || '';
  } else {
    nip = String(itemOrNip || '').trim();
  }

  if (directRek && directRek !== '-') {
    return directRek;
  }

  const peg = findPegawaiMaster(nip, nama);
  if (peg && peg.no_rekening && String(peg.no_rekening).trim() !== '' && String(peg.no_rekening).trim() !== '-') {
    return String(peg.no_rekening).trim();
  }

  // Fallback terakhir dari riwayat SPPD pegawai yang sama
  const namaKey = normalizeNamaKey(nama);
  const namaNoSpace = namaKey.replace(/\s+/g, '');
  const hist = (stateSppd || []).find(s => {
    const sRek = String(s.no_rekening || '').trim();
    if (!sRek || sRek === '-') return false;
    const sNamaKey = normalizeNamaKey(s.nama);
    if (namaKey && (sNamaKey === namaKey || (namaNoSpace.length >= 6 && sNamaKey.replace(/\s+/g, '') === namaNoSpace))) {
      return true;
    }
    return Boolean(nip && nip !== '-' && String(s.nip || '').trim() === nip && (!namaKey || sNamaKey === namaKey));
  });

  return hist ? String(hist.no_rekening).trim() : '';
}

/**
 * Penentuan Kuota Hari Perjalanan Dinas Tahunan berdasarkan Tabel Peraturan Wali Kota (SHS Hal. 71):
 * 1. Pejabat Tinggi Madya -> Sesuai kebutuhan (null)
 * 2a. JPT Pratama / Administrator / JF Madya selaku TAPD -> Sesuai kebutuhan (null)
 * 2b. JPT Pratama / Administrator / JF Madya pada Inspektorat -> Sesuai kebutuhan (null)
 * 2c. JPT Pratama / Administrator / Pengawas / JF Muda pada Sekretariat DPRD -> Sesuai kebutuhan (null)
 * 2d. Ajudan / Sekretaris Pribadi / Petugas Protokoler Wali Kota/Wakil/Sekda/Pimpinan DPRD -> Sesuai kebutuhan (null)
 * 3. Jabatan Pimpinan Tinggi Pratama / Staf Khusus -> 144 Hari
 * 4. Jabatan Administrator / Jabatan Pengawas / JF Madya / JF Muda / JF Pratama / Pelaksana ASN -> 108 Hari
 * 5. Pelaksana Non ASN (termasuk PPPK Paruh Waktu / Non-ASN / THL) -> 96 Hari
 */
function resolveKuotaPerjalananPegawai(pegOrInput = {}) {
  const obj = pegOrInput && typeof pegOrInput === 'object' ? pegOrInput : {};
  const pegMaster = findPegawaiMaster(obj.nip || '', obj.nama_tanpa_gelar || obj.nama || '');
  const src = { ...(pegMaster || {}), ...obj };

  const status = String(src.status_pegawai || (pegMaster && pegMaster.status_pegawai) || '').toUpperCase().trim();
  const es = String(src.eselon || (pegMaster && pegMaster.eselon) || '').toUpperCase().trim();
  const gol = String(src.golongan || src.pangkat_golongan || (pegMaster && (pegMaster.golongan || pegMaster.pangkat_golongan)) || '').toUpperCase().trim();
  const jab = String(src.jabatan || (pegMaster && pegMaster.jabatan) || '').toUpperCase().trim();
  const unit = String(src.unit_kerja || src.bidang || (pegMaster && (pegMaster.unit_kerja || pegMaster.bidang)) || '').toUpperCase().trim();
  const nipClean = String(src.nip || (pegMaster && pegMaster.nip) || '').replace(/\s+/g, '').trim();

  // 1. No. 1: Pejabat Tinggi Madya (bukan Ajudan/Sespri/Protokoler/Staf Ahli/Asisten)
  const isAjudanSespriProtokol = /\b(AJUDAN|SEKRETARIS\s+PRIBADI|SESPRI|PETUGAS\s+PROTOKOLER|PROTOKOLER)\b/i.test(jab);
  const isStafAhliAtauAsisten = /\b(STAF\s+AHLI|STAF\s+KHUSUS|ASISTEN)\b/i.test(jab);
  if (
    !isAjudanSespriProtokol &&
    !isStafAhliAtauAsisten &&
    (
      ['I.A', 'I.B', 'I', 'ESELON I'].includes(es) ||
      /\b(PEJABAT\s+TINGGI\s+MADYA|PIMPINAN\s+TINGGI\s+MADYA|SEKRETARIS\s+DAERAH|WALI\s*KOTA|WAKIL\s+WALI\s*KOTA)\b/i.test(jab)
    )
  ) {
    return {
      nomor: '1',
      kode_kategori: 'pejabat_tinggi_madya',
      uraian_tabel: 'Pejabat Tinggi Madya',
      sub_kategori: 'Pejabat Tinggi Madya',
      kuota_hari: null,
      kuota_label: 'Sesuai kebutuhan'
    };
  }

  const isJptPratama = ['II.A', 'II.B', 'II', 'ESELON II'].includes(es) ||
    /\b(PIMPINAN\s+TINGGI\s+PRATAMA|KEPALA\s+DINAS|KEPALA\s+BADAN|KEPALA\s+INSPEKTORAT|INSPEKTUR|SEKRETARIS\s+DPRD|STAF\s+AHLI\s+WALI\s*KOTA|ASISTEN\s+DAERAH|ASISTEN\s+SEKRETARIS\s+DAERAH)\b/i.test(jab);
  const isStafKhusus = /\bSTAF\s+KHUSUS\b/i.test(jab);
  const isAdministrator = ['III.A', 'III.B', 'III', 'ESELON III'].includes(es) ||
    /\b(JABATAN\s+ADMINISTRATOR|SEKRETARIS\s+DINAS|SEKRETARIS\s+BADAN|SEKRETARIS\s+INSPEKTORAT|KEPALA\s+BIDANG|KEPALA\s+BAGIAN|DIREKTUR\s+RUMAH\s+SAKIT|DIREKTUR\s+RSUD|CAMAT)\b/i.test(jab);
  const isPengawas = ['IV.A', 'IV.B', 'IV', 'ESELON IV'].includes(es) ||
    /\b(JABATAN\s+PENGAWAS|KEPALA\s+SUB\s*BAGIAN|KEPALA\s+SUB\s+BAGGIAN|KASUBBAG|KEPALA\s+SEKSI|KASI\b|KEPALA\s+UPTD|LURAH)\b/i.test(jab);
  const isJfMadya = /\b(AHLI\s+MADYA|MADYA|UTAMA|AHLI\s+UTAMA)\b/i.test(jab) ||
    (es.includes('FUNGSIONAL TERTENTU') && /\b(IV\/[A-E]|XI|XII)\b/.test(gol));
  const isJfMuda = /\b(AHLI\s+MUDA|MUDA|PENYELIA)\b/i.test(jab) ||
    (es.includes('FUNGSIONAL TERTENTU') && /\b(III\/[CD]|X)\b/.test(gol));
  const isJfPratama = /\b(AHLI\s+PERTAMA|PERTAMA|PRATAMA|MAHIR|TERAMPIL|PEMULA)\b/i.test(jab) ||
    es.includes('FUNGSIONAL TERTENTU');

  const combinedJabUnit = `${jab} ${unit}`;

  // 2a. TAPD
  if (/\bTAPD\b|TIM\s+ANGGARAN\s+PEMERINTAH\s+DAERAH/i.test(combinedJabUnit) && (isJptPratama || isAdministrator || isJfMadya)) {
    return {
      nomor: '2a',
      kode_kategori: 'tapd_inspektorat_setwan_ajudan',
      uraian_tabel: 'JPT Pratama / Administrator / JF Madya selaku TAPD',
      sub_kategori: 'Unsur TAPD',
      kuota_hari: null,
      kuota_label: 'Sesuai kebutuhan'
    };
  }

  // 2b. Inspektorat
  if (combinedJabUnit.includes('INSPEKTORAT') && (isJptPratama || isAdministrator || isJfMadya)) {
    return {
      nomor: '2b',
      kode_kategori: 'tapd_inspektorat_setwan_ajudan',
      uraian_tabel: 'JPT Pratama / Administrator / JF Madya pada Inspektorat',
      sub_kategori: 'Pejabat/JF Madya Inspektorat',
      kuota_hari: null,
      kuota_label: 'Sesuai kebutuhan'
    };
  }

  // 2c. Sekretariat DPRD
  if (/SEKRETARIAT\s+DPRD|SETWAN/i.test(combinedJabUnit) && (isJptPratama || isAdministrator || isPengawas || isJfMuda)) {
    return {
      nomor: '2c',
      kode_kategori: 'tapd_inspektorat_setwan_ajudan',
      uraian_tabel: 'JPT Pratama / Administrator / Pengawas / JF Muda pada Sekretariat DPRD',
      sub_kategori: 'Pejabat/JF Muda Sekretariat DPRD',
      kuota_hari: null,
      kuota_label: 'Sesuai kebutuhan'
    };
  }

  // 2d. Ajudan / Sespri / Protokoler
  if (/\b(AJUDAN|SEKRETARIS\s+PRIBADI|SESPRI|PETUGAS\s+PROTOKOLER|PROTOKOLER)\b/i.test(jab)) {
    return {
      nomor: '2d',
      kode_kategori: 'tapd_inspektorat_setwan_ajudan',
      uraian_tabel: 'Ajudan / Sekretaris Pribadi / Petugas Protokoler Pimpinan',
      sub_kategori: 'Ajudan / Sespri / Protokoler',
      kuota_hari: null,
      kuota_label: 'Sesuai kebutuhan'
    };
  }

  // 3. No. 3: JPT Pratama / Staf Khusus -> 144 Hari
  if (isJptPratama || isStafKhusus) {
    return {
      nomor: '3',
      kode_kategori: 'eselon_2_staf_khusus',
      uraian_tabel: 'Jabatan Pimpinan Tinggi Pratama / Staf Khusus',
      sub_kategori: isStafKhusus ? 'Staf Khusus' : 'JPT Pratama (Eselon II)',
      kuota_hari: 144,
      kuota_label: '144 Hari'
    };
  }

  let isNonAsnStatus = status.includes('NON ASN') || status.includes('NON-ASN') ||
    status.includes('PARUH WAKTU') || status.includes('HONORER') ||
    status.includes('THL') || status.includes('KONTRAK') ||
    /\b(NON\s*ASN|TENAGA\s+HARIAN\s+LEPAS|HONORER)\b/i.test(jab);

  let isAsnStatus = status.includes('P N S') || status.includes('PNS') ||
    status === 'P P P K' || status === 'PPPK' || status === 'ASN';

  if (!isNonAsnStatus && !isAsnStatus) {
    const has18DigitNip = /^\d{18}$/.test(nipClean);
    const hasAsnGol = /^(I|II|III|IV|V|VI|VII|VIII|IX|X|XI|XII)(\/[A-E])?$/i.test(gol);
    if (has18DigitNip || hasAsnGol || isAdministrator || isPengawas || isJfMadya || isJfMuda || isJfPratama) {
      isAsnStatus = true;
    } else {
      isNonAsnStatus = true;
    }
  }

  // 5. No. 5: Pelaksana Non ASN -> 96 Hari
  if (isNonAsnStatus && !isAdministrator && !isPengawas) {
    return {
      nomor: '5',
      kode_kategori: 'pppk_non_asn',
      uraian_tabel: 'Pelaksana Non ASN',
      sub_kategori: status.includes('PARUH WAKTU') ? 'Pelaksana Non ASN / PPPK Paruh Waktu' : 'Pelaksana Non ASN',
      kuota_hari: 96,
      kuota_label: '96 Hari'
    };
  }

  // 4. No. 4: Administrator / Pengawas / JF Madya / JF Muda / JF Pratama / Pelaksana ASN -> 108 Hari
  let subKat4 = 'Pelaksana ASN';
  if (isAdministrator) subKat4 = 'Jabatan Administrator (Eselon III)';
  else if (isPengawas) subKat4 = 'Jabatan Pengawas (Eselon IV)';
  else if (isJfMadya) subKat4 = 'Jabatan Fungsional Madya';
  else if (isJfMuda) subKat4 = 'Jabatan Fungsional Muda';
  else if (isJfPratama) subKat4 = 'Jabatan Fungsional Pratama';

  return {
    nomor: '4',
    kode_kategori: 'asn_administrator_pelaksana',
    uraian_tabel: 'Jabatan Administrator / Pengawas / JF Madya / JF Muda / JF Pratama / Pelaksana ASN',
    sub_kategori: subKat4,
    kuota_hari: 108,
    kuota_label: '108 Hari'
  };
}

function hitungRealisasiHariPegawai(nip, rawNama = '', excludeSppdId = '') {
  const nipClean = String(nip || '').trim();
  const namaClean = hapusSemuaGelar(String(rawNama || '')).toLowerCase().replace(/\s+/g, ' ').trim();
  if (!nipClean && !namaClean) return { hari: 0, kali: 0 };

  let totalHari = 0;
  let totalKali = 0;
  (stateSppd || []).forEach(x => {
    if (String(x.id) === String(excludeSppdId) || x.jenis_perjalanan === 'E-Tol') return;
    const xNip = String(x.nip || '').trim();
    const xNama = hapusSemuaGelar(String(x.nama || '')).toLowerCase().replace(/\s+/g, ' ').trim();
    const match = (nipClean && nipClean !== '-' && xNip && xNip === nipClean) || (namaClean && xNama && xNama === namaClean);
    if (!match) return;
    totalKali++;
    const dur = Number(x.lama_hari) > 0 ? Number(x.lama_hari) : hitungDurasiHari(x.tgl_berangkat, x.tgl_kembali);
    totalHari += dur;
  });

  return { hari: totalHari, kali: totalKali };
}

function syncPegawaiFieldsFromManualInput(sourceField = '') {
  const elNama = document.getElementById('nama');
  const elNip = document.getElementById('nip');
  const elJab = document.getElementById('jabatan');
  const elGol = document.getElementById('golongan');
  const elRek = document.getElementById('no_rekening');
  const elBidang = document.getElementById('bidang');
  const elUnit = document.getElementById('unit_kerja');
  const elCari = document.getElementById('inputCariPegawai');

  const curNama = elNama ? elNama.value.trim() : '';
  const curNip = elNip ? elNip.value.trim() : '';
  if (!curNama && !curNip) return;

  const peg = sourceField === 'nama'
    ? (findPegawaiMaster('', curNama) || findPegawaiMaster(curNip, curNama))
    : findPegawaiMaster(curNip, curNama);

  if (!peg) {
    if (elRek && (!elRek.value.trim() || elRek.value.trim() === '-')) {
      const fallbackRek = resolveNoRekeningPegawai(curNip, curNama);
      if (fallbackRek) elRek.value = fallbackRek;
    }
    return;
  }

  const pegNamaPolos = toSentenceCase(peg.nama_tanpa_gelar || hapusSemuaGelar(peg.nama));
  const pegNamaKey = normalizeNamaKey(peg.nama_tanpa_gelar || peg.nama);
  const curNamaKey = normalizeNamaKey(curNama);
  const isDifferentPersonFromNip = Boolean(curNamaKey && pegNamaKey === curNamaKey && curNip && String(peg.nip || '').trim() !== curNip);

  if (elNip && (!curNip || isDifferentPersonFromNip)) {
    elNip.value = peg.nip || '';
  }
  if (elNama && (!curNama || sourceField === 'nip')) {
    elNama.value = pegNamaPolos;
  }
  if (elCari && (isDifferentPersonFromNip || !elCari.value.trim())) {
    elCari.value = `${pegNamaPolos} (${peg.nip})`;
  }
  if (elJab && (!elJab.value.trim() || isDifferentPersonFromNip)) {
    elJab.value = peg.jabatan || '';
  }
  if (elGol && (!elGol.value.trim() || isDifferentPersonFromNip)) {
    elGol.value = peg.golongan || '';
  }
  const resolvedRek = resolveNoRekeningPegawai(peg.nip, peg.nama);
  if (elRek && (!elRek.value.trim() || elRek.value.trim() === '-' || isDifferentPersonFromNip)) {
    if (resolvedRek) elRek.value = resolvedRek;
  }
  if (elBidang && (!elBidang.value.trim() || isDifferentPersonFromNip)) {
    elBidang.value = peg.bidang || peg.sub_unit_kerja || peg.unit_kerja || '';
  }
  if (elUnit && (!elUnit.value.trim() || isDifferentPersonFromNip)) {
    elUnit.value = peg.unit_kerja || '';
  }
}

function filterDropdownPegawai(keyword) {
  const container = document.getElementById('listDropdownPegawai');
  if (!container) return;
  const kw = String(keyword || '').toLowerCase().trim();
  if (!kw) { container.classList.add('hidden'); return; }

  const list = Array.isArray(statePegawai) && statePegawai.length > 0 ? statePegawai : (window.statePegawai || []);
  const filtered = list.filter(p =>
    String(p.nama || '').toLowerCase().includes(kw) ||
    String(p.nama_tanpa_gelar || '').toLowerCase().includes(kw) ||
    String(p.nip || '').toLowerCase().includes(kw) ||
    String(p.nik || '').toLowerCase().includes(kw) ||
    String(p.unit_kerja || '').toLowerCase().includes(kw) ||
    String(p.no_rekening || '').toLowerCase().includes(kw)
  ).slice(0, 50);

  if (filtered.length === 0) {
    container.innerHTML = `<div class="p-3 text-xs text-slate-400 text-center">Pegawai tidak ditemukan</div>`;
    container.classList.remove('hidden');
    return;
  }

  container.innerHTML = filtered.map(p => {
    const namaEyd = perbaikiGelarEYD(p.nama);
    const namaTanpaGelar = p.nama_tanpa_gelar || hapusSemuaGelar(p.nama);
    const rekPeg = resolveNoRekeningPegawai(p.nip, p.nama);
    return `
      <div onclick="pilihPegawaiItem('${escapeHtml(p.nip)}')" class="p-2.5 hover:bg-emerald-50 cursor-pointer text-xs transition border-b border-slate-100 last:border-b-0">
        <div class="font-bold text-slate-900">${escapeHtml(namaTanpaGelar)} <span class="font-normal text-slate-400">(${escapeHtml(namaEyd)})</span></div>
        <div class="text-slate-500">NIP: ${escapeHtml(p.nip)} • ${escapeHtml(p.pangkat_golongan || p.golongan || '-')} • ${escapeHtml(p.jabatan || '-')}</div>
        <div class="flex flex-wrap items-center justify-between gap-1 mt-0.5">
          ${p.unit_kerja ? `<span class="text-[10px] text-teal-700 font-semibold">${escapeHtml(p.unit_kerja)}</span>` : '<span></span>'}
          <span class="text-[10px] font-mono font-bold ${rekPeg ? 'text-emerald-700' : 'text-amber-600'}">🏦 Rek: ${escapeHtml(rekPeg || 'Belum diisi')}</span>
        </div>
      </div>
    `;
  }).join('');
  container.classList.remove('hidden');
}

let lastAlertedPegawaiKey = '';
let lastConflictAlertKey = '';

function normalizeIsoDate(dateStr) {
  if (!dateStr) return '';
  const s = String(dateStr).trim().split('T')[0].split(' ')[0];
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const parts = s.split(/[-/]/);
  if (parts.length === 3 && parts[2].length === 4) {
    return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
  }
  return '';
}

function findBentrokTanggalPegawai(nip, rawNama, tglBerangkat, tglKembali, currentId = '', jenis = '') {
  if (jenis === 'E-Tol') return null;
  const nipClean = String(nip || '').trim();
  const namaClean = hapusSemuaGelar(String(rawNama || '')).toLowerCase().replace(/\s+/g, ' ').trim();
  const startNew = normalizeIsoDate(tglBerangkat);
  let endNew = normalizeIsoDate(tglKembali) || startNew;
  if (!startNew || (!nipClean && !namaClean)) return null;
  if (endNew < startNew) endNew = startNew;

  return (stateSppd || []).find(x => {
    if (String(x.id) === String(currentId) || x.jenis_perjalanan === 'E-Tol') return false;
    const xNip = String(x.nip || '').trim();
    const xNama = hapusSemuaGelar(String(x.nama || '')).toLowerCase().replace(/\s+/g, ' ').trim();
    const samePerson = (nipClean && xNip && xNip === nipClean) || (namaClean && xNama && xNama === namaClean);
    if (!samePerson) return false;

    const xStart = normalizeIsoDate(x.tgl_berangkat);
    if (!xStart) return false;
    let xEnd = normalizeIsoDate(x.tgl_kembali) || xStart;
    if (xEnd < xStart) xEnd = xStart;

    return startNew <= xEnd && xStart <= endNew;
  }) || null;
}

function formatPesanTolakBentrokTanggal(namaDisplay, nipDisplay, tglBerangkat, tglKembali, bentrok) {
  const bStart = formatTanggalIndo(bentrok.tgl_berangkat);
  const bEnd = bentrok.tgl_kembali && bentrok.tgl_kembali !== bentrok.tgl_berangkat
    ? ` s/d ${formatTanggalIndo(bentrok.tgl_kembali)}`
    : '';
  const reqRange = tglKembali && tglKembali !== tglBerangkat
    ? `${formatTanggalIndo(tglBerangkat)} s/d ${formatTanggalIndo(tglKembali)}`
    : formatTanggalIndo(tglBerangkat);

  return `SPPD TIDAK DAPAT DILANJUTKAN / DITOLAK!\n\nPegawai atas nama ${namaDisplay || '-'} (NIP: ${nipDisplay || '-'}) sudah terdaftar melakukan perjalanan dinas pada tanggal yang sama/bentrok (${reqRange}).\n\nDetail Data yang Sudah Terdaftar:\n• Tanggal: ${bStart}${bEnd}\n• Kelompok UP: ${bentrok.no_up || 'UP 1'}\n• Tujuan: ${bentrok.kota_kabupaten || bentrok.tujuan || '-'}\n• No. SPT: ${bentrok.no_spt || '-'}\n• No. SPD: ${bentrok.no_spd || '-'}\n\nSatu pegawai tidak diperbolehkan berangkat pada tanggal yang sama. Silakan ubah tanggal keberangkatan atau pilih pegawai lain.`;
}

function pilihPegawaiItem(nip) {
  const list = Array.isArray(statePegawai) && statePegawai.length > 0 ? statePegawai : (window.statePegawai || []);
  const peg = list.find(p => String(p.nip).trim() === String(nip).trim());
  if (!peg) return;

  const namaTanpaGelar = toSentenceCase(peg.nama_tanpa_gelar || hapusSemuaGelar(peg.nama));
  const resolvedRek = resolveNoRekeningPegawai(peg.nip, peg.nama);
  document.getElementById('inputCariPegawai').value = `${namaTanpaGelar} (${peg.nip})`;
  document.getElementById('nama').value = namaTanpaGelar;
  document.getElementById('nip').value = peg.nip || '';
  document.getElementById('jabatan').value = peg.jabatan || '';
  document.getElementById('golongan').value = peg.golongan || '';
  document.getElementById('no_rekening').value = resolvedRek || '';
  if (document.getElementById('bidang')) document.getElementById('bidang').value = peg.bidang || peg.sub_unit_kerja || peg.unit_kerja || '';
  if (document.getElementById('unit_kerja')) document.getElementById('unit_kerja').value = peg.unit_kerja || '';

  document.getElementById('listDropdownPegawai').classList.add('hidden');
  cekLimitPegawaiForm();
  updateReviewLivePreview();
  cekAlertPegawaiSama(true);
}

function cekAlertPegawaiSama(forceCheck = false, onlyOnConflict = false) {
  syncPegawaiFieldsFromManualInput();
  const nip = document.getElementById('nip') ? document.getElementById('nip').value.trim() : '';
  const rawNama = document.getElementById('nama') ? document.getElementById('nama').value.trim() : '';
  const namaClean = hapusSemuaGelar(rawNama).toLowerCase().replace(/\s+/g, ' ').trim();
  const currentId = document.getElementById('sppd_id') ? document.getElementById('sppd_id').value : '';
  const up = document.getElementById('no_up') ? document.getElementById('no_up').value : 'UP 1';
  const jenis = document.getElementById('jenis_perjalanan') ? document.getElementById('jenis_perjalanan').value : '';
  const tglBerangkat = document.getElementById('tgl_berangkat') ? document.getElementById('tgl_berangkat').value : '';
  const tglKembali = document.getElementById('tgl_kembali') ? document.getElementById('tgl_kembali').value : '';

  if (!nip && !namaClean) return;

  const bentrokTanggal = findBentrokTanggalPegawai(nip, rawNama, tglBerangkat, tglKembali, currentId, jenis);
  if (bentrokTanggal) {
    const conflictKey = `${nip}__${namaClean}__${tglBerangkat}__${tglKembali}__${jenis}__${currentId}`;
    if (!forceCheck && lastConflictAlertKey === conflictKey) return;
    lastConflictAlertKey = conflictKey;
    lastAlertedPegawaiKey = `${nip}__${namaClean}__${currentId}`;
    if (typeof twAlert === 'function') {
      twAlert(
        '⛔ SPPD DITOLAK — Tanggal Keberangkatan Sama!',
        formatPesanTolakBentrokTanggal(
          toSentenceCase(hapusSemuaGelar(rawNama || bentrokTanggal.nama || '-')),
          nip || bentrokTanggal.nip || '-',
          tglBerangkat,
          tglKembali,
          bentrokTanggal
        ),
        'error'
      );
    }
    return;
  }

  lastConflictAlertKey = '';
  if (onlyOnConflict) return;

  const key = `${nip}__${namaClean}__${currentId}`;
  if (!forceCheck && lastAlertedPegawaiKey === key) return;

  // Cari apakah ada pegawai dengan NIP dan/atau Nama yang sama yang sudah tercatat melakukan perjalanan dinas
  const duplikatList = stateSppd.filter(x => {
    if (String(x.id) === String(currentId)) return false;
    if (jenis !== 'E-Tol' && x.jenis_perjalanan === 'E-Tol') return false;
    const xNip = String(x.nip || '').trim();
    const xNama = hapusSemuaGelar(String(x.nama || '')).toLowerCase().replace(/\s+/g, ' ').trim();
    const matchNip = nip && xNip && xNip === nip;
    const matchNama = namaClean && xNama && xNama === namaClean;
    return matchNip || matchNama;
  });

  if (duplikatList.length > 0 && typeof twAlert === 'function') {
    lastAlertedPegawaiKey = key;
    const sampleName = toSentenceCase(hapusSemuaGelar(rawNama || duplikatList[0].nama || '-'));
    const sampleNip = nip || duplikatList[0].nip || '-';
    const rincianPerjalanan = duplikatList.slice(0, 4).map((d, i) => {
      const tgl = formatTanggalIndo(d.tgl_berangkat);
      const kota = d.kota_kabupaten || d.tujuan || '-';
      return `${i + 1}. [${d.no_up || 'UP 1'}] ${tgl} ➔ ${kota} (SPT: ${d.no_spt || '-'})`;
    }).join('\n');
    const sisaLainnya = duplikatList.length > 4 ? `\n...dan ${duplikatList.length - 4} perjalanan lainnya.` : '';

    twAlert(
      'Peringatan: Pegawai Sudah Terdata Berangkat!',
      `Pegawai dengan Nama & NIP yang sama sudah tercatat melakukan input perjalanan dinas sebanyak ${duplikatList.length} kali:\n\n👤 Nama: ${sampleName}\n🪪 NIP: ${sampleNip}\n\n📋 Riwayat Keberangkatan:\n${rincianPerjalanan}${sisaLainnya}\n\nPastikan tidak terjadi duplikasi surat/tanggal keberangkatan pada ${up}.`,
      'warning'
    );
  }
}

// Fitur Riwayat Ketikan (Autocomplete History) pada setiap field teks di Form SPPD
function setupInputHistoryAutocomplete() {
  const fields = ['no_spt', 'no_spd', 'jabatan', 'golongan', 'no_rekening', 'bidang', 'unit_kerja', 'tujuan', 'kota_kabupaten'];
  const historyStorageKey = 'SPPD_INPUT_HISTORY_V1';

  fields.forEach(fieldId => {
    const input = document.getElementById(fieldId);
    if (!input) return;

    const parent = input.parentElement;
    if (parent && getComputedStyle(parent).position === 'static') {
      parent.classList.add('relative');
    }

    let drop = document.getElementById(`hist_drop_${fieldId}`);
    if (!drop) {
      drop = document.createElement('div');
      drop.id = `hist_drop_${fieldId}`;
      drop.className = 'hidden absolute left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-xl max-h-44 overflow-y-auto z-50 divide-y divide-slate-100 text-xs';
      parent.appendChild(drop);
    }

    const renderSuggestions = () => {
      const val = String(input.value || '').toLowerCase().trim();
      const savedHist = JSON.parse(localStorage.getItem(historyStorageKey) || '{}');
      const localArr = savedHist[fieldId] || [];
      const sppdArr = stateSppd.map(x => x[fieldId]).filter(Boolean);
      const pegArr = (fieldId === 'jabatan' || fieldId === 'golongan' || fieldId === 'no_rekening')
        ? statePegawai.map(p => p[fieldId]).filter(Boolean)
        : [];
      const stdKotaArr = (fieldId === 'kota_kabupaten') ? DAFTAR_KOTA_STANDAR_TRANSPORT : [];

      const uniqueList = [...new Set([...localArr, ...sppdArr, ...pegArr, ...stdKotaArr].map(s => String(s).trim()).filter(Boolean))];
      const matched = val
        ? uniqueList.filter(item => item.toLowerCase().includes(val) && item.toLowerCase() !== val).slice(0, 15)
        : uniqueList.slice(0, 10);

      if (matched.length === 0) {
        drop.classList.add('hidden');
        return;
      }

      drop.innerHTML = matched.map(item => `
        <div onclick="pilihHistoryField('${fieldId}', '${escapeHtml(item).replace(/'/g, "\\'")}')" class="px-3 py-2 hover:bg-teal-50 cursor-pointer text-slate-700 flex items-center gap-2 transition">
          <span class="text-slate-400">🕒</span>
          <span class="truncate">${escapeHtml(item)}</span>
        </div>
      `).join('');
      drop.classList.remove('hidden');
    };

    input.addEventListener('input', renderSuggestions);
    input.addEventListener('focus', renderSuggestions);

    document.addEventListener('click', (e) => {
      if (!input.contains(e.target) && !drop.contains(e.target)) {
        drop.classList.add('hidden');
      }
    });
  });
}

function pilihHistoryField(fieldId, value) {
  const input = document.getElementById(fieldId);
  if (input) {
    input.value = value;
  }
  const drop = document.getElementById(`hist_drop_${fieldId}`);
  if (drop) drop.classList.add('hidden');
  hitungTotalForm();
  updateReviewLivePreview();
}

function simpanKeHistoryLokal(payload) {
  const fields = ['no_spt', 'no_spd', 'jabatan', 'golongan', 'no_rekening', 'bidang', 'unit_kerja', 'perihal', 'tujuan', 'kota_kabupaten'];
  const historyStorageKey = 'SPPD_INPUT_HISTORY_V1';
  const savedHist = JSON.parse(localStorage.getItem(historyStorageKey) || '{}');

  fields.forEach(f => {
    const val = String(payload[f] || '').trim();
    if (!val) return;
    if (!Array.isArray(savedHist[f])) savedHist[f] = [];
    savedHist[f] = [val, ...savedHist[f].filter(x => x !== val)].slice(0, 30);
  });

  localStorage.setItem(historyStorageKey, JSON.stringify(savedHist));
}

const DAFTAR_PERIHAL_SPPD = [
  'Koordinasi dan Konsultasi',
  'Bimbingan teknis',
  'Diklat',
  'Pelatihan Dasar',
  'Sosialisasi',
  'Workshop',
  'FGD (Focus Group Discussion)'
];

function populateWilayahTujuanOptions(selectedWilayahId = '') {
  const select = document.getElementById('wilayah_tujuan');
  if (!select) return;
  const currentVal = selectedWilayahId !== '' ? selectedWilayahId : select.value;
  const list = Array.isArray(stateWilayah) ? stateWilayah : [];
  select.innerHTML = `<option value="">-- Pilih Wilayah Tujuan --</option>` +
    list.map(w => {
      const hh = (stateHargaHarian || []).find(h => String(h.id_wilayah) === String(w.id));
      const infoTarif = hh
        ? ` (Luar 1: ${formatRupiah(hh.harga_luar1 ?? hh.harga1 ?? 0)} | Luar 2: ${formatRupiah(hh.harga_luar2 ?? hh.harga2 ?? 0)})`
        : '';
      return `<option value="${escapeHtml(w.id)}" ${String(w.id) === String(currentVal) ? 'selected' : ''}>${escapeHtml(w.nama_wilayah)}${escapeHtml(infoTarif)}</option>`;
    }).join('');
}

function ensurePerihalOptions(selectedPerihal = '', jenisPerjalanan = 'Dalam Daerah') {
  const selectTujuan = document.getElementById('tujuan_perjalanan');
  const inputPerihal = document.getElementById('perihal');
  const raw = String(selectedPerihal || 'Koordinasi dan Konsultasi').trim();
  const rawLower = raw.toLowerCase();

  if (selectTujuan) {
    let matchedPrefix = 'Koordinasi dan Konsultasi';
    if (rawLower.startsWith('koordinasi') || rawLower.startsWith('konsultasi')) {
      matchedPrefix = 'Koordinasi dan Konsultasi';
    } else {
      for (const p of PREFIX_TUJUAN_PERJALANAN) {
        if (rawLower.startsWith(p.toLowerCase())) {
          matchedPrefix = p;
          break;
        }
      }
    }
    selectTujuan.value = matchedPrefix;
  }

  if (inputPerihal) {
    if (
      rawLower === 'koordinasi' ||
      rawLower === 'konsultasi' ||
      rawLower === 'koordinasi dan konsultasi' ||
      rawLower === 'koordinasi & konsultasi' ||
      rawLower === 'koordinasi/konsultasi'
    ) {
      inputPerihal.value = 'Koordinasi dan Konsultasi ';
    } else if (PREFIX_TUJUAN_PERJALANAN.some(p => p.toLowerCase() === rawLower)) {
      inputPerihal.value = `${raw} `;
    } else {
      inputPerihal.value = raw;
    }
  }
}

function syncTglBerangkatDariSpd(silent = false) {
  const elSpd = document.getElementById('tgl_spd');
  const elBerangkat = document.getElementById('tgl_berangkat');
  const elKembali = document.getElementById('tgl_kembali');
  if (!elSpd || !elBerangkat) return;
  if (elSpd.value) {
    elBerangkat.value = elSpd.value;
    if (elKembali && (!elKembali.value || elKembali.value < elSpd.value)) {
      elKembali.value = elSpd.value;
    }
  }
  hitungTotalForm();
  cekLimitPegawaiForm();
  if (!silent) {
    cekAlertPegawaiSama(false, true);
  }
}

function setFieldLockedState(el, locked) {
  if (!el) return;
  if (el.tagName === 'SELECT') {
    if (locked) {
      el.classList.add('pointer-events-none', 'bg-slate-100', 'text-slate-600', 'cursor-not-allowed');
      el.classList.remove('bg-white');
      el.setAttribute('tabindex', '-1');
    } else {
      el.classList.remove('pointer-events-none', 'bg-slate-100', 'text-slate-600', 'cursor-not-allowed');
      el.classList.add('bg-white');
      el.removeAttribute('tabindex');
    }
  } else {
    el.readOnly = locked;
    if (locked) {
      el.classList.add('bg-slate-100', 'text-slate-600', 'cursor-not-allowed');
      el.classList.remove('bg-white');
    } else {
      el.classList.remove('bg-slate-100', 'text-slate-600', 'cursor-not-allowed');
      el.classList.add('bg-white');
    }
  }
}

function cekDanKunciSptSpdIdentik() {
  const noSpt = (document.getElementById('no_spt')?.value || '').trim().toLowerCase();
  const tglSpt = (document.getElementById('tgl_spt')?.value || '').trim();
  const noSpd = (document.getElementById('no_spd')?.value || '').trim().toLowerCase();
  const tglSpd = (document.getElementById('tgl_spd')?.value || '').trim();
  const currentId = (document.getElementById('sppd_id')?.value || '').trim();

  const elTujuan = document.getElementById('tujuan');
  const elKota = document.getElementById('kota_kabupaten');
  const elWilayah = document.getElementById('wilayah_tujuan');
  const elTujuanPerj = document.getElementById('tujuan_perjalanan');
  const elPerihal = document.getElementById('perihal');

  let matched = null;
  if (noSpt && tglSpt && noSpd && tglSpd && Array.isArray(stateSppd)) {
    matched = stateSppd.find(x =>
      String(x.id || '') !== currentId &&
      String(x.no_spt || '').trim().toLowerCase() === noSpt &&
      String(x.tgl_spt || '').trim() === tglSpt &&
      String(x.no_spd || '').trim().toLowerCase() === noSpd &&
      String(x.tgl_spd || '').trim() === tglSpd
    );
  }

  if (matched) {
    if (elTujuan) elTujuan.value = matched.tujuan || '';
    if (elKota) elKota.value = matched.kota_kabupaten || '';
    if (elWilayah && matched.kota_kabupaten) {
      const kotaLower = String(matched.kota_kabupaten).toLowerCase().trim();
      const wil = (stateWilayah || []).find(w => kotaLower.includes(String(w.nama_wilayah || '').toLowerCase().trim()));
      if (wil) elWilayah.value = wil.id;
    }
    ensurePerihalOptions(matched.perihal || 'Koordinasi dan Konsultasi');
    updateTarifUangHarianOtomatis(false);
    updateBiayaAkomodasiOtomatis();
    hitungTotalForm();
    updateReviewLivePreview();

    setFieldLockedState(elTujuan, true);
    setFieldLockedState(elKota, true);
    setFieldLockedState(elWilayah, true);
    setFieldLockedState(elTujuanPerj, true);
    setFieldLockedState(elPerihal, true);
  } else {
    setFieldLockedState(elTujuan, false);
    setFieldLockedState(elKota, false);
    setFieldLockedState(elWilayah, false);
    setFieldLockedState(elTujuanPerj, false);
    setFieldLockedState(elPerihal, false);
  }
}

function isPerihalKategoriLuar1(perihal) {
  const p = String(perihal || '').toLowerCase().trim();
  // Koordinasi dan Konsultasi menggunakan harga_luar1;
  // Bimbingan teknis, Diklat, Pelatihan Dasar, Sosialisasi, Workshop, FGD menggunakan harga_luar2
  return p === 'koordinasi' || p === 'konsultasi' || p.startsWith('koordinasi') || p.startsWith('konsultasi');
}

function getTarifHarianOtomatis(jenis, idWilayah, perihal) {
  if (jenis === 'E-Tol') {
    return { tarif: 0, kategori: 'E-Tol (Rp 0)', source: 'etol' };
  }

  if (jenis === 'Dalam Daerah') {
    // Ambil dari kolom harga_dalam pada tabel harga_harian
    let recordDalam = null;
    if (idWilayah) {
      recordDalam = (stateHargaHarian || []).find(h => String(h.id_wilayah) === String(idWilayah));
    }
    if (!recordDalam) {
      // Cari wilayah Banten jika ada, atau ambil baris pertama yang memiliki harga_dalam > 0
      const wilBanten = (stateWilayah || []).find(w => String(w.nama_wilayah || '').toLowerCase().includes('banten'));
      if (wilBanten) {
        recordDalam = (stateHargaHarian || []).find(h => String(h.id_wilayah) === String(wilBanten.id));
      }
    }
    if (!recordDalam) {
      recordDalam = (stateHargaHarian || []).find(h => Number(h.harga_dalam || 0) > 0);
    }
    const nominalDalam = recordDalam ? Number(recordDalam.harga_dalam || 0) : 100000;
    return {
      tarif: nominalDalam,
      kategori: `Tarif Dalam Daerah (harga_dalam: ${formatRupiah(nominalDalam)})`,
      source: 'harga_dalam'
    };
  }

  // Luar Daerah / Biasa
  const recordLuar = (stateHargaHarian || []).find(h => String(h.id_wilayah) === String(idWilayah));
  const useLuar1 = isPerihalKategoriLuar1(perihal);

  if (!recordLuar) {
    return {
      tarif: 0,
      kategori: useLuar1 ? 'Tarif Luar 1 (Pilih Wilayah)' : 'Tarif Luar 2 (Pilih Wilayah)',
      source: useLuar1 ? 'harga_luar1' : 'harga_luar2'
    };
  }

  const nominal = useLuar1
    ? Number(recordLuar.harga_luar1 ?? recordLuar.harga1 ?? 0)
    : Number(recordLuar.harga_luar2 ?? recordLuar.harga2 ?? 0);

  return {
    tarif: nominal,
    kategori: useLuar1
      ? `Harga Luar 1 — Koordinasi/Konsultasi (${formatRupiah(nominal)})`
      : `Harga Luar 2 — Bimtek/Diklat/Workshop/FGD (${formatRupiah(nominal)})`,
    source: useLuar1 ? 'harga_luar1' : 'harga_luar2'
  };
}

function updateTarifUangHarianOtomatis(preserveExistingValue = false) {
  const jenis = document.getElementById('jenis_perjalanan') ? document.getElementById('jenis_perjalanan').value : 'Dalam Daerah';
  const idWilayah = document.getElementById('wilayah_tujuan') ? document.getElementById('wilayah_tujuan').value : '';
  const perihal = document.getElementById('tujuan_perjalanan')
    ? document.getElementById('tujuan_perjalanan').value
    : (document.getElementById('perihal') ? document.getElementById('perihal').value : '');
  const inputHarian = document.getElementById('biaya_harian');
  const badgeKategori = document.getElementById('badgeKategoriTarifHarian');
  const badgeWilayah = document.getElementById('badgeTarifWilayah');

  const info = getTarifHarianOtomatis(jenis, idWilayah, perihal);

  if (badgeKategori) {
    badgeKategori.textContent = info.kategori;
  }

  if (badgeWilayah) {
    if (jenis === 'Luar Daerah' && idWilayah) {
      const namaWil = getNamaWilayahById(idWilayah);
      badgeWilayah.textContent = `${namaWil}: ${formatRupiah(info.tarif)}/hari`;
    } else if (jenis === 'Luar Daerah') {
      badgeWilayah.textContent = 'Wajib dipilih';
    } else {
      badgeWilayah.textContent = '';
    }
  }

  if (!preserveExistingValue && inputHarian) {
    inputHarian.value = info.tarif;
  }
}

async function updateBiayaAkomodasiOtomatis() {
  const jenis = document.getElementById('jenis_perjalanan') ? document.getElementById('jenis_perjalanan').value : 'Dalam Daerah';
  const idWilayah = document.getElementById('wilayah_tujuan') ? document.getElementById('wilayah_tujuan').value : '';
  const inputAkomodasi = document.getElementById('biaya_akomodasi');
  if (!inputAkomodasi || jenis !== 'Luar Daerah' || !idWilayah) return;

  const jabatan = document.getElementById('jabatan') ? document.getElementById('jabatan').value : '';
  const golongan = document.getElementById('golongan') ? document.getElementById('golongan').value : '';

  try {
    const params = new URLSearchParams({
      jenis: 'luar_daerah',
      id_wilayah: idWilayah,
      jabatan: jabatan,
      golongan_pegawai: golongan,
      jumlah_malam: '1',
    });
    const res = await fetch(`/api/shs/hitung?${params.toString()}`);
    if (!res.ok) return;
    const data = await res.json();
    if (data && data.penginapan && typeof data.penginapan.tarif_hotel === 'number') {
      inputAkomodasi.value = data.penginapan.tarif_hotel;
      hitungTotalForm();
      updateReviewLivePreview();
    }
  } catch (_) {}
}

function onWilayahTujuanChange() {
  const selectWil = document.getElementById('wilayah_tujuan');
  const inputKota = document.getElementById('kota_kabupaten');
  if (selectWil && selectWil.value && inputKota) {
    const namaWil = getNamaWilayahById(selectWil.value, '');
    if (namaWil) {
      inputKota.value = namaWil;
    }
  }
  updateTarifUangHarianOtomatis(false);
  updateBiayaAkomodasiOtomatis();
  hitungTotalForm();
  updateReviewLivePreview();
}

const PREFIX_TUJUAN_PERJALANAN = [
  'FGD (Focus Group Discussion)',
  'Koordinasi dan Konsultasi',
  'Koordinasi & Konsultasi',
  'Koordinasi/Konsultasi',
  'Bimbingan teknis',
  'Pelatihan Dasar',
  'Koordinasi',
  'Konsultasi',
  'Sosialisasi',
  'Workshop',
  'Diklat',
];

function syncPrefixPerihal(tujuanBaru) {
  const inputPerihal = document.getElementById('perihal');
  if (!inputPerihal) return;
  let teks = inputPerihal.value.trim();
  for (const p of PREFIX_TUJUAN_PERJALANAN) {
    if (teks.toLowerCase().startsWith(p.toLowerCase())) {
      teks = teks.slice(p.length).trim();
      break;
    }
  }
  inputPerihal.value = teks ? `${tujuanBaru} ${teks}` : `${tujuanBaru} `;
}

function onTujuanPerjalananChange() {
  const selectTujuan = document.getElementById('tujuan_perjalanan');
  if (selectTujuan) {
    syncPrefixPerihal(selectTujuan.value);
  }
  updateTarifUangHarianOtomatis(false);
  hitungTotalForm();
  updateReviewLivePreview();
}

function onPerihalChange() {
  onTujuanPerjalananChange();
}

function onJenisPerjalananChange(preserveValues = false) {
  const jenisSelect = document.getElementById('jenis_perjalanan');
  const jenis = jenisSelect.value;
  const wrapWilayah = document.getElementById('wrapWilayahTujuan');
  const selectWilayah = document.getElementById('wilayah_tujuan');
  const wrapKota = document.getElementById('wrapKotaKabupaten');
  const gridTujuanKota = document.getElementById('gridTujuanKota');
  const inputKota = document.getElementById('kota_kabupaten');
  const perihalEl = document.getElementById('perihal');
  const currentPerihal = perihalEl ? perihalEl.value : '';

  populateWilayahTujuanOptions(selectWilayah ? selectWilayah.value : '');

  if (jenis === 'Luar Daerah') {
    jenisSelect.className = 'w-full px-3 py-2 rounded-lg border-2 border-purple-500 bg-purple-50 text-purple-900 font-bold text-sm shadow-xs transition';
    if (wrapWilayah) wrapWilayah.classList.remove('hidden');
    if (selectWilayah) selectWilayah.required = true;

    // Sembunyikan input Kota / Kabupaten Tujuan saat Luar Daerah / Biasa
    if (wrapKota) wrapKota.classList.add('hidden');
    if (gridTujuanKota) {
      gridTujuanKota.classList.remove('grid-cols-2');
      gridTujuanKota.classList.add('grid-cols-1');
    }
    if (inputKota) inputKota.required = false;

    const targetPerihal = (preserveValues && currentPerihal && currentPerihal !== 'Belanja Jasa Jalan/Tol')
      ? currentPerihal
      : (DAFTAR_PERIHAL_SPPD.includes(currentPerihal) ? currentPerihal : 'Koordinasi dan Konsultasi');
    ensurePerihalOptions(targetPerihal, 'Luar Daerah');

    if (!preserveValues && selectWilayah && !selectWilayah.value && stateHargaHarian.length > 0) {
      selectWilayah.value = String(stateHargaHarian[0].id_wilayah);
    }

    // Sinkronkan nilai kota_kabupaten secara otomatis dari Wilayah Tujuan yang dipilih
    if (selectWilayah && selectWilayah.value && inputKota) {
      const namaWil = getNamaWilayahById(selectWilayah.value, '');
      if (namaWil) inputKota.value = namaWil;
    }
  } else if (jenis === 'E-Tol') {
    jenisSelect.className = 'w-full px-3 py-2 rounded-lg border-2 border-amber-500 bg-amber-50 text-amber-950 font-bold text-sm shadow-xs transition';
    if (wrapWilayah) wrapWilayah.classList.add('hidden');
    if (selectWilayah) {
      selectWilayah.required = false;
      selectWilayah.value = '';
    }
    if (wrapKota) wrapKota.classList.remove('hidden');
    if (gridTujuanKota) {
      gridTujuanKota.classList.remove('grid-cols-1');
      gridTujuanKota.classList.add('grid-cols-2');
    }
    if (inputKota) {
      inputKota.required = true;
      if (!preserveValues) inputKota.value = 'Tangerang Selatan';
    }
    ensurePerihalOptions('Belanja Jasa Jalan/Tol', 'E-Tol');
    if (!preserveValues) {
      document.getElementById('biaya_harian').value = 0;
      document.getElementById('biaya_bbm').value = 0;
      document.getElementById('biaya_akomodasi').value = 0;
    }
  } else {
    // Dalam Daerah: Tampilkan input Kota / Kabupaten Tujuan dengan nilai default "Tangerang Selatan"
    jenisSelect.className = 'w-full px-3 py-2 rounded-lg border-2 border-blue-500 bg-blue-50 text-blue-900 font-bold text-sm shadow-xs transition';
    if (wrapWilayah) wrapWilayah.classList.add('hidden');
    if (selectWilayah) {
      selectWilayah.required = false;
      selectWilayah.value = '';
    }
    if (wrapKota) wrapKota.classList.remove('hidden');
    if (gridTujuanKota) {
      gridTujuanKota.classList.remove('grid-cols-1');
      gridTujuanKota.classList.add('grid-cols-2');
    }
    if (inputKota) {
      inputKota.required = true;
      if (!preserveValues || !inputKota.value.trim()) {
        inputKota.value = 'Tangerang Selatan';
      }
    }
    const targetPerihal = (preserveValues && currentPerihal && currentPerihal !== 'Belanja Jasa Jalan/Tol')
      ? currentPerihal
      : (DAFTAR_PERIHAL_SPPD.includes(currentPerihal) ? currentPerihal : 'Koordinasi dan Konsultasi');
    ensurePerihalOptions(targetPerihal, 'Dalam Daerah');
  }

  updateTarifUangHarianOtomatis(preserveValues);
  hitungTotalForm();
  cekLimitPegawaiForm();
  if (!preserveValues) {
    cekAlertPegawaiSama(false, true);
  }
}

function cekLimitPegawaiForm() {
  const nip = document.getElementById('nip') ? document.getElementById('nip').value.trim() : '';
  const rawNama = document.getElementById('nama') ? document.getElementById('nama').value.trim() : '';
  const nama = hapusSemuaGelar(rawNama).toLowerCase().replace(/\s+/g, ' ').trim();
  const up = document.getElementById('no_up').value;
  const jenis = document.getElementById('jenis_perjalanan').value;
  const currentId = document.getElementById('sppd_id').value;
  const tglBerangkat = document.getElementById('tgl_berangkat') ? document.getElementById('tgl_berangkat').value : '';
  const tglKembali = document.getElementById('tgl_kembali') ? document.getElementById('tgl_kembali').value : '';
  const infoBox = document.getElementById('infoFrekuensiPegawai');
  const pesanTolak = document.getElementById('pesanTolakLimit');
  const badgeLimit = document.getElementById('badgeLimitPegawai');
  if (!infoBox) return;

  const setConflictHighlight = (isConflict) => {
    const elTglSpd = document.getElementById('tgl_spd');
    const elTglBerangkat = document.getElementById('tgl_berangkat');
    const elTglKembali = document.getElementById('tgl_kembali');
    const elNama = document.getElementById('nama');
    const btnSubmit = document.getElementById('btnSubmitSppd');
    const previewBadge = document.getElementById('preview_status_badge');

    if (elTglSpd) {
      elTglSpd.className = isConflict
        ? 'w-full px-3 py-2 rounded-lg border-2 border-rose-500 ring-2 ring-rose-300 text-xs sm:text-sm bg-rose-50 text-rose-900 font-bold focus:ring-2 focus:ring-rose-500'
        : 'w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white focus:ring-2 focus:ring-teal-500';
    }
    if (elTglBerangkat) {
      elTglBerangkat.className = isConflict
        ? 'w-full px-2.5 py-2 rounded-lg border-2 border-rose-500 ring-2 ring-rose-300 text-xs sm:text-sm bg-rose-50 text-rose-900 font-bold cursor-not-allowed pointer-events-none'
        : 'w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-slate-100 text-slate-600 cursor-not-allowed pointer-events-none';
    }
    if (elTglKembali) {
      elTglKembali.className = isConflict
        ? 'w-full px-2.5 py-2 rounded-lg border-2 border-rose-500 ring-2 ring-rose-300 text-xs sm:text-sm bg-rose-50 text-rose-900 font-bold'
        : 'w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white';
    }
    if (elNama) {
      elNama.className = isConflict
        ? 'w-full px-3 py-2 rounded-lg border-2 border-rose-500 ring-2 ring-rose-300 text-xs sm:text-sm bg-rose-50 font-bold text-rose-900 focus:ring-2 focus:ring-rose-500'
        : 'w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white font-bold text-slate-900 focus:ring-2 focus:ring-teal-500';
    }
    if (btnSubmit) {
      btnSubmit.className = isConflict
        ? 'px-6 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-red-700 hover:from-rose-700 hover:to-red-800 text-white text-xs sm:text-sm font-bold shadow-md shadow-rose-900/20 active:scale-95 transition flex items-center gap-1.5'
        : 'px-6 py-2 rounded-xl bg-gradient-to-r from-teal-700 to-emerald-700 hover:from-teal-800 hover:to-emerald-800 text-white text-xs sm:text-sm font-bold shadow-md shadow-teal-900/20 active:scale-95 transition flex items-center gap-1.5';
      btnSubmit.innerHTML = isConflict
        ? '<span>⛔ SPPD Ditolak (Tanggal Bentrok)</span>'
        : '<span>Simpan &amp; Lanjutkan ❯</span>';
    }
    if (previewBadge) {
      previewBadge.className = isConflict
        ? 'mt-1.5 inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-600 text-white border border-rose-700'
        : 'mt-1.5 inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200';
      previewBadge.textContent = isConflict ? '⛔ DITOLAK (Tanggal Sama)' : 'Selesai di-input';
    }
  };

  infoBox.classList.remove('hidden');
  const maxUp = Number(PAGU_CONFIG.maxLimitPegawaiPerUp || 2);
  const maxTahun = Number(PAGU_CONFIG.maxLimitPegawaiPerTahun || 24);

  if (!nip && !nama) {
    setConflictHighlight(false);
    document.getElementById('txtStatJenisPegawai').textContent = `Dalam: 0x | Luar: 0x | Tol: 0x`;
    document.getElementById('txtStatUpPegawai').textContent = `Sisa: ${maxUp}x (${up}: 0/${maxUp}x)`;
    document.getElementById('txtStatUangPegawai').textContent = 'Rp 0';
    infoBox.className = 'p-3 rounded-xl bg-teal-50/90 border border-teal-300 text-xs text-teal-950 shadow-2xs space-y-2';
    badgeLimit.className = 'px-2.5 py-0.5 rounded-full bg-slate-500 text-white font-bold text-[11px] shadow-2xs';
    badgeLimit.textContent = 'Pilih Pegawai';
    pesanTolak.classList.add('hidden');
    return;
  }

  const riwayatPegawai = stateSppd.filter(x => {
    if (String(x.id) === String(currentId)) return false;
    const xNip = String(x.nip || '').trim();
    const xNama = hapusSemuaGelar(String(x.nama || '')).toLowerCase().replace(/\s+/g, ' ').trim();
    return (nip && xNip && xNip === nip) || (nama && xNama && xNama === nama);
  });

  const jmlDalam = riwayatPegawai.filter(x => x.jenis_perjalanan === 'Dalam Daerah').length;
  const jmlLuar = riwayatPegawai.filter(x => x.jenis_perjalanan === 'Luar Daerah').length;
  const jmlTol = riwayatPegawai.filter(x => x.jenis_perjalanan === 'E-Tol').length;

  // Hitung frekuensi & jumlah hari perjalanan dinas (di luar klaim E-Tol) sesuai Tabel Peraturan Wali Kota (144 / 108 / 96 / Sesuai kebutuhan)
  const riwayatDinas = riwayatPegawai.filter(x => x.jenis_perjalanan !== 'E-Tol');
  const jmlUpIni = riwayatDinas.filter(x => String(x.no_up || 'UP 1') === up).length;
  const jmlTotal = riwayatDinas.length;
  const hariTerpakai = riwayatDinas.reduce((acc, x) => {
    const lh = Number(x.lama_hari || 0);
    return acc + (lh > 0 ? lh : hitungDurasiHari(x.tgl_berangkat, x.tgl_kembali));
  }, 0);
  const durasiForm = jenis === 'E-Tol' ? 0 : hitungDurasiHari(tglBerangkat, tglKembali);
  const totalHariSetelahInput = hariTerpakai + durasiForm;

  const pegMaster = findPegawaiMaster(nip, rawNama);
  const kuotaInfo = resolveKuotaPerjalananPegawai({
    ...(pegMaster || {}),
    nip,
    nama: rawNama,
    jabatan: document.getElementById('jabatan') ? document.getElementById('jabatan').value : '',
    golongan: document.getElementById('golongan') ? document.getElementById('golongan').value : '',
    unit_kerja: document.getElementById('unit_kerja') ? document.getElementById('unit_kerja').value : '',
    bidang: document.getElementById('bidang') ? document.getElementById('bidang').value : ''
  });
  const batasHari = kuotaInfo.kuota_hari;
  const sisaHari = batasHari !== null ? Math.max(0, batasHari - hariTerpakai) : null;
  const totalUangDiterima = riwayatPegawai.reduce((acc, x) => acc + Number(x.total_biaya || 0), 0);

  document.getElementById('txtStatJenisPegawai').textContent = `Dalam: ${jmlDalam}x | Luar: ${jmlLuar}x (${hariTerpakai} Hr)`;
  document.getElementById('txtStatUpPegawai').textContent = batasHari !== null
    ? `Sisa: ${sisaHari} Hr (${hariTerpakai}/${batasHari} Hr • ${jmlTotal}x)`
    : `Sesuai Kebutuhan (Terpakai: ${hariTerpakai} Hr • ${jmlTotal}x)`;
  document.getElementById('txtStatUangPegawai').textContent = formatRupiah(totalUangDiterima);

  const bentrokTanggal = findBentrokTanggalPegawai(nip, rawNama, tglBerangkat, tglKembali, currentId, jenis);
  if (bentrokTanggal) {
    setConflictHighlight(true);
    infoBox.className = 'p-3 rounded-xl bg-rose-50 border-2 border-rose-500 text-xs text-rose-950 shadow-2xs space-y-2';
    badgeLimit.className = 'px-2.5 py-0.5 rounded-full bg-rose-600 text-white font-extrabold text-[11px] shadow-2xs animate-pulse';
    badgeLimit.textContent = '⛔ SPPD DITOLAK (TANGGAL SAMA)';
    pesanTolak.className = 'text-rose-800 font-extrabold text-[11px] bg-rose-100 px-2.5 py-1.5 rounded-lg border-2 border-rose-400';
    pesanTolak.classList.remove('hidden');
    const bStart = formatTanggalIndo(bentrokTanggal.tgl_berangkat);
    const bEnd = bentrokTanggal.tgl_kembali && bentrokTanggal.tgl_kembali !== bentrokTanggal.tgl_berangkat
      ? ` s/d ${formatTanggalIndo(bentrokTanggal.tgl_kembali)}`
      : '';
    pesanTolak.textContent = `⛔ SPPD TIDAK BISA DILANJUTKAN / DITOLAK: Pegawai ini sudah terdaftar berangkat pada ${bStart}${bEnd} ke ${bentrokTanggal.kota_kabupaten || bentrokTanggal.tujuan || '-'} (SPT: ${bentrokTanggal.no_spt || '-'}).`;
    return;
  }

  setConflictHighlight(false);
  pesanTolak.className = 'text-rose-700 font-bold text-[11px] bg-rose-100/80 px-2.5 py-1 rounded-lg border border-rose-300';

  const melebihiKuotaHari = jenis !== 'E-Tol' && batasHari !== null && totalHariSetelahInput > batasHari;
  const melebihiLimitUp = jenis !== 'E-Tol' && jmlUpIni >= maxUp;

  if (melebihiKuotaHari || melebihiLimitUp) {
    infoBox.className = 'p-3 rounded-xl bg-rose-50 border-2 border-rose-400 text-xs text-rose-950 shadow-2xs space-y-2';
    badgeLimit.className = 'px-2.5 py-0.5 rounded-full bg-rose-600 text-white font-bold text-[11px] shadow-2xs';
    badgeLimit.textContent = melebihiKuotaHari
      ? `⛔ KUOTA HARI HABIS (${hariTerpakai}/${batasHari} Hr)`
      : '⛔ KUOTA UP HABIS (DITOLAK)';
    pesanTolak.classList.remove('hidden');
    pesanTolak.textContent = melebihiKuotaHari
      ? `⛔ SISTEM MENOLAK: [Tabel No. ${kuotaInfo.nomor}] ${kuotaInfo.sub_kategori} memiliki kuota maksimal ${batasHari} Hari/Tahun. Terpakai: ${hariTerpakai} Hari + Input: ${durasiForm} Hari = ${totalHariSetelahInput} Hari (Melebihi ${batasHari} Hari)!`
      : `⛔ SISTEM MENOLAK: Pegawai ini sudah mencapai limit maksimal ${maxUp} kali perjalanan dinas pada pencairan ${up}!`;
  } else {
    infoBox.className = 'p-3 rounded-xl bg-teal-50/90 border border-teal-300 text-xs text-teal-950 shadow-2xs space-y-2';
    badgeLimit.className = 'px-2.5 py-0.5 rounded-full bg-emerald-600 text-white font-bold text-[11px] shadow-2xs';
    badgeLimit.textContent = batasHari !== null
      ? `✓ [No. ${kuotaInfo.nomor}] ${kuotaInfo.sub_kategori} • Kuota ${batasHari} Hr (Sisa ${sisaHari} Hr)`
      : `✓ [No. ${kuotaInfo.nomor}] ${kuotaInfo.sub_kategori} • Sesuai Kebutuhan`;
    pesanTolak.classList.add('hidden');
  }
}

document.addEventListener('click', function (e) {
  const input = document.getElementById('inputCariPegawai');
  const container = document.getElementById('listDropdownPegawai');
  if (input && container && !input.contains(e.target) && !container.contains(e.target)) {
    container.classList.add('hidden');
  }
});

async function loadInitialData() {
  const badge = document.getElementById('apiStatusBadge');
  try {
    const json = await callBackend('init');
    if (json && json.status === 'success') {
      stateSppd = json.data.sppd || [];
      if (json.data.pegawai && json.data.pegawai.length > 0) {
        statePegawai = json.data.pegawai;
        window.statePegawai = statePegawai;
      }
      if (Array.isArray(json.data.wilayah)) {
        stateWilayah = json.data.wilayah;
      }
      if (Array.isArray(json.data.harga_harian)) {
        stateHargaHarian = json.data.harga_harian;
      }
      if (json.data.pagu) {
        PAGU_CONFIG = {
          ...DEFAULT_PAGU,
          ...json.data.pagu,
          npd: json.data.pagu.npd || DEFAULT_PAGU.npd
        };
        localStorage.setItem('SPPD_PAGU_CONFIG_V2', JSON.stringify(PAGU_CONFIG));
      }
      if (badge) {
        badge.textContent = '🟢 Terhubung ke MySQL Lokal';
        badge.className = 'w-full inline-flex items-center justify-center px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 shadow-2xs text-center';
      }
      refreshUI();
      return;
    }
    throw new Error((json && json.message) || 'Respons server tidak valid');
  } catch (err) {
    console.error('Gagal mengambil data dari server API:', err);
    stateSppd = [];
    if (badge) {
      badge.textContent = '🔴 Koneksi API Terputus';
      badge.className = 'w-full inline-flex items-center justify-center px-3 py-1.5 rounded-full text-xs font-semibold bg-rose-950/60 text-rose-200 border border-rose-400/40 shadow-sm text-center';
    }
    refreshUI();
  }
}

function updateFilterUnitKerjaOptions() {
  const select = document.getElementById('filterUnitKerja');
  if (!select) return;

  const currentVal = select.value;
  // Kumpulkan semua unit kerja unik dari pegawai dan SPPD
  const unitList = new Set();
  (statePegawai || []).forEach(p => {
    if (p.unit_kerja && p.unit_kerja.trim()) unitList.add(p.unit_kerja.trim());
    if (p.bidang && p.bidang.trim()) unitList.add(p.bidang.trim());
  });
  (stateSppd || []).forEach(s => {
    if (s.unit_kerja && s.unit_kerja.trim()) unitList.add(s.unit_kerja.trim());
    if (s.bidang && s.bidang.trim()) unitList.add(s.bidang.trim());
  });

  const sortedUnits = Array.from(unitList).sort((a, b) => a.localeCompare(b, 'id'));
  select.innerHTML = `<option value="ALL">Semua Unit Kerja / Bidang</option>` +
    sortedUnits.map(u => `<option value="${escapeHtml(u)}" ${u === currentVal ? 'selected' : ''}>${escapeHtml(u)}</option>`).join('');
}

function parseItemCreatedTimestamp(item, fallbackIdx = 0) {
  const idStr = String((item && item.id) || '');
  const matchTs = idStr.match(/(\d{10,15})/);
  if (matchTs) {
    return Number(matchTs[1]);
  }
  const tSpt = parseDateForSort(item && (item.tgl_spt || item.tgl_spd || item.tgl_berangkat));
  return tSpt + fallbackIdx;
}

function getFilteredSppd() {
  const filterUp = document.getElementById('filterUp').value;
  const filterJenis = document.getElementById('filterJenis').value;
  const filterUkEl = document.getElementById('filterUnitKerja');
  const filterUk = filterUkEl ? filterUkEl.value : 'ALL';
  const keyword = document.getElementById('searchSppd').value.toLowerCase();

  // Salin beserta indeks urutan asli dari database (indeks lebih besar = input lebih baru)
  const indexedList = stateSppd.map((item, idx) => ({ item, idx }));

  const filtered = indexedList.filter(({ item }) => {
    const matchUp = filterUp === 'ALL' || (item.no_up || 'UP 1') === filterUp;
    const matchJenis = filterJenis === 'ALL' || item.jenis_perjalanan === filterJenis;

    // Pencocokan filter Unit Kerja / Bidang
    let matchUk = true;
    if (filterUk !== 'ALL') {
      const peg = statePegawai.find(p => String(p.nip).trim() === String(item.nip).trim());
      const itemUk = String(item.unit_kerja || (peg ? peg.unit_kerja : '') || '').toLowerCase().trim();
      const itemBid = String(item.bidang || (peg ? peg.bidang : '') || '').toLowerCase().trim();
      const targetUk = filterUk.toLowerCase().trim();
      matchUk = itemUk === targetUk || itemBid === targetUk;
    }

    const text = `${item.nama} ${item.nip} ${item.no_spt} ${item.no_spd} ${item.bidang || ''} ${item.unit_kerja || ''} ${item.perihal} ${item.tujuan} ${item.kota_kabupaten}`.toLowerCase();
    return matchUp && matchJenis && matchUk && text.includes(keyword);
  });

  // Tampilan pada layar: Urutkan dari inputan TERBARU ke TERLAMA (Descending)
  filtered.sort((a, b) => {
    const tsA = parseItemCreatedTimestamp(a.item, a.idx);
    const tsB = parseItemCreatedTimestamp(b.item, b.idx);
    if (tsB !== tsA) return tsB - tsA;
    const tSptA = parseDateForSort(a.item.tgl_spt || a.item.tgl_spd || a.item.tgl_berangkat);
    const tSptB = parseDateForSort(b.item.tgl_spt || b.item.tgl_spd || b.item.tgl_berangkat);
    if (tSptB !== tSptA) return tSptB - tSptA;
    return b.idx - a.idx;
  });

  return filtered.map(x => x.item);
}

window.__uiDirty = { dashboard: true, sppd: true, pegawai: true, wilayah: true, uang_harian: true };
window.__activeMainTab = 'dashboard';

function markAllUiDirty() {
  window.__uiDirty.dashboard = true;
  window.__uiDirty.sppd = true;
  window.__uiDirty.pegawai = true;
  window.__uiDirty.wilayah = true;
  window.__uiDirty.uang_harian = true;
}

function refreshUI() {
  markAllUiDirty();
  updateFilterUnitKerjaOptions();

  const active = window.__activeMainTab || 'dashboard';
  if (active === 'dashboard') {
    renderStats();
    renderPaguAlerts();
    window.__uiDirty.dashboard = false;
  } else if (active === 'sppd' || active === 'alat_cetak') {
    renderSppdTable();
    window.__uiDirty.sppd = false;
  } else if (active === 'pegawai' && typeof window.renderPegawaiTable === 'function') {
    window.renderPegawaiTable();
    window.__uiDirty.pegawai = false;
  } else if (active === 'wilayah' && typeof renderWilayahTable === 'function') {
    renderWilayahTable();
    window.__uiDirty.wilayah = false;
  } else if (active === 'uang_harian' && typeof renderUangHarianTable === 'function') {
    renderUangHarianTable();
    window.__uiDirty.uang_harian = false;
  }

  if (document.getElementById('countSppdTab')) {
    document.getElementById('countSppdTab').textContent = (stateSppd || []).length;
  }
  if (document.getElementById('countPegawaiTab')) {
    document.getElementById('countPegawaiTab').textContent = (statePegawai || []).length;
  }
  if (document.getElementById('countWilayahTab')) {
    document.getElementById('countWilayahTab').textContent = (stateWilayah || []).length;
  }
  if (document.getElementById('countUangHarianTab')) {
    document.getElementById('countUangHarianTab').textContent = (stateHargaHarian || []).length;
  }
  updateSelectedBadge();
}

function getTriwulanFromDate(dateStr) {
  const m = new Date(dateStr || new Date()).getMonth() + 1;
  if (m <= 3) return 'TW1';
  if (m <= 6) return 'TW2';
  if (m <= 9) return 'TW3';
  return 'TW4';
}

function getTrimesterFromDate(dateStr) {
  const m = new Date(dateStr || new Date()).getMonth() + 1;
  if (m <= 4) return 'TM1';
  if (m <= 8) return 'TM2';
  return 'TM3';
}

function stylePaguBox(boxId, txtPaguId, txtSisaId, paguVal, realisasiVal, subInfoHtml = '', subInfoId = '') {
  const box = document.getElementById(boxId);
  const txtPagu = document.getElementById(txtPaguId);
  const txtSisa = document.getElementById(txtSisaId);
  const subEl = subInfoId ? document.getElementById(subInfoId) : null;
  if (!box || !txtPagu || !txtSisa) return false;

  const sisa = paguVal - realisasiVal;
  const rasio = paguVal > 0 ? (realisasiVal / paguVal) : 0;
  txtPagu.textContent = `Pagu: ${formatRupiah(paguVal)}`;

  if (paguVal > 0 && sisa <= 0) {
    box.className = 'p-3 rounded-2xl bg-gradient-to-br from-rose-500 to-rose-600 text-white border border-rose-700 shadow-sm transition-all duration-200 flex flex-col justify-between ring-2 ring-rose-400/40';
    txtPagu.className = 'text-xs font-bold text-rose-100 mt-1';
    if (subEl) {
      subEl.className = 'text-[10px] text-rose-100/95 mt-1 space-y-0.5 leading-tight';
      subEl.innerHTML = subInfoHtml;
    }
    txtSisa.className = 'text-[11px] font-extrabold text-white mt-2 bg-white/20 px-2 py-0.5 rounded-lg border border-white/30 whitespace-nowrap';
    txtSisa.textContent = `⚠️ HABIS: ${formatRupiah(sisa)}`;
    return 'habis';
  } else if (paguVal > 0 && rasio >= 0.8) {
    box.className = 'p-3 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white border border-amber-600 shadow-sm transition-all duration-200 flex flex-col justify-between ring-2 ring-amber-400/40';
    txtPagu.className = 'text-xs font-bold text-amber-50 mt-1';
    if (subEl) {
      subEl.className = 'text-[10px] text-amber-50/95 mt-1 space-y-0.5 leading-tight';
      subEl.innerHTML = subInfoHtml;
    }
    txtSisa.className = 'text-[11px] font-extrabold text-white mt-2 bg-white/20 px-2 py-0.5 rounded-lg border border-white/30 whitespace-nowrap';
    txtSisa.textContent = `⚠️ Hampir Habis: ${formatRupiah(sisa)}`;
    return 'mendekati';
  } else {
    box.className = 'p-3 rounded-2xl bg-white border border-slate-200 hover:border-teal-400 hover:shadow-xs transition-all duration-200 flex flex-col justify-between';
    txtPagu.className = 'text-xs font-bold text-slate-800 mt-1';
    if (subEl) {
      subEl.className = 'text-[10px] text-slate-500 mt-1 space-y-0.5 leading-tight';
      subEl.innerHTML = subInfoHtml;
    }
    txtSisa.className = 'text-[11px] font-bold text-emerald-700 mt-2 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200/60 whitespace-nowrap';
    txtSisa.textContent = `Sisa: ${formatRupiah(sisa)}`;
    return false;
  }
}

function formatSelisihSigned(val) {
  const n = Number(val || 0);
  if (n > 0) return `+${formatRupiah(n)}`;
  if (n < 0) return `-${formatRupiah(Math.abs(n))}`;
  return 'Rp 0';
}

function renderPaguAlerts() {
  const pTotals = getPaguTotals();
  const realTotalAll = stateSppd.reduce((acc, x) => acc + Number(x.total_biaya || 0), 0);
  const realDalam = stateSppd.filter(x => x.jenis_perjalanan === 'Dalam Daerah').reduce((acc, x) => acc + Number(x.total_biaya || 0), 0);
  const realLuar = stateSppd.filter(x => x.jenis_perjalanan === 'Luar Daerah').reduce((acc, x) => acc + Number(x.total_biaya || 0), 0);
  const realEtol = stateSppd.filter(x => x.jenis_perjalanan === 'E-Tol').reduce((acc, x) => acc + Number(x.total_biaya || 0), 0);
  const realPerjadinMurniPerubahan = realDalam + realLuar;

  const filterUpVal = document.getElementById('filterUp').value;
  const upTarget = (filterUpVal === 'ALL' || filterUpVal === 'TUP') ? 'UP 1' : filterUpVal;
  document.getElementById('lblUpAktif').textContent = upTarget;
  const realUp = stateSppd.filter(x => String(x.no_up || 'UP 1') === upTarget).reduce((acc, x) => acc + Number(x.total_biaya || 0), 0);
  const realDalamUp = stateSppd.filter(x => x.jenis_perjalanan === 'Dalam Daerah' && String(x.no_up || 'UP 1') !== 'TUP').reduce((acc, x) => acc + Number(x.total_biaya || 0), 0);
  const realDalamTup = stateSppd.filter(x => x.jenis_perjalanan === 'Dalam Daerah' && String(x.no_up || '') === 'TUP').reduce((acc, x) => acc + Number(x.total_biaya || 0), 0);
  const realLuarTup = stateSppd.filter(x => x.jenis_perjalanan === 'Luar Daerah' && String(x.no_up || '') === 'TUP').reduce((acc, x) => acc + Number(x.total_biaya || 0), 0);
  const realTup = realDalam; // Disamakan dengan Anggaran Dalam Daerah: Realisasi UP + TUP = Rp 51.300.000 (Sisa Rp 48.700.000)

  const twTarget = document.getElementById('selectPantauTriwulan').value;
  document.getElementById('lblTriwulan').textContent = twTarget;
  const realTw = stateSppd.filter(x => getTriwulanFromDate(x.tgl_berangkat) === twTarget).reduce((acc, x) => acc + Number(x.total_biaya || 0), 0);

  const tmTarget = document.getElementById('selectPantauTrimester').value;
  document.getElementById('lblTrimester').textContent = tmTarget;
  const realTm = stateSppd.filter(x => getTrimesterFromDate(x.tgl_berangkat) === tmTarget).reduce((acc, x) => acc + Number(x.total_biaya || 0), 0);

  const paguTupVal = Number(pTotals.dalamPerubahan || PAGU_CONFIG.perTup || DEFAULT_PAGU.perTup);

  const selisihRows = (murni, perubahan, real) => `
    <div>Murni: <strong>${formatRupiah(murni)}</strong></div>
    <div>Perubahan: <strong>${formatRupiah(perubahan)}</strong></div>
    <div>Realisasi: <strong>${formatRupiah(real)}</strong></div>
    <div>Real − Murni: <strong class="${real - murni > 0 ? 'text-rose-700' : 'text-emerald-700'}">${formatSelisihSigned(real - murni)}</strong></div>
    <div>Real − Perubahan: <strong class="${real - perubahan > 0 ? 'text-rose-700' : 'text-emerald-700'}">${formatSelisihSigned(real - perubahan)}</strong></div>
  `;
  const tolMurniVal = pTotals.tolMurni > 0 ? pTotals.tolMurni : pTotals.etolTw;
  const tolPerubahanVal = pTotals.tolPerubahan > 0 ? pTotals.tolPerubahan : pTotals.etolTw;
  const subTotalHtml = selisihRows(pTotals.murniTotal, pTotals.perubahanTotal, realPerjadinMurniPerubahan);
  const subDalamHtml = `
    ${selisihRows(pTotals.dalamMurni, pTotals.dalamPerubahan, realDalam)}
    <div class="pt-0.5 text-[9.5px] text-blue-700">UP: <strong>${formatRupiah(realDalamUp)}</strong> + TUP: <strong>${formatRupiah(realDalamTup)}</strong></div>
  `;
  const subLuarHtml = selisihRows(pTotals.luarMurni, pTotals.luarPerubahan, realLuar);
  const subEtolHtml = selisihRows(tolMurniVal, tolPerubahanVal, realEtol);
  const subUpHtml = `<div>Realisasi: <strong>${formatRupiah(realUp)}</strong></div>`;
  const subTupHtml = `
    <div>Total Dalam Daerah: <strong>${formatRupiah(realDalam)}</strong></div>
    <div class="text-[9.5px] text-slate-500">Realisasi UP: <strong>${formatRupiah(realDalamUp)}</strong></div>
    <div class="text-[9.5px] text-emerald-700">Dicairkan TUP: <strong>${formatRupiah(realDalamTup)}</strong></div>
    ${realLuarTup > 0 ? `<div class="text-[9.5px] text-purple-700">TUP Luar Daerah: <strong>${formatRupiah(realLuarTup)}</strong></div>` : ''}
  `;
  const subTwHtml = `<div>Realisasi: <strong>${formatRupiah(realTw)}</strong></div>`;
  const subTmHtml = `<div>Realisasi: <strong>${formatRupiah(realTm)}</strong></div>`;

  const m1 = stylePaguBox('boxPaguTotal', 'txtPaguTotal', 'txtSisaPaguTotal', pTotals.perubahanTotal, realPerjadinMurniPerubahan, subTotalHtml, 'subInfoPaguTotal');
  const m2 = stylePaguBox('boxPaguDalam', 'txtPaguDalam', 'txtSisaPaguDalam', pTotals.dalamPerubahan, realDalam, subDalamHtml, 'subInfoPaguDalam');
  const m3 = stylePaguBox('boxPaguLuar', 'txtPaguLuar', 'txtSisaPaguLuar', pTotals.luarPerubahan, realLuar, subLuarHtml, 'subInfoPaguLuar');
  const m4 = stylePaguBox('boxPaguEtol', 'txtPaguEtol', 'txtSisaPaguEtol', pTotals.etol, realEtol, subEtolHtml, 'subInfoPaguEtol');
  const m5 = stylePaguBox('boxPaguUp', 'txtPaguUp', 'txtSisaPaguUp', PAGU_CONFIG.perUp, realUp, subUpHtml, 'subInfoPaguUp');
  const mTup = stylePaguBox('boxPaguTup', 'txtPaguTup', 'txtSisaPaguTup', paguTupVal, realTup, subTupHtml, 'subInfoPaguTup');
  const m6 = stylePaguBox('boxPaguTriwulan', 'txtPaguTriwulan', 'txtSisaPaguTriwulan', PAGU_CONFIG.perTriwulan, realTw, subTwHtml, 'subInfoPaguTriwulan');
  const m7 = stylePaguBox('boxPaguTrimester', 'txtPaguTrimester', 'txtSisaPaguTrimester', PAGU_CONFIG.perTrimester, realTm, subTmHtml, 'subInfoPaguTrimester');

  // Render Tabel & Kartu Perbandingan Realisasi Pagu Murni vs Pagu Perubahan & Selisih
  renderTabelPerbandinganPaguMurniPerubahan(pTotals);

  const badgeGlobal = document.getElementById('badgeStatusGlobalPagu');
  const quickStatus = document.getElementById('quickSummaryStatus');
  const quickSisa = document.getElementById('quickSummarySisaPagu');
  const sisaPaguTotal = pTotals.perubahanTotal - realPerjadinMurniPerubahan;

  if (quickSisa) {
    quickSisa.textContent = formatRupiah(sisaPaguTotal);
  }

  const cardPaguContainer = document.getElementById('cardPaguContainer');
  if (cardPaguContainer) {
    cardPaguContainer.classList.remove('hidden');
  }

  const states = [m1, m2, m3, m4, m5, mTup, m6, m7];
  const adaHabis = states.includes('habis');
  const adaMendekati = states.includes('mendekati');

  if (adaHabis || adaMendekati) {
    if (badgeGlobal) {
      badgeGlobal.className = adaHabis
        ? 'w-full sm:w-auto text-center justify-center sm:justify-start px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-600 text-white animate-pulse flex items-center gap-1'
        : 'w-full sm:w-auto text-center justify-center sm:justify-start px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500 text-white animate-pulse flex items-center gap-1';
      badgeGlobal.textContent = adaHabis
        ? '⚠️ PERINGATAN: Ada Pagu Anggaran yang Habis / Terlampaui!'
        : '⚠️ PENGINGAT: Realisasi Mendekati Pagu Anggaran (>= 80%)!';
    }
    if (quickStatus) {
      quickStatus.className = adaHabis ? 'font-bold text-rose-600 animate-pulse' : 'font-bold text-amber-600 animate-pulse';
      quickStatus.textContent = adaHabis ? '⚠️ Pagu Habis!' : '⚠️ Hampir Habis!';
    }
  } else {
    if (badgeGlobal) {
      badgeGlobal.className = 'w-full sm:w-auto text-center justify-center sm:justify-start px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 shadow-2xs flex items-center gap-1';
      badgeGlobal.textContent = '✅ Seluruh Pagu Anggaran Aman';
    }
    if (quickStatus) {
      quickStatus.className = 'font-bold text-emerald-700';
      quickStatus.textContent = '✅ Aman';
    }
  }
}

// Rincian per jenis perjalanan: Pagu Murni, Pagu Perubahan, Realisasi,
// Selisih (Realisasi - Pagu Murni) dan Selisih (Realisasi - Pagu Perubahan)
function getRincianSelisihPerJenis(pTotals, items) {
  const list = Array.isArray(items) ? items : [];
  const sumJenis = (jenis) => list.filter(x => x.jenis_perjalanan === jenis).reduce((a, x) => a + Number(x.total_biaya || 0), 0);
  const cntJenis = (jenis) => list.filter(x => x.jenis_perjalanan === jenis).length;

  const rows = [
    { no: 1, key: 'luar', kodring: '5.1.02.04.001.00001', uraian: 'Belanja Perjalanan Dinas Biasa / Luar Daerah', badge: 'bg-purple-100 text-purple-800 border-purple-200', murni: pTotals.luarMurni, perubahan: pTotals.luarPerubahan, realisasi: sumJenis('Luar Daerah'), jumlah: cntJenis('Luar Daerah') },
    { no: 2, key: 'dalam', kodring: '5.1.02.04.001.00003', uraian: 'Belanja Perjalanan Dinas Dalam Daerah', badge: 'bg-blue-100 text-blue-800 border-blue-200', murni: pTotals.dalamMurni, perubahan: pTotals.dalamPerubahan, realisasi: sumJenis('Dalam Daerah'), jumlah: cntJenis('Dalam Daerah') },
    { no: 3, key: 'tol', kodring: '5.1.02.02.01.0054', uraian: 'Belanja Jasa Jalan / E-Tol', badge: 'bg-amber-100 text-amber-800 border-amber-200', murni: pTotals.tolMurni > 0 ? pTotals.tolMurni : pTotals.etolTw, perubahan: pTotals.tolPerubahan > 0 ? pTotals.tolPerubahan : pTotals.etolTw, realisasi: sumJenis('E-Tol'), jumlah: cntJenis('E-Tol') }
  ].map(r => ({
    ...r,
    selisihMurni: r.realisasi - r.murni,
    selisihPerubahan: r.realisasi - r.perubahan,
    pctMurni: r.murni > 0 ? (r.realisasi / r.murni) * 100 : 0,
    pctPerubahan: r.perubahan > 0 ? (r.realisasi / r.perubahan) * 100 : 0
  }));

  const sum = (arr, k) => arr.reduce((s, r) => s + Number(r[k] || 0), 0);
  const buildTotal = (arr) => {
    const murni = sum(arr, 'murni');
    const perubahan = sum(arr, 'perubahan');
    const realisasi = sum(arr, 'realisasi');
    return {
      murni, perubahan, realisasi,
      jumlah: sum(arr, 'jumlah'),
      selisihMurni: realisasi - murni,
      selisihPerubahan: realisasi - perubahan,
      pctMurni: murni > 0 ? (realisasi / murni) * 100 : 0,
      pctPerubahan: perubahan > 0 ? (realisasi / perubahan) * 100 : 0
    };
  };

  return {
    rows,
    totalPerjadin: buildTotal(rows.filter(r => r.key !== 'tol')),
    totalAll: buildTotal(rows)
  };
}

function badgeSelisihRealisasi(val) {
  // Negatif = realisasi masih di bawah pagu (sisa), Positif = melampaui pagu
  const cls = Number(val) > 0
    ? 'bg-rose-100 text-rose-800 border border-rose-300'
    : 'bg-emerald-50 text-emerald-800 border border-emerald-200';
  return `<span class="px-2 py-0.5 rounded-lg text-[11px] font-extrabold ${cls} whitespace-nowrap">${formatSelisihSigned(val)}</span>`;
}

function renderTabelPerbandinganPaguMurniPerubahan(pTotals) {
  const wrap = document.getElementById('wrapPerbandinganPaguMurniPerubahan');
  if (!wrap) return;

  const { rows, totalPerjadin, totalAll } = getRincianSelisihPerJenis(pTotals, stateSppd);

  const rowsHtml = rows.map(r => `
      <tr class="hover:bg-slate-50/90 transition border-b border-slate-200/70">
        <td class="py-2.5 px-3 text-center font-bold text-slate-600">${r.no}</td>
        <td class="py-2.5 px-3">
          <div class="font-bold text-slate-800">${escapeHtml(r.uraian)}</div>
          <span class="inline-block mt-0.5 px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${r.badge}">${escapeHtml(r.kodring)}</span>
        </td>
        <td class="py-2.5 px-3 text-right font-bold text-sky-800 whitespace-nowrap">${formatRupiah(r.murni)}</td>
        <td class="py-2.5 px-3 text-right font-bold text-purple-800 whitespace-nowrap">${formatRupiah(r.perubahan)}</td>
        <td class="py-2.5 px-3 text-right">
          <div class="font-extrabold text-slate-900 whitespace-nowrap">${formatRupiah(r.realisasi)}</div>
          <div class="text-[10px] text-slate-500">Murni: ${r.pctMurni.toFixed(1)}% • Perub: ${r.pctPerubahan.toFixed(1)}%</div>
        </td>
        <td class="py-2.5 px-3 text-right">${badgeSelisihRealisasi(r.selisihMurni)}</td>
        <td class="py-2.5 px-3 text-right">${badgeSelisihRealisasi(r.selisihPerubahan)}</td>
      </tr>
  `).join('');

  const totalRow = (label, t, cls) => `
      <tr class="${cls}">
        <td colspan="2" class="py-2.5 px-3">${label}</td>
        <td class="py-2.5 px-3 text-right text-sky-900 whitespace-nowrap">${formatRupiah(t.murni)}</td>
        <td class="py-2.5 px-3 text-right text-purple-900 whitespace-nowrap">${formatRupiah(t.perubahan)}</td>
        <td class="py-2.5 px-3 text-right text-slate-950 whitespace-nowrap">${formatRupiah(t.realisasi)}</td>
        <td class="py-2.5 px-3 text-right">${badgeSelisihRealisasi(t.selisihMurni)}</td>
        <td class="py-2.5 px-3 text-right">${badgeSelisihRealisasi(t.selisihPerubahan)}</td>
      </tr>
  `;

  const cardsHtml = rows.map(r => `
        <div class="p-3 rounded-xl bg-white border border-slate-200 flex flex-col gap-1">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[10px] font-extrabold uppercase tracking-wider text-slate-700">${escapeHtml(r.uraian.replace('Belanja ', ''))}</span>
            <span class="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold border ${r.badge}">${escapeHtml(r.kodring.slice(-5))}</span>
          </div>
          <div class="text-[11px] text-slate-600">Realisasi: <strong class="text-slate-900">${formatRupiah(r.realisasi)}</strong></div>
          <div class="text-[11px] flex justify-between gap-2 pt-1 border-t border-slate-100"><span class="text-sky-800 font-semibold">Real − Murni</span>${badgeSelisihRealisasi(r.selisihMurni)}</div>
          <div class="text-[11px] flex justify-between gap-2"><span class="text-purple-800 font-semibold">Real − Perubahan</span>${badgeSelisihRealisasi(r.selisihPerubahan)}</div>
        </div>
  `).join('');

  wrap.innerHTML = `
    <div class="space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="text-[11px] text-slate-600">
          Selisih = <strong>Realisasi − Pagu</strong>. Nilai <span class="text-emerald-700 font-bold">minus (−)</span> = masih di bawah pagu (sisa),
          nilai <span class="text-rose-700 font-bold">plus (+)</span> = melampaui pagu.
        </div>
        <button type="button" onclick="cetakRincianDashboardLangsung('PAGU_MURNI_PERUBAHAN')" class="px-2.5 py-1 rounded text-[10px] font-extrabold bg-emerald-700 hover:bg-emerald-800 text-white transition" title="Cetak Realisasi &amp; Selisih per Jenis Perjalanan">
          🖨️ Cetak Rincian
        </button>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        ${cardsHtml}
        <div class="p-3 rounded-xl bg-emerald-50/80 border border-emerald-200 flex flex-col gap-1">
          <span class="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">Total Keseluruhan</span>
          <div class="text-[11px] text-slate-600">Realisasi: <strong class="text-slate-900">${formatRupiah(totalAll.realisasi)}</strong></div>
          <div class="text-[11px] flex justify-between gap-2 pt-1 border-t border-emerald-200/70"><span class="text-sky-800 font-semibold">Real − Murni</span>${badgeSelisihRealisasi(totalAll.selisihMurni)}</div>
          <div class="text-[11px] flex justify-between gap-2"><span class="text-purple-800 font-semibold">Real − Perubahan</span>${badgeSelisihRealisasi(totalAll.selisihPerubahan)}</div>
        </div>
      </div>

      <div class="overflow-x-auto border border-slate-200 rounded-xl">
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="bg-slate-100/90 text-slate-700 border-b border-slate-200 font-extrabold uppercase text-[10px]">
              <th class="py-2.5 px-3 w-8 text-center">No</th>
              <th class="py-2.5 px-3">Jenis Perjalanan &amp; Kodring</th>
              <th class="py-2.5 px-3 text-right text-sky-800">Pagu Murni</th>
              <th class="py-2.5 px-3 text-right text-purple-800">Pagu Perubahan</th>
              <th class="py-2.5 px-3 text-right text-slate-900">Realisasi</th>
              <th class="py-2.5 px-3 text-right text-sky-800">Selisih (Realisasi − Pagu Murni)</th>
              <th class="py-2.5 px-3 text-right text-purple-800">Selisih (Realisasi − Pagu Perubahan)</th>
            </tr>
          </thead>
          <tbody class="bg-white">
            ${rowsHtml}
            ${totalRow('TOTAL PERJALANAN DINAS (LUAR + DALAM DAERAH)', totalPerjadin, 'bg-slate-50 font-bold border-t-2 border-slate-300 text-slate-800')}
            ${totalRow('TOTAL KESELURUHAN (+ JASA JALAN / E-TOL)', totalAll, 'bg-gradient-to-r from-sky-50/80 via-purple-50/50 to-emerald-50/80 font-extrabold border-t border-slate-300 text-slate-900')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function onDashboardFilterChange() {
  const dashUp = document.getElementById('dashFilterUp');
  const dashJenis = document.getElementById('dashFilterJenis');
  const filterUp = document.getElementById('filterUp');
  const filterJenis = document.getElementById('filterJenis');

  if (dashUp && filterUp) {
    filterUp.value = dashUp.value;
  }
  if (dashJenis && filterJenis) {
    filterJenis.value = dashJenis.value;
  }
  onSppdFilterChange();
  renderPaguAlerts();
}

function pilihPencairanDashboard(upVal) {
  const dashUp = document.getElementById('dashFilterUp');
  const filterUp = document.getElementById('filterUp');
  if (dashUp) dashUp.value = upVal;
  if (filterUp) filterUp.value = upVal;
  onSppdFilterChange();
  renderPaguAlerts();
}

function pilihJenisKartuDashboard(jenisVal = 'ALL', openTableTab = false) {
  const dashJenis = document.getElementById('dashFilterJenis');
  const filterJenis = document.getElementById('filterJenis');
  const secSppd = document.getElementById('sectionSppd');
  const isSppdTableHidden = secSppd && secSppd.classList.contains('hidden');

  if (dashJenis) dashJenis.value = jenisVal;
  if (filterJenis) filterJenis.value = jenisVal;

  onSppdFilterChange();
  renderPaguAlerts();

  if (openTableTab || isSppdTableHidden) {
    if (typeof switchTab === 'function') {
      switchTab('sppd');
    }
    const targetSec = document.getElementById('sectionSppd');
    if (targetSec && typeof targetSec.scrollIntoView === 'function') {
      targetSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}

function resetDashboardFilter() {
  const dashUp = document.getElementById('dashFilterUp');
  const dashJenis = document.getElementById('dashFilterJenis');
  const filterUp = document.getElementById('filterUp');
  const filterJenis = document.getElementById('filterJenis');
  const filterUk = document.getElementById('filterUnitKerja');
  const searchEl = document.getElementById('searchSppd');
  const searchOrangEl = document.getElementById('inputSearchRekapOrang');
  const searchTujuanEl = document.getElementById('inputSearchGroupTujuan');
  const searchPerihalEl = document.getElementById('inputSearchGroupPerihal');
  const filterKatPerihalEl = document.getElementById('selectFilterKategoriPerihal');

  if (dashUp) dashUp.value = 'ALL';
  if (dashJenis) dashJenis.value = 'ALL';
  if (filterUp) filterUp.value = 'ALL';
  if (filterJenis) filterJenis.value = 'ALL';
  if (filterUk) filterUk.value = 'ALL';
  if (searchEl) searchEl.value = '';
  if (searchOrangEl) searchOrangEl.value = '';
  if (searchTujuanEl) searchTujuanEl.value = '';
  if (searchPerihalEl) searchPerihalEl.value = '';
  if (filterKatPerihalEl) filterKatPerihalEl.value = 'ALL';

  onSppdFilterChange();
  renderPaguAlerts();
}

function renderDashboardRekapPencairan(activeUp = 'ALL') {
  const tbody = document.getElementById('tbodyDashboardRekapPencairan');
  if (!tbody) return;

  const allItems = Array.isArray(stateSppd) ? stateSppd : [];
  if (allItems.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="py-6 text-center text-slate-400">Belum ada data perjalanan dinas.</td></tr>`;
    return;
  }

  // Kelompokkan berdasarkan no_up
  const groups = new Map();
  allItems.forEach(item => {
    const up = String(item.no_up || 'UP 1').trim();
    if (!groups.has(up)) {
      groups.set(up, { dalamCount: 0, dalamRp: 0, luarCount: 0, luarRp: 0, etolCount: 0, etolRp: 0, totalCount: 0, totalRp: 0 });
    }
    const g = groups.get(up);
    const biaya = Number(item.total_biaya || 0);
    if (item.jenis_perjalanan === 'Dalam Daerah') {
      g.dalamCount++;
      g.dalamRp += biaya;
    } else if (item.jenis_perjalanan === 'Luar Daerah') {
      g.luarCount++;
      g.luarRp += biaya;
    } else if (item.jenis_perjalanan === 'E-Tol') {
      g.etolCount++;
      g.etolRp += biaya;
    }
    g.totalCount++;
    g.totalRp += biaya;
  });

  // Urutkan UP 1, UP 2, ..., TUP
  const sortedKeys = Array.from(groups.keys()).sort((a, b) => {
    if (a === 'TUP') return 1;
    if (b === 'TUP') return -1;
    const na = parseInt(a.replace(/\D+/g, ''), 10) || 999;
    const nb = parseInt(b.replace(/\D+/g, ''), 10) || 999;
    return na - nb;
  });

  let sumDalamCount = 0, sumDalamRp = 0;
  let sumLuarCount = 0, sumLuarRp = 0;
  let sumEtolCount = 0, sumEtolRp = 0;
  let sumTotalCount = 0, sumTotalRp = 0;

  const rowsHtml = sortedKeys.map(up => {
    const g = groups.get(up);
    sumDalamCount += g.dalamCount; sumDalamRp += g.dalamRp;
    sumLuarCount += g.luarCount; sumLuarRp += g.luarRp;
    sumEtolCount += g.etolCount; sumEtolRp += g.etolRp;
    sumTotalCount += g.totalCount; sumTotalRp += g.totalRp;

    const isSelected = activeUp === up;
    const rowClass = isSelected
      ? 'bg-teal-50/90 font-semibold text-teal-950 cursor-pointer transition'
      : 'hover:bg-slate-50 cursor-pointer transition';

    return `
      <tr onclick="pilihPencairanDashboard('${escapeHtml(up)}')" class="${rowClass}">
        <td class="py-2.5 px-4 font-bold text-slate-800 flex items-center gap-2">
          <span class="px-2 py-0.5 rounded-lg text-[11px] font-extrabold ${isSelected ? 'bg-teal-600 text-white' : 'bg-teal-50 text-teal-800 border border-teal-200'}">${escapeHtml(up)}</span>
          <span class="text-[11px] text-slate-500">(${g.totalCount} Dokumen)</span>
        </td>
        <td class="py-2.5 px-4 text-right">
          <div class="font-bold text-blue-700">${formatRupiah(g.dalamRp)}</div>
          <div class="text-[10px] text-slate-500">${g.dalamCount} Kali</div>
        </td>
        <td class="py-2.5 px-4 text-right">
          <div class="font-bold text-purple-700">${formatRupiah(g.luarRp)}</div>
          <div class="text-[10px] text-slate-500">${g.luarCount} Kali</div>
        </td>
        <td class="py-2.5 px-4 text-right">
          <div class="font-bold text-amber-700">${formatRupiah(g.etolRp)}</div>
          <div class="text-[10px] text-slate-500">${g.etolCount} Kali</div>
        </td>
        <td class="py-2.5 px-4 text-right">
          <div class="font-extrabold text-emerald-700">${formatRupiah(g.totalRp)}</div>
          <div class="text-[10px] text-emerald-800 font-semibold">${g.totalCount} Perjalanan</div>
        </td>
      </tr>
    `;
  }).join('');

  const isAllSelected = activeUp === 'ALL';
  const totalRowHtml = `
    <tr onclick="pilihPencairanDashboard('ALL')" class="bg-gradient-to-r from-slate-100 to-emerald-50/80 border-t-2 border-slate-300 font-extrabold cursor-pointer hover:from-teal-50 hover:to-emerald-100/70 transition">
      <td class="py-3 px-4 text-slate-900">
        <span class="px-2.5 py-1 rounded-lg text-[11px] ${isAllSelected ? 'bg-emerald-700 text-white' : 'bg-slate-800 text-white'}">TOTAL SEMUA PERJALANAN</span>
      </td>
      <td class="py-3 px-4 text-right">
        <div class="text-blue-800">${formatRupiah(sumDalamRp)}</div>
        <div class="text-[10px] text-slate-600">${sumDalamCount} Kali</div>
      </td>
      <td class="py-3 px-4 text-right">
        <div class="text-purple-800">${formatRupiah(sumLuarRp)}</div>
        <div class="text-[10px] text-slate-600">${sumLuarCount} Kali</div>
      </td>
      <td class="py-3 px-4 text-right">
        <div class="text-amber-800">${formatRupiah(sumEtolRp)}</div>
        <div class="text-[10px] text-slate-600">${sumEtolCount} Kali</div>
      </td>
      <td class="py-3 px-4 text-right">
        <div class="text-sm text-emerald-800">${formatRupiah(sumTotalRp)}</div>
        <div class="text-[11px] text-emerald-900">${sumTotalCount} Total Dokumen</div>
      </td>
    </tr>
  `;

  tbody.innerHTML = rowsHtml + totalRowHtml;
  renderDashboardCharts(groups, sortedKeys, {
    sumDalamCount, sumDalamRp,
    sumLuarCount, sumLuarRp,
    sumEtolCount, sumEtolRp,
    sumTotalCount, sumTotalRp,
    activeUp
  });
}

function formatSingkatRupiah(val) {
  const n = Number(val || 0);
  if (n >= 1e9) return (n / 1e9).toFixed(2).replace(/\.00$/, '') + ' M';
  if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, '') + ' Jt';
  if (n >= 1e3) return (n / 1e3).toFixed(0) + ' Rb';
  return String(n);
}

function renderDashboardCharts(groups, sortedKeys, summary) {
  const donutEl = document.getElementById('containerChartOverallDonut');
  const barsEl = document.getElementById('containerChartOverallBars');
  const perUpEl = document.getElementById('containerChartPerUp');
  const footerUpEl = document.getElementById('footerChartPerUp');
  const badgePctEl = document.getElementById('badgeChartOverallPct');
  const subEl = document.getElementById('lblChartOverallSubtitle');
  if (!donutEl || !barsEl || !perUpEl) return;

  const pTotals = getPaguTotals();
  const activeUp = summary.activeUp || 'ALL';

  // Data untuk Grafik 1 (jika filter UP aktif, tampilkan komposisi UP tersebut; jika ALL, tampilkan keseluruhan)
  let dRp = summary.sumDalamRp;
  let lRp = summary.sumLuarRp;
  let eRp = summary.sumEtolRp;
  let dCnt = summary.sumDalamCount;
  let lCnt = summary.sumLuarCount;
  let eCnt = summary.sumEtolCount;
  let totRp = summary.sumTotalRp;
  let totCnt = summary.sumTotalCount;
  let targetPagu = pTotals.total || 869371900;

  if (activeUp !== 'ALL' && groups.has(activeUp)) {
    const g = groups.get(activeUp);
    dRp = g.dalamRp; lRp = g.luarRp; eRp = g.etolRp;
    dCnt = g.dalamCount; lCnt = g.luarCount; eCnt = g.etolCount;
    totRp = g.totalRp; totCnt = g.totalCount;
    targetPagu = activeUp === 'TUP'
      ? Number(PAGU_CONFIG.perTup ?? DEFAULT_PAGU.perTup)
      : Number(PAGU_CONFIG.perUp ?? DEFAULT_PAGU.perUp);
  }

  const pctAgainstPagu = targetPagu > 0 ? Math.min(999, (totRp / targetPagu) * 100) : 0;
  if (badgePctEl) {
    badgePctEl.textContent = `${pctAgainstPagu.toFixed(1)}% dari Pagu`;
    badgePctEl.className = pctAgainstPagu >= 100
      ? 'px-2.5 py-1 rounded-full text-xs font-extrabold bg-rose-100 text-rose-800 border border-rose-200'
      : (pctAgainstPagu >= 80
        ? 'px-2.5 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-800 border border-amber-200'
        : 'px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200');
  }
  if (subEl) {
    subEl.textContent = activeUp === 'ALL'
      ? `Total Realisasi Keseluruhan (${totCnt} Dokumen)`
      : `Realisasi Tahap ${activeUp} (${totCnt} Dokumen)`;
  }

  const pctDalam = totRp > 0 ? (dRp / totRp) * 100 : 0;
  const pctLuar = totRp > 0 ? (lRp / totRp) * 100 : 0;
  const pctEtol = totRp > 0 ? (eRp / totRp) * 100 : 0;

  // SVG Donut Chart menggunakan stroke-dasharray (circumference = 2 * pi * 42 = 263.89)
  const C = 263.89;
  const lenDalam = (pctDalam / 100) * C;
  const lenLuar = (pctLuar / 100) * C;
  const lenEtol = (pctEtol / 100) * C;

  donutEl.innerHTML = `
    <div class="relative w-40 h-40 flex items-center justify-center flex-shrink-0">
      <svg class="w-40 h-40 -rotate-90 transform" viewBox="0 0 110 110">
        <circle cx="55" cy="55" r="42" fill="transparent" stroke="#f1f5f9" stroke-width="14"></circle>
        <!-- Segmen Luar Daerah (Ungu) -->
        <circle cx="55" cy="55" r="42" fill="transparent" stroke="#9333ea" stroke-width="14"
          stroke-dasharray="${lenLuar} ${C}" stroke-dashoffset="0" class="transition-all duration-500"></circle>
        <!-- Segmen Dalam Daerah (Biru) -->
        <circle cx="55" cy="55" r="42" fill="transparent" stroke="#2563eb" stroke-width="14"
          stroke-dasharray="${lenDalam} ${C}" stroke-dashoffset="${-lenLuar}" class="transition-all duration-500"></circle>
        <!-- Segmen E-Tol (Amber) -->
        <circle cx="55" cy="55" r="42" fill="transparent" stroke="#f59e0b" stroke-width="14"
          stroke-dasharray="${lenEtol} ${C}" stroke-dashoffset="${-(lenLuar + lenDalam)}" class="transition-all duration-500"></circle>
      </svg>
      <div class="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
        <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">${activeUp === 'ALL' ? 'Total Realisasi' : escapeHtml(activeUp)}</span>
        <span class="text-xs sm:text-sm font-extrabold text-slate-900 leading-tight mt-0.5">Rp ${formatSingkatRupiah(totRp)}</span>
        <span class="text-[10px] font-semibold text-emerald-700 mt-0.5">${totCnt} Dok</span>
      </div>
    </div>

    <div class="w-full space-y-2 text-xs">
      <div onclick="pilihJenisKartuDashboard('Luar Daerah')" title="Klik untuk melihat data Luar Daerah" class="p-2 rounded-xl bg-purple-50/70 hover:bg-purple-100/70 border border-purple-200/70 flex items-center justify-between cursor-pointer transition">
        <div class="flex items-center gap-2">
          <span class="w-3 h-3 rounded-sm bg-purple-600 flex-shrink-0"></span>
          <div>
            <div class="font-bold text-slate-800">Luar Daerah</div>
            <div class="text-[10px] text-slate-500">${lCnt} Perjalanan (${pctLuar.toFixed(1)}%)</div>
          </div>
        </div>
        <span class="font-extrabold text-purple-700">${formatRupiah(lRp)}</span>
      </div>

      <div onclick="pilihJenisKartuDashboard('Dalam Daerah')" title="Klik untuk melihat data Dalam Daerah" class="p-2 rounded-xl bg-blue-50/70 hover:bg-blue-100/70 border border-blue-200/70 flex items-center justify-between cursor-pointer transition">
        <div class="flex items-center gap-2">
          <span class="w-3 h-3 rounded-sm bg-blue-600 flex-shrink-0"></span>
          <div>
            <div class="font-bold text-slate-800">Dalam Daerah</div>
            <div class="text-[10px] text-slate-500">${dCnt} Perjalanan (${pctDalam.toFixed(1)}%)</div>
          </div>
        </div>
        <span class="font-extrabold text-blue-700">${formatRupiah(dRp)}</span>
      </div>

      <div onclick="pilihJenisKartuDashboard('E-Tol')" title="Klik untuk melihat data Belanja E-Tol" class="p-2 rounded-xl bg-amber-50/70 hover:bg-amber-100/70 border border-amber-200/70 flex items-center justify-between cursor-pointer transition">
        <div class="flex items-center gap-2">
          <span class="w-3 h-3 rounded-sm bg-amber-500 flex-shrink-0"></span>
          <div>
            <div class="font-bold text-slate-800">Belanja E-Tol</div>
            <div class="text-[10px] text-slate-500">${eCnt} Transaksi (${pctEtol.toFixed(1)}%)</div>
          </div>
        </div>
        <span class="font-extrabold text-amber-700">${formatRupiah(eRp)}</span>
      </div>
    </div>
  `;

  // Progress bar penyerapan terhadap Pagu Total
  const pDalamPct = pTotals.dalamDaerah > 0 ? Math.min(100, (summary.sumDalamRp / pTotals.dalamDaerah) * 100) : 0;
  const pLuarPct = pTotals.luarDaerah > 0 ? Math.min(100, (summary.sumLuarRp / pTotals.luarDaerah) * 100) : 0;
  const pEtolPct = pTotals.etol > 0 ? Math.min(100, (summary.sumEtolRp / pTotals.etol) * 100) : 0;
  const pAllPct = pTotals.total > 0 ? Math.min(100, (summary.sumTotalRp / pTotals.total) * 100) : 0;

  barsEl.innerHTML = `
    <div class="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">Serapan Terhadap Pagu Anggaran Tahunan</div>
    <div>
      <div class="flex justify-between text-[11px] font-semibold mb-1">
        <span class="text-slate-700">Total Serapan Pagu (${pAllPct.toFixed(1)}%)</span>
        <span class="font-bold text-emerald-700">${formatRupiah(summary.sumTotalRp)} / ${formatRupiah(pTotals.total)}</span>
      </div>
      <div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200/60">
        <div class="h-full bg-gradient-to-r from-teal-500 to-emerald-600 rounded-full transition-all duration-500" style="width:${pAllPct}%"></div>
      </div>
    </div>
    <div class="grid grid-cols-3 gap-2 pt-1">
      <div class="bg-slate-50 p-2 rounded-xl border border-slate-200/70">
        <div class="flex justify-between text-[10px] font-bold text-blue-700">
          <span>Dalam Daerah</span>
          <span>${pDalamPct.toFixed(1)}%</span>
        </div>
        <div class="w-full h-1.5 bg-blue-100 rounded-full mt-1 overflow-hidden">
          <div class="h-full bg-blue-600 rounded-full" style="width:${pDalamPct}%"></div>
        </div>
      </div>
      <div class="bg-slate-50 p-2 rounded-xl border border-slate-200/70">
        <div class="flex justify-between text-[10px] font-bold text-purple-700">
          <span>Luar Daerah</span>
          <span>${pLuarPct.toFixed(1)}%</span>
        </div>
        <div class="w-full h-1.5 bg-purple-100 rounded-full mt-1 overflow-hidden">
          <div class="h-full bg-purple-600 rounded-full" style="width:${pLuarPct}%"></div>
        </div>
      </div>
      <div class="bg-slate-50 p-2 rounded-xl border border-slate-200/70">
        <div class="flex justify-between text-[10px] font-bold text-amber-700">
          <span>E-Tol</span>
          <span>${pEtolPct.toFixed(1)}%</span>
        </div>
        <div class="w-full h-1.5 bg-amber-100 rounded-full mt-1 overflow-hidden">
          <div class="h-full bg-amber-500 rounded-full" style="width:${pEtolPct}%"></div>
        </div>
      </div>
    </div>
  `;

  // Grafik 2: Stacked Vertical Bar Chart per UP / TUP
  let maxUpRp = 0;
  let highestUpName = '-';
  sortedKeys.forEach(up => {
    const g = groups.get(up);
    if (g.totalRp > maxUpRp) {
      maxUpRp = g.totalRp;
      highestUpName = up;
    }
  });
  const scaleMax = maxUpRp > 0 ? maxUpRp * 1.12 : 100000000;

  const barsHtml = sortedKeys.map(up => {
    const g = groups.get(up);
    const hDalam = Math.max(0, (g.dalamRp / scaleMax) * 100);
    const hLuar = Math.max(0, (g.luarRp / scaleMax) * 100);
    const hEtol = Math.max(0, (g.etolRp / scaleMax) * 100);
    const isSelected = activeUp === up;

    const tooltip = `${up}\n• Total: ${formatRupiah(g.totalRp)} (${g.totalCount} Dok)\n• Luar Daerah: ${formatRupiah(g.luarRp)} (${g.luarCount}x)\n• Dalam Daerah: ${formatRupiah(g.dalamRp)} (${g.dalamCount}x)\n• E-Tol: ${formatRupiah(g.etolRp)} (${g.etolCount}x)`;

    return `
      <div onclick="pilihPencairanDashboard('${escapeHtml(up)}')" title="${escapeHtml(tooltip)}"
        class="group flex-1 min-w-[56px] flex flex-col items-center cursor-pointer select-none">
        <!-- Label Nominal di Atas Batang -->
        <div class="text-[10px] font-extrabold ${isSelected ? 'text-teal-700 scale-105' : 'text-slate-600 group-hover:text-teal-700'} mb-1.5 whitespace-nowrap transition-transform">
          ${formatSingkatRupiah(g.totalRp)}
        </div>

        <!-- Track Batang Vertikal -->
        <div class="w-9 sm:w-11 h-48 bg-slate-100/90 rounded-xl p-1 flex flex-col justify-end overflow-hidden border ${isSelected ? 'border-teal-500 ring-2 ring-teal-500/20 bg-teal-50/40' : 'border-slate-200/80 group-hover:border-teal-300'} transition-all">
          <div class="w-full flex flex-col justify-end rounded-lg overflow-hidden shadow-2xs" style="height: ${Math.max(4, hDalam + hLuar + hEtol)}%;">
            ${g.etolRp > 0 ? `<div class="w-full bg-amber-500 transition-all duration-500" style="height: ${(g.etolRp / g.totalRp) * 100}%; min-height:3px;"></div>` : ''}
            ${g.luarRp > 0 ? `<div class="w-full bg-purple-600 transition-all duration-500" style="height: ${(g.luarRp / g.totalRp) * 100}%; min-height:3px;"></div>` : ''}
            ${g.dalamRp > 0 ? `<div class="w-full bg-blue-500 transition-all duration-500" style="height: ${(g.dalamRp / g.totalRp) * 100}%; min-height:3px;"></div>` : ''}
          </div>
        </div>

        <!-- Label Nama UP & Jumlah Dokumen -->
        <div class="mt-2 px-2 py-0.5 rounded-lg text-[11px] font-extrabold ${isSelected ? 'bg-teal-600 text-white shadow-2xs' : 'bg-slate-100 text-slate-700 group-hover:bg-teal-50 group-hover:text-teal-800'} transition">
          ${escapeHtml(up)}
        </div>
        <div class="text-[10px] font-medium text-slate-400 mt-0.5">${g.totalCount} Dok</div>
      </div>
    `;
  }).join('');

  perUpEl.innerHTML = `
    <div class="flex items-end justify-between gap-2 sm:gap-3 min-w-[540px] px-1 pt-2">
      ${barsHtml}
    </div>
  `;

  if (footerUpEl) {
    const avgUpRp = sortedKeys.length > 0 ? summary.sumTotalRp / sortedKeys.length : 0;
    footerUpEl.innerHTML = `
      <div>Tahap Pencairan Tertinggi: <strong class="text-slate-800">${escapeHtml(highestUpName)} (${formatRupiah(maxUpRp)})</strong></div>
      <div>Rata-rata per Pencairan: <strong class="text-emerald-700">${formatRupiah(Math.round(avgUpRp))}</strong></div>
    `;
  }

  // Grafik 3: Grafik Realisasi Per Triwulan (TW1 - TW4)
  const twEl = document.getElementById('containerChartTriwulan');
  const twSubEl = document.getElementById('lblChartTriwulanSubtitle');
  if (twEl) {
    const paguTw = Number(PAGU_CONFIG.perTriwulan ?? DEFAULT_PAGU.perTriwulan) || 210871900;
    if (twSubEl) {
      twSubEl.textContent = `${activeUp === 'ALL' ? 'Semua Pencairan (UP & TUP)' : 'Filter Aktif: ' + activeUp} • Target Pagu per Triwulan: ${formatRupiah(paguTw)}`;
    }

    const sourceList = activeUp === 'ALL'
      ? (Array.isArray(stateSppd) ? stateSppd : [])
      : (Array.isArray(stateSppd) ? stateSppd.filter(x => String(x.no_up || 'UP 1').trim() === activeUp) : []);

    const twDefs = [
      { key: 'TW1', title: 'Triwulan I', period: 'Januari – Maret', badgeBg: 'bg-sky-100 text-sky-800 border-sky-200' },
      { key: 'TW2', title: 'Triwulan II', period: 'April – Juni', badgeBg: 'bg-teal-100 text-teal-800 border-teal-200' },
      { key: 'TW3', title: 'Triwulan III', period: 'Juli – September', badgeBg: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
      { key: 'TW4', title: 'Triwulan IV', period: 'Oktober – Desember', badgeBg: 'bg-emerald-100 text-emerald-800 border-emerald-200' }
    ];

    const twStats = twDefs.map(def => {
      const items = sourceList.filter(x => getTriwulanFromDate(x.tgl_berangkat || x.tgl_spt) === def.key);
      let dalamRp = 0, dalamCnt = 0;
      let luarRp = 0, luarCnt = 0;
      let etolRp = 0, etolCnt = 0;
      const upSet = new Set();

      items.forEach(it => {
        const b = Number(it.total_biaya || 0);
        if (it.no_up) upSet.add(String(it.no_up).trim());
        if (it.jenis_perjalanan === 'Dalam Daerah') {
          dalamRp += b; dalamCnt++;
        } else if (it.jenis_perjalanan === 'Luar Daerah') {
          luarRp += b; luarCnt++;
        } else if (it.jenis_perjalanan === 'E-Tol') {
          etolRp += b; etolCnt++;
        }
      });

      const totalRp = dalamRp + luarRp + etolRp;
      const totalCnt = items.length;
      return {
        ...def,
        dalamRp, dalamCnt,
        luarRp, luarCnt,
        etolRp, etolCnt,
        totalRp, totalCnt,
        upList: Array.from(upSet).sort()
      };
    });

    const maxTwRp = Math.max(paguTw, ...twStats.map(t => t.totalRp), 1);

    twEl.innerHTML = twStats.map(t => {
      const pctPagu = paguTw > 0 ? (t.totalRp / paguTw) * 100 : 0;
      const pctBarDalam = t.totalRp > 0 ? (t.dalamRp / t.totalRp) * 100 : 0;
      const pctBarLuar = t.totalRp > 0 ? (t.luarRp / t.totalRp) * 100 : 0;
      const pctBarEtol = t.totalRp > 0 ? (t.etolRp / t.totalRp) * 100 : 0;
      const pctScale = Math.min(100, (t.totalRp / maxTwRp) * 100);

      const statusBadge = pctPagu > 100
        ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-800 border border-rose-200">${pctPagu.toFixed(1)}% Pagu</span>`
        : (pctPagu >= 80
          ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800 border border-amber-200">${pctPagu.toFixed(1)}% Pagu</span>`
          : `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold ${t.badgeBg} border">${pctPagu.toFixed(1)}% Pagu</span>`);

      const upBadges = t.upList.length > 0
        ? t.upList.map(u => `<span onclick="pilihPencairanDashboard('${escapeHtml(u)}')" class="cursor-pointer px-1.5 py-0.5 rounded text-[10px] font-bold bg-white hover:bg-teal-50 text-slate-700 hover:text-teal-800 border border-slate-200 shadow-2xs transition">${escapeHtml(u)}</span>`).join('')
        : `<span class="text-[10px] text-slate-400 italic">Belum ada pencairan</span>`;

      return `
        <div class="p-3.5 rounded-2xl bg-slate-50/70 hover:bg-white border border-slate-200/90 hover:border-teal-400 hover:shadow-xs transition-all flex flex-col justify-between">
          <div>
            <!-- Header Kartu Triwulan -->
            <div class="flex items-start justify-between gap-2">
              <div>
                <div class="flex items-center gap-1.5">
                  <span class="text-xs font-extrabold text-slate-900 uppercase">${escapeHtml(t.title)}</span>
                  <span class="text-[10px] font-bold text-slate-400">(${escapeHtml(t.key)})</span>
                </div>
                <p class="text-[11px] text-slate-500 font-medium">${escapeHtml(t.period)}</p>
              </div>
              ${statusBadge}
            </div>

            <!-- Total Realisasi Triwulan -->
            <div class="mt-3 flex items-baseline justify-between">
              <p class="text-base sm:text-lg font-extrabold text-slate-900">${formatRupiah(t.totalRp)}</p>
              <span class="text-[11px] font-bold text-teal-700">${t.totalCnt} Dokumen</span>
            </div>

            <!-- Stacked Horizontal Bar Visualisasi Proporsi & Skala Triwulan -->
            <div class="mt-2">
              <div class="w-full h-3.5 bg-slate-200/70 rounded-full overflow-hidden p-0.5 border border-slate-200">
                <div class="h-full rounded-full overflow-hidden flex transition-all duration-500" style="width: ${t.totalRp > 0 ? Math.max(6, pctScale) : 0}%;">
                  ${t.dalamRp > 0 ? `<div class="h-full bg-blue-500" style="width:${pctBarDalam}%" title="Dalam Daerah: ${formatRupiah(t.dalamRp)}"></div>` : ''}
                  ${t.luarRp > 0 ? `<div class="h-full bg-purple-600" style="width:${pctBarLuar}%" title="Luar Daerah: ${formatRupiah(t.luarRp)}"></div>` : ''}
                  ${t.etolRp > 0 ? `<div class="h-full bg-amber-500" style="width:${pctBarEtol}%" title="E-Tol: ${formatRupiah(t.etolRp)}"></div>` : ''}
                </div>
              </div>
            </div>

            <!-- Rincian Nominal per Jenis Perjalanan -->
            <div class="mt-3 space-y-1.5 text-[11px] pt-2.5 border-t border-slate-200/70">
              <div class="flex items-center justify-between">
                <span class="flex items-center gap-1.5 text-slate-600 font-medium">
                  <span class="w-2 h-2 rounded-xs bg-blue-500"></span>Dalam (${t.dalamCnt}x)
                </span>
                <span class="font-bold text-blue-700">${formatRupiah(t.dalamRp)}</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="flex items-center gap-1.5 text-slate-600 font-medium">
                  <span class="w-2 h-2 rounded-xs bg-purple-600"></span>Luar (${t.luarCnt}x)
                </span>
                <span class="font-bold text-purple-700">${formatRupiah(t.luarRp)}</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="flex items-center gap-1.5 text-slate-600 font-medium">
                  <span class="w-2 h-2 rounded-xs bg-amber-500"></span>E-Tol (${t.etolCnt}x)
                </span>
                <span class="font-bold text-amber-700">${formatRupiah(t.etolRp)}</span>
              </div>
            </div>
          </div>

          <!-- Daftar UP yang Masuk di Triwulan Ini -->
          <div class="mt-3 pt-2 border-t border-slate-200/70">
            <div class="text-[10px] font-bold text-slate-400 uppercase mb-1">Tahap Pencairan:</div>
            <div class="flex flex-wrap gap-1">
              ${upBadges}
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  // Grafik 4 & 5: Total Bidang & Total Keberangkatan Per Orang (1 Tahun)
  renderDashboardBidangAndPegawai(activeUp);
}

let cachedRekapPegawaiTahunan = [];

function resolvePegawaiFromMaster(item) {
  if (!item || !Array.isArray(statePegawai) || statePegawai.length === 0) return null;
  const rawNama = hapusSemuaGelar(String(item.nama || '')).toLowerCase().replace(/\s+/g, ' ').trim();
  const rawNip = String(item.nip || '').replace(/\D+/g, '');

  // Prioritas 1: Cocokkan berdasarkan Nama Tanpa Gelar agar jika ada salah ketik NIP di Excel tetap akurat
  if (rawNama && rawNama !== '-') {
    const byName = statePegawai.find(p => hapusSemuaGelar(String(p.nama || '')).toLowerCase().replace(/\s+/g, ' ').trim() === rawNama);
    if (byName) return byName;
  }
  // Prioritas 2: Cocokkan berdasarkan NIP
  if (rawNip) {
    const byNip = statePegawai.find(p => String(p.nip || '').replace(/\D+/g, '') === rawNip);
    if (byNip) return byNip;
  }
  return null;
}

function resolveBidangItem(item) {
  const peg = resolvePegawaiFromMaster(item);
  if (peg) {
    const pegBid = String(peg.bidang || '').trim();
    const pegUk = String(peg.unit_kerja || '').trim();
    if (pegBid && pegUk && pegBid.toLowerCase() !== pegUk.toLowerCase()) {
      return `${pegBid} • ${pegUk}`;
    }
    if (pegBid) return pegBid;
    if (pegUk) return pegUk;
  }
  const sppdBid = String(item.bidang || '').trim();
  const sppdUk = String(item.unit_kerja || '').trim();
  if (sppdBid) return sppdBid;
  if (sppdUk) return sppdUk;
  return 'Sekretariat';
}

function resolveBidangUtama(item) {
  const peg = resolvePegawaiFromMaster(item);
  if (peg) {
    const pegBid = String(peg.bidang || '').trim();
    const pegUk = String(peg.unit_kerja || '').trim();
    if (pegBid) return pegBid;
    if (pegUk) return pegUk;
  }
  const sppdBid = String(item.bidang || '').trim();
  const sppdUk = String(item.unit_kerja || '').trim();
  if (sppdBid) return sppdBid;
  if (sppdUk) return sppdUk;
  return 'Sekretariat';
}

function renderDashboardBidangAndPegawai(activeUp = 'ALL') {
  const bidangContainer = document.getElementById('containerChartBidang');
  const badgeBidang = document.getElementById('badgeTotalBidangAktif');
  const footerBidang = document.getElementById('footerChartBidang');
  const panelBidangUpEl = document.getElementById('filterUpPanelBidang');
  const panelPegawaiUpEl = document.getElementById('filterUpPanelPegawai');
  const effectiveUpBidang = (panelBidangUpEl && panelBidangUpEl.value !== 'ALL') ? panelBidangUpEl.value : activeUp;
  const effectiveUpPegawai = (panelPegawaiUpEl && panelPegawaiUpEl.value !== 'ALL') ? panelPegawaiUpEl.value : activeUp;

  // Gunakan seluruh data 1 tahun (atau sesuai filter UP bila dipilih)
  const allYearItems = Array.isArray(stateSppd) ? stateSppd : [];
  const sourceItems = effectiveUpBidang === 'ALL'
    ? allYearItems
    : allYearItems.filter(x => String(x.no_up || 'UP 1').trim() === effectiveUpBidang);

  // 1) Agregasi Per Bidang / Unit Kerja (mengutamakan data terbaru dari Master Pegawai)
  if (bidangContainer) {
    const bidangMap = new Map();
    sourceItems.forEach(item => {
      const namaBidang = resolveBidangUtama(item);
      if (!bidangMap.has(namaBidang)) {
        bidangMap.set(namaBidang, {
          nama: namaBidang,
          dalamCnt: 0, dalamRp: 0,
          luarCnt: 0, luarRp: 0,
          etolCnt: 0, etolRp: 0,
          totalCnt: 0, totalRp: 0,
          pegawaiSet: new Set()
        });
      }
      const b = bidangMap.get(namaBidang);
      const nominal = Number(item.total_biaya || 0);
      if (item.jenis_perjalanan === 'Dalam Daerah') {
        b.dalamCnt++; b.dalamRp += nominal;
      } else if (item.jenis_perjalanan === 'Luar Daerah') {
        b.luarCnt++; b.luarRp += nominal;
      } else if (item.jenis_perjalanan === 'E-Tol') {
        b.etolCnt++; b.etolRp += nominal;
      }
      b.totalCnt++;
      b.totalRp += nominal;
      const keyOrang = hapusSemuaGelar(String(item.nama || '')).toLowerCase().trim() || String(item.nip || '').trim();
      if (keyOrang) b.pegawaiSet.add(keyOrang);
    });

    const sortedBidang = Array.from(bidangMap.values()).sort((a, b) => b.totalCnt - a.totalCnt || b.totalRp - a.totalRp);
    const totalAllCnt = sortedBidang.reduce((acc, x) => acc + x.totalCnt, 0);
    const maxBidangCnt = Math.max(...sortedBidang.map(x => x.totalCnt), 1);

    if (badgeBidang) {
      badgeBidang.textContent = `${sortedBidang.length} Bidang Aktif`;
    }

    if (sortedBidang.length === 0) {
      bidangContainer.innerHTML = `<div class="py-8 text-center text-xs text-slate-400">Belum ada data bidang perjalanan dinas.</div>`;
    } else {
      bidangContainer.innerHTML = sortedBidang.map((b, idx) => {
        const pctShare = totalAllCnt > 0 ? (b.totalCnt / totalAllCnt) * 100 : 0;
        const pctWidth = (b.totalCnt / maxBidangCnt) * 100;
        const wDalam = b.totalCnt > 0 ? (b.dalamCnt / b.totalCnt) * 100 : 0;
        const wLuar = b.totalCnt > 0 ? (b.luarCnt / b.totalCnt) * 100 : 0;
        const wEtol = b.totalCnt > 0 ? (b.etolCnt / b.totalCnt) * 100 : 0;

        return `
          <div class="p-3 rounded-xl bg-slate-50/80 hover:bg-white border border-slate-200/80 hover:border-purple-300 transition shadow-2xs">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <div class="flex items-center gap-1.5">
                  <span class="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-purple-100 text-purple-800">#${idx + 1}</span>
                  <span class="text-xs font-extrabold text-slate-800 truncate">${escapeHtml(b.nama)}</span>
                </div>
                <div class="text-[10px] text-slate-500 mt-0.5 font-medium">
                  👥 ${b.pegawaiSet.size} Pegawai • Dalam: <strong class="text-blue-700">${b.dalamCnt}x</strong> • Luar: <strong class="text-purple-700">${b.luarCnt}x</strong>${b.etolCnt > 0 ? ` • Tol: <strong class="text-amber-700">${b.etolCnt}x</strong>` : ''}
                </div>
              </div>
              <div class="text-right flex-shrink-0">
                <div class="text-xs font-extrabold text-purple-700">${b.totalCnt} Kali (${pctShare.toFixed(1)}%)</div>
                <div class="text-[11px] font-bold text-emerald-700">${formatRupiah(b.totalRp)}</div>
              </div>
            </div>

            <div class="mt-2 w-full h-2.5 bg-slate-200/70 rounded-full overflow-hidden flex" style="width: 100%;">
              <div class="h-full rounded-full overflow-hidden flex transition-all duration-500" style="width: ${Math.max(6, pctWidth)}%;">
                ${b.dalamCnt > 0 ? `<div class="h-full bg-blue-500" style="width:${wDalam}%"></div>` : ''}
                ${b.luarCnt > 0 ? `<div class="h-full bg-purple-600" style="width:${wLuar}%"></div>` : ''}
                ${b.etolCnt > 0 ? `<div class="h-full bg-amber-500" style="width:${wEtol}%"></div>` : ''}
              </div>
            </div>
          </div>
        `;
      }).join('');
    }

    if (footerBidang) {
      const topBid = sortedBidang[0];
      footerBidang.innerHTML = topBid
        ? `<span>Bidang Teraktif: <strong class="text-slate-800">${escapeHtml(topBid.nama)} (${topBid.totalCnt}x)</strong></span><span>Total: <strong class="text-purple-700">${totalAllCnt} Perjalanan</strong></span>`
        : `<span>Belum ada data</span>`;
    }
  }

  // 2) Agregasi Total Keberangkatan Per Orang dalam 1 Tahun
  const orangMap = new Map();
  sourceItems.forEach(item => {
    const rawNama = String(item.nama || '-').trim();
    const cleanKey = hapusSemuaGelar(rawNama).toLowerCase().replace(/\s+/g, ' ').trim();
    if (!cleanKey || cleanKey === '-') return;

    const pegMaster = resolvePegawaiFromMaster(item);
    const resolvedBidang = resolveBidangItem(item);
    const resolvedNip = (pegMaster && pegMaster.nip) ? String(pegMaster.nip).trim() : ((item.nip && item.nip !== '-') ? String(item.nip).trim() : '-');

    if (!orangMap.has(cleanKey)) {
      const kuotaInfo = resolveKuotaPerjalananPegawai(pegMaster || item);
      orangMap.set(cleanKey, {
        nama: rawNama,
        nip: resolvedNip,
        status_pegawai: (pegMaster && pegMaster.status_pegawai) ? String(pegMaster.status_pegawai).trim() : '',
        golongan: (pegMaster && (pegMaster.pangkat_golongan || pegMaster.golongan)) ? String(pegMaster.pangkat_golongan || pegMaster.golongan).trim() : (item.golongan || ''),
        jabatan: (pegMaster && pegMaster.jabatan) ? String(pegMaster.jabatan).trim() : ((item.jabatan && item.jabatan !== '-') ? String(item.jabatan).trim() : '-'),
        bidang: resolvedBidang,
        kuotaInfo,
        dalamCnt: 0,
        luarCnt: 0,
        etolCnt: 0,
        totalDinasCnt: 0, // Keberangkatan Dalam + Luar
        totalHari: 0,     // Total Hari Perjalanan Dinas (Dalam + Luar)
        totalAllCnt: 0,   // Termasuk E-Tol
        totalRp: 0,
        upSet: new Set()
      });
    }
    const p = orangMap.get(cleanKey);
    if ((p.nip === '-' || !p.nip) && resolvedNip && resolvedNip !== '-') p.nip = resolvedNip;
    if (pegMaster && (pegMaster.bidang || pegMaster.unit_kerja)) {
      p.bidang = resolvedBidang;
    }
    if (item.no_up) p.upSet.add(String(item.no_up).trim());

    const biaya = Number(item.total_biaya || 0);
    const durItem = Number(item.lama_hari) > 0 ? Number(item.lama_hari) : hitungDurasiHari(item.tgl_berangkat, item.tgl_kembali);
    if (item.jenis_perjalanan === 'Dalam Daerah') {
      p.dalamCnt++;
      p.totalDinasCnt++;
      p.totalHari += durItem;
    } else if (item.jenis_perjalanan === 'Luar Daerah') {
      p.luarCnt++;
      p.totalDinasCnt++;
      p.totalHari += durItem;
    } else if (item.jenis_perjalanan === 'E-Tol') {
      p.etolCnt++;
    }
    p.totalAllCnt++;
    p.totalRp += biaya;
  });

  cachedRekapPegawaiTahunan = Array.from(orangMap.values()).sort((a, b) => {
    if (b.totalDinasCnt !== a.totalDinasCnt) return b.totalDinasCnt - a.totalDinasCnt;
    if (b.totalAllCnt !== a.totalAllCnt) return b.totalAllCnt - a.totalAllCnt;
    return b.totalRp - a.totalRp;
  });

  const lblSub = document.getElementById('lblSubTotalPegawaiBerangkat');
  if (lblSub) {
    lblSub.textContent = activeUp === 'ALL'
      ? `Rekapitulasi frekuensi keberangkatan per pegawai dalam 1 tahun (UP 1–UP 9 & TUP)`
      : `Rekapitulasi frekuensi keberangkatan per pegawai pada pencairan ${activeUp}`;
  }

  renderTabelKeberangkatanPegawai();
  renderDashboardTujuanAndPerihal(activeUp);
}

/**
 * Ekstraksi Kategori Tujuan Perjalanan dari uraian Perihal & Jenis Perjalanan
 * (Koordinasi dan Konsultasi disatukan sebagai satu tujuan perjalanan; ditambah Bimtek, Diklat, Pelatihan Dasar, Sosialisasi, Workshop, FGD, Rapat / Monev / Evaluasi, Belanja Jasa Jalan/Tol)
 */
function resolveKategoriTujuanPerjalanan(item) {
  if (!item) return 'Koordinasi dan Konsultasi';
  if (item.jenis_perjalanan === 'E-Tol') return 'Belanja Jasa Jalan/Tol';

  const rawPerihal = String(item.perihal || '').trim();
  const lower = rawPerihal.toLowerCase();

  if (/\bfgd\b|focus\s+group\s+discussion/i.test(lower)) return 'FGD (Focus Group Discussion)';
  if (/bimbingan\s+teknis|\bbimtek\b/i.test(lower)) return 'Bimbingan teknis';
  if (/pelatihan\s+dasar|\blatsar\b/i.test(lower)) return 'Pelatihan Dasar';
  if (/\bdiklat\b|pendidikan\s+dan\s+pelatihan|\bpelatihan\b/i.test(lower)) return 'Diklat';
  if (/\bworkshop\b|\blokakarya\b/i.test(lower)) return 'Workshop';
  if (/\bsosialisasi\b|\bdiseminasi\b/i.test(lower)) return 'Sosialisasi';
  if (/\bkoordinasi\b|\bkonsultasi\b/i.test(lower)) return 'Koordinasi dan Konsultasi';
  if (/\brapat\b|\bmonev\b|\bmonitoring\b|\bevaluasi\b|\brekonsiliasi\b|\basistensi\b|\bdesk\b|\bpendampingan\b/i.test(lower)) {
    return 'Rapat / Monev / Evaluasi';
  }
  return 'Koordinasi dan Konsultasi';
}

function normalizeTextGroupKey(str, fallback = 'Tidak Diketahui') {
  const s = String(str || '').replace(/\s+/g, ' ').trim();
  if (!s || s === '-') return { key: fallback.toLowerCase(), label: fallback };
  return { key: s.toLowerCase(), label: s };
}

function buildAggregatedTujuanAndPerihal(items, modeTujuan = 'KATEGORI') {
  const list = Array.isArray(items) ? items : [];
  const tujuanMap = new Map();
  const perihalMap = new Map();

  list.forEach(item => {
    const biaya = Number(item.total_biaya || 0);
    const katTujuan = resolveKategoriTujuanPerjalanan(item);
    const normKota = normalizeTextGroupKey(item.kota_kabupaten, 'Tangerang Selatan');
    const normTempat = normalizeTextGroupKey(item.tujuan, normKota.label);
    const normPerihal = normalizeTextGroupKey(item.perihal, katTujuan);
    const keyOrang = hapusSemuaGelar(String(item.nama || '')).toLowerCase().trim() || String(item.nip || '').trim();

    let tKey = katTujuan.toLowerCase();
    let tLabel = katTujuan;
    let tSub = '';
    if (modeTujuan === 'KOTA') {
      tKey = normKota.key;
      tLabel = normKota.label;
      tSub = 'Wilayah / Kota / Kabupaten Tujuan';
    } else if (modeTujuan === 'TEMPAT') {
      tKey = normTempat.key;
      tLabel = normTempat.label;
      tSub = normKota.label;
    } else {
      tKey = katTujuan.toLowerCase();
      tLabel = katTujuan;
      tSub = (katTujuan === 'Koordinasi dan Konsultasi')
        ? 'Tarif Kategori 1 (Koordinasi dan Konsultasi)'
        : (katTujuan === 'Belanja Jasa Jalan/Tol' ? 'Kodring 5.1.02.02.01.0054' : 'Tarif Kategori 2 (Bimtek / Diklat / Workshop / FGD / Rapat)');
    }

    if (!tujuanMap.has(tKey)) {
      tujuanMap.set(tKey, {
        key: tKey,
        label: tLabel,
        subtitle: tSub,
        dalamCnt: 0, dalamRp: 0,
        luarCnt: 0, luarRp: 0,
        etolCnt: 0, etolRp: 0,
        totalCnt: 0, totalRp: 0,
        pegawaiSet: new Set(),
        perihalSet: new Set(),
        kotaSet: new Set(),
        items: []
      });
    }
    const gT = tujuanMap.get(tKey);
    if (item.jenis_perjalanan === 'Dalam Daerah') { gT.dalamCnt++; gT.dalamRp += biaya; }
    else if (item.jenis_perjalanan === 'Luar Daerah') { gT.luarCnt++; gT.luarRp += biaya; }
    else if (item.jenis_perjalanan === 'E-Tol') { gT.etolCnt++; gT.etolRp += biaya; }
    gT.totalCnt++;
    gT.totalRp += biaya;
    if (keyOrang) gT.pegawaiSet.add(keyOrang);
    if (normPerihal.label) gT.perihalSet.add(normPerihal.label);
    if (normKota.label) gT.kotaSet.add(normKota.label);
    gT.items.push(item);

    // Pengelompokan Berdasarkan Perihal Perjalanan
    const pKey = normPerihal.key;
    if (!perihalMap.has(pKey)) {
      perihalMap.set(pKey, {
        key: pKey,
        perihal: normPerihal.label,
        kategori: katTujuan,
        dalamCnt: 0, dalamRp: 0,
        luarCnt: 0, luarRp: 0,
        etolCnt: 0, etolRp: 0,
        totalCnt: 0, totalRp: 0,
        pegawaiSet: new Set(),
        tempatSet: new Set(),
        kotaSet: new Set(),
        upSet: new Set(),
        items: []
      });
    }
    const gP = perihalMap.get(pKey);
    if (item.jenis_perjalanan === 'Dalam Daerah') { gP.dalamCnt++; gP.dalamRp += biaya; }
    else if (item.jenis_perjalanan === 'Luar Daerah') { gP.luarCnt++; gP.luarRp += biaya; }
    else if (item.jenis_perjalanan === 'E-Tol') { gP.etolCnt++; gP.etolRp += biaya; }
    gP.totalCnt++;
    gP.totalRp += biaya;
    if (keyOrang) gP.pegawaiSet.add(keyOrang);
    if (normTempat.label) gP.tempatSet.add(normTempat.label);
    if (normKota.label) gP.kotaSet.add(normKota.label);
    if (item.no_up) gP.upSet.add(String(item.no_up).trim());
    gP.items.push(item);
  });

  const sortedTujuan = Array.from(tujuanMap.values()).sort((a, b) => b.totalCnt - a.totalCnt || b.totalRp - a.totalRp);
  const sortedPerihal = Array.from(perihalMap.values()).sort((a, b) => b.totalCnt - a.totalCnt || b.totalRp - a.totalRp);

  return { sortedTujuan, sortedPerihal };
}

function filterSppdTableByKeywordFromDashboard(keywordText) {
  const searchEl = document.getElementById('searchSppd');
  if (searchEl) {
    searchEl.value = keywordText || '';
  }
  onSppdFilterChange();
  if (typeof switchTab === 'function') {
    switchTab('sppd');
  }
  const targetSec = document.getElementById('sectionSppd');
  if (targetSec && typeof targetSec.scrollIntoView === 'function') {
    targetSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function bukaFormCetakTujuanPerihalDariDashboard() {
  if (typeof switchTab === 'function') {
    switchTab('alat_cetak');
  }
  const formBox = document.getElementById('formCetakTujuanPerihalContainer');
  if (formBox && typeof formBox.scrollIntoView === 'function') {
    setTimeout(() => {
      formBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      renderPreviewCetakTujuanPerihal(true);
    }, 100);
  }
}

function renderDashboardTujuanAndPerihal(explicitUp = null) {
  const tbodyTujuan = document.getElementById('tbodyGroupingTujuan');
  const badgeTujuan = document.getElementById('badgeTotalGroupTujuan');
  const footerTujuan = document.getElementById('footerGroupingTujuan');
  const selectModeEl = document.getElementById('selectModeGroupingTujuan');
  const searchTujuanEl = document.getElementById('inputSearchGroupTujuan');

  const tbodyPerihal = document.getElementById('tbodyGroupingPerihal');
  const badgePerihal = document.getElementById('badgeTotalGroupPerihal');
  const footerPerihal = document.getElementById('footerGroupingPerihal');
  const filterKatPerihalEl = document.getElementById('selectFilterKategoriPerihal');
  const searchPerihalEl = document.getElementById('inputSearchGroupPerihal');

  if (!tbodyTujuan && !tbodyPerihal) return;

  const filterUpEl = document.getElementById('filterUp');
  const filterJenisEl = document.getElementById('filterJenis');
  const panelTujuanUpEl = document.getElementById('filterUpPanelTujuan');
  const panelPerihalUpEl = document.getElementById('filterUpPanelPerihal');
  const baseUp = explicitUp || (filterUpEl ? filterUpEl.value : 'ALL');
  const activeUpTujuan = (panelTujuanUpEl && panelTujuanUpEl.value !== 'ALL') ? panelTujuanUpEl.value : baseUp;
  const activeUpPerihal = (panelPerihalUpEl && panelPerihalUpEl.value !== 'ALL') ? panelPerihalUpEl.value : baseUp;
  const activeJenis = filterJenisEl ? filterJenisEl.value : 'ALL';

  const allItems = Array.isArray(stateSppd) ? stateSppd : [];
  const sourceItems = allItems.filter(x => {
    const matchUp = activeUpTujuan === 'ALL' || String(x.no_up || 'UP 1').trim() === activeUpTujuan;
    const matchJenis = activeJenis === 'ALL' || x.jenis_perjalanan === activeJenis;
    return matchUp && matchJenis;
  });
  const sourceItemsPerihal = activeUpPerihal === activeUpTujuan
    ? sourceItems
    : allItems.filter(x => {
        const matchUp = activeUpPerihal === 'ALL' || String(x.no_up || 'UP 1').trim() === activeUpPerihal;
        const matchJenis = activeJenis === 'ALL' || x.jenis_perjalanan === activeJenis;
        return matchUp && matchJenis;
      });

  const modeTujuan = selectModeEl ? selectModeEl.value : 'KATEGORI';
  const { sortedTujuan, sortedPerihal } = buildAggregatedTujuanAndPerihal(sourceItems, modeTujuan);

  // Render Tabel Pengelompokan Tujuan Perjalanan
  if (tbodyTujuan) {
    const kwT = searchTujuanEl ? searchTujuanEl.value.toLowerCase().trim() : '';
    const filteredTujuan = sortedTujuan.filter(g => {
      if (!kwT) return true;
      return `${g.label} ${g.subtitle} ${Array.from(g.kotaSet).join(' ')}`.toLowerCase().includes(kwT);
    });

    if (badgeTujuan) {
      badgeTujuan.textContent = `${filteredTujuan.length} Kelompok`;
    }

    const totalAllCnt = sourceItems.length || 1;
    const maxCnt = Math.max(...filteredTujuan.map(g => g.totalCnt), 1);

    if (filteredTujuan.length === 0) {
      tbodyTujuan.innerHTML = `<tr><td colspan="7" class="py-8 text-center text-slate-400">Tidak ada kelompok tujuan perjalanan yang sesuai filter.</td></tr>`;
    } else {
      tbodyTujuan.innerHTML = filteredTujuan.map((g, idx) => {
        const pct = ((g.totalCnt / totalAllCnt) * 100).toFixed(1);
        const barW = Math.max(5, (g.totalCnt / maxCnt) * 100);
        const safeFilterVal = escapeHtml(g.label).replace(/'/g, "\\'");

        return `
          <tr onclick="filterSppdTableByKeywordFromDashboard('${safeFilterVal}')" title="Klik untuk melihat daftar transaksi kelompok ${escapeHtml(g.label)}" class="hover:bg-teal-50/50 cursor-pointer transition">
            <td class="py-2.5 px-3 text-center font-bold text-slate-500">${idx + 1}</td>
            <td class="py-2.5 px-3">
              <div class="font-extrabold text-slate-800">${escapeHtml(g.label)}</div>
              <div class="text-[10px] text-slate-500 mt-0.5 flex flex-wrap items-center gap-1.5">
                <span>👥 ${g.pegawaiSet.size} Pegawai</span>
                <span>•</span>
                <span>📝 ${g.perihalSet.size} Perihal</span>
                ${modeTujuan !== 'KOTA' && g.kotaSet.size > 0 ? `<span>•</span><span class="text-teal-700 font-semibold">📍 ${escapeHtml(Array.from(g.kotaSet).slice(0, 2).join(', '))}${g.kotaSet.size > 2 ? ` +${g.kotaSet.size - 2}` : ''}</span>` : ''}
              </div>
              <div class="mt-1.5 w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div class="h-full bg-gradient-to-r from-teal-500 to-cyan-600 rounded-full" style="width:${barW}%"></div>
              </div>
            </td>
            <td class="py-2.5 px-2 text-center font-bold ${g.dalamCnt > 0 ? 'text-blue-700' : 'text-slate-300'}">${g.dalamCnt}x</td>
            <td class="py-2.5 px-2 text-center font-bold ${g.luarCnt > 0 ? 'text-purple-700' : 'text-slate-300'}">${g.luarCnt}x</td>
            <td class="py-2.5 px-2 text-center font-bold ${g.etolCnt > 0 ? 'text-amber-700' : 'text-slate-300'}">${g.etolCnt}x</td>
            <td class="py-2.5 px-2.5 text-center">
              <span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-teal-50 text-teal-800 border border-teal-200">${g.totalCnt}x</span>
              <div class="text-[9px] text-slate-400 mt-0.5">${pct}%</div>
            </td>
            <td class="py-2.5 px-3 text-right font-extrabold text-emerald-700 whitespace-nowrap">${formatRupiah(g.totalRp)}</td>
          </tr>
        `;
      }).join('');
    }

    if (footerTujuan) {
      const topT = filteredTujuan[0];
      const sumRpT = filteredTujuan.reduce((a, x) => a + x.totalRp, 0);
      footerTujuan.innerHTML = topT
        ? `<div>Tujuan Terbanyak: <strong class="text-slate-800">${escapeHtml(topT.label)} (${topT.totalCnt}x)</strong></div><div>Total Realisasi: <strong class="text-emerald-700">${formatRupiah(sumRpT)}</strong></div>`
        : `<div>Belum ada data pengelompokan tujuan</div>`;
    }
  }

  // Render Tabel Pengelompokan Perihal Perjalanan
  if (tbodyPerihal) {
    const filterKat = filterKatPerihalEl ? filterKatPerihalEl.value : 'ALL';
    const kwP = searchPerihalEl ? searchPerihalEl.value.toLowerCase().trim() : '';

    const filteredPerihal = sortedPerihal.filter(p => {
      const matchKat = filterKat === 'ALL' || p.kategori.toLowerCase() === filterKat.toLowerCase();
      if (!matchKat) return false;
      if (!kwP) return true;
      return `${p.perihal} ${p.kategori} ${Array.from(p.tempatSet).join(' ')} ${Array.from(p.kotaSet).join(' ')}`.toLowerCase().includes(kwP);
    });

    if (badgePerihal) {
      badgePerihal.textContent = `${filteredPerihal.length} Perihal`;
    }

    if (filteredPerihal.length === 0) {
      tbodyPerihal.innerHTML = `<tr><td colspan="5" class="py-8 text-center text-slate-400">Tidak ada kelompok perihal perjalanan yang sesuai filter.</td></tr>`;
    } else {
      tbodyPerihal.innerHTML = filteredPerihal.map((p, idx) => {
        const safeFilterVal = escapeHtml(p.perihal).replace(/'/g, "\\'");
        const tempatPreview = Array.from(p.tempatSet).slice(0, 2).join(', ');
        const upPreview = Array.from(p.upSet).sort().join(', ');

        return `
          <tr onclick="filterSppdTableByKeywordFromDashboard('${safeFilterVal}')" title="Klik untuk melihat daftar pegawai pada perihal ini" class="hover:bg-indigo-50/50 cursor-pointer transition">
            <td class="py-2.5 px-3 text-center font-bold text-slate-500">${idx + 1}</td>
            <td class="py-2.5 px-3">
              <div class="font-extrabold text-slate-800 leading-snug">${escapeHtml(p.perihal)}</div>
              <div class="mt-1 flex flex-wrap items-center gap-1.5 text-[10px]">
                <span class="px-2 py-0.5 rounded-md font-bold bg-indigo-50 text-indigo-800 border border-indigo-200">🎯 ${escapeHtml(p.kategori)}</span>
                ${tempatPreview ? `<span class="text-slate-500">📍 ${escapeHtml(tempatPreview)}${p.tempatSet.size > 2 ? ` (+${p.tempatSet.size - 2})` : ''}</span>` : ''}
                ${upPreview ? `<span class="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold">${escapeHtml(upPreview)}</span>` : ''}
              </div>
            </td>
            <td class="py-2.5 px-2.5 text-center">
              <span class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-indigo-50 text-indigo-800 border border-indigo-200">${p.totalCnt} Dok</span>
              <div class="text-[9px] text-slate-400 mt-0.5">
                ${p.dalamCnt > 0 ? `D:${p.dalamCnt} ` : ''}${p.luarCnt > 0 ? `L:${p.luarCnt} ` : ''}${p.etolCnt > 0 ? `T:${p.etolCnt}` : ''}
              </div>
            </td>
            <td class="py-2.5 px-2.5 text-center font-bold text-sky-800 whitespace-nowrap">
              ${p.pegawaiSet.size} Orang
            </td>
            <td class="py-2.5 px-3 text-right font-extrabold text-emerald-700 whitespace-nowrap">
              ${formatRupiah(p.totalRp)}
            </td>
          </tr>
        `;
      }).join('');
    }

    if (footerPerihal) {
      const topP = filteredPerihal[0];
      const totalDokP = filteredPerihal.reduce((a, x) => a + x.totalCnt, 0);
      footerPerihal.innerHTML = topP
        ? `<div class="truncate max-w-xs sm:max-w-md">Perihal Terbanyak: <strong class="text-slate-800">${escapeHtml(topP.perihal)} (${topP.totalCnt} Dok)</strong></div><div>Total: <strong class="text-indigo-700">${filteredPerihal.length} Perihal (${totalDokP} Dokumen)</strong></div>`
        : `<div>Belum ada data pengelompokan perihal</div>`;
    }
  }
}

window.renderDashboardTujuanAndPerihal = renderDashboardTujuanAndPerihal;
window.filterSppdTableByKeywordFromDashboard = filterSppdTableByKeywordFromDashboard;
window.bukaFormCetakTujuanPerihalDariDashboard = bukaFormCetakTujuanPerihalDariDashboard;

function renderTabelKeberangkatanPegawai() {
  const panelPegawaiUpEl = document.getElementById('filterUpPanelPegawai');
  const selectedUpPegawai = panelPegawaiUpEl ? panelPegawaiUpEl.value : 'ALL';
  if (selectedUpPegawai !== 'ALL' && window.__lastPegawaiUpRendered !== selectedUpPegawai) {
    window.__lastPegawaiUpRendered = selectedUpPegawai;
    renderDashboardBidangAndPegawai(selectedUpPegawai);
    return;
  }
  if (selectedUpPegawai === 'ALL' && window.__lastPegawaiUpRendered && window.__lastPegawaiUpRendered !== 'ALL') {
    window.__lastPegawaiUpRendered = 'ALL';
    renderDashboardBidangAndPegawai('ALL');
    return;
  }
  const tbody = document.getElementById('tbodyRekapKeberangkatanOrang');
  const badgeOrang = document.getElementById('badgeTotalOrangBerangkat');
  const footerOrang = document.getElementById('footerRekapKeberangkatanOrang');
  const searchEl = document.getElementById('inputSearchRekapOrang');
  if (!tbody) return;

  const kw = searchEl ? searchEl.value.toLowerCase().trim() : '';
  const list = cachedRekapPegawaiTahunan.filter(p => {
    if (!kw) return true;
    return `${p.nama} ${p.nip} ${p.jabatan} ${p.bidang}`.toLowerCase().includes(kw);
  });

  if (badgeOrang) {
    badgeOrang.textContent = `${cachedRekapPegawaiTahunan.length} Pegawai`;
  }

  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="py-8 text-center text-slate-400">Tidak ada pegawai yang sesuai pencarian.</td></tr>`;
    return;
  }

  const maxTahun = Number(PAGU_CONFIG.maxLimitPegawaiPerTahun || 24);

  tbody.innerHTML = list.map((p, idx) => {
    const totalBerangkat = p.totalDinasCnt > 0 ? p.totalDinasCnt : p.totalAllCnt;
    const totalHari = Number(p.totalHari || totalBerangkat);
    const kInfo = p.kuotaInfo || resolveKuotaPerjalananPegawai(p);
    const batasHari = kInfo.kuota_hari;
    const sisaHari = batasHari !== null ? Math.max(0, batasHari - totalHari) : null;
    const badgeColor = (batasHari !== null && totalHari >= batasHari)
      ? 'bg-rose-100 text-rose-800 border-rose-300'
      : (batasHari !== null && totalHari >= batasHari * 0.75
        ? 'bg-amber-100 text-amber-800 border-amber-300'
        : 'bg-teal-50 text-teal-800 border-teal-200');

    return `
      <tr class="hover:bg-slate-50/90 transition">
        <td class="py-2 px-3 text-center font-bold text-slate-500">${idx + 1}</td>
        <td class="py-2 px-3">
          <div class="font-extrabold text-slate-800">${escapeHtml(p.nama)}</div>
          <div class="text-[10px] text-slate-500 flex flex-wrap items-center gap-1.5 mt-0.5">
            ${p.nip && p.nip !== '-' ? `<span class="font-mono">NIP. ${escapeHtml(p.nip)}</span><span>•</span>` : ''}
            <span class="text-purple-700 font-semibold">${escapeHtml(p.bidang)}</span>
          </div>
          <div class="mt-1 flex flex-wrap items-center gap-1">
            ${p.status_pegawai ? `<span class="px-1.5 py-0.5 rounded text-[9px] font-bold bg-sky-50 text-sky-800 border border-sky-200">${escapeHtml(p.status_pegawai)}</span>` : ''}
            <span class="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">[Tabel No. ${escapeHtml(kInfo.nomor)}] ${escapeHtml(kInfo.sub_kategori)} • Kuota: ${escapeHtml(kInfo.kuota_label)}</span>
          </div>
        </td>
        <td class="py-2 px-2.5 text-center font-bold ${p.dalamCnt > 0 ? 'text-blue-700' : 'text-slate-300'}">${p.dalamCnt}x</td>
        <td class="py-2 px-2.5 text-center font-bold ${p.luarCnt > 0 ? 'text-purple-700' : 'text-slate-300'}">${p.luarCnt}x</td>
        <td class="py-2 px-2.5 text-center font-bold ${p.etolCnt > 0 ? 'text-amber-700' : 'text-slate-300'}">${p.etolCnt}x</td>
        <td class="py-2 px-3 text-center">
          <span class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${badgeColor}">
            ${totalHari} Hari (${totalBerangkat}x)
          </span>
          <div class="text-[10px] font-semibold text-slate-500 mt-0.5">
            ${batasHari !== null ? `Sisa: <strong class="text-teal-700">${sisaHari}</strong> / ${batasHari} Hari` : '<strong class="text-teal-700">Sesuai Kebutuhan</strong>'}
          </div>
        </td>
        <td class="py-2 px-3 text-right font-extrabold text-emerald-700 whitespace-nowrap">${formatRupiah(p.totalRp)}</td>
      </tr>
    `;
  }).join('');

  if (footerOrang) {
    const topPerson = cachedRekapPegawaiTahunan[0];
    const totalTripsAll = cachedRekapPegawaiTahunan.reduce((acc, x) => acc + (x.totalDinasCnt || x.totalAllCnt), 0);
    const avgTrips = cachedRekapPegawaiTahunan.length > 0 ? (totalTripsAll / cachedRekapPegawaiTahunan.length).toFixed(1) : '0';
    footerOrang.innerHTML = topPerson
      ? `<div>Keberangkatan Terbanyak: <strong class="text-slate-800">${escapeHtml(topPerson.nama)} (${topPerson.totalDinasCnt || topPerson.totalAllCnt} Kali)</strong></div><div>Rata-rata Keberangkatan: <strong class="text-teal-700">${avgTrips} Kali / Pegawai</strong></div>`
      : `<div>Belum ada data keberangkatan pegawai</div>`;
  }
}

window.renderTabelKeberangkatanPegawai = renderTabelKeberangkatanPegawai;

function renderStats() {
  const filterUpEl = document.getElementById('filterUp');
  const filterJenisEl = document.getElementById('filterJenis');
  const dashUpEl = document.getElementById('dashFilterUp');
  const dashJenisEl = document.getElementById('dashFilterJenis');
  const filterUkEl = document.getElementById('filterUnitKerja');
  const searchEl = document.getElementById('searchSppd');

  if (filterUpEl && dashUpEl && dashUpEl.value !== filterUpEl.value) {
    dashUpEl.value = filterUpEl.value;
  }
  if (filterJenisEl && dashJenisEl && dashJenisEl.value !== filterJenisEl.value) {
    dashJenisEl.value = filterJenisEl.value;
  }

  const activeUp = filterUpEl ? filterUpEl.value : 'ALL';
  const activeJenis = filterJenisEl ? filterJenisEl.value : 'ALL';
  const activeUk = filterUkEl ? filterUkEl.value : 'ALL';
  const keyword = searchEl ? searchEl.value.toLowerCase().trim() : '';

  const lblInfo = document.getElementById('lblDashboardFilterInfo');
  if (lblInfo) {
    const upText = activeUp === 'ALL' ? 'Semua Pencairan (UP & TUP)' : activeUp;
    const jenisText = activeJenis === 'ALL' ? 'Semua Jenis Perjalanan' : activeJenis;
    const ukText = activeUk !== 'ALL' ? ` • Bidang: ${activeUk}` : '';
    const kwText = keyword ? ` • Cari: "${keyword}"` : '';
    lblInfo.textContent = `Filter Aktif: ${upText} • ${jenisText}${ukText}${kwText}`;
  }

  // Hitung basis data untuk 5 kartu utama berdasarkan Pencairan (UP), Unit Kerja/Bidang, dan Pencarian
  // tanpa membuang jenis perjalanan lainnya, agar kartu Dalam Daerah, Luar Daerah, dan E-Tol selalu menampilkan
  // angka realisasinya masing-masing (tidak menjadi Rp 0 ketika salah satu jenis perjalanan sedang difilter).
  const allList = Array.isArray(stateSppd) ? stateSppd : [];
  const baseByUpAndSearch = allList.filter(item => {
    const matchUp = activeUp === 'ALL' || (item.no_up || 'UP 1') === activeUp;
    let matchUk = true;
    if (activeUk !== 'ALL') {
      const peg = (statePegawai || []).find(p => String(p.nip).trim() === String(item.nip).trim());
      const itemUk = String(item.unit_kerja || (peg ? peg.unit_kerja : '') || '').toLowerCase().trim();
      const itemBid = String(item.bidang || (peg ? peg.bidang : '') || '').toLowerCase().trim();
      const targetUk = activeUk.toLowerCase().trim();
      matchUk = itemUk === targetUk || itemBid === targetUk;
    }
    const text = `${item.nama} ${item.nip} ${item.no_spt} ${item.no_spd} ${item.bidang || ''} ${item.unit_kerja || ''} ${item.perihal} ${item.tujuan} ${item.kota_kabupaten}`.toLowerCase();
    const matchKw = !keyword || text.includes(keyword);
    return matchUp && matchUk && matchKw;
  });

  const listDalam = baseByUpAndSearch.filter(x => x.jenis_perjalanan === 'Dalam Daerah');
  const listLuar = baseByUpAndSearch.filter(x => x.jenis_perjalanan === 'Luar Daerah');
  const listEtol = baseByUpAndSearch.filter(x => x.jenis_perjalanan === 'E-Tol');

  const nominalDalam = listDalam.reduce((acc, x) => acc + Number(x.total_biaya || 0), 0);
  const nominalLuar = listLuar.reduce((acc, x) => acc + Number(x.total_biaya || 0), 0);
  const nominalEtol = listEtol.reduce((acc, x) => acc + Number(x.total_biaya || 0), 0);
  const totalGabungan = nominalDalam + nominalLuar + nominalEtol;

  const filteredList = activeJenis === 'ALL'
    ? baseByUpAndSearch
    : baseByUpAndSearch.filter(x => x.jenis_perjalanan === activeJenis);
  const totalFilteredBiaya = filteredList.reduce((acc, x) => acc + Number(x.total_biaya || 0), 0);

  document.getElementById('statTotalSppd').textContent = activeJenis === 'ALL' ? baseByUpAndSearch.length : filteredList.length;
  document.getElementById('statSubTotalSppd').textContent = `${listDalam.length} Dalam • ${listLuar.length} Luar • ${listEtol.length} E-Tol`;

  document.getElementById('statDalamDaerah').textContent = listDalam.length;
  document.getElementById('statBiayaDalam').textContent = formatRupiah(nominalDalam);

  document.getElementById('statLuarDaerah').textContent = listLuar.length;
  document.getElementById('statBiayaLuar').textContent = formatRupiah(nominalLuar);

  document.getElementById('statEtolCount').textContent = listEtol.length;
  document.getElementById('statBiayaEtol').textContent = formatRupiah(nominalEtol);

  document.getElementById('statTotalBiaya').textContent = formatRupiah(activeJenis === 'ALL' ? totalGabungan : totalFilteredBiaya);
  document.getElementById('statSubRealisasiGabungan').textContent = `Dalam (${formatRupiah(nominalDalam)}) + Luar (${formatRupiah(nominalLuar)}) + Tol (${formatRupiah(nominalEtol)})`;

  // Highlight kartu jenis perjalanan yang sedang aktif difilter
  const cardMap = [
    { id: 'cardStatTotal', jenis: 'ALL', ring: 'ring-2 ring-sky-500 bg-sky-50/40' },
    { id: 'cardStatDalam', jenis: 'Dalam Daerah', ring: 'ring-2 ring-blue-500 bg-blue-50/40' },
    { id: 'cardStatLuar', jenis: 'Luar Daerah', ring: 'ring-2 ring-purple-500 bg-purple-50/40' },
    { id: 'cardStatEtol', jenis: 'E-Tol', ring: 'ring-2 ring-amber-500 bg-amber-50/40' }
  ];
  cardMap.forEach(c => {
    const el = document.getElementById(c.id);
    if (!el) return;
    const classes = c.ring.split(' ');
    if (activeJenis !== 'ALL' && activeJenis === c.jenis) {
      el.classList.add(...classes);
    } else {
      el.classList.remove(...classes);
    }
  });

  const quickRealisasi = document.getElementById('quickSummaryRealisasi');
  if (quickRealisasi) {
    quickRealisasi.textContent = formatRupiah(totalGabungan);
  }

  renderDashboardRekapPencairan(activeUp);
}

window.onDashboardFilterChange = onDashboardFilterChange;
window.pilihPencairanDashboard = pilihPencairanDashboard;
window.pilihJenisKartuDashboard = pilihJenisKartuDashboard;
window.resetDashboardFilter = resetDashboardFilter;

function toggleMobileDashboard(forceState) {
  const paguGrid = document.getElementById('gridPaguCards');
  const statsGrid = document.getElementById('gridStatsCards');
  const quickBar = document.getElementById('mobileQuickSummaryBar');
  const headerPagu = document.getElementById('headerPaguCard');
  const txtBtn = document.getElementById('txtToggleMobileDashboard');
  const iconBtn = document.getElementById('iconToggleMobileDashboard');
  if (!paguGrid || !statsGrid) return;

  const isCurrentlyHidden = paguGrid.classList.contains('max-md:hidden');
  const shouldShow = (typeof forceState === 'boolean') ? forceState : isCurrentlyHidden;

  if (shouldShow) {
    paguGrid.classList.remove('max-md:hidden');
    statsGrid.classList.remove('max-md:hidden');
    if (quickBar) quickBar.classList.add('hidden');
    if (headerPagu) {
      headerPagu.classList.add('mb-4', 'pb-3.5', 'border-b');
    }
    if (txtBtn) txtBtn.textContent = 'Tutup';
    if (iconBtn) iconBtn.style.transform = 'rotate(0deg)';
    localStorage.setItem('SPPD_MOBILE_DASH_COLLAPSED', 'false');
  } else {
    paguGrid.classList.add('max-md:hidden');
    statsGrid.classList.add('max-md:hidden');
    if (quickBar) quickBar.classList.add('hidden');
    if (headerPagu) {
      headerPagu.classList.remove('mb-4', 'pb-3.5', 'border-b');
    }
    if (txtBtn) txtBtn.textContent = 'Buka';
    if (iconBtn) iconBtn.style.transform = 'rotate(180deg)';
    localStorage.setItem('SPPD_MOBILE_DASH_COLLAPSED', 'true');
  }
}

let __sppdFilterDebounceTimer = null;
function onSppdFilterChange(immediate = false) {
  sppdCurrentPage = 1;
  if (immediate) {
    renderSppdTable();
    return;
  }
  clearTimeout(__sppdFilterDebounceTimer);
  __sppdFilterDebounceTimer = setTimeout(() => {
    renderSppdTable();
  }, 150);
}

function renderSppdTable() {
  const tbody = document.getElementById('tbodySppd');
  const filtered = getFilteredSppd();

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / sppdRowsPerPage));

  if (sppdCurrentPage > totalPages) {
    sppdCurrentPage = totalPages;
  }
  if (sppdCurrentPage < 1) {
    sppdCurrentPage = 1;
  }

  const startIdx = (sppdCurrentPage - 1) * sppdRowsPerPage;
  const endIdx = Math.min(startIdx + sppdRowsPerPage, totalItems);
  const pageItems = filtered.slice(startIdx, endIdx);

  const infoTextEl = document.getElementById('tableInfoText');
  if (infoTextEl) {
    if (totalItems === 0) {
      infoTextEl.textContent = `Menampilkan 0 dari ${stateSppd.length} data`;
    } else {
      infoTextEl.textContent = `Menampilkan ${startIdx + 1} - ${endIdx} dari ${totalItems} data (Total: ${stateSppd.length})`;
    }
  }

  const checkAllEl = document.getElementById('checkAllSppd');
  if (checkAllEl) {
    checkAllEl.checked = filtered.length > 0 && filtered.every(item => selectedIds.has(String(item.id)));
  }

  if (pageItems.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="py-10 text-center text-slate-400">Belum ada data SPPD / E-Tol yang sesuai filter.</td></tr>`;
    renderSppdPagination(0, 0, 0, 1);
    return;
  }

  tbody.innerHTML = pageItems.map(item => {
    // Penanda warna mencolok dan kontras untuk tiap jenis perjalanan:
    // - Dalam Daerah: Biru elektrik / Azure
    // - Luar Daerah: Ungu pekat / Fuchsia-Purple
    // - E-Tol: Amber / Orange cerah
    let badgeHtml = '';
    let rowBorderClass = '';
    let iconJenis = '';

    if (item.jenis_perjalanan === 'Luar Daerah') {
      rowBorderClass = 'border-l-4 border-l-purple-600 bg-purple-50/20';
      iconJenis = '✈️';
      badgeHtml = `
        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-purple-600 text-white shadow-xs border border-purple-700">
          <span>✈️</span>
          <span>Luar Daerah</span>
        </span>
        <div class="text-[10px] font-mono font-bold text-purple-700 mt-1">5.1.02.04.001.00001</div>
      `;
    } else if (item.jenis_perjalanan === 'E-Tol') {
      rowBorderClass = 'border-l-4 border-l-amber-500 bg-amber-50/20';
      iconJenis = '🛣️';
      badgeHtml = `
        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-amber-500 text-slate-950 shadow-xs border border-amber-600">
          <span>🛣️</span>
          <span>E-Tol</span>
        </span>
        <div class="text-[10px] font-mono font-bold text-amber-800 mt-1">5.1.02.02.01.0054</div>
      `;
    } else {
      // Default: Dalam Daerah
      rowBorderClass = 'border-l-4 border-l-blue-600 bg-blue-50/20';
      iconJenis = '🏙️';
      badgeHtml = `
        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-blue-600 text-white shadow-xs border border-blue-700">
          <span>🏙️</span>
          <span>Dalam Daerah</span>
        </span>
        <div class="text-[10px] font-mono font-bold text-blue-700 mt-1">5.1.02.04.001.00003</div>
      `;
    }

    const durasi = hitungDurasiHari(item.tgl_berangkat, item.tgl_kembali);
    const cekTrans = cekApakahTransportBbmMelebihiPagu(item.biaya_transport, item.biaya_bbm, item.kota_kabupaten, item.tujuan);
    const transBbmAlertBadge = cekTrans.isExceeded
      ? `<div class="mt-1 px-2 py-0.5 rounded bg-rose-100 border border-rose-300 text-[10px] font-extrabold text-rose-700 whitespace-nowrap" title="Pagu Transport PP (${escapeHtml(cekTrans.labelTujuan)}): ${formatRupiah(cekTrans.maxPagu)}">
           🚨 Trans+BBM: ${formatRupiah(cekTrans.totalTransBbm)} &gt; Pagu (${formatRupiah(cekTrans.maxPagu)})
         </div>`
      : ((Number(item.biaya_transport || 0) + Number(item.biaya_bbm || 0) > 0)
        ? `<div class="mt-0.5 text-[10px] font-normal text-slate-500 whitespace-nowrap">Trans+BBM: ${formatRupiah(Number(item.biaya_transport || 0) + Number(item.biaya_bbm || 0))}</div>`
        : '');

    return `
      <tr class="hover:bg-slate-50 transition border-b border-slate-100 ${rowBorderClass}">
        <td class="py-3 px-4 align-top text-center">
          <input type="checkbox" ${selectedIds.has(String(item.id)) ? 'checked' : ''} onchange="toggleSelectOne('${item.id}', this.checked)" class="rounded border-slate-300" />
        </td>
        <td class="py-3 px-4 align-top">
          <div class="font-semibold text-slate-900">${escapeHtml(item.no_spt)}</div>
          <div class="text-xs text-slate-500">SPD/Ref: ${escapeHtml(item.no_spd)}</div>
          <div class="mt-1"><span class="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">${escapeHtml(item.no_up || 'UP 1')}</span></div>
        </td>
        <td class="py-3 px-4 align-top">
          ${badgeHtml}
        </td>
        <td class="py-3 px-4 align-top">
          <div class="font-semibold text-slate-900">${escapeHtml(toTitleCase(hapusSemuaGelar(item.nama)))}</div>
          <div class="text-xs text-slate-500">NIP: ${escapeHtml(item.nip)} • ${escapeHtml(item.jabatan)}</div>
          ${(item.bidang || item.unit_kerja) ? `<div class="text-[11px] text-teal-800 font-semibold mt-0.5">🏢 ${escapeHtml([item.bidang, item.unit_kerja].filter(Boolean).join(' • '))}</div>` : ''}
          <div class="text-xs font-mono text-emerald-700">Rek BJB: ${escapeHtml(resolveNoRekeningPegawai(item) || '-')}</div>
        </td>
        <td class="py-3 px-4 align-top max-w-xs">
          <div class="text-slate-800 font-medium line-clamp-2">${escapeHtml(item.perihal)}</div>
          <div class="text-xs text-slate-500 mt-0.5">📍 ${escapeHtml(item.tujuan)} (${escapeHtml(item.kota_kabupaten)})</div>
        </td>
        <td class="py-3 px-4 align-top whitespace-nowrap text-xs text-slate-600">
          <div>Tgl: <strong>${escapeHtml(formatTanggalIndo(item.tgl_berangkat))}</strong></div>
          <div>Selesai: <strong>${escapeHtml(formatTanggalIndo(item.tgl_kembali))}</strong> <span class="text-[10px] text-teal-700 font-bold">(${durasi} hr)</span></div>
        </td>
        <td class="py-3 px-4 align-top text-right font-bold ${cekTrans.isExceeded ? 'text-rose-700' : 'text-emerald-700'} whitespace-nowrap">
          <div>${formatRupiah(item.total_biaya)}</div>
          ${transBbmAlertBadge}
        </td>
        <td class="py-3 px-4 align-top text-center whitespace-nowrap">
          <div class="inline-flex space-x-1">
            <button onclick="printSppd('${item.id}')" title="Cetak Kwitansi / SPD" class="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs">🖨️</button>
            <button onclick="editSppd('${item.id}')" title="Edit Data" class="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs">✏️</button>
            <button onclick="hapusSppd('${item.id}')" title="Hapus Data" class="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs">🗑️</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  renderSppdPagination(totalItems, startIdx + 1, endIdx, totalPages);
}

function renderSppdPagination(totalItems, start, end, totalPages) {
  let container = document.getElementById('sppdPagination');
  if (!container) {
    const secSppd = document.getElementById('sectionSppd');
    if (secSppd) {
      container = document.createElement('div');
      container.id = 'sppdPagination';
      container.className = 'px-4 py-3.5 border-t border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3 text-xs';
      secSppd.appendChild(container);
    } else {
      return;
    }
  }

  if (totalItems === 0) {
    container.innerHTML = `<span class="text-xs text-slate-400">Tidak ada data SPPD / E-Tol untuk ditampilkan.</span>`;
    return;
  }

  let pageNumbers = [];
  const maxPagesToShow = 5;
  let startPage = Math.max(1, sppdCurrentPage - 2);
  let endPage = Math.min(totalPages, startPage + maxPagesToShow - 1);

  if (endPage - startPage < maxPagesToShow - 1) {
    startPage = Math.max(1, endPage - maxPagesToShow + 1);
  }

  for (let i = startPage; i <= endPage; i++) {
    pageNumbers.push(i);
  }

  const prevDisabled = sppdCurrentPage === 1 ? 'disabled' : '';
  const nextDisabled = sppdCurrentPage === totalPages ? 'disabled' : '';

  container.innerHTML = `
    <div class="flex items-center space-x-2 text-slate-600 text-xs font-medium">
      <span>Menampilkan <strong>${start}</strong> - <strong>${end}</strong> dari <strong>${Number(totalItems).toLocaleString('id-ID')}</strong> data</span>
      <span class="text-slate-300">•</span>
      <span class="text-slate-500">Halaman <strong>${sppdCurrentPage}</strong> dari <strong>${totalPages}</strong></span>
    </div>

    <div class="flex items-center space-x-1 sm:space-x-1.5">
      <button type="button" onclick="setSppdPage(1)" class="pagination-btn" ${prevDisabled} title="Halaman Pertama">
        «
      </button>
      <button type="button" onclick="setSppdPage(${sppdCurrentPage - 1})" class="pagination-btn" ${prevDisabled} title="Halaman Sebelumnya">
        ‹
      </button>

      ${startPage > 1 ? `<button type="button" onclick="setSppdPage(1)" class="pagination-btn">1</button>${startPage > 2 ? '<span class="px-1 text-slate-400">...</span>' : ''}` : ''}

      ${pageNumbers.map(num => `
        <button type="button" onclick="setSppdPage(${num})" class="pagination-btn ${num === sppdCurrentPage ? 'active' : ''}">
          ${num}
        </button>
      `).join('')}

      ${endPage < totalPages ? `${endPage < totalPages - 1 ? '<span class="px-1 text-slate-400">...</span>' : ''}<button type="button" onclick="setSppdPage(${totalPages})" class="pagination-btn">${totalPages}</button>` : ''}

      <button type="button" onclick="setSppdPage(${sppdCurrentPage + 1})" class="pagination-btn" ${nextDisabled} title="Halaman Berikutnya">
        ›
      </button>
      <button type="button" onclick="setSppdPage(${totalPages})" class="pagination-btn" ${nextDisabled} title="Halaman Terakhir">
        »
      </button>
    </div>

    <div class="flex items-center space-x-2 text-xs">
      <span class="text-slate-500">Per halaman:</span>
      <select onchange="changeSppdRowsPerPage(this.value)" class="px-2 py-1 rounded-lg border border-slate-300 bg-white font-semibold text-slate-700 text-xs focus:ring-1 focus:ring-teal-500">
        <option value="10" ${sppdRowsPerPage === 10 ? 'selected' : ''}>10 (Default)</option>
        <option value="25" ${sppdRowsPerPage === 25 ? 'selected' : ''}>25</option>
        <option value="50" ${sppdRowsPerPage === 50 ? 'selected' : ''}>50</option>
        <option value="100" ${sppdRowsPerPage === 100 ? 'selected' : ''}>100</option>
      </select>
    </div>
  `;
}

function setSppdPage(page) {
  sppdCurrentPage = Number(page);
  renderSppdTable();
  const section = document.getElementById('sectionSppd');
  if (section && typeof section.scrollIntoView === 'function') {
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function changeSppdRowsPerPage(limit) {
  sppdRowsPerPage = parseInt(limit, 10) || 10;
  sppdCurrentPage = 1;
  renderSppdTable();
}

function openPaguModal() {
  const n = PAGU_CONFIG.npd || DEFAULT_PAGU.npd;
  document.getElementById('cfgPaguUp').value = PAGU_CONFIG.perUp;
  if (document.getElementById('cfgPaguTup')) {
    document.getElementById('cfgPaguTup').value = PAGU_CONFIG.perTup ?? DEFAULT_PAGU.perTup;
  }
  document.getElementById('cfgPaguTriwulan').value = PAGU_CONFIG.perTriwulan;
  document.getElementById('cfgPaguTrimester').value = PAGU_CONFIG.perTrimester;
  document.getElementById('cfgLimitUp').value = PAGU_CONFIG.maxLimitPegawaiPerUp;
  document.getElementById('cfgLimitTahun').value = PAGU_CONFIG.maxLimitPegawaiPerTahun;

  const defaultMurniMap = { tol: 0, luar: 686371900, dalam: 150000000 };
  const defaultPerubahanMap = { tol: 0, luar: 783371900, dalam: 100000000 };

  ['tol', 'luar', 'dalam'].forEach(k => {
    for (let i = 0; i < 4; i++) {
      document.getElementById(`${k}_tw${i + 1}`).value = (n[k] && n[k].tw && n[k].tw[i]) || 0;
      document.getElementById(`${k}_ak${i + 1}`).value = (n[k] && n[k].ak && n[k].ak[i]) || 0;
    }
    const tupInput = document.getElementById(`${k}_tup`);
    if (tupInput) {
      tupInput.value = (n[k] && typeof n[k].tup !== 'undefined') ? n[k].tup : 0;
    }
    const murniInput = document.getElementById(`${k}_murni`);
    if (murniInput) {
      murniInput.value = (n[k] && typeof n[k].murni !== 'undefined' && (k === 'tol' || Number(n[k].murni) > 0))
        ? n[k].murni
        : defaultMurniMap[k];
    }
    const perubahanInput = document.getElementById(`${k}_perubahan`);
    if (perubahanInput) {
      perubahanInput.value = (n[k] && typeof n[k].perubahan !== 'undefined' && (k === 'tol' || Number(n[k].perubahan) > 0))
        ? n[k].perubahan
        : defaultPerubahanMap[k];
    }
  });

  hitungTotalPaguMurniPerubahanModal();

  document.getElementById('modalPaguConfig').classList.remove('hidden');
  document.getElementById('modalPaguConfig').classList.add('flex');
}

function hitungTotalPaguMurniPerubahanModal() {
  const tolMurni = Number((document.getElementById('tol_murni') && document.getElementById('tol_murni').value) || 0);
  const tolPerubahan = Number((document.getElementById('tol_perubahan') && document.getElementById('tol_perubahan').value) || 0);
  const luarMurni = Number((document.getElementById('luar_murni') && document.getElementById('luar_murni').value) || 0);
  const luarPerubahan = Number((document.getElementById('luar_perubahan') && document.getElementById('luar_perubahan').value) || 0);
  const dalamMurni = Number((document.getElementById('dalam_murni') && document.getElementById('dalam_murni').value) || 0);
  const dalamPerubahan = Number((document.getElementById('dalam_perubahan') && document.getElementById('dalam_perubahan').value) || 0);

  const sumMurni = tolMurni + luarMurni + dalamMurni;
  const sumPerubahan = tolPerubahan + luarPerubahan + dalamPerubahan;
  const selisihPagu = sumPerubahan - sumMurni;

  const elMurniTot = document.getElementById('cfgPaguMurniTotal');
  const elPerubTot = document.getElementById('cfgPaguPerubahanTotal');
  if (elMurniTot) elMurniTot.value = sumMurni;
  if (elPerubTot) elPerubTot.value = sumPerubahan;

  const badgeSelisih = document.getElementById('badgeSelisihMurniPerubahanModal');
  if (badgeSelisih) {
    badgeSelisih.textContent = 'Selisih = Realisasi - Pagu (minus = sisa, plus = melampaui)';
  }

  // Selisih per kodring / jenis perjalanan (Realisasi - Pagu Murni & Realisasi - Pagu Perubahan)
  const realByJenis = (jenis) => (stateSppd || []).filter(x => x.jenis_perjalanan === jenis).reduce((a, x) => a + Number(x.total_biaya || 0), 0);
  const toneCls = { sky: 'bg-sky-50 text-sky-800 border-sky-200', purple: 'bg-purple-50 text-purple-800 border-purple-200' };
  const chip = (label, val, tone) => `<span class="px-2 py-0.5 rounded-lg border font-bold ${val > 0 ? 'bg-rose-50 text-rose-800 border-rose-300' : toneCls[tone]}">${label}: ${formatSelisihSigned(val)}</span>`;
  [
    ['tol', 'E-Tol', tolMurni, tolPerubahan],
    ['luar', 'Luar Daerah', luarMurni, luarPerubahan],
    ['dalam', 'Dalam Daerah', dalamMurni, dalamPerubahan]
  ].forEach(([k, jenis, murni, perubahan]) => {
    const el = document.getElementById(`selisihKodring_${k}`);
    if (!el) return;
    const real = realByJenis(jenis);
    el.innerHTML = `
      <span class="px-2 py-0.5 rounded-lg border bg-slate-50 text-slate-800 border-slate-200 font-bold">Realisasi: ${formatRupiah(real)}</span>
      ${chip('Realisasi - Pagu Murni', real - murni, 'sky')}
      ${chip('Realisasi - Pagu Perubahan', real - perubahan, 'purple')}
    `;
  });

  const infoLive = document.getElementById('infoLiveRealisasiPaguModal');
  if (infoLive) {
    const realDalam = (stateSppd || []).filter(x => x.jenis_perjalanan === 'Dalam Daerah').reduce((a, x) => a + Number(x.total_biaya || 0), 0);
    const realLuar = (stateSppd || []).filter(x => x.jenis_perjalanan === 'Luar Daerah').reduce((a, x) => a + Number(x.total_biaya || 0), 0);
    const realTol = (stateSppd || []).filter(x => x.jenis_perjalanan === 'E-Tol').reduce((a, x) => a + Number(x.total_biaya || 0), 0);
    const realTarget = realDalam + realLuar + (tolMurni > 0 || tolPerubahan > 0 ? realTol : 0);
    const clsSel = (v) => v > 0 ? 'text-rose-700' : 'text-emerald-700';
    const baris = (label, murni, perubahan, real) => `
      <tr class="border-t border-slate-200">
        <td class="py-1 pr-2 font-semibold text-slate-700">${label}</td>
        <td class="py-1 px-2 text-right">${formatRupiah(real)}</td>
        <td class="py-1 px-2 text-right font-bold ${clsSel(real - murni)}">${formatSelisihSigned(real - murni)}</td>
        <td class="py-1 pl-2 text-right font-bold ${clsSel(real - perubahan)}">${formatSelisihSigned(real - perubahan)}</td>
      </tr>`;
    infoLive.innerHTML = `
      <table class="w-full text-[11px]">
        <thead>
          <tr class="text-slate-500 uppercase text-[10px]">
            <th class="text-left pr-2">Jenis</th>
            <th class="text-right px-2">Realisasi</th>
            <th class="text-right px-2 text-sky-800">Real - Murni</th>
            <th class="text-right pl-2 text-purple-800">Real - Perubahan</th>
          </tr>
        </thead>
        <tbody>
          ${baris('Luar Daerah', luarMurni, luarPerubahan, realLuar)}
          ${baris('Dalam Daerah', dalamMurni, dalamPerubahan, realDalam)}
          ${(tolMurni > 0 || tolPerubahan > 0) ? baris('Jasa Jalan/E-Tol', tolMurni, tolPerubahan, realTol) : ''}
          ${baris('TOTAL', sumMurni, sumPerubahan, realTarget)}
        </tbody>
      </table>
    `;
  }
}

function hitungTotalTupOtomatisModal() {
  const tupTol = Number((document.getElementById('tol_tup') && document.getElementById('tol_tup').value) || 0);
  const tupLuar = Number((document.getElementById('luar_tup') && document.getElementById('luar_tup').value) || 0);
  const tupDalam = Number((document.getElementById('dalam_tup') && document.getElementById('dalam_tup').value) || 0);
  const sumTup = tupTol + tupLuar + tupDalam;
  if (sumTup > 0 && document.getElementById('cfgPaguTup')) {
    document.getElementById('cfgPaguTup').value = sumTup;
  }
}

function closePaguModal() {
  document.getElementById('modalPaguConfig').classList.add('hidden');
  document.getElementById('modalPaguConfig').classList.remove('flex');
}

async function savePaguConfig(e) {
  e.preventDefault();
  const npd = {
    pagu_murni_total: 836371900,
    pagu_perubahan_total: 883371900,
    tol: { murni: 0, perubahan: 0, tw: [], ak: [], tup: 0 },
    luar: { murni: 686371900, perubahan: 783371900, tw: [], ak: [], tup: 0 },
    dalam: { murni: 150000000, perubahan: 100000000, tw: [], ak: [], tup: 0 }
  };
  ['tol', 'luar', 'dalam'].forEach(k => {
    for (let i = 0; i < 4; i++) {
      npd[k].tw.push(Number(document.getElementById(`${k}_tw${i + 1}`).value || 0));
      npd[k].ak.push(Number(document.getElementById(`${k}_ak${i + 1}`).value || 0));
    }
    const tupEl = document.getElementById(`${k}_tup`);
    npd[k].tup = tupEl ? Number(tupEl.value || 0) : 0;
    const murniEl = document.getElementById(`${k}_murni`);
    npd[k].murni = murniEl ? Number(murniEl.value || 0) : 0;
    const perubahanEl = document.getElementById(`${k}_perubahan`);
    npd[k].perubahan = perubahanEl ? Number(perubahanEl.value || 0) : 0;
  });

  npd.pagu_murni_total = npd.tol.murni + npd.luar.murni + npd.dalam.murni;
  npd.pagu_perubahan_total = npd.tol.perubahan + npd.luar.perubahan + npd.dalam.perubahan;

  const sumTupKodring = npd.tol.tup + npd.luar.tup + npd.dalam.tup;
  const inputPaguTup = Number((document.getElementById('cfgPaguTup') ? document.getElementById('cfgPaguTup').value : DEFAULT_PAGU.perTup) || 0);

  PAGU_CONFIG = {
    perUp: Number(document.getElementById('cfgPaguUp').value || 0),
    perTup: sumTupKodring > 0 ? sumTupKodring : inputPaguTup,
    perTriwulan: Number(document.getElementById('cfgPaguTriwulan').value || 0),
    perTrimester: Number(document.getElementById('cfgPaguTrimester').value || 0),
    paguMurniTotal: npd.pagu_murni_total,
    paguPerubahanTotal: npd.pagu_perubahan_total,
    maxLimitPegawaiPerUp: Number(document.getElementById('cfgLimitUp').value || 106),
    maxLimitPegawaiPerTahun: Number(document.getElementById('cfgLimitTahun').value || 106),
    npd
  };
  localStorage.setItem('SPPD_PAGU_CONFIG_V2', JSON.stringify(PAGU_CONFIG));
  try {
    await callBackend('savePagu', PAGU_CONFIG);
  } catch (err) {
    console.warn('Gagal sinkronisasi pagu ke MySQL:', err);
  }
  closePaguModal();
  renderPaguAlerts();
  renderStats();
  twAlert('Berhasil Disimpan', 'Konfigurasi Pagu Murni, Pagu Perubahan, Pagu UP/TUP per Kodring, Triwulan, dan Limit Pegawai telah disimpan ke MySQL.', 'success');
}

function toggleSelectOne(id, checked) {
  if (checked) selectedIds.add(String(id));
  else selectedIds.delete(String(id));
  updateSelectedBadge();
  const checkAllEl = document.getElementById('checkAllSppd');
  if (checkAllEl) {
    const filtered = getFilteredSppd();
    checkAllEl.checked = filtered.length > 0 && filtered.every(item => selectedIds.has(String(item.id)));
  }
}

function toggleSelectAll(checked) {
  const filtered = getFilteredSppd();
  filtered.forEach(item => {
    if (checked) selectedIds.add(String(item.id));
    else selectedIds.delete(String(item.id));
  });
  renderSppdTable();
  updateSelectedBadge();
}

function updateSelectedBadge() {
  document.getElementById('selectedCountBadge').textContent = `${selectedIds.size} Dipilih`;
  if (typeof renderPreviewFormatSpj2026 === 'function') {
    const wrap = document.getElementById('wrapPreviewSpj2026');
    if (wrap && !wrap.classList.contains('hidden')) {
      renderPreviewFormatSpj2026(false);
    }
  }
}

function getTargetItemsForDoc() {
  if (selectedIds.size > 0) {
    return stateSppd.filter(x => selectedIds.has(String(x.id)));
  }
  return getFilteredSppd();
}

function openDocConfigModal(type) {
  const items = getTargetItemsForDoc();
  if (items.length === 0 && type !== 'NPD') {
    twAlert('Data Kosong', 'Tidak ada data SPPD / E-Tol untuk dicetak!', 'warning');
    return;
  }
  document.getElementById('docTypeInput').value = type;
  const dinasItems = items.filter(x => x.jenis_perjalanan === 'Dalam Daerah' || x.jenis_perjalanan === 'Luar Daerah');
  const countPegawaiSI = new Set(dinasItems.map(x => (x.nip && x.nip.trim()) || hapusSemuaGelar(x.nama).toLowerCase())).size;

  const titles = {
    SI: `Cetak Rekapitulasi Transfer Bank BJB (${countPegawaiSI} Penerima)`,
    NDPP: `Cetak Nota Dinas Permohonan Pembayaran - NDPP (${items.length} Baris)`,
    NPD: `Cetak Nota Pencairan Dana (NPD Review UP/TUP)`,
    TAKTIS: `Cetak Taktis Uang Harian 20% (${countPegawaiSI} Penerima)`
  };
  document.getElementById('docModalTitle').textContent = titles[type] || 'Parameter Cetak Dokumen';
  const modal = document.getElementById('modalDocConfig');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeDocConfigModal() {
  const modal = document.getElementById('modalDocConfig');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function confirmPrintDoc(e) {
  e.preventDefault();
  const type = document.getElementById('docTypeInput').value;
  const items = getTargetItemsForDoc();
  const cfg = {
    nomorSurat: document.getElementById('docNomorSurat').value,
    noDpa: document.getElementById('docNoDpa').value,
    namaRekSumber: document.getElementById('docNamaRekSumber').value,
    noRekSumber: document.getElementById('docNoRekSumber').value,
    namaKpa: document.getElementById('docNamaKpa').value,
    nipKpa: document.getElementById('docNipKpa').value,
    ktpKpa: document.getElementById('docKtpKpa').value,
    namaBpp: document.getElementById('docNamaBpp').value,
    nipBpp: document.getElementById('docNipBpp').value,
    ktpBpp: document.getElementById('docKtpBpp').value,
    namaPptk: document.getElementById('docNamaPptk').value,
    nipPptk: document.getElementById('docNipPptk').value
  };

  closeDocConfigModal();
  if (type === 'SI') renderPrintSI(items, cfg);
  else if (type === 'NDPP') renderPrintNDPP(items, cfg);
  else if (type === 'NPD') renderPrintNPDReview(items, cfg);
  else if (type === 'TAKTIS') renderPrintTaktis(items, cfg);
}

// KOP SURAT RESMI DINAS KESEHATAN KOTA TANGERANG SELATAN (PERSIS TEMPLATE)
function buildKopSuratHtml() {
  return `
    <div class="relative flex items-center justify-center border-b-4 border-double border-black pb-2 mb-2">
      <img src="${LOGO_TANGSEL}" alt="Logo Tangsel" class="w-16 h-16 object-contain absolute left-2 top-0" onerror="this.style.display='none'" />
      <div class="text-center">
        <div class="text-base font-bold uppercase tracking-wide">PEMERINTAH KOTA TANGERANG SELATAN</div>
        <div class="text-lg font-extrabold uppercase tracking-wide">DINAS KESEHATAN</div>
        <div class="text-[11px] font-semibold">Jalan Cendekia Kelurahan Ciater Kecamatan Serpong. Kota Tangerang Selatan</div>
        <div class="text-[11px] font-semibold">Telepon. 021-29307897. Fax. 021-29307989. Kode Pos : 15310</div>
      </div>
    </div>
  `;
}

// 1. CETAK SI (REKAPITULASI TRANSFER BANK BJB) — GABUNGAN PER NAMA PER TOTAL PENCAIRAN
function renderPrintSI(items, cfg) {
  // Filter hanya perjalanan dinas (Dalam Daerah dan Luar Daerah), mengecualikan E-Tol
  const dinasItems = items.filter(x => x.jenis_perjalanan === 'Dalam Daerah' || x.jenis_perjalanan === 'Luar Daerah');

  // Mengelompokkan / agregasi per nama + rekening/NIP yang terverifikasi agar dua pegawai berbeda tidak pernah bertabrakan
  const groupedMap = new Map();
  dinasItems.forEach(item => {
    const namaPolos = toTitleCase(hapusSemuaGelar(item.nama));
    const resolvedRek = resolveNoRekeningPegawai(item);
    const peg = findPegawaiMaster(item.nip, item.nama);
    const verifiedNip = (peg && peg.nip) ? String(peg.nip).trim() : String(item.nip || '').trim();
    const key = `${namaPolos.toLowerCase()}__${resolvedRek || verifiedNip}`;

    if (!groupedMap.has(key)) {
      groupedMap.set(key, {
        nama: namaPolos,
        nip: verifiedNip,
        no_rekening: resolvedRek || '',
        total_biaya: 0,
        count: 0
      });
    }

    const rec = groupedMap.get(key);
    rec.total_biaya += Number(item.total_biaya || 0);
    rec.count += 1;
    if (!rec.no_rekening && resolvedRek) {
      rec.no_rekening = resolvedRek;
    }
  });

  const groupedItems = Array.from(groupedMap.values());
  // Urutkan per abjad nama (A-Z)
  groupedItems.sort((a, b) => a.nama.localeCompare(b.nama, 'id', { sensitivity: 'base' }));

  const totalNominal = groupedItems.reduce((s, x) => s + Number(x.total_biaya || 0), 0);

  const rowsHtml = groupedItems.map((item, idx) => {
    return `
      <tr>
        <td class="text-center">${idx + 1}</td>
        <td>${escapeHtml(item.nama)}</td>
        <td class="text-center">BJB</td>
        <td class="text-center font-mono">${escapeHtml(item.no_rekening || '-')}</td>
        <td class="text-right">${Number(item.total_biaya || 0).toLocaleString('id-ID')}</td>
        <td class="text-right">-</td>
        <td class="text-right">-</td>
        <td class="text-right">-</td>
        <td class="text-right">-</td>
        <td class="text-right">-</td>
        <td class="text-right font-semibold">${Number(item.total_biaya || 0).toLocaleString('id-ID')}</td>
      </tr>
    `;
  }).join('');

  const printArea = document.getElementById('printArea');
  printArea.innerHTML = `
    <div class="leading-snug text-black">
      ${buildKopSuratHtml()}
      <div class="text-center font-bold mb-2">Rekapitulasi Transfer</div>

      <table class="w-full mb-2">
        <tr><td class="w-36 font-bold">Nomor Surat</td><td class="w-3">:</td><td>${escapeHtml(cfg.nomorSurat)}</td></tr>
        <tr><td class="font-bold">Sifat</td><td>:</td><td>PENTING</td></tr>
        <tr><td class="font-bold">Lampiran</td><td>:</td><td>-</td></tr>
        <tr>
          <td class="align-top font-bold">Hal</td>
          <td class="align-top">:</td>
          <td class="uppercase">PEMBAYARAN UANG KEGIATAN ADMINISTRASI UMUM PERANGKAT DAERAH SUB KEGIATAN PENYELENGGARAAN RAPAT KOORDINASI DAN KONSULTASI SKPD SUBBAG. UMUM DAN KEPEGAWAIAN</td>
        </tr>
      </table>

      <div class="mb-2 text-[11px]">
        <div>Kepada Yth.</div>
        <div>BJB Cabang BSD</div>
        <div>Di Tempat</div>
      </div>

      <div class="mb-1 text-[11px]">Yang bertanda tangan dibawah ini,</div>
      <table class="w-full mb-2 text-[11px]">
        <tr>
          <td class="w-44 align-top">Nama (sesuai spesimen)</td>
          <td class="w-3 align-top">:</td>
          <td>
            <div>1. ${escapeHtml(hapusSemuaGelar(cfg.namaKpa))}</div>
            <div>2. ${escapeHtml(hapusSemuaGelar(cfg.namaBpp))}</div>
          </td>
        </tr>
        <tr>
          <td class="align-top">No. KTP</td>
          <td class="align-top">:</td>
          <td>
            <div>1. ${escapeHtml(cfg.ktpKpa)}</div>
            <div>2. ${escapeHtml(cfg.ktpBpp)}</div>
          </td>
        </tr>
        <tr><td>Atas Nama Rekening</td><td>:</td><td>${escapeHtml(cfg.namaRekSumber)}</td></tr>
        <tr><td>No. Rekening</td><td>:</td><td>${escapeHtml(cfg.noRekSumber)}</td></tr>
      </table>

      <div class="mb-2 text-[11px]">Maka dengan ini kami mohon kepada Saudara untuk dapat melakukan pemindahbukuan dan mentransfer sejumlah dana sesuai dengan rincian sebagai berikut:</div>

      <table class="w-full border-collapse doc-table text-[10px] mb-2">
        <thead>
          <tr class="bg-gray-100 font-bold text-center">
            <th rowspan="2" class="w-8">NO</th>
            <th rowspan="2">ATAS NAMA REKENING</th>
            <th rowspan="2" class="w-14">NAMA BANK</th>
            <th rowspan="2" class="w-28">NO REKENING</th>
            <th rowspan="2" class="w-24">NOMINAL</th>
            <th rowspan="2" class="w-20">PAJAK DAERAH</th>
            <th colspan="4">PAJAK</th>
            <th rowspan="2" class="w-28">JUMLAH DIBAYAR</th>
          </tr>
          <tr class="bg-gray-100 font-bold text-center">
            <th class="w-14">PPN</th>
            <th class="w-14">PPH21</th>
            <th class="w-14">PPH22</th>
            <th class="w-14">PPH23</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
          <tr class="font-bold">
            <td colspan="4" class="text-center py-1.5">TOTAL KESELURUHAN</td>
            <td class="text-right">${totalNominal.toLocaleString('id-ID')}</td>
            <td class="text-right">-</td>
            <td class="text-right">-</td>
            <td class="text-right">-</td>
            <td class="text-right">-</td>
            <td class="text-right">-</td>
            <td class="text-right">Rp &nbsp;&nbsp;&nbsp; ${totalNominal.toLocaleString('id-ID')}</td>
          </tr>
        </tbody>
      </table>

      <div class="mb-2 font-bold text-[11px]">Terbilang : ${terbilangRupiah(totalNominal)}</div>
      <div class="mb-4 text-[10.5px]">
        Demikian Rekapitulasi Transfer kami buat untuk dipergunakan sebagaimana mestinya dan akibat apapun yang mungkin timbul dari pelaksanaan pemindah bukuan dan transfer berdasarkan Rekapitulasi Transfer ini menjadi tanggung jawab kami.
      </div>

      <div class="grid grid-cols-2 text-center mt-4 text-[11px]">
        <div>
          <div class="font-bold">DINAS KESEHATAN KOTA TANGERANG SELATAN</div>
          <div class="font-bold">MENGETAHUI</div>
          <div class="font-bold">KUASA PENGGUNA ANGGARAN</div>
          <div class="h-16"></div>
          <div class="font-bold underline">${escapeHtml(hapusSemuaGelar(cfg.namaKpa))}</div>
          <div class="font-bold">NIP ${escapeHtml(cfg.nipKpa)}</div>
        </div>
        <div>
          <div class="h-8"></div>
          <div class="font-bold">BENDAHARA PENGELUARAN PEMBANTU</div>
          <div class="h-16"></div>
          <div class="font-bold underline">${escapeHtml(hapusSemuaGelar(cfg.namaBpp))}</div>
          <div class="font-bold">NIP. ${escapeHtml(cfg.nipBpp)}</div>
        </div>
      </div>
    </div>
  `;
  triggerPrint();
}

// 2. CETAK NDPP (NOTA DINAS PERMOHONAN PEMBAYARAN) — PEMISAHAN PER NAMA PER KODRING PERJALANAN DINAS & URUT ABJAD
function renderPrintNDPP(items, cfg) {
  const groups = [
    { no: 1, kodring: '5.1.02.02.01.0054', uraian: 'Belanja Jasa Jalan/Tol', rawList: items.filter(x => x.jenis_perjalanan === 'E-Tol') },
    { no: 2, kodring: '5.1.02.04.001.00001', uraian: 'Belanja Perjalanan Dinas Biasa', rawList: items.filter(x => x.jenis_perjalanan === 'Luar Daerah') },
    { no: 3, kodring: '5.1.02.04.001.00003', uraian: 'Belanja Perjalanan Dinas Dalam Daerah', rawList: items.filter(x => x.jenis_perjalanan === 'Dalam Daerah') }
  ].filter(g => g.rawList.length > 0);

  // Proses agregasi per nama untuk setiap kelompok kode rekening
  groups.forEach(g => {
    const mapNama = new Map();
    g.rawList.forEach(item => {
      const namaFormatted = toTitleCase(hapusSemuaGelar(item.nama));
      const peg = findPegawaiMaster(item.nip, item.nama);
      const resolvedRek = resolveNoRekeningPegawai(item);
      const verifiedNip = (peg && peg.nip) ? String(peg.nip).trim() : String(item.nip || '').trim();
      const key = `${namaFormatted.toLowerCase()}__${resolvedRek || verifiedNip}`;

      if (!mapNama.has(key)) {
        const npwp = peg && peg.npwp ? peg.npwp : '';
        mapNama.set(key, {
          nama: namaFormatted,
          nip: verifiedNip,
          npwp: npwp,
          no_rekening: resolvedRek || '-',
          tgl_berangkat: item.tgl_berangkat,
          total_biaya: 0,
          count: 0
        });
      }

      const rec = mapNama.get(key);
      rec.total_biaya += Number(item.total_biaya || 0);
      rec.count += 1;
      if ((!rec.no_rekening || rec.no_rekening === '-') && resolvedRek) {
        rec.no_rekening = resolvedRek;
      }
      if (!rec.npwp && peg && peg.npwp) {
        rec.npwp = peg.npwp;
      }
    });

    const aggregatedList = Array.from(mapNama.values());
    // Urutkan per abjad nama (A-Z)
    aggregatedList.sort((a, b) => a.nama.localeCompare(b.nama, 'id', { sensitivity: 'base' }));
    g.list = aggregatedList;
  });

  const totalNominal = groups.reduce((acc, g) => acc + g.list.reduce((s, x) => s + Number(x.total_biaya || 0), 0), 0);

  let rowsHtml = '';
  groups.forEach((g, gIdx) => {
    g.list.forEach((item, idx) => {
      rowsHtml += `
        <tr>
          <td class="text-center">${idx === 0 ? (gIdx + 1) : ''}</td>
          <td class="text-center">${idx === 0 ? g.kodring : ''}</td>
          <td>${idx === 0 ? g.uraian : ''}</td>
          <td class="text-center">${escapeHtml(formatTanggalIndo(item.tgl_berangkat))}</td>
          <td class="text-center">${escapeHtml(item.npwp || '')}</td>
          <td>${escapeHtml(item.nama)}</td>
          <td class="text-center">BJB</td>
          <td class="text-center font-mono">${escapeHtml(item.no_rekening || '-')}</td>
          <td class="text-right">Rp &nbsp; ${Number(item.total_biaya || 0).toLocaleString('id-ID')}</td>
          <td class="text-right">Rp -</td>
          <td class="text-right">Rp -</td>
          <td class="text-right">Rp -</td>
          <td class="text-right">Rp -</td>
          <td class="text-right">Rp -</td>
          <td class="text-right font-semibold">Rp &nbsp; ${Number(item.total_biaya || 0).toLocaleString('id-ID')}</td>
        </tr>
      `;
    });
  });

  const printArea = document.getElementById('printArea');
  printArea.innerHTML = `
    <div class="leading-snug text-black">
      ${buildKopSuratHtml()}
      <div class="font-bold uppercase mb-1">NOTA DINAS PERMOHONAN PEMBAYARAN</div>
      <table class="w-full mb-2">
        <tr><td class="w-32 font-bold">Kepada Yth</td><td class="w-3">:</td><td>KASUBAG KEUANGAN DINAS KESEHATAN</td></tr>
        <tr><td class="font-bold">Dari</td><td>:</td><td>PEJABAT PELAKSANA TEKNIS KEGIATAN</td></tr>
        <tr><td class="font-bold">Kegiatan</td><td>:</td><td>ADMINISTRASI UMUM PERANGKAT DAERAH</td></tr>
        <tr><td class="font-bold">Sub Kegiatan</td><td>:</td><td>PENYELENGGARAAN RAPAT KOORDINASI DAN KONSULTASI SKPD</td></tr>
        <tr><td class="font-bold">Nomor</td><td>:</td><td>${escapeHtml(cfg.nomorSurat)}</td></tr>
        <tr><td class="font-bold">Sifat</td><td>:</td><td>SEGERA</td></tr>
        <tr><td class="font-bold">Perihal</td><td>:</td><td>PERMOHONAN PEMINDAHBUKUAN DAN TRANSFER DANA</td></tr>
      </table>

      <div class="mb-1">Dengan ini mohon kepada Bendahara Pengeluaran untuk dapat melakukan pemindahbukuan dan transfer dari :</div>
      <table class="w-full mb-1.5">
        <tr><td class="w-32">Nomor Rekening</td><td class="w-3">:</td><td>${escapeHtml(cfg.noRekSumber)}</td></tr>
        <tr><td>Nama Rekening</td><td>:</td><td>${escapeHtml(cfg.namaRekSumber)}</td></tr>
      </table>
      <div class="mb-2 font-bold">Kepada pihak penerima dengan sejumlah dana sebagai berikut :</div>

      <table class="w-full border-collapse doc-table text-[9.5px] mb-3">
        <thead>
          <tr class="bg-gray-100 font-bold text-center">
            <th rowspan="2" class="w-6">NO</th>
            <th rowspan="2" class="w-28">KODRING KEGIATAN</th>
            <th rowspan="2" class="w-36">URAIAN</th>
            <th rowspan="2" class="w-28">TANGGAL KEGIATAN</th>
            <th rowspan="2" class="w-28">NO NPWP</th>
            <th rowspan="2">ATAS NAMA REKENING</th>
            <th rowspan="2" class="w-12">NAMA BANK</th>
            <th rowspan="2" class="w-24">NO REKENING</th>
            <th rowspan="2" class="w-24">NOMINAL</th>
            <th rowspan="2" class="w-16">PAJAK DAERAH</th>
            <th colspan="4">PAJAK</th>
            <th rowspan="2" class="w-24">JUMLAH DIBAYARKAN</th>
          </tr>
          <tr class="bg-gray-100 font-bold text-center">
            <th class="w-12">PPN</th>
            <th class="w-12">PPH21</th>
            <th class="w-12">PPH22</th>
            <th class="w-12">PPH23</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
          <tr class="font-bold">
            <td colspan="14" class="text-right py-1.5"></td>
            <td class="text-right">Rp &nbsp; ${totalNominal.toLocaleString('id-ID')}</td>
          </tr>
        </tbody>
      </table>

      <div class="grid grid-cols-2 mt-6 text-[11px]">
        <div></div>
        <div class="text-center">
          <div class="font-bold">PPTK</div>
          <div class="h-16"></div>
          <div class="font-bold underline uppercase">${escapeHtml(hapusSemuaGelar(cfg.namaPptk))}</div>
          <div>NIP.${escapeHtml(cfg.nipPptk)}</div>
        </div>
      </div>
    </div>
  `;
  triggerPrint();
}

// 3. CETAK NPD REVIEW (NOTA PENCAIRAN DANA UP/TUP) — PERSIS GAMBAR 3 BESERTA PERHITUNGANNYA
function renderPrintNPDReview(items, cfg) {
  const n = PAGU_CONFIG.npd || DEFAULT_PAGU.npd;

  // Hitung Pencairan Saat Ini dari item yang dipilih / aktif
  const cairTol = items.filter(x => x.jenis_perjalanan === 'E-Tol').reduce((s, x) => s + Number(x.total_biaya || 0), 0);
  const cairLuar = items.filter(x => x.jenis_perjalanan === 'Luar Daerah').reduce((s, x) => s + Number(x.total_biaya || 0), 0);
  const cairDalam = items.filter(x => x.jenis_perjalanan === 'Dalam Daerah').reduce((s, x) => s + Number(x.total_biaya || 0), 0);
  const totalCairSaatIni = cairTol + cairLuar + cairDalam;

  const barisData = [
    { no: 1, kode: '5.1.02.02.01.0054', uraian: 'Belanja Jasa Jalan/Tol', tw: n.tol.tw, ak: n.tol.ak, cair: cairTol },
    { no: 2, kode: '5.1.02.04.001.00001', uraian: 'Belanja Perjalanan Dinas Biasa', tw: n.luar.tw, ak: n.luar.ak, cair: cairLuar },
    { no: 3, kode: '5.1.02.04.001.00003', uraian: 'Belanja Perjalanan Dinas Dalam Daerah', tw: n.dalam.tw, ak: n.dalam.ak, cair: cairDalam }
  ];

  let totAnggaran = 0;
  const totTw = [0, 0, 0, 0];
  const totAk = [0, 0, 0, 0];
  const totSisa = [0, 0, 0, 0];

  const rowsHtml = barisData.map(b => {
    const anggaran = b.tw.reduce((a, v) => a + Number(v || 0), 0);
    totAnggaran += anggaran;
    const sisa = [0, 1, 2, 3].map(i => {
      const s = Number(b.tw[i] || 0) - Number(b.ak[i] || 0);
      totTw[i] += Number(b.tw[i] || 0);
      totAk[i] += Number(b.ak[i] || 0);
      totSisa[i] += s;
      return s;
    });

    const fmt = (v) => v === 0 ? '-' : Number(v).toLocaleString('id-ID');
    return `
      <tr>
        <td class="text-center">${b.no}</td>
        <td>${b.kode}</td>
        <td>${b.uraian}</td>
        <td class="text-right">${fmt(anggaran)}</td>
        <td class="text-right">${fmt(b.tw[0])}</td>
        <td class="text-right">${fmt(b.tw[1])}</td>
        <td class="text-right">${fmt(b.tw[2])}</td>
        <td class="text-right">${fmt(b.tw[3])}</td>
        <td class="text-right">${fmt(b.ak[0])}</td>
        <td class="text-right">${fmt(b.ak[1])}</td>
        <td class="text-right">${fmt(b.ak[2])}</td>
        <td class="text-right">${fmt(b.ak[3])}</td>
        <td class="text-right">${fmt(sisa[0])}</td>
        <td class="text-right">${fmt(sisa[1])}</td>
        <td class="text-right">${fmt(sisa[2])}</td>
        <td class="text-right">${fmt(sisa[3])}</td>
        <td class="text-right font-semibold">${fmt(b.cair)}</td>
      </tr>
    `;
  }).join('');

  const fmtTot = (v) => v === 0 ? '-' : Number(v).toLocaleString('id-ID');

  const printArea = document.getElementById('printArea');
  printArea.innerHTML = `
    <div class="text-[9.5px] leading-tight text-black font-sans border border-black p-2">
      ${buildKopSuratHtml()}
      <div class="text-center font-bold uppercase leading-snug mb-2">
        <div>NOTA PENCAIRAN DANA (NPD) UP/TUP</div>
        <div>TAHUN ANGGARAN 2026</div>
        <div>Nomor : ${escapeHtml(cfg.nomorSurat)}</div>
      </div>

      <div class="border-t border-b border-black py-1 mb-1 font-semibold">
        <div>BENDAHARA PENGELUARAN</div>
        <div>SKPD : DINAS KESEHATAN KOTA TANGERANG SELATAN</div>
      </div>

      <table class="w-full mb-2 text-[9.5px]">
        <tr><td class="w-6 font-bold">A</td><td class="w-40">NO DPA/DPAP</td><td>: ${escapeHtml(cfg.noDpa)}</td></tr>
        <tr><td class="font-bold">B</td><td>PROGRAM</td><td>: PENUNJANG URUSAN PEMERINTAAN DAERAH</td></tr>
        <tr><td class="font-bold">C</td><td>KEGIATAN</td><td>: ADMINISTRASI UMUM PERANGKAT DAERAH</td></tr>
        <tr><td class="font-bold">D</td><td>JUMLAH DANA YANG DIMINTA</td><td>: Rp ${totalCairSaatIni.toLocaleString('id-ID')}</td></tr>
        <tr><td></td><td>TERBILANG</td><td class="underline italic">${terbilangRupiah(totalCairSaatIni)}</td></tr>
      </table>

      <div class="text-center font-bold border-t border-l border-r border-black py-1 bg-gray-50">Pembebanan pada Kode Rekening :</div>
      <table class="w-full border-collapse doc-table text-[8.5px] mb-1">
        <thead>
          <tr class="bg-gray-100 font-bold text-center">
            <th class="w-6">No</th>
            <th class="w-24">Kode Rekening</th>
            <th class="w-36">Uraian</th>
            <th>Anggaran</th>
            <th>TW 1</th>
            <th>TW 2</th>
            <th>TW 3</th>
            <th>TW 4</th>
            <th>Akumulasi Pencairan Sebelumnya TW 1</th>
            <th>Akumulasi Pencairan Sebelumnya TW 2</th>
            <th>Akumulasi Pencairan Sebelumnya TW 3</th>
            <th>Akumulasi Pencairan Sebelumnya TW 4</th>
            <th>Sisa TW 1</th>
            <th>Sisa TW 2</th>
            <th>Sisa TW 3</th>
            <th>Sisa TW 4</th>
            <th>Pencairan Saat ini</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td colspan="17" class="font-semibold bg-gray-50">SUB KEGIATAN 1.02.01.2.06.0009 Penyelenggaraan Rapat Koordinasi dan Konsultasi SKPD</td>
          </tr>
          ${rowsHtml}
          <tr class="font-bold bg-gray-50">
            <td colspan="3" class="text-center">Total</td>
            <td class="text-right">${fmtTot(totAnggaran)}</td>
            <td class="text-right">${fmtTot(totTw[0])}</td>
            <td class="text-right">${fmtTot(totTw[1])}</td>
            <td class="text-right">${fmtTot(totTw[2])}</td>
            <td class="text-right">${fmtTot(totTw[3])}</td>
            <td class="text-right">${fmtTot(totAk[0])}</td>
            <td class="text-right">${fmtTot(totAk[1])}</td>
            <td class="text-right">${fmtTot(totAk[2])}</td>
            <td class="text-right">${fmtTot(totAk[3])}</td>
            <td class="text-right">${fmtTot(totSisa[0])}</td>
            <td class="text-right">${fmtTot(totSisa[1])}</td>
            <td class="text-right">${fmtTot(totSisa[2])}</td>
            <td class="text-right">${fmtTot(totSisa[3])}</td>
            <td class="text-right">${fmtTot(totalCairSaatIni)}</td>
          </tr>
        </tbody>
      </table>

      <div class="flex justify-between items-center font-bold border border-black p-1.5 mb-1">
        <span>JUMLAH DANA YANG DIMINTA : ${terbilangRupiah(totalCairSaatIni)}</span>
        <span>${totalCairSaatIni.toLocaleString('id-ID')}</span>
      </div>

      <table class="w-full border border-black text-[9.5px] mb-3">
        <tr class="border-b border-black"><td class="w-36 p-1">Jumlah yang dibayar</td><td class="w-8 p-1">Rp</td><td class="p-1 font-bold">${totalCairSaatIni.toLocaleString('id-ID')}</td></tr>
        <tr class="border-b border-black"><td class="p-1">Terbilang</td><td colspan="2" class="p-1">${terbilangRupiah(totalCairSaatIni)}</td></tr>
        <tr><td class="p-1">Koreksi</td><td colspan="2" class="p-1">:</td></tr>
      </table>

      <div class="grid grid-cols-2 text-center mt-4 text-[10px]">
        <div>
          <div>Menyetujui</div>
          <div>Kuasa Pengguna Anggaran</div>
          <div class="h-14"></div>
          <div class="font-bold underline">${escapeHtml(hapusSemuaGelar(cfg.namaKpa))}</div>
          <div>NIP ${escapeHtml(cfg.nipKpa)}</div>
        </div>
        <div>
          <div>Tangerang Selatan, Oktober 2026</div>
          <div>Pejabat Pelaksana Teknis Kegiatan</div>
          <div class="h-14"></div>
          <div class="font-bold underline">${escapeHtml(hapusSemuaGelar(cfg.namaPptk))}</div>
          <div>NIP. ${escapeHtml(cfg.nipPptk)}</div>
        </div>
      </div>
    </div>
  `;
  triggerPrint();
}

// 4. CETAK REKAPITULASI TAKTIS 20% DARI TOTAL UANG HARIAN PER PERJALANAN DINAS
function renderPrintTaktis(items, cfg) {
  // Hanya ambil perjalanan dinas Dalam Daerah dan Luar Daerah (abaikan E-Tol)
  const dinasItems = items.filter(x => x.jenis_perjalanan === 'Dalam Daerah' || x.jenis_perjalanan === 'Luar Daerah');

  const groupedMap = new Map();
  dinasItems.forEach(item => {
    const namaFormatted = toTitleCase(hapusSemuaGelar(item.nama));
    const peg = findPegawaiMaster(item.nip, item.nama);
    const resolvedRek = resolveNoRekeningPegawai(item);
    const verifiedNip = (peg && peg.nip) ? String(peg.nip).trim() : String(item.nip || '').trim();
    const key = `${namaFormatted.toLowerCase()}__${resolvedRek || verifiedNip}`;

    if (!groupedMap.has(key)) {
      const unitKerja = item.unit_kerja || item.bidang || (peg ? (peg.unit_kerja || peg.bidang || '') : '') || '-';
      groupedMap.set(key, {
        nama: namaFormatted,
        nip: verifiedNip,
        no_rekening: resolvedRek || '-',
        unit_kerja: unitKerja,
        total_uang_harian: 0,
        taktis_20: 0,
        count: 0
      });
    }

    const rec = groupedMap.get(key);
    const uangHarianItem = Number(item.biaya_harian || 0);
    rec.total_uang_harian += uangHarianItem;
    rec.count += 1;
    if ((!rec.unit_kerja || rec.unit_kerja === '-') && (item.unit_kerja || item.bidang)) {
      rec.unit_kerja = item.unit_kerja || item.bidang;
    }
    if ((!rec.no_rekening || rec.no_rekening === '-') && resolvedRek) {
      rec.no_rekening = resolvedRek;
    }
  });

  const listTaktis = Array.from(groupedMap.values());
  // Hitung nilai taktis 20%
  listTaktis.forEach(x => {
    x.taktis_20 = Math.round(x.total_uang_harian * 0.20);
  });

  // Urutkan alfabetis sesuai abjad nama (A - Z)
  listTaktis.sort((a, b) => a.nama.localeCompare(b.nama, 'id', { sensitivity: 'base' }));

  const grandTotalHarian = listTaktis.reduce((s, x) => s + x.total_uang_harian, 0);
  const grandTotalTaktis = listTaktis.reduce((s, x) => s + x.taktis_20, 0);

  const rowsHtml = listTaktis.map((item, idx) => {
    return `
      <tr>
        <td class="text-center">${idx + 1}</td>
        <td>${escapeHtml(item.nama)}</td>
        <td class="text-center font-mono">${escapeHtml(item.no_rekening || '-')}</td>
        <td class="text-right">${Number(item.total_uang_harian).toLocaleString('id-ID')}</td>
        <td>${escapeHtml(item.unit_kerja)}</td>
        <td class="text-right font-semibold">${Number(item.taktis_20).toLocaleString('id-ID')}</td>
      </tr>
    `;
  }).join('');

  const printArea = document.getElementById('printArea');
  printArea.innerHTML = `
    <div class="leading-snug text-black">
      ${buildKopSuratHtml()}
      <div class="text-center font-bold mb-1 uppercase">DAFTAR PENERIMAAN TAKTIS UANG HARIAN PERJALANAN DINAS (20%)</div>
      <div class="text-center text-xs font-semibold mb-3">DINAS KESEHATAN KOTA TANGERANG SELATAN — TAHUN ANGGARAN 2026</div>

      <table class="w-full mb-2">
        <tr><td class="w-36 font-bold">Nomor Dokumen</td><td class="w-3">:</td><td>${escapeHtml(cfg.nomorSurat)}</td></tr>
        <tr><td class="font-bold">Kegiatan</td><td class="w-3">:</td><td class="uppercase">ADMINISTRASI UMUM PERANGKAT DAERAH (SUB KEGIATAN PENYELENGGARAAN RAPAT KOORDINASI DAN KONSULTASI SKPD)</td></tr>
        <tr><td class="font-bold">Ketentuan Taktis</td><td class="w-3">:</td><td>Besaran Taktis dihitung 20% dari Total Akumulasi Uang Harian Perjalanan Dinas</td></tr>
      </table>

      <table class="w-full border-collapse doc-table text-[11px] mb-3">
        <thead>
          <tr class="bg-gray-100 font-bold text-center">
            <th class="w-10">No Urut</th>
            <th>Nama</th>
            <th class="w-32">No Rekening</th>
            <th class="w-36">Total Uang Harian (Rp)</th>
            <th class="w-48">Unit Kerja</th>
            <th class="w-36">Taktis 20% (Rp)</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
          <tr class="font-bold bg-gray-50">
            <td colspan="3" class="text-center py-2">TOTAL KESELURUHAN</td>
            <td class="text-right">Rp ${grandTotalHarian.toLocaleString('id-ID')}</td>
            <td></td>
            <td class="text-right">Rp ${grandTotalTaktis.toLocaleString('id-ID')}</td>
          </tr>
        </tbody>
      </table>

      <div class="mb-3 text-[11px]">
        <div><strong>Terbilang Total Taktis (20%) :</strong> <em>${terbilangRupiah(grandTotalTaktis)}</em></div>
      </div>

      <div class="grid grid-cols-2 text-center mt-6 text-[11px]">
        <div>
          <div class="font-bold">MENGETAHUI</div>
          <div class="font-bold">KUASA PENGGUNA ANGGARAN</div>
          <div class="h-16"></div>
          <div class="font-bold underline">${escapeHtml(hapusSemuaGelar(cfg.namaKpa))}</div>
          <div>NIP ${escapeHtml(cfg.nipKpa)}</div>
        </div>
        <div>
          <div class="font-bold">PEJABAT PELAKSANA TEKNIS KEGIATAN</div>
          <div class="font-bold">PPTK</div>
          <div class="h-16"></div>
          <div class="font-bold underline">${escapeHtml(hapusSemuaGelar(cfg.namaPptk))}</div>
          <div>NIP. ${escapeHtml(cfg.nipPptk)}</div>
        </div>
      </div>
    </div>
  `;
  triggerPrint();
}

function buildRekapHtmlTable(items, jenisLabel, forExcel = false) {
  // Di output cetakan / Excel: Urutkan dari yang TERLAMA ke TERBARU (Ascending)
  const indexedItems = items.map((item, idx) => {
    const origIdx = stateSppd.findIndex(s => String(s.id) === String(item.id));
    return { item, origIdx: origIdx >= 0 ? origIdx : idx };
  });

  indexedItems.sort((a, b) => {
    const tA = parseDateForSort(a.item.tgl_spt || a.item.tgl_spd || a.item.tgl_berangkat);
    const tB = parseDateForSort(b.item.tgl_spt || b.item.tgl_spd || b.item.tgl_berangkat);
    if (tA !== tB) return tA - tB;
    const tsA = parseItemCreatedTimestamp(a.item, a.origIdx);
    const tsB = parseItemCreatedTimestamp(b.item, b.origIdx);
    if (tsA !== tsB) return tsA - tsB;
    return a.origIdx - b.origIdx;
  });

  const sortedItems = indexedItems.map(x => x.item);
  const fmtMoney = (v) => forExcel ? Number(v || 0) : (v > 0 ? formatRupiah(v) : '-');
  const numStyle = forExcel ? "mso-number-format:'#,##0';" : '';

  let totTrans = 0, totBbm = 0, totHar = 0, totAko = 0, totAll = 0;
  const rows = sortedItems.map((x) => {
    const trans = Number(x.biaya_transport || 0);
    const bbm = Number(x.biaya_bbm || 0);
    const har = Number(x.biaya_harian || 0);
    const ako = Number(x.biaya_akomodasi || 0);
    const tot = Number(x.total_biaya || 0);

    totTrans += trans;
    totBbm += bbm;
    totHar += har;
    totAko += ako;
    totAll += tot;

    const cekTrans = cekApakahTransportBbmMelebihiPagu(trans, bbm, x.kota_kabupaten, x.tujuan);
    const redStyle = cekTrans.isExceeded
      ? 'background-color:#fee2e2;color:#b91c1c;font-weight:bold;-webkit-print-color-adjust:exact;print-color-adjust:exact;'
      : '';

    return `
      <tr>
        <td style="border:0.6px solid #000;padding:3px 2px;text-align:center;word-break:break-word;">${escapeHtml(x.no_spt || '-')}</td>
        <td style="border:0.6px solid #000;padding:3px 2px;text-align:center;white-space:nowrap;">${escapeHtml(formatTanggalIndo(x.tgl_spt))}</td>
        <td style="border:0.6px solid #000;padding:3px 2px;text-align:center;word-break:break-word;">${escapeHtml(x.no_spd || '-')}</td>
        <td style="border:0.6px solid #000;padding:3px 2px;text-align:center;white-space:nowrap;">${escapeHtml(formatTanggalIndo(x.tgl_spd))}</td>
        <td style="border:0.6px solid #000;padding:3px 3px;text-align:left;word-break:break-word;font-weight:normal;">${escapeHtml(toSentenceCase(hapusSemuaGelar(x.nama)))}</td>
        <td style="border:0.6px solid #000;padding:3px 3px;text-align:left;word-break:break-word;">${escapeHtml(x.perihal || '-')}</td>
        <td style="border:0.6px solid #000;padding:3px 3px;text-align:left;word-break:break-word;">${escapeHtml(x.tujuan || '-')}</td>
        <td style="border:0.6px solid #000;padding:3px 2px;text-align:center;word-break:break-word;">${escapeHtml(x.kota_kabupaten || '-')}</td>
        <td data-cell-type="str" style="border:0.6px solid #000;padding:3px 2px;text-align:center;mso-number-format:'\\@';white-space:nowrap;">${escapeHtml(resolveNoRekeningPegawai(x) || '-')}</td>
        <td style="border:0.6px solid #000;padding:3px 2px;text-align:center;white-space:nowrap;">${escapeHtml(formatTanggalIndo(x.tgl_berangkat))}</td>
        <td style="border:0.6px solid #000;padding:3px 2px;text-align:center;white-space:nowrap;">${escapeHtml(formatTanggalIndo(x.tgl_kembali))}</td>
        <td data-cell-type="num" data-num-val="${trans}" style="border:0.6px solid #000;padding:3px 2px;text-align:right;white-space:nowrap;${numStyle}${redStyle}">${fmtMoney(trans)}</td>
        <td data-cell-type="num" data-num-val="${bbm}" style="border:0.6px solid #000;padding:3px 2px;text-align:right;white-space:nowrap;${numStyle}${redStyle}">${fmtMoney(bbm)}</td>
        <td data-cell-type="num" data-num-val="${har}" style="border:0.6px solid #000;padding:3px 2px;text-align:right;white-space:nowrap;${numStyle}">${fmtMoney(har)}</td>
        <td data-cell-type="num" data-num-val="${ako}" style="border:0.6px solid #000;padding:3px 2px;text-align:right;white-space:nowrap;${numStyle}">${fmtMoney(ako)}</td>
        <td data-cell-type="num" data-num-val="${tot}" style="border:0.6px solid #000;padding:3px 2px;text-align:right;font-weight:bold;white-space:nowrap;${numStyle}">${fmtMoney(tot)}</td>
      </tr>
    `;
  }).join('');

  const judulRekap = jenisLabel === 'Dalam Daerah'
    ? 'REKAPITULASI BELANJA PERJALANAN DINAS DALAM DAERAH (5.1.02.04.001.00003)'
    : (jenisLabel === 'E-Tol'
      ? 'REKAPITULASI BELANJA JASA JALAN / TOL (5.1.02.02.01.0054)'
      : 'REKAPITULASI BELANJA PERJALANAN DINAS BIASA / LUAR DAERAH (5.1.02.04.001.00001)');

  return `
    <div style="font-family:Arial,Helvetica,sans-serif;font-size:7pt;color:#000;line-height:1.2;width:100%;">
      <div style="text-align:center;font-weight:bold;font-size:9pt;line-height:1.3;margin-bottom:8px;text-transform:uppercase;">
        <div>${judulRekap}</div>
        <div>KEGIATAN ADMINISTRASI UMUM PERANGKAT DAERAH (1.02.01.2.06)</div>
        <div>SUB KEGIATAN PENYELENGGARAAN RAPAT KOORDINASI DAN KONSULTASI SKPD (1.02.01.2.06.0009)</div>
        <div>TAHUN ANGGARAN 2026</div>
      </div>
      <table style="width:100%;border-collapse:collapse;table-layout:fixed;font-size:6.8pt;">
        <colgroup>
          <col style="width:8.0%;">
          <col style="width:6.0%;">
          <col style="width:7.0%;">
          <col style="width:6.0%;">
          <col style="width:8.5%;">
          <col style="width:13.5%;">
          <col style="width:7.5%;">
          <col style="width:5.5%;">
          <col style="width:6.0%;">
          <col style="width:6.0%;">
          <col style="width:6.0%;">
          <col style="width:4.8%;">
          <col style="width:4.8%;">
          <col style="width:4.8%;">
          <col style="width:4.8%;">
          <col style="width:5.3%;">
        </colgroup>
        <thead>
          <tr style="background:#f2f2f2;font-weight:bold;text-align:center;">
            <th rowspan="2" style="border:0.6px solid #000;padding:3px 2px;">NO. SPT</th>
            <th rowspan="2" style="border:0.6px solid #000;padding:3px 2px;white-space:nowrap;">TANGGAL SPT</th>
            <th rowspan="2" style="border:0.6px solid #000;padding:3px 2px;">NO. SPD</th>
            <th rowspan="2" style="border:0.6px solid #000;padding:3px 2px;white-space:nowrap;">TANGGAL SPD</th>
            <th rowspan="2" style="border:0.6px solid #000;padding:3px 2px;">NAMA</th>
            <th rowspan="2" style="border:0.6px solid #000;padding:3px 2px;">PERIHAL PERJALANAN DINAS</th>
            <th rowspan="2" style="border:0.6px solid #000;padding:3px 2px;">TUJUAN</th>
            <th rowspan="2" style="border:0.6px solid #000;padding:3px 2px;">KOTA/KABUPATEN</th>
            <th rowspan="2" style="border:0.6px solid #000;padding:3px 2px;">NO. REKENING</th>
            <th rowspan="2" style="border:0.6px solid #000;padding:3px 2px;">TANGGAL PERJALANAN</th>
            <th rowspan="2" style="border:0.6px solid #000;padding:3px 2px;">TANGGAL KEMBALI</th>
            <th colspan="4" style="border:0.6px solid #000;padding:3px 2px;">BIAYA</th>
            <th rowspan="2" style="border:0.6px solid #000;padding:3px 2px;">Total</th>
          </tr>
          <tr style="background:#f2f2f2;font-weight:bold;text-align:center;">
            <th style="border:0.6px solid #000;padding:3px 2px;white-space:nowrap;">Transportasi</th>
            <th style="border:0.6px solid #000;padding:3px 2px;white-space:nowrap;">BBM</th>
            <th style="border:0.6px solid #000;padding:3px 2px;white-space:nowrap;">Uang Harian</th>
            <th style="border:0.6px solid #000;padding:3px 2px;white-space:nowrap;">Akomodasi</th>
          </tr>
          <tr style="background:#fafafa;font-style:italic;font-size:6pt;color:#333;text-align:center;">
            <th style="border:0.6px solid #000;padding:1.5px 0;">2</th>
            <th style="border:0.6px solid #000;padding:1.5px 0;">3</th>
            <th style="border:0.6px solid #000;padding:1.5px 0;">4</th>
            <th style="border:0.6px solid #000;padding:1.5px 0;">5</th>
            <th style="border:0.6px solid #000;padding:1.5px 0;">6</th>
            <th style="border:0.6px solid #000;padding:1.5px 0;">8</th>
            <th style="border:0.6px solid #000;padding:1.5px 0;">9</th>
            <th style="border:0.6px solid #000;padding:1.5px 0;">10</th>
            <th style="border:0.6px solid #000;padding:1.5px 0;">11</th>
            <th style="border:0.6px solid #000;padding:1.5px 0;">12</th>
            <th style="border:0.6px solid #000;padding:1.5px 0;">13</th>
            <th style="border:0.6px solid #000;padding:1.5px 0;">14</th>
            <th style="border:0.6px solid #000;padding:1.5px 0;">15</th>
            <th style="border:0.6px solid #000;padding:1.5px 0;">16</th>
            <th style="border:0.6px solid #000;padding:1.5px 0;">17</th>
            <th style="border:0.6px solid #000;padding:1.5px 0;">18</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
          <tr style="font-weight:bold;background:#f8f9fa;">
            <td colspan="11" style="border:0.6px solid #000;padding:4px 3px;text-align:center;">JUMLAH TOTAL</td>
            <td data-cell-type="num" data-num-val="${totTrans}" style="border:0.6px solid #000;padding:4px 2px;text-align:right;white-space:nowrap;${numStyle}">${fmtMoney(totTrans)}</td>
            <td data-cell-type="num" data-num-val="${totBbm}" style="border:0.6px solid #000;padding:4px 2px;text-align:right;white-space:nowrap;${numStyle}">${fmtMoney(totBbm)}</td>
            <td data-cell-type="num" data-num-val="${totHar}" style="border:0.6px solid #000;padding:4px 2px;text-align:right;white-space:nowrap;${numStyle}">${fmtMoney(totHar)}</td>
            <td data-cell-type="num" data-num-val="${totAko}" style="border:0.6px solid #000;padding:4px 2px;text-align:right;white-space:nowrap;${numStyle}">${fmtMoney(totAko)}</td>
            <td data-cell-type="num" data-num-val="${totAll}" style="border:0.6px solid #000;padding:4px 2px;text-align:right;white-space:nowrap;${numStyle}">${fmtMoney(totAll)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  `;
}

/**
 * Konversi otomatis seluruh sel HTML yang berisi nominal Rupiah ("Rp 1.000.000", "-Rp 50.000", "+Rp 10.000")
 * menjadi angka murni (Number) dan ekspor sebagai file Excel asli (.xlsx) atau fallback HTML numerik
 * agar saat dibuka di Microsoft Excel tidak muncul peringatan "Some features might be lost if you save it as Web Page"
 * dan rumus =SUM(...) langsung menghitung angka dengan benar (bukan ="0").
 */
function parseNominalCellToNumber(rawText) {
  const txt = String(rawText || '').replace(/\u00a0/g, ' ').trim();
  if (!txt) return null;
  if (txt === '-' || txt === 'Rp 0' || txt === 'Rp0') return 0;

  // Abaikan teks yang bukan murni nominal uang (misal kode rekening 5.1.02.04.001.00003, NIP, tanggal, atau kalimat panjang)
  if (/^\d+\.\d+\.\d+/.test(txt)) return null;

  // Format: "Rp 1.250.000" atau "-Rp 48.700.000" atau "+Rp 500.000" atau "Rp 1.250.000 (12x)"
  const matchRp = txt.match(/^([+-])?\s*Rp\.?\s*([0-9.]+)(?:\s*\(\d+\s*(?:x|Kali|Dok|Dokumen|Perjalanan)\))?$/i);
  if (matchRp) {
    const sign = matchRp[1] === '-' ? -1 : 1;
    const digits = matchRp[2].replace(/\./g, '');
    const num = Number(digits);
    return Number.isFinite(num) ? sign * num : null;
  }

  return null;
}

function normalizeHtmlForNumericExcel(htmlString) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(`<div>${htmlString}</div>`, 'text/html');
  const root = doc.body.firstElementChild || doc.body;

  root.querySelectorAll('td, th').forEach(cell => {
    if (cell.getAttribute('data-cell-type') === 'str') {
      cell.setAttribute('style', `${cell.getAttribute('style') || ''};mso-number-format:'\\@';`);
      return;
    }
    if (cell.hasAttribute('data-num-val')) {
      const n = Number(cell.getAttribute('data-num-val') || 0);
      cell.textContent = String(n);
      cell.setAttribute('style', `${cell.getAttribute('style') || ''};mso-number-format:'#,##0';`);
      return;
    }
    const parsed = parseNominalCellToNumber(cell.textContent);
    if (parsed !== null) {
      cell.textContent = String(parsed);
      cell.setAttribute('data-cell-type', 'num');
      cell.setAttribute('data-num-val', String(parsed));
      cell.setAttribute('style', `${cell.getAttribute('style') || ''};mso-number-format:'#,##0';`);
    }
  });

  return { root, html: root.innerHTML };
}

function downloadHtmlTablesAsTrueExcel(htmlString, fileBaseName) {
  const { root, html } = normalizeHtmlForNumericExcel(htmlString);

  if (typeof window.XLSX !== 'undefined') {
    try {
      const wb = window.XLSX.utils.book_new();
      const tables = Array.from(root.querySelectorAll('table'));

      if (tables.length > 0) {
        const aoa = [];
        // Tambahkan baris judul dokumen di atas tabel jika ada
        const headerDivs = Array.from(root.querySelectorAll('div')).filter(d => d.children.length === 0 && d.textContent.trim().length > 0 && !d.closest('table'));
        headerDivs.slice(0, 6).forEach(d => {
          aoa.push([d.textContent.trim()]);
        });
        if (aoa.length > 0) aoa.push([]);

        const ws = window.XLSX.utils.aoa_to_sheet(aoa);
        let currentRow = aoa.length;

        tables.forEach((tbl, tIdx) => {
          // Abaikan tabel kop surat yang hanya berisi logo
          if (tbl.querySelector('img') && tbl.rows.length <= 2) return;

          // Cek apakah ada subjudul sebelum tabel
          const prevEl = tbl.previousElementSibling;
          if (prevEl && prevEl.textContent && prevEl.textContent.trim()) {
            window.XLSX.utils.sheet_add_aoa(ws, [[prevEl.textContent.trim()]], { origin: { r: currentRow, c: 0 } });
            currentRow += 1;
          }

          window.XLSX.utils.sheet_add_dom(ws, tbl, { origin: { r: currentRow, c: 0 }, raw: true });

          const range = window.XLSX.utils.decode_range(ws['!ref'] || 'A1:A1');
          currentRow = range.e.r + 2;
        });

        // Pastikan seluruh sel angka bertipe 'n' (Number) dengan format ribuan #,##0, dan No. Rekening/NIP bertipe 's' (String)
        const fullRange = window.XLSX.utils.decode_range(ws['!ref'] || 'A1:A1');
        const colWidths = [];

        for (let R = fullRange.s.r; R <= fullRange.e.r; ++R) {
          for (let C = fullRange.s.c; C <= fullRange.e.c; ++C) {
            const addr = window.XLSX.utils.encode_cell({ r: R, c: C });
            const cell = ws[addr];
            if (!cell) continue;
            const rawVal = String(cell.v ?? '').trim();

            // Jaga NIP & Nomor Rekening (angka panjang >= 10 digit atau diawali 0) tetap sebagai teks agar digit 0 di depan tidak hilang
            if (/^0\d{5,}$/.test(rawVal) || /^\d{15,20}$/.test(rawVal) || /^NIP\.?\s*\d+/i.test(rawVal)) {
              cell.t = 's';
              cell.v = rawVal;
              cell.z = '@';
            } else {
              const parsedNom = parseNominalCellToNumber(rawVal);
              if (parsedNom !== null) {
                cell.t = 'n';
                cell.v = parsedNom;
                cell.z = '#,##0';
              } else if (/^-?\d+(\.\d+)?$/.test(rawVal) && rawVal.length < 13) {
                const numVal = Number(rawVal);
                if (Number.isFinite(numVal)) {
                  cell.t = 'n';
                  cell.v = numVal;
                  if (Math.abs(numVal) >= 1000) {
                    cell.z = '#,##0';
                  }
                }
              }
            }

            const len = String(cell.v ?? '').length;
            colWidths[C] = Math.min(48, Math.max(colWidths[C] || 10, len + 3));
          }
        }
        ws['!cols'] = colWidths.map(w => ({ wch: w || 12 }));

        window.XLSX.utils.book_append_sheet(wb, ws, 'Laporan SPPD');
        window.XLSX.writeFile(wb, `${fileBaseName}.xlsx`);
        return;
      }
    } catch (err) {
      console.warn('Fallback ke HTML Excel numerik:', err);
    }
  }

  // Fallback jika library XLSX sedang offline: gunakan angka murni tanpa teks "Rp"
  const fullDoc = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:x="urn:schemas-microsoft-com:office:excel"
          xmlns="http://www.w3.org/TR/REC-html40">
    <head><meta charset="UTF-8"><title>${fileBaseName}</title></head>
    <body>${html}</body>
    </html>
  `;
  const blob = new Blob(['\ufeff', fullDoc], { type: 'application/vnd.ms-excel;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${fileBaseName}.xls`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function exportRekapExcel() {
  const items = getTargetItemsForDoc();
  if (items.length === 0) return twAlert('Data Kosong', 'Tidak ada data untuk di-export ke Excel.', 'warning');

  const indexedItems = items.map((item, idx) => {
    const origIdx = stateSppd.findIndex(s => String(s.id) === String(item.id));
    return { item, origIdx: origIdx >= 0 ? origIdx : idx };
  });
  indexedItems.sort((a, b) => {
    const tA = parseDateForSort(a.item.tgl_spt || a.item.tgl_spd || a.item.tgl_berangkat);
    const tB = parseDateForSort(b.item.tgl_spt || b.item.tgl_spd || b.item.tgl_berangkat);
    if (tA !== tB) return tA - tB;
    const tsA = parseItemCreatedTimestamp(a.item, a.origIdx);
    const tsB = parseItemCreatedTimestamp(b.item, b.origIdx);
    if (tsA !== tsB) return tsA - tsB;
    return a.origIdx - b.origIdx;
  });
  const sortedItems = indexedItems.map(x => x.item);

  const filterJenis = document.getElementById('filterJenis').value;
  const label = filterJenis === 'ALL' ? 'SEMUA_JENIS' : filterJenis.replace(/\s+/g, '_');
  const fileBase = `Rekap_SPPD_${label}_${new Date().toISOString().slice(0, 10)}`;

  if (typeof window.XLSX !== 'undefined') {
    const judulRekap = filterJenis === 'Dalam Daerah'
      ? 'REKAPITULASI BELANJA PERJALANAN DINAS DALAM DAERAH (5.1.02.04.001.00003)'
      : (filterJenis === 'E-Tol'
        ? 'REKAPITULASI BELANJA JASA JALAN / TOL (5.1.02.02.01.0054)'
        : 'REKAPITULASI BELANJA PERJALANAN DINAS BIASA / LUAR DAERAH (5.1.02.04.001.00001)');

    const aoa = [
      [judulRekap],
      ['KEGIATAN ADMINISTRASI UMUM PERANGKAT DAERAH (1.02.01.2.06)'],
      ['SUB KEGIATAN PENYELENGGARAAN RAPAT KOORDINASI DAN KONSULTASI SKPD (1.02.01.2.06.0009)'],
      ['TAHUN ANGGARAN 2026'],
      [],
      [
        'NO. SPT', 'TANGGAL SPT', 'NO. SPD', 'TANGGAL SPD', 'NAMA',
        'PERIHAL PERJALANAN DINAS', 'TUJUAN', 'KOTA/KABUPATEN', 'NO. REKENING',
        'TANGGAL PERJALANAN', 'TANGGAL KEMBALI',
        'TRANSPORTASI', 'BBM', 'UANG HARIAN', 'AKOMODASI', 'TOTAL'
      ]
    ];

    let totTrans = 0, totBbm = 0, totHar = 0, totAko = 0, totAll = 0;

    sortedItems.forEach(x => {
      const trans = Number(x.biaya_transport || 0);
      const bbm = Number(x.biaya_bbm || 0);
      const har = Number(x.biaya_harian || 0);
      const ako = Number(x.biaya_akomodasi || 0);
      const tot = Number(x.total_biaya || 0);

      totTrans += trans;
      totBbm += bbm;
      totHar += har;
      totAko += ako;
      totAll += tot;

      aoa.push([
        String(x.no_spt || '-'),
        formatTanggalIndo(x.tgl_spt),
        String(x.no_spd || '-'),
        formatTanggalIndo(x.tgl_spd),
        toSentenceCase(hapusSemuaGelar(x.nama)),
        String(x.perihal || '-'),
        String(x.tujuan || '-'),
        String(x.kota_kabupaten || '-'),
        String(resolveNoRekeningPegawai(x) || '-'),
        formatTanggalIndo(x.tgl_berangkat),
        formatTanggalIndo(x.tgl_kembali),
        trans,
        bbm,
        har,
        ako,
        tot
      ]);
    });

    const firstDataRowExcel = 7; // Baris ke-7 (1-based)
    const lastDataRowExcel = 6 + sortedItems.length;

    aoa.push([
      'JUMLAH TOTAL', '', '', '', '', '', '', '', '', '', '',
      totTrans, totBbm, totHar, totAko, totAll
    ]);

    const ws = window.XLSX.utils.aoa_to_sheet(aoa);

    // Pasang rumus =SUM(...) asli pada baris JUMLAH TOTAL dan format angka ribuan #,##0 pada seluruh kolom biaya (Kolom L s/d P = indeks 11 s/d 15)
    for (let r = 6; r <= 6 + sortedItems.length; r++) {
      // Pastikan kolom No. Rekening (indeks 8) selalu disimpan sebagai String (Teks) agar angka 0 di depan tidak terhapus
      const rekAddr = window.XLSX.utils.encode_cell({ r, c: 8 });
      if (ws[rekAddr]) {
        ws[rekAddr].t = 's';
        ws[rekAddr].z = '@';
      }
      for (let c = 11; c <= 15; c++) {
        const addr = window.XLSX.utils.encode_cell({ r, c });
        if (ws[addr]) {
          ws[addr].t = 'n';
          ws[addr].v = Number(ws[addr].v || 0);
          ws[addr].z = '#,##0';
        }
      }
    }

    // Pasang formula =SUM(...) pada baris JUMLAH TOTAL jika ada data
    if (sortedItems.length > 0) {
      const totalRowIdx = 6 + sortedItems.length;
      const colLetters = ['L', 'M', 'N', 'O', 'P'];
      const colTotals = [totTrans, totBbm, totHar, totAko, totAll];
      colLetters.forEach((colLet, idx) => {
        const c = 11 + idx;
        const addr = window.XLSX.utils.encode_cell({ r: totalRowIdx, c });
        ws[addr] = {
          t: 'n',
          v: colTotals[idx],
          f: `SUM(${colLet}${firstDataRowExcel}:${colLet}${lastDataRowExcel})`,
          z: '#,##0'
        };
      });
    }

    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 15 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 15 } },
      { s: { r: 2, c: 0 }, e: { r: 2, c: 15 } },
      { s: { r: 3, c: 0 }, e: { r: 3, c: 15 } },
      { s: { r: 6 + sortedItems.length, c: 0 }, e: { r: 6 + sortedItems.length, c: 10 } }
    ];

    ws['!cols'] = [
      { wch: 24 }, { wch: 15 }, { wch: 22 }, { wch: 15 }, { wch: 24 },
      { wch: 42 }, { wch: 28 }, { wch: 20 }, { wch: 18 },
      { wch: 15 }, { wch: 15 },
      { wch: 15 }, { wch: 14 }, { wch: 15 }, { wch: 15 }, { wch: 16 }
    ];

    const wb = window.XLSX.utils.book_new();
    window.XLSX.utils.book_append_sheet(wb, ws, 'Rekap SPPD');
    window.XLSX.writeFile(wb, `${fileBase}.xlsx`);
    return;
  }

  downloadHtmlTablesAsTrueExcel(buildRekapHtmlTable(items, label, true), fileBase);
}

function cetakRekapSppd() {
  const items = getTargetItemsForDoc();
  if (items.length === 0) return twAlert('Data Kosong', 'Tidak ada data untuk dicetak.', 'warning');
  const filterJenis = document.getElementById('filterJenis').value;
  const label = filterJenis === 'ALL' ? 'SEMUA JENIS' : filterJenis;
  const printArea = document.getElementById('printArea');
  printArea.className = 'print-rekap-mode';
  printArea.innerHTML = buildRekapHtmlTable(items, label);
  triggerPrint();
}

function getNamaHariIndo(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '-';
  return ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'][d.getDay()];
}

function getLogoTangselUrl() {
  return `${window.location.origin}/assets/images/brand/logo_tangsel.jpg`;
}

function getUkuranKertasSpj() {
  const el = document.getElementById('selectUkuranKertasSpj');
  return el ? el.value : 'F4';
}

function buildKopSuratDinkesHtml() {
  const logoUrl = getLogoTangselUrl();
  return `
    <table style="width:100%; border-collapse:collapse; border-bottom:3.5px double #000; margin-bottom:12px; font-family:'Times New Roman', Times, serif;">
      <tr>
        <td style="width:85px; vertical-align:middle; text-align:center; padding-bottom:6px;">
          <img src="${logoUrl}" width="72" height="72" style="width:72px; height:72px; object-fit:contain;" alt="Logo Tangsel">
        </td>
        <td style="text-align:center; vertical-align:middle; padding-bottom:6px; line-height:1.2;">
          <div style="font-size:14pt; font-weight:bold; letter-spacing:0.3px;">PEMERINTAH KOTA TANGERANG SELATAN</div>
          <div style="font-size:18pt; font-weight:bold; letter-spacing:1px;">DINAS KESEHATAN</div>
          <div style="font-size:10pt;">Jalan Cendekia, Ciater, Serpong, Kota Tangerang Selatan-Banten</div>
          <div style="font-size:10pt;">Telepon  (021) 29307897 Faksimili  (021) 29307989</div>
          <div style="font-size:9.5pt;">Laman <span style="text-decoration:underline; color:#0000EE;">dinkes.tangerangselatankota.go.id</span> , pos-el <span style="text-decoration:underline; color:#0000EE;">dinkes@tangerangselatankota.go.id</span></div>
        </td>
        <td style="width:40px;"></td>
      </tr>
    </table>
  `;
}

function buildHtmlSuratTugas2026(items) {
  const first = items[0];
  const cfg = getKasposConfigValues();
  const tglBrgkt = formatTanggalIndo(first.tgl_berangkat);
  const tglKmbl = formatTanggalIndo(first.tgl_kembali);
  const hariStr = first.tgl_berangkat === first.tgl_kembali
    ? getNamaHariIndo(first.tgl_berangkat)
    : `${getNamaHariIndo(first.tgl_berangkat)} s/d ${getNamaHariIndo(first.tgl_kembali)}`;
  const tanggalStr = first.tgl_berangkat === first.tgl_kembali
    ? tglBrgkt
    : `${tglBrgkt} s/d ${tglKmbl}`;

  const rowsPegawai = items.map((item, idx) => `
    <tr>
      <td style="vertical-align:top; width:82px; padding:1px 0;">${idx === 0 ? 'Kepada' : ''}</td>
      <td style="vertical-align:top; width:14px; padding:1px 0;">${idx === 0 ? ':' : ''}</td>
      <td style="vertical-align:top; width:22px; padding:1px 0;">${items.length > 1 ? (idx + 1) + '.' : ''}</td>
      <td style="vertical-align:top; width:95px; padding:1px 0;">Nama</td>
      <td style="vertical-align:top; width:14px; padding:1px 0;">:</td>
      <td style="vertical-align:top; padding:1px 0; font-weight:bold;">${escapeHtml(item.nama || '-')}</td>
    </tr>
    <tr>
      <td></td><td></td><td></td>
      <td style="vertical-align:top; padding:1px 0;">Pangkat/Gol</td>
      <td style="vertical-align:top; padding:1px 0;">:</td>
      <td style="vertical-align:top; padding:1px 0;">${escapeHtml(item.golongan || '-')}</td>
    </tr>
    <tr>
      <td></td><td></td><td></td>
      <td style="vertical-align:top; padding:1px 0;">NIP</td>
      <td style="vertical-align:top; padding:1px 0;">:</td>
      <td style="vertical-align:top; padding:1px 0;">${escapeHtml(item.nip || '-')}</td>
    </tr>
    <tr>
      <td></td><td></td><td></td>
      <td style="vertical-align:top; padding:1px 0 8px 0;">Jabatan</td>
      <td style="vertical-align:top; padding:1px 0 8px 0;">:</td>
      <td style="vertical-align:top; padding:1px 0 8px 0;">${escapeHtml(item.jabatan || '-')}</td>
    </tr>
  `).join('');

  return `
    <div class="spj-page-sheet" style="font-family:Arial, 'Times New Roman', sans-serif; font-size:11pt; line-height:1.35; color:#000; padding:10px 18px; page-break-after:always;">
      ${buildKopSuratDinkesHtml()}
      <div style="text-align:center; margin-bottom:12px; line-height:1.25;">
        <div style="font-weight:bold; font-size:12pt; text-decoration:underline;">SURAT PERINTAH TUGAS</div>
        <div style="font-size:11pt;">NOMOR  ${escapeHtml(first.no_spt || '000.1.2.3 /        /SEKRET TAHUN 2026')}</div>
      </div>

      <table style="width:100%; border-collapse:collapse; margin-bottom:10px; font-size:11pt; line-height:1.35;">
        <tr>
          <td style="vertical-align:top; width:82px; padding-bottom:4px;">Dasar</td>
          <td style="vertical-align:top; width:14px; padding-bottom:4px;">:</td>
          <td style="vertical-align:top; width:22px; padding-bottom:4px;">1.</td>
          <td style="vertical-align:top; text-align:justify; padding-bottom:4px;">Peraturan Daerah Kota Tangerang Selatan Nomor 6 Tahun 2025 tentang Anggaran Pendapatan dan Belanja Daerah (APBD) Tahun Anggaran 2026 (Lembaran Daerah Kota Tangerang Selatan tahun 2025 nomor 6, Lembaran Daerah Kota Tangerang Selatan Nomor 158) Tanggal 29 Desember 2025.</td>
        </tr>
        <tr>
          <td></td><td></td>
          <td style="vertical-align:top;">2.</td>
          <td style="vertical-align:top; text-align:justify;">Peraturan Walikota Tangerang Selatan Nomor 72 Tahun 2025 tentang Penjabaran Anggaran Pendapatan Belanja Daerah (APBD) Tahun Anggaran 2026 (Berita Daerah Kota Tangerang Selatan Tahun 2025 nomor 73) Tanggal 30 Desember 2025.</td>
        </tr>
      </table>

      <div style="text-align:center; font-weight:bold; margin:10px 0;">MEMERINTAHKAN :</div>

      <table style="width:100%; border-collapse:collapse; margin-bottom:6px; font-size:11pt; line-height:1.3;">
        ${rowsPegawai}
      </table>

      <table style="width:100%; border-collapse:collapse; margin-bottom:16px; font-size:11pt; line-height:1.35;">
        <tr>
          <td style="vertical-align:top; width:82px;">Untuk</td>
          <td style="vertical-align:top; width:14px;">:</td>
          <td style="vertical-align:top; width:22px;">1.</td>
          <td style="vertical-align:top; text-align:justify;">
            ${escapeHtml(first.perihal || '-')} di ${escapeHtml(first.tujuan || '-')} (${escapeHtml(first.kota_kabupaten || '-')}) yang dilaksanakan pada:
            <table style="width:100%; border-collapse:collapse; margin-top:4px; margin-bottom:6px; font-size:11pt;">
              <tr><td style="width:85px; padding:1px 0;">hari</td><td style="width:14px; padding:1px 0;">:</td><td style="padding:1px 0;">${escapeHtml(hariStr)}</td></tr>
              <tr><td style="padding:1px 0;">tanggal</td><td style="padding:1px 0;">:</td><td style="padding:1px 0;">${escapeHtml(tanggalStr)}</td></tr>
              <tr><td style="padding:1px 0;">tempat</td><td style="padding:1px 0;">:</td><td style="padding:1px 0;">${escapeHtml(first.tujuan || '-')} (${escapeHtml(first.kota_kabupaten || '-')})</td></tr>
            </table>
          </td>
        </tr>
        <tr>
          <td></td><td></td>
          <td style="vertical-align:top; padding-top:4px;">2.</td>
          <td style="vertical-align:top; padding-top:4px;">Demikian surat tugas ini di buat untuk dapat dilaksanakan sebaik-baiknya.</td>
        </tr>
      </table>

      <table style="width:100%; border-collapse:collapse; font-size:11pt; line-height:1.3;">
        <tr>
          <td style="width:55%;"></td>
          <td style="width:45%; vertical-align:top;">
            <div>Dikeluarkan di : Tangerang Selatan</div>
            <div>Pada tanggal, ${escapeHtml(formatTanggalIndo(first.tgl_spt))}</div>
            <div style="margin-top:8px;">${escapeHtml(cfg.jabatanKadis)}</div>
            <div style="height:58px;"></div>
            <div style="font-weight:bold; text-decoration:underline;">${escapeHtml(cfg.namaKadis)}</div>
            <div>${escapeHtml(cfg.pangkatKadis)}</div>
            <div>NIP ${escapeHtml(cfg.nipKadis)}</div>
          </td>
        </tr>
      </table>
    </div>
  `;
}

function buildHtmlFormSppd2026(items) {
  const cfg = getKasposConfigValues();
  return items.map(item => {
    const durasi = hitungDurasiHari(item.tgl_berangkat, item.tgl_kembali);
    const tglBrgkt = formatTanggalIndo(item.tgl_berangkat);
    const tglKmbl = formatTanggalIndo(item.tgl_kembali);
    const tglSpd = formatTanggalIndo(item.tgl_spd);
    const tempatTujuan = `${item.tujuan || '-'} (${item.kota_kabupaten || '-'})`;

    return `
      <div class="spj-page-sheet" style="font-family:'Times New Roman', Times, serif; font-size:10.5pt; line-height:1.25; color:#000; padding:8px 14px; page-break-after:always;">
        ${buildKopSuratDinkesHtml()}
        <div style="text-align:center; margin-bottom:10px; line-height:1.2;">
          <div style="font-weight:bold; font-size:11.5pt; text-decoration:underline;">SURAT PERJALANAN DINAS (SPD)</div>
          <div style="font-size:10.5pt;">Nomor : ${escapeHtml(item.no_spd || '000.1.2.3/    /Sekret')}</div>
        </div>

        <table border="1" cellspacing="0" cellpadding="4" style="width:100%; border-collapse:collapse; border:1px solid #000; font-size:10pt; line-height:1.25;">
          <tr>
            <td style="width:28px; text-align:center; border:1px solid #000;">1.</td>
            <td style="width:42%; border:1px solid #000;">Pejabat Pembuat Komitmen</td>
            <td style="width:12px; text-align:center; border-top:1px solid #000; border-bottom:1px solid #000; border-left:1px solid #000; border-right:0;">:</td>
            <td style="border-top:1px solid #000; border-bottom:1px solid #000; border-right:1px solid #000; border-left:0;">${escapeHtml(cfg.namaKpa)}</td>
          </tr>
          <tr>
            <td style="text-align:center; vertical-align:top; border:1px solid #000;">2.</td>
            <td style="vertical-align:top; border:1px solid #000;">Nama/NIP Pegawai yang melaksanakan perjalanan dinas</td>
            <td style="text-align:center; vertical-align:top; border-top:1px solid #000; border-bottom:1px solid #000; border-left:1px solid #000; border-right:0;">:</td>
            <td style="vertical-align:top; border-top:1px solid #000; border-bottom:1px solid #000; border-right:1px solid #000; border-left:0;"><strong>${escapeHtml(item.nama || '-')}</strong><br>NIP. ${escapeHtml(item.nip || '-')}</td>
          </tr>
          <tr>
            <td style="text-align:center; vertical-align:top; border:1px solid #000;">3.</td>
            <td style="vertical-align:top; border:1px solid #000;">a. Pangkat dan Golongan<br>b. Jabatan / Instansi<br><br>c. Tingkat Biaya Perjalanan Dinas</td>
            <td style="text-align:center; vertical-align:top; border-top:1px solid #000; border-bottom:1px solid #000; border-left:1px solid #000; border-right:0;">:<br>:<br><br>:</td>
            <td style="vertical-align:top; border-top:1px solid #000; border-bottom:1px solid #000; border-right:1px solid #000; border-left:0;">${escapeHtml(item.golongan || '-')}<br>${escapeHtml(item.jabatan || '-')} Dinas Kesehatan<br>Kota Tangerang Selatan<br>-</td>
          </tr>
          <tr>
            <td style="text-align:center; vertical-align:top; border:1px solid #000;">4.</td>
            <td style="vertical-align:top; border:1px solid #000;">Maksud Perjalanan Dinas</td>
            <td style="text-align:center; vertical-align:top; border-top:1px solid #000; border-bottom:1px solid #000; border-left:1px solid #000; border-right:0;">:</td>
            <td style="vertical-align:top; border-top:1px solid #000; border-bottom:1px solid #000; border-right:1px solid #000; border-left:0;">${escapeHtml(item.perihal || '-')}</td>
          </tr>
          <tr>
            <td style="text-align:center; border:1px solid #000;">5.</td>
            <td style="border:1px solid #000;">Alat Angkutan yang dipergunakan</td>
            <td style="text-align:center; border-top:1px solid #000; border-bottom:1px solid #000; border-left:1px solid #000; border-right:0;">:</td>
            <td style="border-top:1px solid #000; border-bottom:1px solid #000; border-right:1px solid #000; border-left:0;">Mobil Dinas</td>
          </tr>
          <tr>
            <td style="text-align:center; vertical-align:top; border:1px solid #000;">6.</td>
            <td style="vertical-align:top; border:1px solid #000;">a. Tempat Berangkat<br>b. Tempat Tujuan</td>
            <td style="text-align:center; vertical-align:top; border-top:1px solid #000; border-bottom:1px solid #000; border-left:1px solid #000; border-right:0;">:<br>:</td>
            <td style="vertical-align:top; border-top:1px solid #000; border-bottom:1px solid #000; border-right:1px solid #000; border-left:0;">Kantor Dinas Kesehatan Kota Tangsel<br>${escapeHtml(tempatTujuan)}</td>
          </tr>
          <tr>
            <td style="text-align:center; vertical-align:top; border:1px solid #000;">7.</td>
            <td style="vertical-align:top; border:1px solid #000;">a. Lamanya Perjalanan Dinas<br>b. Tanggal Berangkat<br>c. Tanggal harus kembali/tiba di tempat baru*)</td>
            <td style="text-align:center; vertical-align:top; border-top:1px solid #000; border-bottom:1px solid #000; border-left:1px solid #000; border-right:0;">:<br>:<br>:</td>
            <td style="vertical-align:top; border-top:1px solid #000; border-bottom:1px solid #000; border-right:1px solid #000; border-left:0;">${durasi} (${escapeHtml(terbilangSingle(durasi).trim() || 'Satu')}) Hari<br>${escapeHtml(tglBrgkt)}<br>${escapeHtml(tglKmbl)}</td>
          </tr>
          <tr>
            <td style="text-align:center; border:1px solid #000;">8.</td>
            <td style="border:1px solid #000;">Pengikut : Nama</td>
            <td style="text-align:center; border-top:1px solid #000; border-bottom:1px solid #000; border-left:1px solid #000; border-right:0;">:</td>
            <td style="border-top:1px solid #000; border-bottom:1px solid #000; border-right:1px solid #000; border-left:0;">-</td>
          </tr>
          <tr>
            <td style="text-align:center; vertical-align:top; border:1px solid #000;">9.</td>
            <td style="vertical-align:top; border:1px solid #000;">Pembebanan Anggaran<br>a. Instansi<br>b. Akun</td>
            <td style="text-align:center; vertical-align:top; border-top:1px solid #000; border-bottom:1px solid #000; border-left:1px solid #000; border-right:0;"><br>:<br>:</td>
            <td style="vertical-align:top; border-top:1px solid #000; border-bottom:1px solid #000; border-right:1px solid #000; border-left:0;"><br>Dinas Kesehatan Kota Tangerang Selatan<br>Administrasi Umum Perangkat Daerah</td>
          </tr>
          <tr>
            <td style="text-align:center; border:1px solid #000;">10.</td>
            <td style="border:1px solid #000;">Keterangan Lain-lain</td>
            <td style="text-align:center; border-top:1px solid #000; border-bottom:1px solid #000; border-left:1px solid #000; border-right:0;">:</td>
            <td style="border-top:1px solid #000; border-bottom:1px solid #000; border-right:1px solid #000; border-left:0;">-</td>
          </tr>
        </table>

        <table style="width:100%; border-collapse:collapse; margin-top:12px; font-size:10pt;">
          <tr>
            <td style="width:55%;"></td>
            <td style="width:45%;">
              <div>Dikeluarkan di : Tangerang Selatan</div>
              <div>Tanggal : ${escapeHtml(tglSpd)}</div>
              <div style="margin-top:6px;">Pejabat Pembuat Komitmen</div>
              <div style="height:50px;"></div>
              <div style="font-weight:bold; text-decoration:underline;">${escapeHtml(cfg.namaKpa)}</div>
              <div>NIP. ${escapeHtml(cfg.nipKpa)}</div>
            </td>
          </tr>
        </table>

        <div style="page-break-before:always; margin-top:14px;"></div>
        <table border="1" cellspacing="0" cellpadding="6" style="width:100%; border-collapse:collapse; border:1px solid #000; font-size:9.5pt; line-height:1.25;">
          <tr>
            <td style="width:50%; vertical-align:top; border:1px solid #000;"></td>
            <td style="width:50%; vertical-align:top; border:1px solid #000;">
              I. Berangkat dari : Kantor Dinas Kesehatan Tangsel<br>
              &nbsp;&nbsp;&nbsp;(Tempat Kedudukan)<br>
              &nbsp;&nbsp;&nbsp;Ke : ${escapeHtml(tempatTujuan)}<br>
              &nbsp;&nbsp;&nbsp;Pada Tanggal : ${escapeHtml(tglBrgkt)}<br><br>
              &nbsp;&nbsp;&nbsp;Kuasa Pengguna Anggaran<br><br><br><br>
              &nbsp;&nbsp;&nbsp;<strong>${escapeHtml(cfg.namaKpa)}</strong><br>
              &nbsp;&nbsp;&nbsp;NIP. ${escapeHtml(cfg.nipKpa)}
            </td>
          </tr>
          <tr>
            <td style="vertical-align:top; border:1px solid #000;">
              II. Tiba di : ${escapeHtml(tempatTujuan)}<br>
              &nbsp;&nbsp;&nbsp;&nbsp;Pada Tanggal : ${escapeHtml(tglBrgkt)}<br>
              &nbsp;&nbsp;&nbsp;&nbsp;KEPALA<br><br><br><br>
              &nbsp;&nbsp;&nbsp;&nbsp;..........................................<br>
              &nbsp;&nbsp;&nbsp;&nbsp;NIP.
            </td>
            <td style="vertical-align:top; border:1px solid #000;">
              Berangkat dari : ${escapeHtml(tempatTujuan)}<br>
              Ke : Kantor Dinas Kesehatan Tangsel<br>
              Pada Tanggal : ${escapeHtml(tglKmbl)}<br>
              KEPALA<br><br><br><br>
              ..........................................<br>
              NIP.
            </td>
          </tr>
          <tr>
            <td style="vertical-align:top; border:1px solid #000;">
              III. Tiba di :<br>
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Pada Tanggal :<br>
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;KEPALA<br><br><br>
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;..........................................<br>
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;NIP.
            </td>
            <td style="vertical-align:top; border:1px solid #000;">
              Berangkat dari :<br>
              Pada Tanggal :<br>
              Ke :<br>
              KEPALA<br><br>
              ...........................................<br>
              NIP.
            </td>
          </tr>
          <tr>
            <td style="vertical-align:top; border:1px solid #000;">
              IV. Tiba di :<br>
              &nbsp;&nbsp;&nbsp;&nbsp;Pada Tanggal :<br>
              &nbsp;&nbsp;&nbsp;&nbsp;KEPALA<br><br><br>
              &nbsp;&nbsp;&nbsp;&nbsp;..........................................<br>
              &nbsp;&nbsp;&nbsp;&nbsp;NIP.
            </td>
            <td style="vertical-align:top; border:1px solid #000;">
              Berangkat dari :<br>
              Pada Tanggal :<br>
              Ke :<br>
              KEPALA<br><br>
              ...........................................<br>
              NIP.
            </td>
          </tr>
          <tr>
            <td style="vertical-align:top; border:1px solid #000;">
              V. Tiba di : Dinas Kesehatan Kota Tangsel<br>
              &nbsp;&nbsp;&nbsp;&nbsp;Pada Tanggal : ${escapeHtml(tglKmbl)}<br><br>
              &nbsp;&nbsp;&nbsp;&nbsp;Pejabat Pembuat Komitmen<br><br><br><br>
              &nbsp;&nbsp;&nbsp;&nbsp;<strong>${escapeHtml(cfg.namaKpa)}</strong><br>
              &nbsp;&nbsp;&nbsp;&nbsp;NIP. ${escapeHtml(cfg.nipKpa)}
            </td>
            <td style="vertical-align:top; text-align:justify; border:1px solid #000;">
              Telah diperiksa dengan keterangan bahwa perjalanan tersebut di atas perintahnya dan semata-mata untuk kepentingan jabatan dalam waktu yang sesingkat-singkatnya.<br><br>
              Pejabat Pembuat Komitmen<br><br><br><br>
              <strong>${escapeHtml(cfg.namaKpa)}</strong><br>
              NIP. ${escapeHtml(cfg.nipKpa)}
            </td>
          </tr>
          <tr>
            <td colspan="2" style="border:1px solid #000;">VI. Catatan lain-lain</td>
          </tr>
          <tr>
            <td colspan="2" style="text-align:justify; border:1px solid #000;">
              <strong>PERHATIAN :</strong><br>
              PPK yang menerbitkan SPD, pegawai yang melakukan perjalanan dinas, para pejabat yang mengesahkan tanggal berangkat/tiba, serta bendahara pengeluaran bertanggung jawab berdasarkan peraturan-peraturan Keuangan Negara apabila negara menderita rugi akibat kesalahan, kelalaian, dan kealpaannya.
            </td>
          </tr>
        </table>
      </div>
    `;
  }).join('');
}

function buildHtmlLpt2026(items) {
  return items.map(item => `
    <div class="spj-page-sheet" style="font-family:'Times New Roman', Times, serif; font-size:12pt; line-height:1.45; color:#000; padding:12px 22px; page-break-after:always;">
      ${buildKopSuratDinkesHtml()}
      <div style="text-align:center; font-weight:bold; font-size:12.5pt; text-decoration:underline; margin-bottom:14px;">
        LAPORAN PELAKSANAAN TUGAS
      </div>

      <table style="width:100%; border-collapse:collapse; margin-bottom:8px; font-size:11.5pt; line-height:1.35;">
        <tr><td style="width:105px; vertical-align:top;">Kepada Yth</td><td style="width:15px; vertical-align:top;">:</td><td>Pengguna Anggaran / Kuasa Pengguna Anggaran Dinas Kesehatan Kota Tangerang Selatan</td></tr>
        <tr><td>Dari</td><td>:</td><td>${escapeHtml(item.nama || '-')}</td></tr>
        <tr><td>Tanggal</td><td>:</td><td>${escapeHtml(formatTanggalIndo(item.tgl_kembali))}</td></tr>
        <tr><td>Sifat</td><td>:</td><td>Biasa</td></tr>
        <tr><td>Lampiran</td><td>:</td><td>-</td></tr>
        <tr><td style="vertical-align:top;">Perihal</td><td style="vertical-align:top;">:</td><td>${escapeHtml(item.perihal || '-')}</td></tr>
      </table>

      <div style="border-bottom:2.5px solid #000; margin-bottom:14px;"></div>

      <p style="text-align:justify; margin-bottom:10px;">
        Dipermaklumkan dengan hormat, menindaklanjuti surat tugas Nomor ${escapeHtml(item.no_spt || '-')} untuk ${escapeHtml(item.perihal || '-')} di ${escapeHtml(item.tujuan || '-')} (${escapeHtml(item.kota_kabupaten || '-')}). Dengan ini disampaikan laporan hasil pelaksanaan kegiatan sebagai berikut:
      </p>

      <ol style="margin-left:22px; margin-bottom:16px; line-height:1.5;">
        <li>Pelaksanaan kegiatan ${escapeHtml(item.perihal || '-')} bertempat di ${escapeHtml(item.tujuan || '-')} (${escapeHtml(item.kota_kabupaten || '-')}) pada tanggal ${escapeHtml(formatTanggalIndo(item.tgl_berangkat))} s/d ${escapeHtml(formatTanggalIndo(item.tgl_kembali))}.</li>
        <li>Hasil pelaksanaan tugas telah dikoordinasikan dan didokumentasikan sesuai ketentuan yang berlaku.</li>
      </ol>

      <p style="text-align:justify; margin-bottom:24px;">
        Demikian laporan ini kami sampaikan, atas perhatian Bapak/Ibu kami haturkan terima kasih.
      </p>

      <table style="width:100%; border-collapse:collapse; font-size:11.5pt;">
        <tr>
          <td style="width:55%;"></td>
          <td style="width:45%; text-align:center;">
            <div>Pelapor :</div>
            <div style="height:60px;"></div>
            <div style="font-weight:bold;">${escapeHtml(item.nama || '-')}</div>
            <div>NIP. ${escapeHtml(item.nip || '-')}</div>
          </td>
        </tr>
      </table>
    </div>
  `).join('');
}

function getKasposConfigValues() {
  return {
    nomorSurat: document.getElementById('kasposNomorSurat')?.value || '',
    noDpa: document.getElementById('kasposNoDpa')?.value || '',
    namaRekSumber: document.getElementById('kasposNamaRekSumber')?.value || 'Bendahara Pengeluaran Pembantu Dinas Kesehatan Kota Tangerang Selatan',
    noRekSumber: document.getElementById('kasposNoRekSumber')?.value || '0132046328001',
    namaKadis: document.getElementById('kasposNamaKadis')?.value || 'dr. Allin Hendalin Mahdaniar, MKM',
    pangkatKadis: document.getElementById('kasposPangkatKadis')?.value || 'Pembina Tk.I / IV b',
    jabatanKadis: document.getElementById('kasposJabatanKadis')?.value || 'Kepala Dinas,',
    nipKadis: document.getElementById('kasposNipKadis')?.value || '19761015 200701 2 007',
    namaKpa: document.getElementById('kasposNamaKpa')?.value || 'Indra Gunawan, S.K.M, M.Si',
    nipKpa: document.getElementById('kasposNipKpa')?.value || '19771020 200112 1 005',
    ktpKpa: document.getElementById('kasposKtpKpa')?.value || '3674042005840006',
    namaBpp: document.getElementById('kasposNamaBpp')?.value || 'Perdania, SKM',
    nipBpp: document.getElementById('kasposNipBpp')?.value || '19860929 201001 2 005',
    ktpBpp: document.getElementById('kasposKtpBpp')?.value || '3674046909860002',
    namaPptk: document.getElementById('kasposNamaPptk')?.value || 'Ikhsan Permana, SKM',
    nipPptk: document.getElementById('kasposNipPptk')?.value || '19780108 199803 1 002',
  };
}

function openKasposConfigModal(nextAction = 'review') {
  const items = getTargetItemsForDoc();
  if (items.length === 0) {
    twAlert('Data Kosong', 'Centang atau filter minimal 1 data pegawai pada tabel SPPD terlebih dahulu.', 'warning');
    return;
  }
  const elAction = document.getElementById('kasposNextAction');
  if (elAction) elAction.value = nextAction;

  const selectFmt = document.getElementById('selectFormatSpj2026');
  const fmt = selectFmt ? selectFmt.value : 'SURAT_TUGAS';
  const fmtNames = {
    SURAT_TUGAS: 'Draft Surat Perintah Tugas (SPT 2026)',
    FORM_SPPD: 'Draft Form SPPD / SPD 2026',
    LPT: 'Laporan Pelaksanaan Tugas (LPT 2026)',
    KASPOS: 'Kwitansi Kas Pos (KASPOS 2026 Dalam & Luar Daerah)',
  };

  const titleEl = document.getElementById('kasposModalTitle');
  if (titleEl) {
    titleEl.textContent = `${fmtNames[fmt] || 'Konfigurasi Penandatangan SPJ 2026'} (${items.length} Penerima)`;
  }

  const btnSubmit = document.getElementById('btnSubmitKasposModal');
  if (btnSubmit) {
    const labels = {
      review: '👁️ Simpan & Tampilkan Review',
      doc: '📘 Simpan & Download .DOC',
      xls: '📗 Simpan & Download .XLS',
      pdf: '🖨️ Simpan & Cetak .PDF',
    };
    btnSubmit.textContent = labels[nextAction] || '🖨️ Tampilkan & Cetak';
  }

  const modal = document.getElementById('modalKasposConfig');
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }
}

function closeKasposConfigModal() {
  const modal = document.getElementById('modalKasposConfig');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

function confirmKasposConfigModal(e) {
  e.preventDefault();
  const nextAction = document.getElementById('kasposNextAction')?.value || 'review';
  closeKasposConfigModal();
  renderPreviewFormatSpj2026(true);
  if (nextAction === 'doc' || nextAction === 'xls' || nextAction === 'pdf') {
    executeUnduhFormatSpj2026(nextAction);
  }
}

function onSelectFormatSpj2026Change() {
  openKasposConfigModal('review');
}

function onClickReviewFormatSpj2026() {
  openKasposConfigModal('review');
}

function buildHtmlKaspos2026(items) {
  const logoUrl = getLogoTangselUrl();
  const cfg = getKasposConfigValues();
  return items.map(item => {
    const durasi = hitungDurasiHari(item.tgl_berangkat, item.tgl_kembali);
    const kodring = item.jenis_perjalanan === 'Luar Daerah' ? '5.1.02.04.01.0001' : '5.1.02.04.01.0003';
    const total = Number(item.total_biaya || 0);
    const nomorKaspos = item.no_spd || cfg.nomorSurat || '';
    const uraianBayar = `Belanja Perjalanan Dinas ${item.jenis_perjalanan || 'Dalam Daerah'} dalam rangka ${item.perihal || '-'} di ${item.tujuan || '-'} (${item.kota_kabupaten || '-'}) pada tanggal ${formatTanggalIndo(item.tgl_berangkat)}${item.tgl_kembali && item.tgl_kembali !== item.tgl_berangkat ? ' s/d ' + formatTanggalIndo(item.tgl_kembali) : ''} (${durasi} hari) sesuai SPT No. ${item.no_spt || '-'} dan SPD No. ${item.no_spd || '-'}.`;

    return `
      <div class="spj-kaspos-sheet" style="font-family:Calibri, Arial, sans-serif; font-size:11pt; color:#000; padding:6px; margin-bottom:18px; page-break-inside:avoid;">
        <table cellspacing="0" cellpadding="0" style="width:100%; border-collapse:collapse; border:2px solid #000; font-family:Calibri, Arial, sans-serif; font-size:11pt;">
          <!-- R1 - R3: Logo kiri & Tanggal/Nomor/No. Rekening kanan -->
          <tr style="height:16.5pt;">
            <td colspan="7" rowspan="3" style="padding:6px 10px; vertical-align:middle;">
              <img src="${logoUrl}" width="64" height="64" style="width:64px; height:64px; object-fit:contain;" alt="Logo Tangsel">
            </td>
            <td style="width:95px; font-size:11pt; vertical-align:bottom;">Tanggal</td>
            <td style="width:12px; font-size:11pt; vertical-align:bottom;">:</td>
            <td colspan="3" style="border-bottom:1px dotted #000; font-size:11pt; vertical-align:bottom; padding-left:4px;">${escapeHtml(formatTanggalIndo(item.tgl_kembali))}</td>
          </tr>
          <tr style="height:15pt;">
            <td style="font-size:11pt; vertical-align:bottom;">Nomor</td>
            <td style="font-size:11pt; vertical-align:bottom;">:</td>
            <td colspan="3" style="border-bottom:1px dotted #000; font-size:11pt; vertical-align:bottom; padding-left:4px;">${escapeHtml(nomorKaspos)}</td>
          </tr>
          <tr style="height:15pt;">
            <td style="font-size:11pt; vertical-align:bottom;">No. Rekening</td>
            <td style="font-size:11pt; vertical-align:bottom;">:</td>
            <td colspan="3" style="border-bottom:1px dotted #000; font-size:11pt; vertical-align:bottom; padding-left:4px;">${kodring}</td>
          </tr>

          <!-- R4: KOTA TANGERANG SELATAN -->
          <tr style="height:21pt;">
            <td colspan="6" style="font-family:'Bodoni MT Black', 'Arial Black', Georgia, serif; font-size:15pt; font-weight:900; text-align:left; padding-left:10px; letter-spacing:0.3px;">
              KOTA TANGERANG SELATAN
            </td>
            <td colspan="6"></td>
          </tr>

          <!-- R5: KAS POS -->
          <tr style="height:18pt;">
            <td colspan="12" style="font-family:'Bodoni MT Black', 'Arial Black', Georgia, serif; font-size:14pt; font-weight:900; text-align:center; letter-spacing:0.8px;">
              KAS POS
            </td>
          </tr>

          <!-- R6: Kwitansi (tanda pembayaran) -->
          <tr style="height:18pt;">
            <td colspan="12" style="font-family:'Bodoni MT Black', 'Arial Black', Georgia, serif; font-size:13.5pt; font-weight:900; text-align:center;">
              Kwitansi (tanda pembayaran)
            </td>
          </tr>

          <!-- R7: Spacer -->
          <tr style="height:12pt;"><td colspan="12"></td></tr>

          <!-- R8: SUDAH TERIMA DARI -->
          <tr style="height:21pt;">
            <td style="width:18px;"></td>
            <td colspan="2" style="width:155px; font-size:11pt; vertical-align:bottom;">SUDAH TERIMA DARI</td>
            <td style="width:14px; font-size:11pt; vertical-align:bottom;">:</td>
            <td colspan="8" style="border-bottom:1px dotted #000; font-size:11pt; vertical-align:bottom; padding-left:4px; padding-right:10px;">
              ${escapeHtml(cfg.namaRekSumber)}
            </td>
          </tr>

          <!-- R9 - R10: UANG SEJUMLAH -->
          <tr style="height:24pt;">
            <td></td>
            <td colspan="2" style="font-size:11pt; vertical-align:middle;">UANG SEJUMLAH</td>
            <td style="font-size:11pt; vertical-align:middle;">:</td>
            <td colspan="8" style="border-top:2px solid #000; border-bottom:2px solid #000; border-left:2px solid #000; border-right:2px solid #000; font-size:11pt; font-weight:bold; font-style:italic; vertical-align:middle; padding:3px 8px; background:#fafafa;">
              # ${escapeHtml(terbilangRupiah(total))} #
            </td>
          </tr>

          <!-- R11 - R13: Untuk Pembayaran -->
          <tr style="height:24pt;">
            <td></td>
            <td colspan="2" style="font-size:11pt; vertical-align:top; padding-top:4px;">Untuk Pembayaran</td>
            <td style="font-size:11pt; vertical-align:top; padding-top:4px;">:</td>
            <td colspan="8" style="border-bottom:1px dotted #000; font-size:10.5pt; vertical-align:bottom; padding:4px 10px 2px 4px; line-height:1.35; text-align:justify;">
              ${escapeHtml(uraianBayar)}
            </td>
          </tr>
          <tr style="height:20pt;">
            <td colspan="4"></td>
            <td colspan="8" style="border-bottom:1px dotted #000;"></td>
          </tr>
          <tr style="height:20pt;">
            <td colspan="4"></td>
            <td colspan="8" style="border-bottom:1px dotted #000;"></td>
          </tr>

          <!-- R15: Rp. -->
          <tr style="height:28pt;">
            <td></td>
            <td style="font-size:12pt; font-weight:bold; vertical-align:middle;">Rp.</td>
            <td colspan="3" style="border-top:2px solid #000; border-bottom:2px double #000; border-left:2px solid #000; border-right:2px solid #000; font-size:12pt; font-weight:bold; vertical-align:middle; padding:2px 10px; background:#fafafa;">
              ${formatRupiah(total).replace(/^Rp\s*/i, '')}
            </td>
            <td colspan="7"></td>
          </tr>

          <!-- R16: Spacer -->
          <tr style="height:12pt;"><td colspan="12"></td></tr>

          <!-- R17 - R23: 4 Kolom Tanda Tangan Persis KASPOS 2026.xls -->
          <tr style="height:14.4pt; font-size:9.5pt; text-align:center;">
            <td colspan="3" style="width:26%; border-top:1px solid #000; border-right:1px solid #000; padding-top:3px;">Mengetahui/ Menyetujui, dibayar oleh :</td>
            <td colspan="4" style="width:26%; border-top:1px solid #000; border-right:1px solid #000; padding-top:3px;">Lunas dibayar</td>
            <td colspan="3" style="width:24%; border-top:1px solid #000; border-right:1px solid #000; padding-top:3px;">PPTK</td>
            <td colspan="2" style="width:24%; border-top:1px solid #000; padding-top:3px;">&nbsp;</td>
          </tr>
          <tr style="height:14.4pt; font-size:9.5pt; text-align:center;">
            <td colspan="3" style="border-right:1px solid #000;">Kuasa Pengguna Anggaran</td>
            <td colspan="4" style="border-right:1px solid #000;">Bendahara Pengeluaran Pembantu</td>
            <td colspan="3" style="border-right:1px solid #000;">&nbsp;</td>
            <td colspan="2">Penerima</td>
          </tr>
          <tr style="height:44pt;">
            <td colspan="3" style="border-right:1px solid #000;"></td>
            <td colspan="4" style="border-right:1px solid #000;"></td>
            <td colspan="3" style="border-right:1px solid #000;"></td>
            <td colspan="2"></td>
          </tr>
          <tr style="height:15pt; font-size:9pt; font-weight:bold; text-align:center;">
            <td colspan="3" style="border-right:1px solid #000; text-decoration:underline;">${escapeHtml(cfg.namaKpa)}</td>
            <td colspan="4" style="border-right:1px solid #000; text-decoration:underline;">${escapeHtml(cfg.namaBpp)}</td>
            <td colspan="3" style="border-right:1px solid #000; text-decoration:underline;">${escapeHtml(cfg.namaPptk)}</td>
            <td colspan="2" style="text-decoration:underline;">${escapeHtml(item.nama || '-')}</td>
          </tr>
          <tr style="height:16pt; font-size:9pt; font-weight:bold; text-align:center;">
            <td colspan="3" style="border-right:1px solid #000; padding-bottom:4px;">NIP : ${escapeHtml(cfg.nipKpa)}</td>
            <td colspan="4" style="border-right:1px solid #000; padding-bottom:4px;">NIP : ${escapeHtml(cfg.nipBpp)}</td>
            <td colspan="3" style="border-right:1px solid #000; padding-bottom:4px;">NIP : ${escapeHtml(cfg.nipPptk)}</td>
            <td colspan="2" style="padding-bottom:4px;">NIP : ${escapeHtml(item.nip || '-')}</td>
          </tr>
        </table>
      </div>
    `;
  }).join('');
}

function getSpjPageStyleCss(paperSize) {
  const isF4 = paperSize === 'F4';
  const cssSize = isF4 ? '215mm 330mm' : '210mm 297mm';
  const wordSize = isF4 ? '609.55pt 935.45pt' : '595.3pt 841.9pt';
  return `
    @page {
      size: ${cssSize};
      margin: 12mm 15mm 12mm 15mm;
    }
    @page Section1 {
      size: ${wordSize};
      margin: 12mm 15mm 12mm 15mm;
    }
    div.Section1 { page: Section1; }
    body { margin: 0; padding: 0; color: #000; }
  `;
}

function unduhFormatSpj2026(ext) {
  openKasposConfigModal(ext);
}

function executeUnduhFormatSpj2026(ext) {
  const items = getTargetItemsForDoc();
  if (items.length === 0) {
    return twAlert('Data Kosong', 'Centang atau filter minimal 1 data pegawai pada tabel SPPD terlebih dahulu.', 'warning');
  }
  const selectFmt = document.getElementById('selectFormatSpj2026');
  const fmt = selectFmt ? selectFmt.value : 'SURAT_TUGAS';
  const paper = getUkuranKertasSpj();

  let bodyHtml = '';
  let fileBase = 'DOKUMEN_SPPD_2026';

  if (fmt === 'SURAT_TUGAS') {
    bodyHtml = buildHtmlSuratTugas2026(items);
    fileBase = 'DRAFT_SURAT_TUGAS_2026';
  } else if (fmt === 'FORM_SPPD') {
    bodyHtml = buildHtmlFormSppd2026(items);
    fileBase = 'DRAFT_FORM_SPPD_2026';
  } else if (fmt === 'LPT') {
    bodyHtml = buildHtmlLpt2026(items);
    fileBase = 'LAPORAN_PELAKSANAAN_TUGAS_LPT_2026';
  } else if (fmt === 'KASPOS') {
    bodyHtml = buildHtmlKaspos2026(items);
    fileBase = 'KASPOS_2026';
  }

  const pageCss = getSpjPageStyleCss(paper);

  if (ext === 'pdf') {
    let styleEl = document.getElementById('dynamicSpjPageStyle');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'dynamicSpjPageStyle';
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = `@media print { ${pageCss} }`;
    const printArea = document.getElementById('printArea');
    printArea.className = '';
    printArea.innerHTML = `<div class="Section1">${bodyHtml}</div>`;
    triggerPrint();
    return;
  }

  const isXls = ext === 'xls';
  const now = new Date();
  const stamp = `${now.toISOString().slice(0, 10)}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`;
  if (isXls) {
    downloadHtmlTablesAsTrueExcel(bodyHtml, `${fileBase}_${paper}_${stamp}`, 'Format SPJ');
    return;
  }
  const mime = 'application/msword;charset=utf-8';
  const fullDoc = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:w="urn:schemas-microsoft-com:office:word"
          xmlns:x="urn:schemas-microsoft-com:office:excel"
          xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta charset="utf-8">
      <title>${fileBase}</title>
      <style>${pageCss}</style>
    </head>
    <body><div class="Section1">${bodyHtml}</div></body>
    </html>
  `;
  const blob = new Blob(['\ufeff', fullDoc], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${fileBase}_${paper}_${stamp}.${ext}`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
function renderPreviewFormatSpj2026(autoShow = false) {
  const wrap = document.getElementById('wrapPreviewSpj2026');
  const content = document.getElementById('contentPreviewSpj2026');
  const title = document.getElementById('titlePreviewSpj2026');
  const selectFmt = document.getElementById('selectFormatSpj2026');
  if (!wrap || !content || !selectFmt) return;

  if (autoShow) {
    wrap.classList.remove('hidden');
  }

  const items = getTargetItemsForDoc();
  if (items.length === 0) {
    content.innerHTML = `<div class="text-xs text-slate-500 text-center py-6">Belum ada data SPPD untuk ditampilkan pada review.</div>`;
    return;
  }

  // Batasi preview maksimal 3 dokumen pertama agar tetap ringan
  const previewItems = items.slice(0, 3);
  const fmt = selectFmt.value;
  let bodyHtml = '';
  let label = '';

  if (fmt === 'SURAT_TUGAS') {
    bodyHtml = buildHtmlSuratTugas2026(previewItems);
    label = 'Draft Surat Perintah Tugas (SPT 2026)';
  } else if (fmt === 'FORM_SPPD') {
    bodyHtml = buildHtmlFormSppd2026(previewItems);
    label = 'Draft Form SPPD / SPD 2026';
  } else if (fmt === 'LPT') {
    bodyHtml = buildHtmlLpt2026(previewItems);
    label = 'Contoh Laporan Pelaksanaan Tugas (LPT 2026)';
  } else if (fmt === 'KASPOS') {
    bodyHtml = buildHtmlKaspos2026(previewItems);
    label = 'Kwitansi Kas Pos (KASPOS 2026)';
  }

  if (title) {
    const infoCount = selectedIds.size > 0
      ? `${selectedIds.size} pegawai dipilih`
      : `${items.length} data hasil filter (menampilkan ${previewItems.length} contoh)`;
    title.textContent = `👁️ Review: ${label} • (${infoCount})`;
  }
  content.innerHTML = `<div class="bg-white p-4 rounded-lg border border-slate-200 shadow-xs">${bodyHtml}</div>`;
}

function togglePreviewFormatSpj2026() {
  const wrap = document.getElementById('wrapPreviewSpj2026');
  if (!wrap) return;
  if (wrap.classList.contains('hidden')) {
    renderPreviewFormatSpj2026(true);
  } else {
    wrap.classList.add('hidden');
  }
}

function toggleMasterDataSubmenu(forceOpen = null) {
  const sub = document.getElementById('submenuMasterData');
  const chev = document.getElementById('chevronMasterData');
  if (!sub) return;
  const shouldOpen = forceOpen !== null ? forceOpen : sub.classList.contains('hidden');
  if (shouldOpen) {
    sub.classList.remove('hidden');
    if (chev) chev.style.transform = 'rotate(180deg)';
  } else {
    sub.classList.add('hidden');
    if (chev) chev.style.transform = 'rotate(0deg)';
  }
}

window.renderPreviewFormatSpj2026 = renderPreviewFormatSpj2026;
window.togglePreviewFormatSpj2026 = togglePreviewFormatSpj2026;
window.toggleMasterDataSubmenu = toggleMasterDataSubmenu;
window.unduhFormatSpj2026 = unduhFormatSpj2026;
window.executeUnduhFormatSpj2026 = executeUnduhFormatSpj2026;
window.openKasposConfigModal = openKasposConfigModal;
window.closeKasposConfigModal = closeKasposConfigModal;
window.confirmKasposConfigModal = confirmKasposConfigModal;
window.onSelectFormatSpj2026Change = onSelectFormatSpj2026Change;
window.onClickReviewFormatSpj2026 = onClickReviewFormatSpj2026;

function triggerPrint() {
  const printArea = document.getElementById('printArea');
  printArea.classList.remove('hidden');
  setTimeout(() => {
    window.print();
    printArea.classList.add('hidden');
    printArea.classList.remove('print-rekap-mode');
  }, 150);
}

function terbilangSingle(n) {
  const kata = ["", "Satu", "Dua", "Tiga", "Empat", "Lima", "Enam", "Tujuh", "Delapan", "Sembilan", "Sepuluh", "Sebelas"];
  n = Math.floor(n);
  if (n < 12) return kata[n];
  if (n < 20) return terbilangSingle(n - 10) + " Belas";
  if (n < 100) return terbilangSingle(Math.floor(n / 10)) + " Puluh " + terbilangSingle(n % 10);
  if (n < 200) return "Seratus " + terbilangSingle(n - 100);
  if (n < 1000) return terbilangSingle(Math.floor(n / 100)) + " Ratus " + terbilangSingle(n % 100);
  if (n < 2000) return "Seribu " + terbilangSingle(n - 1000);
  if (n < 1000000) return terbilangSingle(Math.floor(n / 1000)) + " Ribu " + terbilangSingle(n % 1000);
  if (n < 1000000000) return terbilangSingle(Math.floor(n / 1000000)) + " Juta " + terbilangSingle(n % 1000000);
  if (n < 1000000000000) return terbilangSingle(Math.floor(n / 1000000000)) + " Miliar " + terbilangSingle(n % 1000000000);
  return "";
}

function terbilangRupiah(num) {
  if (!num || num <= 0) return "Nol Rupiah";
  return terbilangSingle(num).replace(/\s+/g, ' ').trim() + " Rupiah";
}

// Fungsi bantu menghitung selisih hari (inklusif: tanggal sama = 1 hari)
function hitungDurasiHari(tglMulai, tglSelesai) {
  if (!tglMulai || !tglSelesai) return 1;
  const d1 = new Date(tglMulai);
  const d2 = new Date(tglSelesai);
  if (isNaN(d1.getTime()) || isNaN(d2.getTime())) return 1;
  const diffDays = Math.round((d2 - d1) / (1000 * 60 * 60 * 24)) + 1;
  return diffDays > 0 ? diffDays : 1;
}

function openSppdModal(defaultJenisOrItem = null) {
  ensureTupOptionsInSelects();
  lastAlertedPegawaiKey = '';
  lastConflictAlertKey = '';
  const modal = document.getElementById('modalSppd');
  const form = document.getElementById('formSppd');
  form.reset();
  document.getElementById('inputCariPegawai').value = '';
  const today = new Date().toISOString().split('T')[0];

  const editItem = (defaultJenisOrItem && typeof defaultJenisOrItem === 'object') ? defaultJenisOrItem : null;
  const presetJenis = (typeof defaultJenisOrItem === 'string') ? defaultJenisOrItem : 'Dalam Daerah';

  populateWilayahTujuanOptions('');

  if (editItem) {
    document.getElementById('modalSppdTitle').textContent = 'Edit Data SPPD / E-Tol';
    document.getElementById('sppd_id').value = editItem.id;
    document.getElementById('no_up').value = editItem.no_up || 'UP 1';
    const jenisItem = editItem.jenis_perjalanan || 'Dalam Daerah';
    document.getElementById('jenis_perjalanan').value = jenisItem;
    document.getElementById('no_spt').value = editItem.no_spt || '';
    document.getElementById('tgl_spt').value = editItem.tgl_spt || today;
    document.getElementById('no_spd').value = editItem.no_spd || '';
    document.getElementById('tgl_spd').value = editItem.tgl_spd || today;

    const namaPolos = hapusSemuaGelar(editItem.nama);
    document.getElementById('inputCariPegawai').value = `${namaPolos} (${editItem.nip})`;
    document.getElementById('nama').value = namaPolos;
    document.getElementById('nip').value = editItem.nip || '';
    document.getElementById('jabatan').value = editItem.jabatan || '';
    document.getElementById('golongan').value = editItem.golongan || '';
    document.getElementById('no_rekening').value = resolveNoRekeningPegawai(editItem) || '';
    if (document.getElementById('bidang')) document.getElementById('bidang').value = editItem.bidang || '';
    if (document.getElementById('unit_kerja')) document.getElementById('unit_kerja').value = editItem.unit_kerja || '';
    document.getElementById('tujuan').value = editItem.tujuan || '';
    document.getElementById('kota_kabupaten').value = editItem.kota_kabupaten || '';

    // Cocokkan Wilayah Tujuan jika Luar Daerah
    const selectWil = document.getElementById('wilayah_tujuan');
    if (selectWil) {
      const kotaLower = String(editItem.kota_kabupaten || '').toLowerCase().trim();
      const tujuanLower = String(editItem.tujuan || '').toLowerCase().trim();
      const matchedWil = (stateWilayah || []).find(w => {
        const wName = String(w.nama_wilayah || '').toLowerCase().trim();
        return wName && (kotaLower.includes(wName) || tujuanLower.includes(wName));
      });
      populateWilayahTujuanOptions(matchedWil ? matchedWil.id : '');
    }

    ensurePerihalOptions(editItem.perihal || 'Koordinasi dan Konsultasi', jenisItem);

    const tBerangkat = editItem.tgl_berangkat || today;
    const tKembali = editItem.tgl_kembali || today;
    document.getElementById('tgl_berangkat').value = tBerangkat;
    document.getElementById('tgl_kembali').value = tKembali;

    const durasi = hitungDurasiHari(tBerangkat, tKembali);
    const totalHarianTersimpan = Number(editItem.biaya_harian || 0);
    // Kembalikan ke tarif per hari di input agar ketika dikalikan durasi hasilnya tetap konsisten
    const tarifPerHari = durasi > 0 ? Math.round(totalHarianTersimpan / durasi) : totalHarianTersimpan;

    document.getElementById('biaya_transport').value = editItem.biaya_transport || 0;
    document.getElementById('biaya_bbm').value = editItem.biaya_bbm || 0;
    document.getElementById('biaya_harian').value = tarifPerHari;
    document.getElementById('biaya_akomodasi').value = editItem.biaya_akomodasi || 0;
    onJenisPerjalananChange(true);
    cekLimitPegawaiForm();
  } else {
    document.getElementById('modalSppdTitle').textContent = presetJenis === 'E-Tol' ? '🛣️ Tambah Data Belanja Jasa Jalan / E-Tol' : 'Tambah Data SPPD Baru';
    document.getElementById('sppd_id').value = '';
    document.getElementById('jenis_perjalanan').value = presetJenis;
    document.getElementById('tgl_spt').value = today;
    document.getElementById('tgl_spd').value = today;
    document.getElementById('tgl_berangkat').value = today;
    document.getElementById('tgl_kembali').value = today;
    document.getElementById('kota_kabupaten').value = 'Tangerang Selatan';
    if (document.getElementById('bidang')) document.getElementById('bidang').value = '';
    if (document.getElementById('unit_kerja')) document.getElementById('unit_kerja').value = '';
    ensurePerihalOptions(presetJenis === 'E-Tol' ? 'Belanja Jasa Jalan/Tol' : 'Koordinasi dan Konsultasi', presetJenis);
    onJenisPerjalananChange(false);
  }

  syncTglBerangkatDariSpd(true);
  cekDanKunciSptSpdIdentik();
  cekLimitPegawaiForm();
  hitungTotalForm();
  updateDateLabelsPreview();
  updateReviewLivePreview();
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeSppdModal() {
  const modal = document.getElementById('modalSppd');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

// Perhitungan Komponen Biaya: Input Uang Harian diketik manual (sebagai tarif/hari), lalu dikalikan durasi hari
function hitungTotalForm() {
  const tglBerangkat = document.getElementById('tgl_berangkat').value;
  const tglKembali = document.getElementById('tgl_kembali').value;
  const durasiHari = hitungDurasiHari(tglBerangkat, tglKembali);

  const inputTrans = document.getElementById('biaya_transport');
  const inputBbm = document.getElementById('biaya_bbm');
  const lblTrans = document.getElementById('lblBiayaTransport');
  const lblBbm = document.getElementById('lblBiayaBbm');
  const badgeKota = document.getElementById('badgePaguTransportKota');
  const alertBox = document.getElementById('alertPaguTransportBox');

  const t = Number(inputTrans ? inputTrans.value : 0);
  const b = Number(inputBbm ? inputBbm.value : 0);
  const hPerHari = Number(document.getElementById('biaya_harian').value || 0);
  const a = Number(document.getElementById('biaya_akomodasi').value || 0);

  const kota = document.getElementById('kota_kabupaten') ? document.getElementById('kota_kabupaten').value.trim() : '';
  const tujuan = document.getElementById('tujuan') ? document.getElementById('tujuan').value.trim() : '';
  const cekTrans = cekApakahTransportBbmMelebihiPagu(t, b, kota, tujuan);

  if (badgeKota) {
    if (cekTrans.hasStandard) {
      badgeKota.classList.remove('hidden');
      badgeKota.textContent = `Pagu PP: ${formatRupiah(cekTrans.maxPagu)}`;
      badgeKota.className = cekTrans.isExceeded
        ? 'text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-rose-600 text-white border border-rose-700 whitespace-nowrap animate-pulse'
        : 'text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-teal-100 text-teal-800 border border-teal-300 whitespace-nowrap';
    } else {
      badgeKota.classList.add('hidden');
      badgeKota.textContent = '';
    }
  }

  if (cekTrans.isExceeded) {
    if (inputTrans) {
      inputTrans.className = 'w-full px-3 py-2 rounded-lg border-2 border-rose-600 text-xs sm:text-sm bg-rose-50 text-rose-800 font-extrabold ring-2 ring-rose-300 focus:outline-none transition';
    }
    if (inputBbm) {
      inputBbm.className = 'w-full px-3 py-2 rounded-lg border-2 border-rose-600 text-xs sm:text-sm bg-rose-50 text-rose-800 font-extrabold ring-2 ring-rose-300 focus:outline-none transition';
    }
    if (lblTrans) {
      lblTrans.className = 'block text-xs font-extrabold text-rose-700 mb-1';
      lblTrans.textContent = '⚠️ Biaya Transport / Tol (Melebihi Pagu)';
    }
    if (lblBbm) {
      lblBbm.className = 'block text-xs font-extrabold text-rose-700 mb-1';
      lblBbm.textContent = '⚠️ Biaya BBM (Melebihi Pagu)';
    }
    if (alertBox) {
      alertBox.classList.remove('hidden');
      alertBox.className = 'p-2.5 rounded-lg border-2 border-rose-500 bg-rose-50 text-rose-900 text-[11px] leading-snug shadow-2xs';
      alertBox.innerHTML = `<div class="font-extrabold text-rose-700 flex items-center gap-1"><span>🚨</span><span>TOTAL TRANSPORT + BBM MELEBIHI PAGU TUJUAN!</span></div>
        <div class="mt-0.5">Tujuan <strong>${escapeHtml(cekTrans.labelTujuan)}</strong> maksimal <strong>${formatRupiah(cekTrans.maxPagu)} (PP)</strong>. Saat ini Transport + BBM = <strong>${formatRupiah(cekTrans.totalTransBbm)}</strong> (Kelebihan <strong>${formatRupiah(cekTrans.selisih)}</strong>).</div>`;
    }
  } else {
    if (inputTrans) {
      inputTrans.className = 'w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white transition';
    }
    if (inputBbm) {
      inputBbm.className = 'w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white transition';
    }
    if (lblTrans) {
      lblTrans.className = 'block text-xs font-semibold text-slate-700 mb-1';
      lblTrans.textContent = 'Biaya Transport / Tol';
    }
    if (lblBbm) {
      lblBbm.className = 'block text-xs font-semibold text-slate-700 mb-1';
      lblBbm.textContent = 'Biaya BBM';
    }
    if (alertBox) {
      if (cekTrans.hasStandard && cekTrans.totalTransBbm > 0) {
        alertBox.classList.remove('hidden');
        alertBox.className = 'p-2 rounded-lg border border-teal-300 bg-teal-50/70 text-teal-900 text-[11px] leading-snug';
        alertBox.innerHTML = `✅ <strong>Sesuai Standar Biaya PP (${escapeHtml(cekTrans.labelTujuan)}):</strong> Transport + BBM <strong>${formatRupiah(cekTrans.totalTransBbm)}</strong> / Pagu Maks <strong>${formatRupiah(cekTrans.maxPagu)}</strong>.`;
      } else {
        alertBox.classList.add('hidden');
        alertBox.innerHTML = '';
      }
    }
  }

  const totalHarian = hPerHari * durasiHari;
  const total = t + b + totalHarian + a;

  const infoHarian = durasiHari > 1 ? ` (Uang Harian: ${formatRupiah(hPerHari)} × ${durasiHari} Hari = ${formatRupiah(totalHarian)})` : '';
  const displayEl = document.getElementById('formTotalDisplay');
  if (displayEl) {
    displayEl.textContent = `Total (${durasiHari} Hari): ${formatRupiah(total)}${infoHarian}`;
  }

  // Update badge tanggal dan live review
  updateDateLabelsPreview();
  updateReviewLivePreview();

  return total;
}

function updateDateLabelsPreview() {
  const tglSpt = document.getElementById('tgl_spt') ? document.getElementById('tgl_spt').value : '';
  const tglSpd = document.getElementById('tgl_spd') ? document.getElementById('tgl_spd').value : '';
  const tglBerangkat = document.getElementById('tgl_berangkat') ? document.getElementById('tgl_berangkat').value : '';
  const tglKembali = document.getElementById('tgl_kembali') ? document.getElementById('tgl_kembali').value : '';

  const elSpt = document.getElementById('lbl_preview_tgl_spt');
  if (elSpt) elSpt.textContent = tglSpt ? formatTanggalIndo(tglSpt) : '';

  const elSpd = document.getElementById('lbl_preview_tgl_spd');
  if (elSpd) elSpd.textContent = tglSpd ? formatTanggalIndo(tglSpd) : '';

  const elBerangkat = document.getElementById('lbl_preview_tgl_berangkat');
  if (elBerangkat) elBerangkat.textContent = tglBerangkat ? formatTanggalIndo(tglBerangkat) : '';

  const elKembali = document.getElementById('lbl_preview_tgl_kembali');
  if (elKembali) elKembali.textContent = tglKembali ? formatTanggalIndo(tglKembali) : '';
}

function updateReviewLivePreview() {
  const nama = document.getElementById('nama') ? document.getElementById('nama').value.trim() : '';
  const nip = document.getElementById('nip') ? document.getElementById('nip').value.trim() : '';
  const noSpt = document.getElementById('no_spt') ? document.getElementById('no_spt').value.trim() : '';
  const tglSpt = document.getElementById('tgl_spt') ? document.getElementById('tgl_spt').value : '';
  const noSpd = document.getElementById('no_spd') ? document.getElementById('no_spd').value.trim() : '';
  const tglSpd = document.getElementById('tgl_spd') ? document.getElementById('tgl_spd').value : '';
  const noRek = document.getElementById('no_rekening') ? document.getElementById('no_rekening').value.trim() : '';

  const tujuan = document.getElementById('tujuan') ? document.getElementById('tujuan').value.trim() : '';
  const kota = document.getElementById('kota_kabupaten') ? document.getElementById('kota_kabupaten').value.trim() : '';
  const perihal = document.getElementById('perihal') ? document.getElementById('perihal').value.trim() : '';
  const tglBerangkat = document.getElementById('tgl_berangkat') ? document.getElementById('tgl_berangkat').value : '';
  const tglKembali = document.getElementById('tgl_kembali') ? document.getElementById('tgl_kembali').value : '';

  const trans = Number(document.getElementById('biaya_transport') ? document.getElementById('biaya_transport').value : 0);
  const bbm = Number(document.getElementById('biaya_bbm') ? document.getElementById('biaya_bbm').value : 0);
  const hPerHari = Number(document.getElementById('biaya_harian') ? document.getElementById('biaya_harian').value : 0);
  const ako = Number(document.getElementById('biaya_akomodasi') ? document.getElementById('biaya_akomodasi').value : 0);

  const durasi = hitungDurasiHari(tglBerangkat, tglKembali);
  const totalHarian = hPerHari * durasi;
  const total = trans + bbm + totalHarian + ako;

  const namaClean = toSentenceCase(hapusSemuaGelar(nama));

  if (document.getElementById('preview_nama')) {
    document.getElementById('preview_nama').textContent = `Nama: ${namaClean || '-'}`;
  }
  if (document.getElementById('preview_nip')) {
    document.getElementById('preview_nip').textContent = `NIP: ${nip || '-'}`;
  }
  if (document.getElementById('preview_surat')) {
    document.getElementById('preview_surat').textContent = `No. SPT: ${noSpt || '-'} (${tglSpt ? formatTanggalIndo(tglSpt) : '-'})`;
  }
  if (document.getElementById('preview_spd')) {
    document.getElementById('preview_spd').textContent = `No. SPD: ${noSpd || '-'} (${tglSpd ? formatTanggalIndo(tglSpd) : '-'})`;
  }
  if (document.getElementById('preview_rek')) {
    document.getElementById('preview_rek').textContent = `No. Rek: ${noRek || '-'}`;
  }

  if (document.getElementById('preview_tujuan')) {
    document.getElementById('preview_tujuan').textContent = `Tujuan: ${tujuan || '-'}`;
  }
  if (document.getElementById('preview_kota')) {
    document.getElementById('preview_kota').textContent = `Kota: ${kota || '-'}`;
  }
  if (document.getElementById('preview_perihal')) {
    document.getElementById('preview_perihal').textContent = `Perihal: ${perihal || '-'}`;
  }
  if (document.getElementById('preview_jadwal')) {
    document.getElementById('preview_jadwal').textContent = `Jadwal: ${tglBerangkat ? formatTanggalIndo(tglBerangkat) : '-'} s/d ${tglKembali ? formatTanggalIndo(tglKembali) : '-'} (${durasi} Hari)`;
  }

  const cekTrans = cekApakahTransportBbmMelebihiPagu(trans, bbm, kota, tujuan);

  if (document.getElementById('preview_rincian_harian')) {
    document.getElementById('preview_rincian_harian').textContent = `Uang Harian: ${formatRupiah(totalHarian)}`;
  }
  const elPrevTrans = document.getElementById('preview_rincian_trans');
  if (elPrevTrans) {
    elPrevTrans.textContent = `Transportasi: ${formatRupiah(trans)}${cekTrans.isExceeded ? ' ⚠️ (Melebihi Pagu)' : ''}`;
    elPrevTrans.className = cekTrans.isExceeded
      ? 'px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 font-extrabold border border-rose-300 inline-block my-0.5'
      : '';
  }
  const elPrevBbm = document.getElementById('preview_rincian_bbm');
  if (elPrevBbm) {
    elPrevBbm.textContent = `BBM: ${formatRupiah(bbm)}${cekTrans.isExceeded ? ' ⚠️ (Melebihi Pagu)' : ''}`;
    elPrevBbm.className = cekTrans.isExceeded
      ? 'px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 font-extrabold border border-rose-300 inline-block my-0.5'
      : '';
  }
  if (document.getElementById('preview_rincian_ako')) {
    document.getElementById('preview_rincian_ako').textContent = `Akomodasi: ${formatRupiah(ako)}`;
  }

  if (document.getElementById('preview_total_biaya')) {
    document.getElementById('preview_total_biaya').textContent = formatRupiah(total);
  }
}

async function submitSppdForm(e) {
  e.preventDefault();

  syncPegawaiFieldsFromManualInput();
  const nip = document.getElementById('nip').value.trim();
  const nama = hapusSemuaGelar(document.getElementById('nama').value.trim());
  const jabatan = document.getElementById('jabatan').value.trim();
  const golongan = document.getElementById('golongan').value.trim();
  const rawInputRek = document.getElementById('no_rekening').value.trim();
  const no_rekening = (rawInputRek && rawInputRek !== '-') ? rawInputRek : resolveNoRekeningPegawai(nip, nama);
  if (no_rekening && document.getElementById('no_rekening')) {
    document.getElementById('no_rekening').value = no_rekening;
  }
  const bidang = document.getElementById('bidang') ? document.getElementById('bidang').value.trim() : '';
  const unit_kerja = document.getElementById('unit_kerja') ? document.getElementById('unit_kerja').value.trim() : '';
  const up = document.getElementById('no_up').value;
  const jenis = document.getElementById('jenis_perjalanan').value;
  const currentId = document.getElementById('sppd_id').value;

  const tglBerangkat = document.getElementById('tgl_berangkat').value;
  const tglKembali = document.getElementById('tgl_kembali').value;
  const durasiHari = hitungDurasiHari(tglBerangkat, tglKembali);
  const hPerHari = Number(document.getElementById('biaya_harian').value || 0);
  const totalUangHarian = hPerHari * durasiHari;
  const inputTotal = hitungTotalForm();

  // 1. VALIDASI LIMIT PERJALANAN PEGAWAI & SWITCH ALERT PEGAWAI SAMA (Khusus perjalanan dinas Dalam & Luar Daerah)
  if (jenis !== 'E-Tol') {
    const namaLower = nama.toLowerCase().trim();
    const riwayatDinas = stateSppd.filter(x => {
      if (String(x.id) === String(currentId) || x.jenis_perjalanan === 'E-Tol') return false;
      const xNip = String(x.nip || '').trim();
      const xNama = hapusSemuaGelar(String(x.nama || '')).toLowerCase().trim();
      return (nip && xNip && xNip === nip) || (namaLower && xNama && xNama === namaLower);
    });
    const countUp = riwayatDinas.filter(x => String(x.no_up || 'UP 1') === up).length;
    if (countUp >= PAGU_CONFIG.maxLimitPegawaiPerUp) {
      twAlert('Sistem Menolak (Melewati Limit)', `Pegawai ${toSentenceCase(nama)} (NIP ${nip}) sudah mencapai batas maksimal (${PAGU_CONFIG.maxLimitPegawaiPerUp} kali) perjalanan dinas pada pencairan ${up}!`, 'error');
      return;
    }

    const hariTerpakai = riwayatDinas.reduce((acc, x) => {
      const lh = Number(x.lama_hari || 0);
      return acc + (lh > 0 ? lh : hitungDurasiHari(x.tgl_berangkat, x.tgl_kembali));
    }, 0);
    const pegMaster = findPegawaiMaster(nip, nama);
    const kuotaInfo = resolveKuotaPerjalananPegawai({
      ...(pegMaster || {}),
      nip,
      nama,
      jabatan,
      golongan,
      unit_kerja,
      bidang
    });
    if (kuotaInfo.kuota_hari !== null && (hariTerpakai + durasiHari) > kuotaInfo.kuota_hari) {
      cekLimitPegawaiForm();
      await twAlert(
        '⛔ SPPD DITOLAK — Melewati Kuota Hari Perjalanan Dinas!',
        `SPPD TIDAK DAPAT DILANJUTKAN / DITOLAK!\n\nPegawai: ${toSentenceCase(nama)} (NIP: ${nip || '-'})\nKategori Peraturan [No. ${kuotaInfo.nomor}]: ${kuotaInfo.sub_kategori}\nKuota Maksimal Tahunan: ${kuotaInfo.kuota_hari} Hari\n\n• Hari Terpakai Saat Ini: ${hariTerpakai} Hari (${riwayatDinas.length}x perjalanan)\n• Durasi SPPD yang Diajukan: ${durasiHari} Hari\n• Total: ${hariTerpakai + durasiHari} Hari (Melebihi kuota ${kuotaInfo.kuota_hari} Hari)`,
        'error'
      );
      return;
    }

    // TOLAK LANGSUNG (Merah) jika pegawai dengan NIP/Nama sama sudah berangkat di tanggal yang sama/bentrok
    const bentrokTanggal = findBentrokTanggalPegawai(nip, nama, tglBerangkat, tglKembali, currentId, jenis);
    if (bentrokTanggal) {
      cekLimitPegawaiForm();
      await twAlert(
        '⛔ SPPD DITOLAK — Tanggal Keberangkatan Sama!',
        formatPesanTolakBentrokTanggal(toSentenceCase(nama), nip || bentrokTanggal.nip, tglBerangkat, tglKembali, bentrokTanggal),
        'error'
      );
      return;
    }

    // Switch Alert (Konfirmasi) jika pegawai dengan NIP & Nama yang sama sudah pernah diinput pada tanggal lain
    if (riwayatDinas.length > 0) {
      const daftarRiwayat = riwayatDinas.slice(0, 3).map((d, idx) =>
        `${idx + 1}. [${d.no_up || 'UP 1'}] ${formatTanggalIndo(d.tgl_berangkat)} ➔ ${d.kota_kabupaten || d.tujuan || '-'} (SPT: ${d.no_spt || '-'})`
      ).join('\n');

      const pesanKonfirmasi = `Pegawai dengan Nama "${toSentenceCase(nama)}" & NIP "${nip}" sudah tercatat melakukan perjalanan dinas sebelumnya (${riwayatDinas.length}x):\n\n${daftarRiwayat}\n\nApakah Anda yakin ingin tetap melanjutkan penyimpanan data ini?`;

      const lanjutPegawaiSama = await twConfirm(
        'Pegawai Sudah Terdata Berangkat!',
        pesanKonfirmasi,
        { type: 'warning', confirmText: 'Ya, Tetap Simpan', cancelText: 'Batal / Cek Kembali' }
      );
      if (!lanjutPegawaiSama) return;
    }
  }

  // 1B. VALIDASI & KONFIRMASI JIKA TRANSPORT + BBM MELEBIHI PAGU TUJUAN
  const inputTransVal = Number(document.getElementById('biaya_transport').value || 0);
  const inputBbmVal = Number(document.getElementById('biaya_bbm').value || 0);
  const inputKotaVal = document.getElementById('kota_kabupaten').value.trim();
  const inputTujuanVal = document.getElementById('tujuan').value.trim();
  const cekPaguTrans = cekApakahTransportBbmMelebihiPagu(inputTransVal, inputBbmVal, inputKotaVal, inputTujuanVal);

  if (cekPaguTrans.isExceeded) {
    const tetapSimpanTrans = await twConfirm(
      'Biaya Transport + BBM Melebihi Pagu!',
      `Total Biaya Transportasi (${formatRupiah(inputTransVal)}) + BBM (${formatRupiah(inputBbmVal)}) = ${formatRupiah(cekPaguTrans.totalTransBbm)} telah MELEBIHI Pagu Anggaran Tujuan "${cekPaguTrans.labelTujuan}" sebesar ${formatRupiah(cekPaguTrans.maxPagu)} (Selisih +${formatRupiah(cekPaguTrans.selisih)}).\n\nKolom Transport & BBM akan ditandai MERAH pada tabel dan cetakan.\nApakah Anda tetap ingin menyimpan data ini?`,
      { type: 'warning', confirmText: 'Ya, Tetap Simpan', cancelText: 'Perbaiki Nominal', danger: true }
    );
    if (!tetapSimpanTrans) return;
  }

  // 2. VALIDASI PAGU ANGGARAN (Cara 2: Untuk TUP menggunakan sisa Pagu Jenis Perjalanan / Pagu TUP Kodring masing-masing)
  const pTotals = getPaguTotals();
  const otherItems = stateSppd.filter(x => String(x.id) !== String(currentId));
  const realTotal = otherItems.reduce((acc, x) => acc + Number(x.total_biaya || 0), 0);
  const realJenis = otherItems.filter(x => x.jenis_perjalanan === jenis).reduce((acc, x) => acc + Number(x.total_biaya || 0), 0);
  const realUpOrTup = otherItems.filter(x => String(x.no_up || 'UP 1') === up).reduce((acc, x) => acc + Number(x.total_biaya || 0), 0);

  if ((realTotal + inputTotal) > pTotals.total) {
    twAlert('Anggaran Ditolak', `Total Realisasi akan melebihi Pagu Total Tahunan (${formatRupiah(pTotals.total)})!`, 'error');
    return;
  }
  const paguJenisMax = jenis === 'Dalam Daerah' ? pTotals.dalamDaerah : (jenis === 'Luar Daerah' ? pTotals.luarDaerah : pTotals.etol);
  if ((realJenis + inputTotal) > paguJenisMax) {
    twAlert('Anggaran Ditolak', `Realisasi ${jenis} akan melebihi Pagu ${jenis} (${formatRupiah(paguJenisMax)})!`, 'error');
    return;
  }
  if (up === 'TUP') {
    const nCfg = PAGU_CONFIG.npd || DEFAULT_PAGU.npd;
    const keyKodring = jenis === 'Dalam Daerah' ? 'dalam' : (jenis === 'Luar Daerah' ? 'luar' : 'tol');
    const paguTupKodring = Number((nCfg[keyKodring] && nCfg[keyKodring].tup) || 0);
    // Untuk Dalam Daerah, total yang sudah direalisasikan (UP) + yang dicairkan di TUP dibandingkan terhadap Pagu Dalam Daerah (Rp 100.000.000)
    const realTupKodring = jenis === 'Dalam Daerah'
      ? realJenis
      : otherItems
          .filter(x => String(x.no_up || '') === 'TUP' && x.jenis_perjalanan === jenis)
          .reduce((acc, x) => acc + Number(x.total_biaya || 0), 0);
    if (paguTupKodring > 0 && (realTupKodring + inputTotal) > paguTupKodring) {
      twAlert('Anggaran TUP Kodring Ditolak', `Realisasi ${jenis} (UP + TUP) akan melebihi Pagu ${jenis} (${formatRupiah(paguTupKodring)})!`, 'error');
      return;
    }
  } else {
    const paguTahapMax = Number(PAGU_CONFIG.perUp || 0);
    if (paguTahapMax > 0 && (realUpOrTup + inputTotal) > paguTahapMax) {
      twAlert('Anggaran Ditolak', `Realisasi ${up} akan melebihi Pagu Pencairan ${up} (${formatRupiah(paguTahapMax)})!`, 'error');
      return;
    }
  }

  const btn = document.getElementById('btnSubmitSppd');
  btn.disabled = true;
  btn.textContent = '⏳ Menyimpan...';

  // 3. OTOMATIS UPDATE / TAMBAH KE DATABASE MASTER PEGAWAI JIKA JABATAN / GOLONGAN DIISI MANUAL
  if (nip) {
    const existingPeg = statePegawai.find(p => String(p.nip).trim() === nip);
    if (!existingPeg) {
      const newPeg = { nip, nama, jabatan, golongan, no_rekening, bidang, unit_kerja, npwp: '' };
      try {
        await callBackend('createPegawai', newPeg);
        statePegawai.push(newPeg);
      } catch (e) {
        console.warn('Gagal menambahkan pegawai baru secara otomatis:', e);
      }
    } else {
      const samePersonPeg = normalizeNamaKey(existingPeg.nama_tanpa_gelar || existingPeg.nama) === normalizeNamaKey(nama);
      const perluUpdatePeg = samePersonPeg && (
        (jabatan && existingPeg.jabatan !== jabatan) ||
        (golongan && existingPeg.golongan !== golongan) ||
        (no_rekening && existingPeg.no_rekening !== no_rekening) ||
        (bidang && existingPeg.bidang !== bidang) ||
        (unit_kerja && existingPeg.unit_kerja !== unit_kerja)
      );

      if (perluUpdatePeg) {
        const updatedPeg = {
          ...existingPeg,
          old_nip: existingPeg.nip,
          nip: existingPeg.nip,
          nama: existingPeg.nama || nama,
          jabatan: jabatan || existingPeg.jabatan || '',
          golongan: golongan || existingPeg.golongan || '',
          no_rekening: no_rekening || existingPeg.no_rekening || '',
          bidang: bidang || existingPeg.bidang || '',
          unit_kerja: unit_kerja || existingPeg.unit_kerja || ''
        };
        try {
          await callBackend('updatePegawai', updatedPeg);
          Object.assign(existingPeg, updatedPeg);
        } catch (e) {
          console.warn('Gagal memperbarui jabatan/golongan/unit kerja pegawai otomatis:', e);
        }
      }
    }
  }

  const payload = {
    id: currentId || 'SPPD-' + Date.now(),
    no_up: up,
    jenis_perjalanan: jenis,
    no_spt: document.getElementById('no_spt').value.trim(),
    tgl_spt: document.getElementById('tgl_spt').value,
    no_spd: document.getElementById('no_spd').value.trim(),
    tgl_spd: document.getElementById('tgl_spd').value,
    status: 'Disetujui',
    nama: nama,
    nip: nip,
    jabatan: jabatan,
    golongan: golongan,
    no_rekening: no_rekening,
    bidang: bidang,
    unit_kerja: unit_kerja,
    perihal: document.getElementById('perihal').value.trim(),
    tujuan: document.getElementById('tujuan').value.trim(),
    kota_kabupaten: document.getElementById('kota_kabupaten').value.trim(),
    tgl_berangkat: tglBerangkat,
    tgl_kembali: tglKembali,
    biaya_transport: Number(document.getElementById('biaya_transport').value || 0),
    biaya_bbm: Number(document.getElementById('biaya_bbm').value || 0),
    biaya_harian: totalUangHarian, // Tersimpan hasil perkalian Uang Harian Manual × Durasi Hari
    biaya_akomodasi: Number(document.getElementById('biaya_akomodasi').value || 0),
    total_biaya: inputTotal
  };

  simpanKeHistoryLokal(payload);
  const action = currentId ? 'updateSppd' : 'createSppd';

  try {
    const json = await callBackend(action, payload);
    if (json && json.status === 'success') {
      const savedItem = json.data || payload;
      const idx = stateSppd.findIndex(x => String(x.id) === String(savedItem.id));
      if (idx >= 0) {
        stateSppd[idx] = savedItem;
      } else {
        stateSppd.push(savedItem);
      }
      refreshUI();
      closeSppdModal();
      twAlert('Berhasil Disimpan', 'Data SPPD / E-Tol berhasil disimpan ke database.', 'success');
    } else {
      twAlert('Gagal Menyimpan', json.message || 'Kesalahan server saat menyimpan data.', 'error');
    }
  } catch (err) {
    twAlert('Gagal Menyimpan ke Server', err.message, 'error');
  }

  btn.disabled = false;
  btn.innerHTML = '<span>Simpan &amp; Lanjutkan ❯</span>';
}

function editSppd(id) {
  const item = stateSppd.find(x => String(x.id) === String(id));
  if (item) openSppdModal(item);
}

async function hapusSppd(id) {
  const ok = await twConfirm(
    'Hapus Data SPPD / E-Tol?',
    'Apakah Anda yakin ingin menghapus data perjalanan dinas ini secara permanen?',
    { type: 'warning', confirmText: 'Ya, Hapus', cancelText: 'Batal', danger: true }
  );
  if (!ok) return;
  try {
    await callBackend('deleteSppd', { id });
    selectedIds.delete(String(id));
    stateSppd = stateSppd.filter(x => String(x.id) !== String(id));
    refreshUI();
    twAlert('Berhasil Dihapus', 'Data SPPD / E-Tol telah dihapus dari database.', 'success');
  } catch (err) {
    twAlert('Gagal Menghapus', err.message, 'error');
  }
}

function printSppd(id) {
  const item = stateSppd.find(x => String(x.id) === String(id));
  if (!item) return;

  const namaPolos = hapusSemuaGelar(item.nama);
  const durasi = hitungDurasiHari(item.tgl_berangkat, item.tgl_kembali);
  const cekTrans = cekApakahTransportBbmMelebihiPagu(item.biaya_transport, item.biaya_bbm, item.kota_kabupaten, item.tujuan);
  const redRowStyle = cekTrans.isExceeded
    ? ' style="background-color:#fee2e2;color:#b91c1c;font-weight:bold;-webkit-print-color-adjust:exact;print-color-adjust:exact;"'
    : '';
  const printArea = document.getElementById('printArea');
  printArea.innerHTML = `
    <div class="text-black font-sans text-xs">
      ${buildKopSuratHtml()}
      <h3 class="text-center font-bold underline uppercase my-3">SURAT PERJALANAN DINAS (SPD) & RINCIAN BIAYA</h3>
      <table class="w-full text-xs mb-4 border border-black border-collapse doc-table">
        <tr><td class="w-1/3 font-semibold">Nomor SPT / Tanggal</td><td>${escapeHtml(item.no_spt)} (${escapeHtml(item.tgl_spt)})</td></tr>
        <tr><td class="font-semibold">Nomor SPD / Tanggal</td><td>${escapeHtml(item.no_spd)} (${escapeHtml(item.tgl_spd)})</td></tr>
        <tr><td class="font-semibold">Kelompok UP / Jenis</td><td>${escapeHtml(item.no_up || 'UP 1')} — ${escapeHtml(item.jenis_perjalanan)}</td></tr>
        <tr><td class="font-semibold">Nama Pelaksana / NIP</td><td><strong>${escapeHtml(namaPolos)}</strong> / NIP. ${escapeHtml(item.nip)}</td></tr>
        <tr><td class="font-semibold">Jabatan / Golongan</td><td>${escapeHtml(item.jabatan)} (${escapeHtml(item.golongan || '-')})</td></tr>
        <tr><td class="font-semibold">Perihal</td><td>${escapeHtml(item.perihal)}</td></tr>
        <tr><td class="font-semibold">Tempat Tujuan</td><td>${escapeHtml(item.tujuan)} — ${escapeHtml(item.kota_kabupaten)}</td></tr>
        <tr><td class="font-semibold">Tanggal Pelaksanaan</td><td>${escapeHtml(item.tgl_berangkat)} s/d ${escapeHtml(item.tgl_kembali)} (${durasi} Hari)</td></tr>
        <tr><td class="font-semibold">Nomor Rekening BJB</td><td>${escapeHtml(item.no_rekening || '-')}</td></tr>
      </table>
      <table class="w-full text-xs border border-black border-collapse doc-table mb-3">
        <tr class="bg-gray-100"><th class="text-left">Komponen Biaya</th><th class="text-right">Jumlah (Rp)</th></tr>
        <tr${redRowStyle}><td>1. Biaya Transportasi / Jasa Jalan Tol ${cekTrans.isExceeded ? `(⚠️ Melebihi Pagu PP ${formatRupiah(cekTrans.maxPagu)})` : ''}</td><td class="text-right">${formatRupiah(item.biaya_transport)}</td></tr>
        <tr${redRowStyle}><td>2. Biaya BBM ${cekTrans.isExceeded ? `(⚠️ Melebihi Pagu PP ${formatRupiah(cekTrans.maxPagu)})` : ''}</td><td class="text-right">${formatRupiah(item.biaya_bbm)}</td></tr>
        <tr><td>3. Uang Harian (${durasi} Hari)</td><td class="text-right">${formatRupiah(item.biaya_harian)}</td></tr>
        <tr><td>4. Biaya Akomodasi / Penginapan</td><td class="text-right">${formatRupiah(item.biaya_akomodasi)}</td></tr>
        <tr class="font-bold"><td>TOTAL DITERIMA</td><td class="text-right">${formatRupiah(item.total_biaya)}</td></tr>
      </table>
      <p class="italic font-semibold mb-6">Terbilang: # ${terbilangRupiah(item.total_biaya)} #</p>
      <div class="grid grid-cols-2 text-center text-xs mt-8">
        <div>
          <p>Mengetahui,</p>
          <p class="font-semibold">Pejabat Pelaksana Teknis Kegiatan</p>
          <div class="h-16"></div>
          <p class="font-bold underline">IKHSAN PERMANA</p>
          <p>NIP. 19780108 199803 1 002</p>
        </div>
        <div>
          <p>Tangerang Selatan, ${escapeHtml(formatTanggalIndo(item.tgl_spd))}</p>
          <p class="font-semibold">Pegawai Pelaksana Dinas</p>
          <div class="h-16"></div>
          <p class="font-bold underline">${escapeHtml(namaPolos)}</p>
          <p>NIP. ${escapeHtml(item.nip)}</p>
        </div>
      </div>
    </div>
  `;
  triggerPrint();
}

function switchTab(tab) {
  window.__activeMainTab = tab;
  const secSppd = document.getElementById('sectionSppd');
  const secPeg = document.getElementById('sectionPegawai');
  const secWil = document.getElementById('sectionWilayah');
  const secUh = document.getElementById('sectionUangHarian');
  const btnDash = document.getElementById('tabBtnDashboard');
  const btnSppd = document.getElementById('tabBtnSppd');
  const btnPeg = document.getElementById('tabBtnPegawai');
  const btnWil = document.getElementById('tabBtnWilayah');
  const btnUh = document.getElementById('tabBtnUangHarian');
  const btnMasterData = document.getElementById('tabBtnMasterData');
  const btnAlatCetak = document.getElementById('tabBtnAlatCetak');
  const batchBar = document.getElementById('batchActionBar');
  const containerStats = document.getElementById('containerSppdStats');
  const viewTitle = document.getElementById('currentViewTitle');
  const viewDesc = document.getElementById('currentViewDesc');
  const desktopSppdActions = document.getElementById('desktopSppdActions');

  const activeBtnClass = 'w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-teal-600 text-white shadow-xs transition';
  const inactiveBtnClass = 'w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition';
  const activeSubClass = 'w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold bg-teal-600 text-white shadow-xs transition';
  const inactiveSubClass = 'w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition';

  const isMasterTab = ['pegawai', 'wilayah', 'uang_harian'].includes(tab);
  if (isMasterTab) toggleMasterDataSubmenu(true);

  if (btnDash) btnDash.className = (tab === 'dashboard') ? activeBtnClass : inactiveBtnClass;
  if (btnSppd) btnSppd.className = (tab === 'sppd') ? activeBtnClass : inactiveBtnClass;
  if (btnMasterData) btnMasterData.className = isMasterTab
    ? 'w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-teal-50 text-teal-800 border border-teal-200 transition'
    : inactiveBtnClass;
  if (btnPeg) btnPeg.className = (tab === 'pegawai') ? activeSubClass : inactiveSubClass;
  if (btnWil) btnWil.className = (tab === 'wilayah') ? activeSubClass : inactiveSubClass;
  if (btnUh) btnUh.className = (tab === 'uang_harian') ? activeSubClass : inactiveSubClass;
  if (btnAlatCetak) btnAlatCetak.className = (tab === 'alat_cetak') ? activeBtnClass : inactiveBtnClass;

  if (tab === 'dashboard') {
    if (containerStats) containerStats.classList.remove('hidden');
    if (secSppd) secSppd.classList.add('hidden');
    if (secPeg) secPeg.classList.add('hidden');
    if (secWil) secWil.classList.add('hidden');
    if (secUh) secUh.classList.add('hidden');
    if (batchBar) batchBar.classList.add('hidden');
    if (viewTitle) viewTitle.textContent = 'Dashboard';
    if (viewDesc) viewDesc.textContent = 'Ringkasan Kontrol Pagu Anggaran & Realisasi SPPD / E-Tol';
    if (desktopSppdActions) desktopSppdActions.classList.remove('hidden');
    if (window.__uiDirty && window.__uiDirty.dashboard) {
      renderStats();
      renderPaguAlerts();
      window.__uiDirty.dashboard = false;
    }
  } else if (tab === 'sppd') {
    if (containerStats) containerStats.classList.add('hidden');
    if (secSppd) secSppd.classList.remove('hidden');
    if (secPeg) secPeg.classList.add('hidden');
    if (secWil) secWil.classList.add('hidden');
    if (secUh) secUh.classList.add('hidden');
    if (batchBar) batchBar.classList.add('hidden');
    if (viewTitle) viewTitle.textContent = 'Rekap SPPD & E-Tol';
    if (viewDesc) viewDesc.textContent = 'Pemerintah Kota Tangerang Selatan • Dinas Kesehatan';
    if (desktopSppdActions) desktopSppdActions.classList.remove('hidden');
    if (typeof renderSppdTable === 'function' && (!window.__uiDirty || window.__uiDirty.sppd)) {
      renderSppdTable();
      if (window.__uiDirty) window.__uiDirty.sppd = false;
    }
  } else if (tab === 'alat_cetak') {
    if (containerStats) containerStats.classList.add('hidden');
    if (secSppd) secSppd.classList.remove('hidden');
    if (secPeg) secPeg.classList.add('hidden');
    if (secWil) secWil.classList.add('hidden');
    if (secUh) secUh.classList.add('hidden');
    if (batchBar) batchBar.classList.remove('hidden');
    if (viewTitle) viewTitle.textContent = 'Alat Cetak';
    if (viewDesc) viewDesc.textContent = 'Centang data di tabel lalu klik cetak dokumen resmi atau edit massal UP / Jenis';
    if (desktopSppdActions) desktopSppdActions.classList.remove('hidden');
    if (typeof renderSppdTable === 'function' && (!window.__uiDirty || window.__uiDirty.sppd)) {
      renderSppdTable();
      if (window.__uiDirty) window.__uiDirty.sppd = false;
    }
  } else if (tab === 'wilayah') {
    if (containerStats) containerStats.classList.add('hidden');
    if (secSppd) secSppd.classList.add('hidden');
    if (secPeg) secPeg.classList.add('hidden');
    if (secWil) secWil.classList.remove('hidden');
    if (secUh) secUh.classList.add('hidden');
    if (batchBar) batchBar.classList.add('hidden');
    if (viewTitle) viewTitle.textContent = 'Master Data Wilayah';
    if (viewDesc) viewDesc.textContent = 'Database referensi wilayah dan provinsi tujuan perjalanan dinas';
    if (desktopSppdActions) desktopSppdActions.classList.add('hidden');
    if (!window.__uiDirty || window.__uiDirty.wilayah) {
      renderWilayahTable();
      if (window.__uiDirty) window.__uiDirty.wilayah = false;
    }
    if (!stateWilayah || stateWilayah.length === 0) {
      loadWilayahData();
    }
  } else if (tab === 'uang_harian') {
    if (containerStats) containerStats.classList.add('hidden');
    if (secSppd) secSppd.classList.add('hidden');
    if (secPeg) secPeg.classList.add('hidden');
    if (secWil) secWil.classList.add('hidden');
    if (secUh) secUh.classList.remove('hidden');
    if (batchBar) batchBar.classList.add('hidden');
    if (viewTitle) viewTitle.textContent = 'Master Uang Harian';
    if (viewDesc) viewDesc.textContent = 'Standar tarif uang harian perjalanan dinas luar wilayah (Koordinasi, Bimtek/Diklat/Workshop) & dalam wilayah';
    if (desktopSppdActions) desktopSppdActions.classList.add('hidden');
    if (!window.__uiDirty || window.__uiDirty.uang_harian) {
      renderUangHarianTable();
      if (window.__uiDirty) window.__uiDirty.uang_harian = false;
    }
    if (!stateHargaHarian || stateHargaHarian.length === 0) {
      loadUangHarianData();
    }
  } else {
    if (containerStats) containerStats.classList.add('hidden');
    if (secSppd) secSppd.classList.add('hidden');
    if (secPeg) secPeg.classList.remove('hidden');
    if (secWil) secWil.classList.add('hidden');
    if (secUh) secUh.classList.add('hidden');
    if (batchBar) batchBar.classList.add('hidden');
    if (viewTitle) viewTitle.textContent = 'Master Data Pegawai';
    if (viewDesc) viewDesc.textContent = 'Database pegawai, NIP, pangkat/golongan, dan rekening Bank BJB';
    if (desktopSppdActions) desktopSppdActions.classList.add('hidden');
    if (typeof window.renderPegawaiTable === 'function' && (!window.__uiDirty || window.__uiDirty.pegawai)) {
      window.renderPegawaiTable();
      if (window.__uiDirty) window.__uiDirty.pegawai = false;
    }
    if ((!statePegawai || statePegawai.length === 0) && typeof window.loadPegawaiFromDatabase === 'function') {
      window.loadPegawaiFromDatabase(true);
    }
  }
}

async function loadWilayahData() {
  try {
    const res = await callBackend('getWilayah');
    if (res && res.status === 'success' && Array.isArray(res.data)) {
      stateWilayah = res.data;
      if (document.getElementById('countWilayahTab')) {
        document.getElementById('countWilayahTab').textContent = stateWilayah.length;
      }
      renderWilayahTable();
    }
  } catch (err) {
    console.error('Gagal mengambil data wilayah:', err);
  }
}

function getFilteredWilayah() {
  const input = document.getElementById('searchWilayah');
  const kw = (input ? input.value : '').toLowerCase().trim();
  const list = Array.isArray(stateWilayah) ? stateWilayah : [];
  if (!kw) return list;
  return list.filter(w => {
    const str = `${w.id || ''} ${w.nama_wilayah || ''}`.toLowerCase();
    return str.includes(kw);
  });
}

function onWilayahFilterChange() {
  wilayahCurrentPage = 1;
  renderWilayahTable();
}

function renderWilayahTable() {
  const tbody = document.getElementById('tbodyWilayah');
  if (!tbody) return;

  const countTab = document.getElementById('countWilayahTab');
  if (countTab) countTab.textContent = (stateWilayah || []).length;

  const filtered = getFilteredWilayah();
  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / wilayahRowsPerPage));

  if (wilayahCurrentPage > totalPages) {
    wilayahCurrentPage = totalPages;
  }
  if (wilayahCurrentPage < 1) {
    wilayahCurrentPage = 1;
  }

  const startIdx = (wilayahCurrentPage - 1) * wilayahRowsPerPage;
  const endIdx = Math.min(startIdx + wilayahRowsPerPage, totalItems);
  const pageItems = filtered.slice(startIdx, endIdx);

  if (pageItems.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" class="py-12 text-center text-slate-400"><div class="flex flex-col items-center justify-center gap-1"><span>🔍</span><span class="font-medium text-slate-500">Data wilayah tidak ditemukan.</span><span class="text-xs text-slate-400">Coba gunakan kata kunci pencarian lain atau tambah wilayah baru.</span></div></td></tr>`;
    renderWilayahPagination(0, 0, 0, 1);
    return;
  }

  tbody.innerHTML = pageItems.map((w, idx) => {
    const rowNo = startIdx + idx + 1;
    return `
      <tr class="hover:bg-slate-50 transition border-b border-slate-100">
        <td class="py-3 px-4 text-center font-semibold text-slate-500 text-xs">${rowNo}</td>
        <td class="py-3 px-4">
          <span class="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-teal-50 text-teal-800 border border-teal-200">#${escapeHtml(w.id)}</span>
        </td>
        <td class="py-3 px-4">
          <div class="font-semibold text-slate-900 text-sm flex items-center gap-2">
            <span class="text-teal-600">📍</span>
            <span>${escapeHtml(w.nama_wilayah || '-')}</span>
          </div>
        </td>
        <td class="py-3 px-4 text-center whitespace-nowrap">
          <div class="flex items-center justify-center space-x-1.5">
            <button type="button" onclick="editWilayah('${escapeHtml(w.id)}')" class="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold border border-blue-200 transition" title="Edit Wilayah">✏️ Edit</button>
            <button type="button" onclick="hapusWilayah('${escapeHtml(w.id)}')" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold border border-rose-200 transition" title="Hapus Wilayah">🗑️ Hapus</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  renderWilayahPagination(totalItems, startIdx + 1, endIdx, totalPages);
}

function renderWilayahPagination(totalItems, start, end, totalPages) {
  let container = document.getElementById('wilayahPagination');
  if (!container) return;

  if (totalItems === 0) {
    container.innerHTML = `<span class="text-xs text-slate-400">Tidak ada data wilayah untuk ditampilkan.</span>`;
    return;
  }

  let pageNumbers = [];
  const maxPagesToShow = 5;
  let startPage = Math.max(1, wilayahCurrentPage - 2);
  let endPage = Math.min(totalPages, startPage + maxPagesToShow - 1);

  if (endPage - startPage < maxPagesToShow - 1) {
    startPage = Math.max(1, endPage - maxPagesToShow + 1);
  }

  for (let i = startPage; i <= endPage; i++) {
    pageNumbers.push(i);
  }

  const prevDisabled = wilayahCurrentPage === 1 ? 'disabled' : '';
  const nextDisabled = wilayahCurrentPage === totalPages ? 'disabled' : '';

  container.innerHTML = `
    <div class="flex items-center space-x-2 text-slate-600 text-xs font-medium">
      <span>Menampilkan <strong>${start}</strong> - <strong>${end}</strong> dari <strong>${Number(totalItems).toLocaleString('id-ID')}</strong> wilayah</span>
      <span class="text-slate-300">•</span>
      <span class="text-slate-500">Halaman <strong>${wilayahCurrentPage}</strong> dari <strong>${totalPages}</strong></span>
    </div>

    <div class="flex items-center space-x-1 sm:space-x-1.5">
      <button type="button" onclick="setWilayahPage(1)" class="pagination-btn" ${prevDisabled} title="Halaman Pertama">
        «
      </button>
      <button type="button" onclick="setWilayahPage(${wilayahCurrentPage - 1})" class="pagination-btn" ${prevDisabled} title="Halaman Sebelumnya">
        ‹
      </button>

      ${startPage > 1 ? `<button type="button" onclick="setWilayahPage(1)" class="pagination-btn">1</button>${startPage > 2 ? '<span class="px-1 text-slate-400">...</span>' : ''}` : ''}

      ${pageNumbers.map(num => `
        <button type="button" onclick="setWilayahPage(${num})" class="pagination-btn ${num === wilayahCurrentPage ? 'active' : ''}">
          ${num}
        </button>
      `).join('')}

      ${endPage < totalPages ? `${endPage < totalPages - 1 ? '<span class="px-1 text-slate-400">...</span>' : ''}<button type="button" onclick="setWilayahPage(${totalPages})" class="pagination-btn">${totalPages}</button>` : ''}

      <button type="button" onclick="setWilayahPage(${wilayahCurrentPage + 1})" class="pagination-btn" ${nextDisabled} title="Halaman Berikutnya">
        ›
      </button>
      <button type="button" onclick="setWilayahPage(${totalPages})" class="pagination-btn" ${nextDisabled} title="Halaman Terakhir">
        »
      </button>
    </div>

    <div class="flex items-center space-x-2 text-xs">
      <span class="text-slate-500">Per halaman:</span>
      <select onchange="changeWilayahRowsPerPage(this.value)" class="px-2 py-1 rounded-lg border border-slate-300 bg-white font-semibold text-slate-700 text-xs focus:ring-1 focus:ring-teal-500">
        <option value="10" ${wilayahRowsPerPage === 10 ? 'selected' : ''}>10 (Default)</option>
        <option value="25" ${wilayahRowsPerPage === 25 ? 'selected' : ''}>25</option>
        <option value="50" ${wilayahRowsPerPage === 50 ? 'selected' : ''}>50</option>
        <option value="100" ${wilayahRowsPerPage === 100 ? 'selected' : ''}>100</option>
      </select>
    </div>
  `;
}

function setWilayahPage(page) {
  wilayahCurrentPage = Number(page);
  renderWilayahTable();
  const section = document.getElementById('sectionWilayah');
  if (section && typeof section.scrollIntoView === 'function') {
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function changeWilayahRowsPerPage(limit) {
  wilayahRowsPerPage = parseInt(limit, 10) || 10;
  wilayahCurrentPage = 1;
  renderWilayahTable();
}

function openWilayahModal() {
  document.getElementById('wil_id').value = '';
  document.getElementById('wil_nama').value = '';
  document.getElementById('modalWilayahTitle').textContent = 'Tambah Master Wilayah';
  const modal = document.getElementById('modalWilayah');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  setTimeout(() => {
    const input = document.getElementById('wil_nama');
    if (input) input.focus();
  }, 50);
}

function editWilayah(id) {
  const item = stateWilayah.find(w => String(w.id) === String(id));
  if (!item) return;
  document.getElementById('wil_id').value = item.id;
  document.getElementById('wil_nama').value = item.nama_wilayah || '';
  document.getElementById('modalWilayahTitle').textContent = 'Edit Master Wilayah';
  const modal = document.getElementById('modalWilayah');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  setTimeout(() => {
    const input = document.getElementById('wil_nama');
    if (input) input.focus();
  }, 50);
}

function closeWilayahModal() {
  const modal = document.getElementById('modalWilayah');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

async function submitWilayahForm(e) {
  e.preventDefault();
  const id = document.getElementById('wil_id').value.trim();
  const nama_wilayah = document.getElementById('wil_nama').value.trim();

  if (!nama_wilayah) {
    twAlert('Nama Wilayah Kosong', 'Silakan isi nama wilayah terlebih dahulu.', 'warning');
    return;
  }

  const btn = document.getElementById('btnSubmitWilayah');
  if (btn) {
    btn.disabled = true;
    btn.textContent = '⏳ Menyimpan...';
  }

  try {
    const isEdit = Boolean(id);
    const action = isEdit ? 'updateWilayah' : 'createWilayah';
    const payload = isEdit ? { id, nama_wilayah } : { nama_wilayah };
    const res = await callBackend(action, payload);

    if (res && res.status === 'success') {
      if (isEdit) {
        const idx = stateWilayah.findIndex(w => String(w.id) === String(id));
        if (idx !== -1) {
          stateWilayah[idx] = res.data || { id: Number(id), nama_wilayah };
        }
      } else if (res.data) {
        stateWilayah.push(res.data);
      } else {
        await loadWilayahData();
      }
      closeWilayahModal();
      renderWilayahTable();
      if (typeof renderUangHarianTable === 'function') {
        renderUangHarianTable();
      }
      twAlert('Berhasil Disimpan', isEdit ? 'Data wilayah berhasil diperbarui!' : 'Data wilayah baru berhasil ditambahkan!', 'success');
    }
  } catch (err) {
    twAlert('Gagal Menyimpan Wilayah', err.message, 'error');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = '💾 Simpan Wilayah';
    }
  }
}

async function hapusWilayah(id) {
  const item = stateWilayah.find(w => String(w.id) === String(id));
  const namaLabel = item ? item.nama_wilayah : `#${id}`;

  const ok = await twConfirm(
    'Hapus Data Wilayah?',
    `Apakah Anda yakin ingin menghapus wilayah "${namaLabel}" dari database?`,
    { type: 'warning', confirmText: 'Ya, Hapus', cancelText: 'Batal', danger: true }
  );
  if (!ok) return;

  try {
    await callBackend('deleteWilayah', { id });
    stateWilayah = stateWilayah.filter(w => String(w.id) !== String(id));
    renderWilayahTable();
    if (typeof renderUangHarianTable === 'function') {
      renderUangHarianTable();
    }
    twAlert('Berhasil Dihapus', `Wilayah "${namaLabel}" berhasil dihapus dari database.`, 'success');
  } catch (err) {
    twAlert('Gagal Menghapus Wilayah', err.message, 'error');
  }
}

async function loadUangHarianData() {
  try {
    const res = await callBackend('getHargaHarian');
    if (res && res.status === 'success' && Array.isArray(res.data)) {
      stateHargaHarian = res.data;
      if (document.getElementById('countUangHarianTab')) {
        document.getElementById('countUangHarianTab').textContent = stateHargaHarian.length;
      }
      renderUangHarianTable();
    }
  } catch (err) {
    console.error('Gagal mengambil data uang harian:', err);
  }
}

function getNamaWilayahById(idWilayah, fallbackName = '') {
  const found = (stateWilayah || []).find(w => String(w.id) === String(idWilayah));
  if (found && found.nama_wilayah) return found.nama_wilayah;
  return fallbackName || `Wilayah #${idWilayah}`;
}

function getFilteredUangHarian() {
  const input = document.getElementById('searchUangHarian');
  const kw = (input ? input.value : '').toLowerCase().trim();
  const list = Array.isArray(stateHargaHarian) ? stateHargaHarian : [];
  if (!kw) return list;
  return list.filter(h => {
    const namaWil = getNamaWilayahById(h.id_wilayah, h.nama_wilayah);
    const str = `${h.id || ''} ${namaWil} ${h.harga_luar1 || h.harga1 || ''} ${h.harga_luar2 || h.harga2 || ''} ${h.harga_dalam || ''}`.toLowerCase();
    return str.includes(kw);
  });
}

function onUangHarianFilterChange() {
  uangHarianCurrentPage = 1;
  renderUangHarianTable();
}

function renderUangHarianTable() {
  const tbody = document.getElementById('tbodyUangHarian');
  if (!tbody) return;

  const countTab = document.getElementById('countUangHarianTab');
  if (countTab) countTab.textContent = (stateHargaHarian || []).length;

  const filtered = getFilteredUangHarian();
  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / uangHarianRowsPerPage));

  if (uangHarianCurrentPage > totalPages) {
    uangHarianCurrentPage = totalPages;
  }
  if (uangHarianCurrentPage < 1) {
    uangHarianCurrentPage = 1;
  }

  const startIdx = (uangHarianCurrentPage - 1) * uangHarianRowsPerPage;
  const endIdx = Math.min(startIdx + uangHarianRowsPerPage, totalItems);
  const pageItems = filtered.slice(startIdx, endIdx);

  if (pageItems.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="py-12 text-center text-slate-400"><div class="flex flex-col items-center justify-center gap-1"><span>🔍</span><span class="font-medium text-slate-500">Data uang harian tidak ditemukan.</span><span class="text-xs text-slate-400">Coba gunakan kata kunci pencarian lain atau tambah data uang harian baru.</span></div></td></tr>`;
    renderUangHarianPagination(0, 0, 0, 1);
    return;
  }

  tbody.innerHTML = pageItems.map((h, idx) => {
    const rowNo = startIdx + idx + 1;
    const namaWilayah = getNamaWilayahById(h.id_wilayah, h.nama_wilayah);
    const harga1 = Number(h.harga_luar1 ?? h.harga1 ?? 0);
    const harga2 = Number(h.harga_luar2 ?? h.harga2 ?? 0);
    const hargaDalam = Number(h.harga_dalam ?? 0);

    return `
      <tr class="hover:bg-slate-50 transition border-b border-slate-100">
        <td class="py-3 px-4 text-center font-semibold text-slate-500 text-xs">${rowNo}</td>
        <td class="py-3 px-4">
          <div class="flex items-center gap-2">
            <span class="px-2 py-0.5 rounded-full text-[11px] font-mono font-bold bg-teal-50 text-teal-800 border border-teal-200">#${escapeHtml(h.id_wilayah)}</span>
            <span class="font-bold text-slate-900 text-sm">${escapeHtml(namaWilayah)}</span>
          </div>
        </td>
        <td class="py-3 px-4 text-right whitespace-nowrap">
          <span class="inline-flex items-center px-2.5 py-1 rounded-lg bg-purple-50 text-purple-800 border border-purple-200 font-bold text-xs">
            ${formatRupiah(harga1)}
          </span>
        </td>
        <td class="py-3 px-4 text-right whitespace-nowrap">
          <span class="inline-flex items-center px-2.5 py-1 rounded-lg bg-amber-50 text-amber-900 border border-amber-200 font-bold text-xs">
            ${formatRupiah(harga2)}
          </span>
        </td>
        <td class="py-3 px-4 text-right whitespace-nowrap">
          <span class="inline-flex items-center px-2.5 py-1 rounded-lg bg-blue-50 text-blue-800 border border-blue-200 font-bold text-xs">
            ${formatRupiah(hargaDalam)}
          </span>
        </td>
        <td class="py-3 px-4 text-center whitespace-nowrap">
          <div class="flex items-center justify-center space-x-1.5">
            <button type="button" onclick="editUangHarian('${escapeHtml(h.id)}')" class="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold border border-blue-200 transition" title="Edit Uang Harian">✏️ Edit</button>
            <button type="button" onclick="hapusUangHarian('${escapeHtml(h.id)}')" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold border border-rose-200 transition" title="Hapus Uang Harian">🗑️ Hapus</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  renderUangHarianPagination(totalItems, startIdx + 1, endIdx, totalPages);
}

function renderUangHarianPagination(totalItems, start, end, totalPages) {
  let container = document.getElementById('uangHarianPagination');
  if (!container) return;

  if (totalItems === 0) {
    container.innerHTML = `<span class="text-xs text-slate-400">Tidak ada data uang harian untuk ditampilkan.</span>`;
    return;
  }

  let pageNumbers = [];
  const maxPagesToShow = 5;
  let startPage = Math.max(1, uangHarianCurrentPage - 2);
  let endPage = Math.min(totalPages, startPage + maxPagesToShow - 1);

  if (endPage - startPage < maxPagesToShow - 1) {
    startPage = Math.max(1, endPage - maxPagesToShow + 1);
  }

  for (let i = startPage; i <= endPage; i++) {
    pageNumbers.push(i);
  }

  const prevDisabled = uangHarianCurrentPage === 1 ? 'disabled' : '';
  const nextDisabled = uangHarianCurrentPage === totalPages ? 'disabled' : '';

  container.innerHTML = `
    <div class="flex items-center space-x-2 text-slate-600 text-xs font-medium">
      <span>Menampilkan <strong>${start}</strong> - <strong>${end}</strong> dari <strong>${Number(totalItems).toLocaleString('id-ID')}</strong> data uang harian</span>
      <span class="text-slate-300">•</span>
      <span class="text-slate-500">Halaman <strong>${uangHarianCurrentPage}</strong> dari <strong>${totalPages}</strong></span>
    </div>

    <div class="flex items-center space-x-1 sm:space-x-1.5">
      <button type="button" onclick="setUangHarianPage(1)" class="pagination-btn" ${prevDisabled} title="Halaman Pertama">
        «
      </button>
      <button type="button" onclick="setUangHarianPage(${uangHarianCurrentPage - 1})" class="pagination-btn" ${prevDisabled} title="Halaman Sebelumnya">
        ‹
      </button>

      ${startPage > 1 ? `<button type="button" onclick="setUangHarianPage(1)" class="pagination-btn">1</button>${startPage > 2 ? '<span class="px-1 text-slate-400">...</span>' : ''}` : ''}

      ${pageNumbers.map(num => `
        <button type="button" onclick="setUangHarianPage(${num})" class="pagination-btn ${num === uangHarianCurrentPage ? 'active' : ''}">
          ${num}
        </button>
      `).join('')}

      ${endPage < totalPages ? `${endPage < totalPages - 1 ? '<span class="px-1 text-slate-400">...</span>' : ''}<button type="button" onclick="setUangHarianPage(${totalPages})" class="pagination-btn">${totalPages}</button>` : ''}

      <button type="button" onclick="setUangHarianPage(${uangHarianCurrentPage + 1})" class="pagination-btn" ${nextDisabled} title="Halaman Berikutnya">
        ›
      </button>
      <button type="button" onclick="setUangHarianPage(${totalPages})" class="pagination-btn" ${nextDisabled} title="Halaman Terakhir">
        »
      </button>
    </div>

    <div class="flex items-center space-x-2 text-xs">
      <span class="text-slate-500">Per halaman:</span>
      <select onchange="changeUangHarianRowsPerPage(this.value)" class="px-2 py-1 rounded-lg border border-slate-300 bg-white font-semibold text-slate-700 text-xs focus:ring-1 focus:ring-teal-500">
        <option value="10" ${uangHarianRowsPerPage === 10 ? 'selected' : ''}>10 (Default)</option>
        <option value="25" ${uangHarianRowsPerPage === 25 ? 'selected' : ''}>25</option>
        <option value="50" ${uangHarianRowsPerPage === 50 ? 'selected' : ''}>50</option>
        <option value="100" ${uangHarianRowsPerPage === 100 ? 'selected' : ''}>100</option>
      </select>
    </div>
  `;
}

function setUangHarianPage(page) {
  uangHarianCurrentPage = Number(page);
  renderUangHarianTable();
  const section = document.getElementById('sectionUangHarian');
  if (section && typeof section.scrollIntoView === 'function') {
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function changeUangHarianRowsPerPage(limit) {
  uangHarianRowsPerPage = parseInt(limit, 10) || 10;
  uangHarianCurrentPage = 1;
  renderUangHarianTable();
}

function populateWilayahOptionsForUangHarian(selectedWilayahId = '') {
  const select = document.getElementById('uh_id_wilayah');
  if (!select) return;
  const list = Array.isArray(stateWilayah) ? stateWilayah : [];
  select.innerHTML = `<option value="">-- Pilih Wilayah / Provinsi --</option>` +
    list.map(w => `<option value="${escapeHtml(w.id)}" ${String(w.id) === String(selectedWilayahId) ? 'selected' : ''}>#${escapeHtml(w.id)} — ${escapeHtml(w.nama_wilayah)}</option>`).join('');
}

async function openUangHarianModal() {
  if (!stateWilayah || stateWilayah.length === 0) {
    await loadWilayahData();
  }
  document.getElementById('uh_id').value = '';
  populateWilayahOptionsForUangHarian('');
  document.getElementById('uh_harga_luar1').value = '';
  document.getElementById('uh_harga_luar2').value = '';
  document.getElementById('uh_harga_dalam').value = '';
  document.getElementById('modalUangHarianTitle').textContent = 'Tambah Master Uang Harian';

  const modal = document.getElementById('modalUangHarian');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

async function editUangHarian(id) {
  if (!stateWilayah || stateWilayah.length === 0) {
    await loadWilayahData();
  }
  const item = stateHargaHarian.find(h => String(h.id) === String(id));
  if (!item) return;

  document.getElementById('uh_id').value = item.id;
  populateWilayahOptionsForUangHarian(item.id_wilayah);
  document.getElementById('uh_harga_luar1').value = Number(item.harga_luar1 ?? item.harga1 ?? 0);
  document.getElementById('uh_harga_luar2').value = Number(item.harga_luar2 ?? item.harga2 ?? 0);
  document.getElementById('uh_harga_dalam').value = Number(item.harga_dalam ?? 0);
  document.getElementById('modalUangHarianTitle').textContent = 'Edit Master Uang Harian';

  const modal = document.getElementById('modalUangHarian');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeUangHarianModal() {
  const modal = document.getElementById('modalUangHarian');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

async function submitUangHarianForm(e) {
  e.preventDefault();
  const id = document.getElementById('uh_id').value.trim();
  const id_wilayah = Number(document.getElementById('uh_id_wilayah').value || 0);
  const harga_luar1 = Number(document.getElementById('uh_harga_luar1').value || 0);
  const harga_luar2 = Number(document.getElementById('uh_harga_luar2').value || 0);
  const harga_dalam = Number(document.getElementById('uh_harga_dalam').value || 0);

  if (!id_wilayah) {
    twAlert('Pilih Wilayah', 'Silakan pilih Wilayah / Provinsi terlebih dahulu.', 'warning');
    return;
  }

  const btn = document.getElementById('btnSubmitUangHarian');
  if (btn) {
    btn.disabled = true;
    btn.textContent = '⏳ Menyimpan...';
  }

  try {
    const isEdit = Boolean(id);
    const action = isEdit ? 'updateHargaHarian' : 'createHargaHarian';
    const payload = {
      ...(isEdit ? { id } : {}),
      id_wilayah,
      harga_luar1,
      harga_luar2,
      harga_dalam
    };
    const res = await callBackend(action, payload);

    if (res && res.status === 'success') {
      if (isEdit) {
        const idx = stateHargaHarian.findIndex(h => String(h.id) === String(id));
        if (idx !== -1) {
          stateHargaHarian[idx] = res.data;
        }
      } else if (res.data) {
        stateHargaHarian.push(res.data);
      } else {
        await loadUangHarianData();
      }
      closeUangHarianModal();
      renderUangHarianTable();
      twAlert('Berhasil Disimpan', isEdit ? 'Data Master Uang Harian berhasil diperbarui!' : 'Data Master Uang Harian baru berhasil ditambahkan!', 'success');
    }
  } catch (err) {
    twAlert('Gagal Menyimpan Uang Harian', err.message, 'error');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = '💾 Simpan Uang Harian';
    }
  }
}

async function hapusUangHarian(id) {
  const item = stateHargaHarian.find(h => String(h.id) === String(id));
  const namaLabel = item ? getNamaWilayahById(item.id_wilayah, item.nama_wilayah) : `#${id}`;

  const ok = await twConfirm(
    'Hapus Data Uang Harian?',
    `Apakah Anda yakin ingin menghapus standar uang harian untuk wilayah "${namaLabel}"?`,
    { type: 'warning', confirmText: 'Ya, Hapus', cancelText: 'Batal', danger: true }
  );
  if (!ok) return;

  try {
    await callBackend('deleteHargaHarian', { id });
    stateHargaHarian = stateHargaHarian.filter(h => String(h.id) !== String(id));
    renderUangHarianTable();
    twAlert('Berhasil Dihapus', `Data uang harian untuk wilayah "${namaLabel}" berhasil dihapus.`, 'success');
  } catch (err) {
    twAlert('Gagal Menghapus Uang Harian', err.message, 'error');
  }
}

function toggleMobileSidebar() {
  const sidebar = document.getElementById('sidebarMenu');
  const backdrop = document.getElementById('sidebarBackdrop');
  if (!sidebar) return;
  const isClosed = sidebar.classList.contains('-translate-x-full');
  if (isClosed) {
    sidebar.classList.remove('-translate-x-full');
    if (backdrop) backdrop.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
  } else {
    sidebar.classList.add('-translate-x-full');
    if (backdrop) backdrop.classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
  }
}

function closeMobileSidebar() {
  const sidebar = document.getElementById('sidebarMenu');
  const backdrop = document.getElementById('sidebarBackdrop');
  if (!sidebar) return;
  if (window.innerWidth < 768) {
    sidebar.classList.add('-translate-x-full');
    if (backdrop) backdrop.classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
  }
}

function formatRupiah(num) {
  return 'Rp ' + Number(num || 0).toLocaleString('id-ID');
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function toggleSidebar() {
  if (window.innerWidth < 768) {
    toggleMobileSidebar();
  } else {
    toggleDesktopSidebar();
  }
}

function toggleDesktopSidebar() {
  const sidebar = document.getElementById('sidebarMenu');
  if (!sidebar) return;
  const isCollapsed = sidebar.classList.toggle('desktop-collapsed');
  document.body.classList.toggle('sidebar-collapsed', isCollapsed);
  localStorage.setItem('SPPD_SIDEBAR_STATE', isCollapsed ? 'collapsed' : 'expanded');
  updateSidebarToggleBtn(isCollapsed);
}

function updateSidebarToggleBtn(isCollapsed) {
  const label = document.getElementById('btnSidebarLabel');
  if (label) {
    label.textContent = isCollapsed ? 'Buka Menu' : 'Sembunyikan';
  }
}

window.addEventListener('DOMContentLoaded', () => {
  const savedSidebar = localStorage.getItem('SPPD_SIDEBAR_STATE');
  if (savedSidebar === 'collapsed' && window.innerWidth >= 768) {
    const sidebar = document.getElementById('sidebarMenu');
    if (sidebar) sidebar.classList.add('desktop-collapsed');
    document.body.classList.add('sidebar-collapsed');
    updateSidebarToggleBtn(true);
  }
});

// Global Window Exports for UI onclick handlers
window.toggleSidebar = toggleSidebar;
window.toggleDesktopSidebar = toggleDesktopSidebar;
window.toggleMobileSidebar = toggleMobileSidebar;
window.closeMobileSidebar = closeMobileSidebar;
window.switchTab = switchTab;
window.loadInitialData = loadInitialData;
window.openSppdModal = openSppdModal;
window.closeSppdModal = closeSppdModal;
window.openPaguModal = openPaguModal;
window.closePaguModal = closePaguModal;
window.savePaguConfig = savePaguConfig;
window.exportRekapExcel = exportRekapExcel;
window.cetakRekapSppd = cetakRekapSppd;
window.formatRupiah = formatRupiah;
window.formatTanggalIndo = formatTanggalIndo;
window.escapeHtml = escapeHtml;
window.openDocConfigModal = openDocConfigModal;
window.closeDocConfigModal = closeDocConfigModal;
window.confirmPrintDoc = confirmPrintDoc;
window.triggerPrint = triggerPrint;
window.editSppd = editSppd;
window.hapusSppd = hapusSppd;
window.printSppd = printSppd;
window.submitSppdForm = submitSppdForm;
window.hitungTotalForm = hitungTotalForm;
window.onJenisPerjalananChange = onJenisPerjalananChange;
window.onWilayahTujuanChange = onWilayahTujuanChange;
window.onPerihalChange = onPerihalChange;
window.updateTarifUangHarianOtomatis = updateTarifUangHarianOtomatis;
window.toggleSelectOne = toggleSelectOne;
window.toggleSelectAll = toggleSelectAll;
window.renderSppdTable = renderSppdTable;
window.onSppdFilterChange = onSppdFilterChange;
window.setSppdPage = setSppdPage;
window.changeSppdRowsPerPage = changeSppdRowsPerPage;
window.renderStats = renderStats;
window.renderPaguAlerts = renderPaguAlerts;
window.toggleMobileDashboard = toggleMobileDashboard;
window.cekLimitPegawaiForm = cekLimitPegawaiForm;
window.pilihPegawaiItem = pilihPegawaiItem;
window.filterDropdownPegawai = filterDropdownPegawai;
window.updateReviewLivePreview = updateReviewLivePreview;
window.updateDateLabelsPreview = updateDateLabelsPreview;
window.toSentenceCase = toSentenceCase;
window.openBulkEditModal = openBulkEditModal;
window.closeBulkEditModal = closeBulkEditModal;
window.submitBulkEdit = submitBulkEdit;
window.cekAlertPegawaiSama = cekAlertPegawaiSama;
window.findBentrokTanggalPegawai = findBentrokTanggalPegawai;
window.resolveKuotaPerjalananPegawai = resolveKuotaPerjalananPegawai;
window.hitungRealisasiHariPegawai = hitungRealisasiHariPegawai;
window.getStandarBiayaTransport = getStandarBiayaTransport;
window.cekApakahTransportBbmMelebihiPagu = cekApakahTransportBbmMelebihiPagu;
window.hitungTotalTupOtomatisModal = hitungTotalTupOtomatisModal;
window.hitungTotalPaguMurniPerubahanModal = hitungTotalPaguMurniPerubahanModal;
window.renderWilayahTable = renderWilayahTable;
window.onWilayahFilterChange = onWilayahFilterChange;
window.setWilayahPage = setWilayahPage;
window.changeWilayahRowsPerPage = changeWilayahRowsPerPage;
window.openWilayahModal = openWilayahModal;
window.editWilayah = editWilayah;
window.closeWilayahModal = closeWilayahModal;
window.submitWilayahForm = submitWilayahForm;
window.hapusWilayah = hapusWilayah;
window.renderUangHarianTable = renderUangHarianTable;
window.onUangHarianFilterChange = onUangHarianFilterChange;
window.setUangHarianPage = setUangHarianPage;
window.changeUangHarianRowsPerPage = changeUangHarianRowsPerPage;
window.openUangHarianModal = openUangHarianModal;
window.editUangHarian = editUangHarian;
window.closeUangHarianModal = closeUangHarianModal;
window.submitUangHarianForm = submitUangHarianForm;
window.hapusUangHarian = hapusUangHarian;

/**
 * ============================================================================
 * FITUR CETAK KESELURUHAN & TIAP-TIAP RINCIAN TAMPILAN DASHBOARD (ALAT CETAK)
 * ============================================================================
 */
function getDashboardPrintSectionLabel(sectionKey) {
  const labels = {
    ALL: 'Laporan Lengkap Keseluruhan Tampilan Dashboard E-SPPD TA 2026',
    PAGU_MURNI_PERUBAHAN: 'Rincian Pagu Murni vs Pagu Perubahan, Realisasi & Selisih Anggaran',
    KONTROL_PAGU_8_KARTU: 'Rincian 8 Kartu Kontrol Pagu Anggaran (Total, Dalam, Luar, Tol, UP, TUP, TW, TM)',
    RINGKASAN_5_KARTU: 'Rincian 5 Kartu Ringkasan Realisasi & Proporsi Keseluruhan',
    REALISASI_PER_UP: 'Rincian Realisasi Tiap Pencairan (UP & TUP)',
    REALISASI_TRIWULAN: 'Rincian Realisasi Per Triwulan (TW I – TW IV)',
    REALISASI_BIDANG: 'Rincian Realisasi Per Bidang / Unit Kerja (1 Tahun)',
    FREKUENSI_PEGAWAI: 'Rincian Total Keberangkatan Pegawai (Frekuensi Per Orang 1 Tahun)',
    TABEL_REKAP_PENCAIRAN: 'Rincian Tabel Rekapitulasi Pencairan per Jenis Perjalanan',
    PENGELOMPOKAN_TUJUAN_PERIHAL: 'Laporan Pengelompokan Berdasarkan Tujuan Perjalanan & Perihal Perjalanan'
  };
  return labels[sectionKey] || labels.ALL;
}

function buildHtmlCetakDashboardSection(sectionKey = 'ALL') {
  const pTotals = getPaguTotals();
  const allItems = Array.isArray(stateSppd) ? stateSppd : [];
  const filteredItems = getFilteredSppd();
  const filterUpVal = document.getElementById('filterUp') ? document.getElementById('filterUp').value : 'ALL';
  const filterJenisVal = document.getElementById('filterJenis') ? document.getElementById('filterJenis').value : 'ALL';
  const upTarget = (filterUpVal === 'ALL' || filterUpVal === 'TUP') ? 'UP 1' : filterUpVal;
  const twTarget = document.getElementById('selectPantauTriwulan') ? document.getElementById('selectPantauTriwulan').value : 'TW4';
  const tmTarget = document.getElementById('selectPantauTrimester') ? document.getElementById('selectPantauTrimester').value : 'TM3';

  const realTotalAll = allItems.reduce((a, x) => a + Number(x.total_biaya || 0), 0);
  const realDalamAll = allItems.filter(x => x.jenis_perjalanan === 'Dalam Daerah').reduce((a, x) => a + Number(x.total_biaya || 0), 0);
  const realLuarAll = allItems.filter(x => x.jenis_perjalanan === 'Luar Daerah').reduce((a, x) => a + Number(x.total_biaya || 0), 0);
  const realEtolAll = allItems.filter(x => x.jenis_perjalanan === 'E-Tol').reduce((a, x) => a + Number(x.total_biaya || 0), 0);
  const realPerjadinAll = realDalamAll + realLuarAll;

  const cntDalamAll = allItems.filter(x => x.jenis_perjalanan === 'Dalam Daerah').length;
  const cntLuarAll = allItems.filter(x => x.jenis_perjalanan === 'Luar Daerah').length;
  const cntEtolAll = allItems.filter(x => x.jenis_perjalanan === 'E-Tol').length;

  const realUp = allItems.filter(x => String(x.no_up || 'UP 1') === upTarget).reduce((a, x) => a + Number(x.total_biaya || 0), 0);
  const realTup = allItems.filter(x => String(x.no_up || '') === 'TUP').reduce((a, x) => a + Number(x.total_biaya || 0), 0);
  const realTw = allItems.filter(x => getTriwulanFromDate(x.tgl_berangkat) === twTarget).reduce((a, x) => a + Number(x.total_biaya || 0), 0);
  const realTm = allItems.filter(x => getTrimesterFromDate(x.tgl_berangkat) === tmTarget).reduce((a, x) => a + Number(x.total_biaya || 0), 0);
  const paguTupVal = Number(PAGU_CONFIG.perTup ?? DEFAULT_PAGU.perTup);

  const thStyle = 'border:1px solid #000;padding:5px 6px;background:#f1f5f9;font-weight:bold;text-align:center;';
  const tdStyle = 'border:1px solid #000;padding:4px 6px;';
  const tdRight = 'border:1px solid #000;padding:4px 6px;text-align:right;white-space:nowrap;';
  const tdCenter = 'border:1px solid #000;padding:4px 6px;text-align:center;';

  const sectionsHtml = [];

  // 1) RINCIAN REALISASI & SELISIH (REALISASI - PAGU MURNI / PAGU PERUBAHAN) PER JENIS PERJALANAN
  if (sectionKey === 'ALL' || sectionKey === 'PAGU_MURNI_PERUBAHAN') {
    const rinc = getRincianSelisihPerJenis(pTotals, allItems);
    const rowPrint = (r) => `
            <tr>
              <td style="${tdCenter}">${r.no}</td>
              <td style="${tdStyle}"><strong>${r.uraian}</strong><br><span style="font-size:7.5pt;color:#475569;">Kodring: ${r.kodring} (${r.jumlah} Dokumen)</span></td>
              <td style="${tdRight}">${formatRupiah(r.murni)}</td>
              <td style="${tdRight}">${formatRupiah(r.perubahan)}</td>
              <td style="${tdRight};font-weight:bold;">${formatRupiah(r.realisasi)}</td>
              <td style="${tdCenter}">${r.pctMurni.toFixed(1)}%</td>
              <td style="${tdCenter}">${r.pctPerubahan.toFixed(1)}%</td>
              <td style="${tdRight};font-weight:bold;">${formatSelisihSigned(r.selisihMurni)}</td>
              <td style="${tdRight};font-weight:bold;">${formatSelisihSigned(r.selisihPerubahan)}</td>
            </tr>`;
    const totalPrint = (label, t, bg) => `
            <tr style="background:${bg};font-weight:bold;">
              <td colspan="2" style="${tdStyle}">${label}</td>
              <td style="${tdRight}">${formatRupiah(t.murni)}</td>
              <td style="${tdRight}">${formatRupiah(t.perubahan)}</td>
              <td style="${tdRight}">${formatRupiah(t.realisasi)}</td>
              <td style="${tdCenter}">${t.pctMurni.toFixed(1)}%</td>
              <td style="${tdCenter}">${t.pctPerubahan.toFixed(1)}%</td>
              <td style="${tdRight}">${formatSelisihSigned(t.selisihMurni)}</td>
              <td style="${tdRight}">${formatSelisihSigned(t.selisihPerubahan)}</td>
            </tr>`;

    sectionsHtml.push(`
      <div style="margin-bottom:16px;page-break-inside:avoid;">
        <div style="font-weight:bold;font-size:10.5pt;margin-bottom:6px;text-transform:uppercase;color:#0f172a;border-left:4px solid #0d9488;padding-left:8px;">
          A. REALISASI &amp; SELISIH TERHADAP PAGU MURNI DAN PAGU PERUBAHAN PER JENIS PERJALANAN
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:8.5pt;">
          <thead>
            <tr>
              <th style="${thStyle}width:30px;">NO</th>
              <th style="${thStyle}">JENIS PERJALANAN &amp; KODE REKENING</th>
              <th style="${thStyle}">PAGU MURNI (RP)</th>
              <th style="${thStyle}">PAGU PERUBAHAN (RP)</th>
              <th style="${thStyle}">REALISASI (RP)</th>
              <th style="${thStyle}">% MURNI</th>
              <th style="${thStyle}">% PERUB</th>
              <th style="${thStyle}">SELISIH (REALISASI - PAGU MURNI)</th>
              <th style="${thStyle}">SELISIH (REALISASI - PAGU PERUBAHAN)</th>
            </tr>
          </thead>
          <tbody>
            ${rinc.rows.map(rowPrint).join('')}
            ${totalPrint('TOTAL PERJALANAN DINAS (LUAR + DALAM DAERAH)', rinc.totalPerjadin, '#f8fafc')}
            ${totalPrint('TOTAL KESELURUHAN (PERJALANAN DINAS + JASA JALAN/E-TOL)', rinc.totalAll, '#ecfdf5')}
          </tbody>
        </table>
        <div style="font-size:7.5pt;color:#475569;margin-top:4px;">Keterangan: Selisih bertanda minus (-) berarti realisasi masih di bawah pagu (sisa anggaran); bertanda plus (+) berarti realisasi melampaui pagu.</div>
      </div>
    `);
  }

  // 2) RINCIAN 8 KARTU KONTROL PAGU ANGGARAN
  if (sectionKey === 'ALL' || sectionKey === 'KONTROL_PAGU_8_KARTU') {
    const cards8 = [
      { label: '1. Pagu Total Perjadin (Perubahan)', pagu: pTotals.perubahanTotal, real: realPerjadinAll, ket: `Pagu Murni: ${formatRupiah(pTotals.murniTotal)} | Real-Murni: ${formatSelisihSigned(realPerjadinAll - pTotals.murniTotal)} | Real-Perubahan: ${formatSelisihSigned(realPerjadinAll - pTotals.perubahanTotal)}` },
      { label: '2. Dalam Daerah (5.1.02.04.001.00003)', pagu: pTotals.dalamPerubahan, real: realDalamAll, ket: `Pagu Murni: ${formatRupiah(pTotals.dalamMurni)} | Real-Murni: ${formatSelisihSigned(realDalamAll - pTotals.dalamMurni)} | Real-Perubahan: ${formatSelisihSigned(realDalamAll - pTotals.dalamPerubahan)}` },
      { label: '3. Luar Daerah (5.1.02.04.001.00001)', pagu: pTotals.luarPerubahan, real: realLuarAll, ket: `Pagu Murni: ${formatRupiah(pTotals.luarMurni)} | Real-Murni: ${formatSelisihSigned(realLuarAll - pTotals.luarMurni)} | Real-Perubahan: ${formatSelisihSigned(realLuarAll - pTotals.luarPerubahan)}` },
      { label: '4. Jasa Jalan/Tol (5.1.02.02.01.0054)', pagu: pTotals.etol, real: realEtolAll, ket: 'Total TW 1–TW 4' },
      { label: `5. Pagu Pencairan (${upTarget})`, pagu: Number(PAGU_CONFIG.perUp || 0), real: realUp, ket: `Tahap ${upTarget}` },
      { label: '6. Pagu TUP', pagu: paguTupVal, real: realTup, ket: 'Tambahan Uang Persediaan' },
      { label: `7. Pagu Triwulan (${twTarget})`, pagu: Number(PAGU_CONFIG.perTriwulan || 0), real: realTw, ket: `Periode ${twTarget}` },
      { label: `8. Pagu Trimester (${tmTarget})`, pagu: Number(PAGU_CONFIG.perTrimester || 0), real: realTm, ket: `Periode ${tmTarget}` }
    ];

    sectionsHtml.push(`
      <div style="margin-bottom:16px;page-break-inside:avoid;">
        <div style="font-weight:bold;font-size:10.5pt;margin-bottom:6px;text-transform:uppercase;color:#0f172a;border-left:4px solid #0284c7;padding-left:8px;">
          B. RINCIAN 8 KARTU KONTROL PAGU ANGGARAN (1.02.01.2.06.0009)
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:8.5pt;">
          <thead>
            <tr>
              <th style="${thStyle}">KATEGORI KONTROL PAGU</th>
              <th style="${thStyle}">PAGU ANGGARAN (RP)</th>
              <th style="${thStyle}">REALISASI (RP)</th>
              <th style="${thStyle}">SELISIH / SISA PAGU (RP)</th>
              <th style="${thStyle}">% SERAPAN</th>
              <th style="${thStyle}">KETERANGAN / RINCIAN MURNI</th>
            </tr>
          </thead>
          <tbody>
            ${cards8.map(c => {
              const sisa = c.pagu - c.real;
              const pct = c.pagu > 0 ? ((c.real / c.pagu) * 100).toFixed(1) : '0.0';
              return `
                <tr>
                  <td style="${tdStyle};font-weight:bold;">${escapeHtml(c.label)}</td>
                  <td style="${tdRight}">${formatRupiah(c.pagu)}</td>
                  <td style="${tdRight};font-weight:bold;">${formatRupiah(c.real)}</td>
                  <td style="${tdRight};font-weight:bold;">${formatRupiah(sisa)}</td>
                  <td style="${tdCenter}">${pct}%</td>
                  <td style="${tdStyle};font-size:8pt;">${escapeHtml(c.ket)}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `);
  }

  // 3) RINCIAN 5 KARTU RINGKASAN REALISASI & PROPORSI KESELURUHAN
  if (sectionKey === 'ALL' || sectionKey === 'RINGKASAN_5_KARTU') {
    const fDalam = filteredItems.filter(x => x.jenis_perjalanan === 'Dalam Daerah');
    const fLuar = filteredItems.filter(x => x.jenis_perjalanan === 'Luar Daerah');
    const fEtol = filteredItems.filter(x => x.jenis_perjalanan === 'E-Tol');
    const rpDalam = fDalam.reduce((a, x) => a + Number(x.total_biaya || 0), 0);
    const rpLuar = fLuar.reduce((a, x) => a + Number(x.total_biaya || 0), 0);
    const rpEtol = fEtol.reduce((a, x) => a + Number(x.total_biaya || 0), 0);
    const rpTot = rpDalam + rpLuar + rpEtol;

    sectionsHtml.push(`
      <div style="margin-bottom:16px;page-break-inside:avoid;">
        <div style="font-weight:bold;font-size:10.5pt;margin-bottom:6px;text-transform:uppercase;color:#0f172a;border-left:4px solid #7c3aed;padding-left:8px;">
          C. RINCIAN 5 KARTU RINGKASAN REALISASI &amp; PROPORSI KESELURUHAN (FILTER: ${escapeHtml(filterUpVal)} / ${escapeHtml(filterJenisVal)})
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:8.5pt;">
          <thead>
            <tr>
              <th style="${thStyle}width:35px;">NO</th>
              <th style="${thStyle}">KOMPONEN RINGKASAN</th>
              <th style="${thStyle}">KODE REKENING</th>
              <th style="${thStyle}">FREKUENSI / DOKUMEN</th>
              <th style="${thStyle}">TOTAL REALISASI (RP)</th>
              <th style="${thStyle}">PROPORSI (%)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="${tdCenter}">1</td>
              <td style="${tdStyle};font-weight:bold;">Belanja Perjalanan Dinas Dalam Daerah</td>
              <td style="${tdCenter}">5.1.02.04.001.00003</td>
              <td style="${tdCenter}">${fDalam.length} Kali</td>
              <td style="${tdRight};font-weight:bold;">${formatRupiah(rpDalam)}</td>
              <td style="${tdCenter}">${rpTot > 0 ? ((rpDalam / rpTot) * 100).toFixed(1) : '0.0'}%</td>
            </tr>
            <tr>
              <td style="${tdCenter}">2</td>
              <td style="${tdStyle};font-weight:bold;">Belanja Perjalanan Dinas Biasa / Luar Daerah</td>
              <td style="${tdCenter}">5.1.02.04.001.00001</td>
              <td style="${tdCenter}">${fLuar.length} Kali</td>
              <td style="${tdRight};font-weight:bold;">${formatRupiah(rpLuar)}</td>
              <td style="${tdCenter}">${rpTot > 0 ? ((rpLuar / rpTot) * 100).toFixed(1) : '0.0'}%</td>
            </tr>
            <tr>
              <td style="${tdCenter}">3</td>
              <td style="${tdStyle};font-weight:bold;">Belanja Jasa Jalan / E-Tol</td>
              <td style="${tdCenter}">5.1.02.02.01.0054</td>
              <td style="${tdCenter}">${fEtol.length} Kali</td>
              <td style="${tdRight};font-weight:bold;">${formatRupiah(rpEtol)}</td>
              <td style="${tdCenter}">${rpTot > 0 ? ((rpEtol / rpTot) * 100).toFixed(1) : '0.0'}%</td>
            </tr>
            <tr style="background:#f8fafc;font-weight:bold;">
              <td colspan="3" style="${tdStyle}">TOTAL REALISASI GABUNGAN</td>
              <td style="${tdCenter}">${filteredItems.length} Dokumen</td>
              <td style="${tdRight}">${formatRupiah(rpTot)}</td>
              <td style="${tdCenter}">100.0%</td>
            </tr>
          </tbody>
        </table>
      </div>
    `);
  }

  // Kelompokkan per UP untuk bagian D dan H
  const upGroups = new Map();
  allItems.forEach(item => {
    const up = String(item.no_up || 'UP 1').trim();
    if (!upGroups.has(up)) {
      upGroups.set(up, { dalamCount: 0, dalamRp: 0, luarCount: 0, luarRp: 0, etolCount: 0, etolRp: 0, totalCount: 0, totalRp: 0 });
    }
    const g = upGroups.get(up);
    const biaya = Number(item.total_biaya || 0);
    if (item.jenis_perjalanan === 'Dalam Daerah') { g.dalamCount++; g.dalamRp += biaya; }
    else if (item.jenis_perjalanan === 'Luar Daerah') { g.luarCount++; g.luarRp += biaya; }
    else if (item.jenis_perjalanan === 'E-Tol') { g.etolCount++; g.etolRp += biaya; }
    g.totalCount++;
    g.totalRp += biaya;
  });
  const sortedUps = Array.from(upGroups.keys()).sort((a, b) => {
    if (a === 'TUP') return 1;
    if (b === 'TUP') return -1;
    return (parseInt(a.replace(/\D+/g, ''), 10) || 999) - (parseInt(b.replace(/\D+/g, ''), 10) || 999);
  });

  // 4) & 8) RINCIAN REALISASI TIAP PENCAIRAN (UP & TUP) / TABEL REKAP PENCAIRAN
  if (sectionKey === 'ALL' || sectionKey === 'REALISASI_PER_UP' || sectionKey === 'TABEL_REKAP_PENCAIRAN') {
    const paguUpStd = Number(PAGU_CONFIG.perUp || 100000000);
    const paguTupStd = Number(PAGU_CONFIG.perTup || 100000000);

    sectionsHtml.push(`
      <div style="margin-bottom:16px;page-break-inside:avoid;">
        <div style="font-weight:bold;font-size:10.5pt;margin-bottom:6px;text-transform:uppercase;color:#0f172a;border-left:4px solid #059669;padding-left:8px;">
          D. RINCIAN REALISASI TIAP PENCAIRAN (UP &amp; TUP) PER JENIS PERJALANAN
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:8.5pt;">
          <thead>
            <tr>
              <th style="${thStyle}width:30px;">NO</th>
              <th style="${thStyle}">TAHAP PENCAIRAN</th>
              <th style="${thStyle}">DALAM DAERAH (.0003)</th>
              <th style="${thStyle}">LUAR DAERAH (.0001)</th>
              <th style="${thStyle}">BELANJA E-TOL (.0054)</th>
              <th style="${thStyle}">TOTAL REALISASI</th>
              <th style="${thStyle}">PAGU TAHAP</th>
              <th style="${thStyle}">SELISIH / SISA TAHAP</th>
            </tr>
          </thead>
          <tbody>
            ${sortedUps.map((up, idx) => {
              const g = upGroups.get(up);
              const pTahap = up === 'TUP' ? paguTupStd : paguUpStd;
              const sisaTahap = pTahap - g.totalRp;
              return `
                <tr>
                  <td style="${tdCenter}">${idx + 1}</td>
                  <td style="${tdStyle};font-weight:bold;">${escapeHtml(up)} (${g.totalCount} Dok)</td>
                  <td style="${tdRight}">${formatRupiah(g.dalamRp)} <span style="font-size:7.5pt;color:#64748b;">(${g.dalamCount}x)</span></td>
                  <td style="${tdRight}">${formatRupiah(g.luarRp)} <span style="font-size:7.5pt;color:#64748b;">(${g.luarCount}x)</span></td>
                  <td style="${tdRight}">${formatRupiah(g.etolRp)} <span style="font-size:7.5pt;color:#64748b;">(${g.etolCount}x)</span></td>
                  <td style="${tdRight};font-weight:bold;">${formatRupiah(g.totalRp)}</td>
                  <td style="${tdRight}">${formatRupiah(pTahap)}</td>
                  <td style="${tdRight};font-weight:bold;">${formatRupiah(sisaTahap)}</td>
                </tr>
              `;
            }).join('')}
            <tr style="background:#f8fafc;font-weight:bold;">
              <td colspan="2" style="${tdStyle}">TOTAL KESELURUHAN PENCAIRAN</td>
              <td style="${tdRight}">${formatRupiah(realDalamAll)} (${cntDalamAll}x)</td>
              <td style="${tdRight}">${formatRupiah(realLuarAll)} (${cntLuarAll}x)</td>
              <td style="${tdRight}">${formatRupiah(realEtolAll)} (${cntEtolAll}x)</td>
              <td style="${tdRight}">${formatRupiah(realTotalAll)} (${allItems.length} Dok)</td>
              <td style="${tdRight}">${formatRupiah(pTotals.perubahanTotal)}</td>
              <td style="${tdRight}">${formatRupiah(pTotals.perubahanTotal - realPerjadinAll)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    `);
  }

  // 5) RINCIAN REALISASI PER TRIWULAN (TW I - TW IV)
  if (sectionKey === 'ALL' || sectionKey === 'REALISASI_TRIWULAN') {
    const paguTw = Number(PAGU_CONFIG.perTriwulan || 210871900);
    const twDefs = [
      { key: 'TW1', title: 'Triwulan I (Januari – Maret)' },
      { key: 'TW2', title: 'Triwulan II (April – Juni)' },
      { key: 'TW3', title: 'Triwulan III (Juli – September)' },
      { key: 'TW4', title: 'Triwulan IV (Oktober – Desember)' }
    ];

    sectionsHtml.push(`
      <div style="margin-bottom:16px;page-break-inside:avoid;">
        <div style="font-weight:bold;font-size:10.5pt;margin-bottom:6px;text-transform:uppercase;color:#0f172a;border-left:4px solid #2563eb;padding-left:8px;">
          E. RINCIAN REALISASI PER TRIWULAN (TW I – TW IV)
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:8.5pt;">
          <thead>
            <tr>
              <th style="${thStyle}">TRIWULAN</th>
              <th style="${thStyle}">DALAM DAERAH</th>
              <th style="${thStyle}">LUAR DAERAH</th>
              <th style="${thStyle}">BELANJA E-TOL</th>
              <th style="${thStyle}">TOTAL REALISASI TW</th>
              <th style="${thStyle}">TARGET PAGU TW</th>
              <th style="${thStyle}">SELISIH / SISA TW</th>
              <th style="${thStyle}">TAHAP PENCAIRAN</th>
            </tr>
          </thead>
          <tbody>
            ${twDefs.map(def => {
              const list = allItems.filter(x => getTriwulanFromDate(x.tgl_berangkat || x.tgl_spt) === def.key);
              const dRp = list.filter(x => x.jenis_perjalanan === 'Dalam Daerah').reduce((a, x) => a + Number(x.total_biaya || 0), 0);
              const lRp = list.filter(x => x.jenis_perjalanan === 'Luar Daerah').reduce((a, x) => a + Number(x.total_biaya || 0), 0);
              const eRp = list.filter(x => x.jenis_perjalanan === 'E-Tol').reduce((a, x) => a + Number(x.total_biaya || 0), 0);
              const tot = dRp + lRp + eRp;
              const ups = Array.from(new Set(list.map(x => String(x.no_up || '').trim()).filter(Boolean))).join(', ') || '-';
              return `
                <tr>
                  <td style="${tdStyle};font-weight:bold;">${escapeHtml(def.title)} (${list.length} Dok)</td>
                  <td style="${tdRight}">${formatRupiah(dRp)}</td>
                  <td style="${tdRight}">${formatRupiah(lRp)}</td>
                  <td style="${tdRight}">${formatRupiah(eRp)}</td>
                  <td style="${tdRight};font-weight:bold;">${formatRupiah(tot)}</td>
                  <td style="${tdRight}">${formatRupiah(paguTw)}</td>
                  <td style="${tdRight};font-weight:bold;">${formatRupiah(paguTw - tot)}</td>
                  <td style="${tdCenter}">${escapeHtml(ups)}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `);
  }

  // 6) RINCIAN REALISASI PER BIDANG / UNIT KERJA
  if (sectionKey === 'ALL' || sectionKey === 'REALISASI_BIDANG') {
    const bidangMap = new Map();
    allItems.forEach(item => {
      const namaBidang = resolveBidangUtama(item);
      if (!bidangMap.has(namaBidang)) {
        bidangMap.set(namaBidang, { nama: namaBidang, dalamCnt: 0, dalamRp: 0, luarCnt: 0, luarRp: 0, etolCnt: 0, etolRp: 0, totalCnt: 0, totalRp: 0, pegawaiSet: new Set() });
      }
      const b = bidangMap.get(namaBidang);
      const nom = Number(item.total_biaya || 0);
      if (item.jenis_perjalanan === 'Dalam Daerah') { b.dalamCnt++; b.dalamRp += nom; }
      else if (item.jenis_perjalanan === 'Luar Daerah') { b.luarCnt++; b.luarRp += nom; }
      else if (item.jenis_perjalanan === 'E-Tol') { b.etolCnt++; b.etolRp += nom; }
      b.totalCnt++;
      b.totalRp += nom;
      const keyOrang = hapusSemuaGelar(String(item.nama || '')).toLowerCase().trim() || String(item.nip || '').trim();
      if (keyOrang) b.pegawaiSet.add(keyOrang);
    });
    const sortedBidang = Array.from(bidangMap.values()).sort((a, b) => b.totalCnt - a.totalCnt || b.totalRp - a.totalRp);

    sectionsHtml.push(`
      <div style="margin-bottom:16px;page-break-inside:avoid;">
        <div style="font-weight:bold;font-size:10.5pt;margin-bottom:6px;text-transform:uppercase;color:#0f172a;border-left:4px solid #9333ea;padding-left:8px;">
          F. RINCIAN REALISASI PER BIDANG / UNIT KERJA (${sortedBidang.length} BIDANG AKTIF)
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:8.5pt;">
          <thead>
            <tr>
              <th style="${thStyle}width:30px;">NO</th>
              <th style="${thStyle}">BIDANG / UNIT KERJA</th>
              <th style="${thStyle}">JML PEGAWAI</th>
              <th style="${thStyle}">DALAM DAERAH</th>
              <th style="${thStyle}">LUAR DAERAH</th>
              <th style="${thStyle}">E-TOL</th>
              <th style="${thStyle}">TOTAL FREKUENSI</th>
              <th style="${thStyle}">TOTAL REALISASI (RP)</th>
            </tr>
          </thead>
          <tbody>
            ${sortedBidang.map((b, idx) => `
              <tr>
                <td style="${tdCenter}">${idx + 1}</td>
                <td style="${tdStyle};font-weight:bold;">${escapeHtml(b.nama)}</td>
                <td style="${tdCenter}">${b.pegawaiSet.size} Orang</td>
                <td style="${tdRight}">${formatRupiah(b.dalamRp)} (${b.dalamCnt}x)</td>
                <td style="${tdRight}">${formatRupiah(b.luarRp)} (${b.luarCnt}x)</td>
                <td style="${tdRight}">${formatRupiah(b.etolRp)} (${b.etolCnt}x)</td>
                <td style="${tdCenter};font-weight:bold;">${b.totalCnt} Kali</td>
                <td style="${tdRight};font-weight:bold;">${formatRupiah(b.totalRp)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `);
  }

  // 7) RINCIAN TOTAL KEBERANGKATAN PEGAWAI (1 TAHUN)
  if (sectionKey === 'ALL' || sectionKey === 'FREKUENSI_PEGAWAI') {
    if (!cachedRekapPegawaiTahunan || cachedRekapPegawaiTahunan.length === 0) {
      renderDashboardBidangAndPegawai('ALL');
    }
    const listOrang = cachedRekapPegawaiTahunan || [];

    sectionsHtml.push(`
      <div style="margin-bottom:16px;">
        <div style="font-weight:bold;font-size:10.5pt;margin-bottom:6px;text-transform:uppercase;color:#0f172a;border-left:4px solid #d97706;padding-left:8px;">
          G. RINCIAN TOTAL KEBERANGKATAN PEGAWAI DALAM 1 TAHUN (${listOrang.length} PEGAWAI)
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:8pt;">
          <thead>
            <tr>
              <th style="${thStyle}width:30px;">NO</th>
              <th style="${thStyle}">NAMA PEGAWAI</th>
              <th style="${thStyle}">NIP</th>
              <th style="${thStyle}">KATEGORI &amp; KUOTA (PERWALI)</th>
              <th style="${thStyle}">BIDANG / UNIT KERJA</th>
              <th style="${thStyle}">DALAM</th>
              <th style="${thStyle}">LUAR</th>
              <th style="${thStyle}">E-TOL</th>
              <th style="${thStyle}">REALISASI &amp; SISA HARI</th>
              <th style="${thStyle}">TOTAL REALISASI (RP)</th>
            </tr>
          </thead>
          <tbody>
            ${listOrang.map((p, idx) => {
              const kInfo = p.kuotaInfo || resolveKuotaPerjalananPegawai(p);
              const totHari = Number(p.totalHari || p.totalDinasCnt || p.totalAllCnt);
              const sisaText = kInfo.kuota_hari !== null ? `Sisa ${Math.max(0, kInfo.kuota_hari - totHari)}/${kInfo.kuota_hari} Hr` : 'Sesuai Kebutuhan';
              return `
              <tr>
                <td style="${tdCenter}">${idx + 1}</td>
                <td style="${tdStyle};font-weight:bold;">${escapeHtml(p.nama)}</td>
                <td style="${tdCenter};font-family:monospace;">${escapeHtml(p.nip || '-')}</td>
                <td style="${tdStyle};font-size:7.5pt;"><strong>[No. ${escapeHtml(kInfo.nomor)}] ${escapeHtml(kInfo.sub_kategori)}</strong><br>Kuota: ${escapeHtml(kInfo.kuota_label)}</td>
                <td style="${tdStyle}">${escapeHtml(p.bidang || '-')}</td>
                <td style="${tdCenter}">${p.dalamCnt}x</td>
                <td style="${tdCenter}">${p.luarCnt}x</td>
                <td style="${tdCenter}">${p.etolCnt}x</td>
                <td style="${tdCenter};font-weight:bold;">${totHari} Hr (${p.totalDinasCnt || p.totalAllCnt}x)<br><span style="font-size:7pt;color:#0f766e;">${escapeHtml(sisaText)}</span></td>
                <td style="${tdRight};font-weight:bold;">${formatRupiah(p.totalRp)}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    `);
  }

  // 8) PENGELOMPOKAN BERDASARKAN TUJUAN PERJALANAN & PERIHAL PERJALANAN
  if (sectionKey === 'ALL' || sectionKey === 'PENGELOMPOKAN_TUJUAN_PERIHAL') {
    const modeTujuanDash = document.getElementById('selectModeGroupingTujuan') ? document.getElementById('selectModeGroupingTujuan').value : 'KATEGORI';
    const { sortedTujuan: listTujuanKat } = buildAggregatedTujuanAndPerihal(filteredItems, 'KATEGORI');
    const { sortedTujuan: listTujuanKota, sortedPerihal: listPerihal } = buildAggregatedTujuanAndPerihal(filteredItems, modeTujuanDash === 'KATEGORI' ? 'KOTA' : modeTujuanDash);
    const totFilteredRp = filteredItems.reduce((a, x) => a + Number(x.total_biaya || 0), 0);

    sectionsHtml.push(`
      <div style="margin-bottom:16px;page-break-inside:avoid;">
        <div style="font-weight:bold;font-size:10.5pt;margin-bottom:6px;text-transform:uppercase;color:#0f172a;border-left:4px solid #0d9488;padding-left:8px;">
          H. PENGELOMPOKAN BERDASARKAN KATEGORI TUJUAN PERJALANAN (${listTujuanKat.length} KATEGORI)
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:8.5pt;">
          <thead>
            <tr>
              <th style="${thStyle}width:30px;">NO</th>
              <th style="${thStyle}">KATEGORI TUJUAN PERJALANAN</th>
              <th style="${thStyle}">JML PEGAWAI</th>
              <th style="${thStyle}">VARIASI PERIHAL</th>
              <th style="${thStyle}">DALAM DAERAH</th>
              <th style="${thStyle}">LUAR DAERAH</th>
              <th style="${thStyle}">E-TOL</th>
              <th style="${thStyle}">TOTAL DOKUMEN</th>
              <th style="${thStyle}">TOTAL REALISASI (RP)</th>
            </tr>
          </thead>
          <tbody>
            ${listTujuanKat.map((g, idx) => `
              <tr>
                <td style="${tdCenter}">${idx + 1}</td>
                <td style="${tdStyle};font-weight:bold;">${escapeHtml(g.label)}</td>
                <td style="${tdCenter}">${g.pegawaiSet.size} Orang</td>
                <td style="${tdCenter}">${g.perihalSet.size} Perihal</td>
                <td style="${tdRight}">${formatRupiah(g.dalamRp)} (${g.dalamCnt}x)</td>
                <td style="${tdRight}">${formatRupiah(g.luarRp)} (${g.luarCnt}x)</td>
                <td style="${tdRight}">${formatRupiah(g.etolRp)} (${g.etolCnt}x)</td>
                <td style="${tdCenter};font-weight:bold;">${g.totalCnt} Dok</td>
                <td style="${tdRight};font-weight:bold;">${formatRupiah(g.totalRp)}</td>
              </tr>
            `).join('')}
            <tr style="background:#f8fafc;font-weight:bold;">
              <td colspan="7" style="${tdStyle}">TOTAL KESELURUHAN TUJUAN PERJALANAN</td>
              <td style="${tdCenter}">${filteredItems.length} Dok</td>
              <td style="${tdRight}">${formatRupiah(totFilteredRp)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div style="margin-bottom:16px;page-break-inside:avoid;">
        <div style="font-weight:bold;font-size:10.5pt;margin-bottom:6px;text-transform:uppercase;color:#0f172a;border-left:4px solid #0284c7;padding-left:8px;">
          I. PENGELOMPOKAN BERDASARKAN WILAYAH / KOTA / TEMPAT TUJUAN PERJALANAN (${listTujuanKota.length} TUJUAN)
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:8.5pt;">
          <thead>
            <tr>
              <th style="${thStyle}width:30px;">NO</th>
              <th style="${thStyle}">WILAYAH / KOTA / TEMPAT TUJUAN</th>
              <th style="${thStyle}">JML PEGAWAI</th>
              <th style="${thStyle}">DALAM DAERAH</th>
              <th style="${thStyle}">LUAR DAERAH</th>
              <th style="${thStyle}">E-TOL</th>
              <th style="${thStyle}">TOTAL DOKUMEN</th>
              <th style="${thStyle}">TOTAL REALISASI (RP)</th>
            </tr>
          </thead>
          <tbody>
            ${listTujuanKota.map((g, idx) => `
              <tr>
                <td style="${tdCenter}">${idx + 1}</td>
                <td style="${tdStyle};font-weight:bold;">${escapeHtml(g.label)}</td>
                <td style="${tdCenter}">${g.pegawaiSet.size} Orang</td>
                <td style="${tdRight}">${formatRupiah(g.dalamRp)} (${g.dalamCnt}x)</td>
                <td style="${tdRight}">${formatRupiah(g.luarRp)} (${g.luarCnt}x)</td>
                <td style="${tdRight}">${formatRupiah(g.etolRp)} (${g.etolCnt}x)</td>
                <td style="${tdCenter};font-weight:bold;">${g.totalCnt} Dok</td>
                <td style="${tdRight};font-weight:bold;">${formatRupiah(g.totalRp)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <div style="margin-bottom:16px;">
        <div style="font-weight:bold;font-size:10.5pt;margin-bottom:6px;text-transform:uppercase;color:#0f172a;border-left:4px solid #4f46e5;padding-left:8px;">
          J. PENGELOMPOKAN BERDASARKAN PERIHAL PERJALANAN DINAS (${listPerihal.length} PERIHAL)
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:8pt;">
          <thead>
            <tr>
              <th style="${thStyle}width:30px;">NO</th>
              <th style="${thStyle}">URAIAN PERIHAL PERJALANAN DINAS</th>
              <th style="${thStyle}">KATEGORI TUJUAN</th>
              <th style="${thStyle}">TEMPAT / KOTA TUJUAN</th>
              <th style="${thStyle}">TAHAP UP</th>
              <th style="${thStyle}">JML PEGAWAI</th>
              <th style="${thStyle}">JML DOK</th>
              <th style="${thStyle}">TOTAL REALISASI (RP)</th>
            </tr>
          </thead>
          <tbody>
            ${listPerihal.map((p, idx) => `
              <tr>
                <td style="${tdCenter}">${idx + 1}</td>
                <td style="${tdStyle};font-weight:bold;">${escapeHtml(p.perihal)}</td>
                <td style="${tdCenter}">${escapeHtml(p.kategori)}</td>
                <td style="${tdStyle}">${escapeHtml(Array.from(p.tempatSet).slice(0, 3).join(', '))} (${escapeHtml(Array.from(p.kotaSet).join(', '))})</td>
                <td style="${tdCenter}">${escapeHtml(Array.from(p.upSet).sort().join(', '))}</td>
                <td style="${tdCenter}">${p.pegawaiSet.size} Orang</td>
                <td style="${tdCenter};font-weight:bold;">${p.totalCnt} Dok</td>
                <td style="${tdRight};font-weight:bold;">${formatRupiah(p.totalRp)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `);
  }

  const judulLaporan = getDashboardPrintSectionLabel(sectionKey);
  const tglCetak = formatTanggalIndo(new Date().toISOString().slice(0, 10));

  return `
    <div style="font-family:Arial,Helvetica,sans-serif;color:#000;line-height:1.35;font-size:9pt;">
      ${buildKopSuratDinkesHtml()}
      <div style="text-align:center;margin-bottom:14px;">
        <div style="font-size:12pt;font-weight:bold;text-transform:uppercase;text-decoration:underline;">${escapeHtml(judulLaporan)}</div>
        <div style="font-size:9pt;color:#334155;margin-top:2px;">
          SUB KEGIATAN 1.02.01.2.06.0009 — PENYELENGGARAAN RAPAT KOORDINASI DAN KONSULTASI SKPD • DICETAK: ${escapeHtml(tglCetak)}
        </div>
      </div>
      ${sectionsHtml.join('')}
      <table style="width:100%;margin-top:24px;font-size:9pt;text-align:center;page-break-inside:avoid;">
        <tr>
          <td style="width:50%;">
            <div>Mengetahui,</div>
            <div style="font-weight:bold;">Kuasa Pengguna Anggaran (KPA)</div>
            <div style="height:55px;"></div>
            <div style="font-weight:bold;text-decoration:underline;">Syahlan King Syahnan Siregar, S.E., MA</div>
            <div>NIP. 19840520 201001 1 009</div>
          </td>
          <td style="width:50%;">
            <div>Tangerang Selatan, ${escapeHtml(tglCetak)}</div>
            <div style="font-weight:bold;">Pejabat Pelaksana Teknis Kegiatan (PPTK)</div>
            <div style="height:55px;"></div>
            <div style="font-weight:bold;text-decoration:underline;">Ikhsan Permana, SKM</div>
            <div>NIP. 19780108 199803 1 002</div>
          </td>
        </tr>
      </table>
    </div>
  `;
}

function onSelectCetakDashboardChange() {
  const wrap = document.getElementById('wrapPreviewCetakDashboard');
  if (wrap && !wrap.classList.contains('hidden')) {
    renderPreviewCetakDashboard(true);
  }
}

function renderPreviewCetakDashboard(autoShow = false) {
  const wrap = document.getElementById('wrapPreviewCetakDashboard');
  const content = document.getElementById('contentPreviewCetakDashboard');
  const title = document.getElementById('titlePreviewCetakDashboard');
  const sel = document.getElementById('selectCetakDashboardSection');
  if (!wrap || !content) return;

  if (autoShow) wrap.classList.remove('hidden');
  const secKey = sel ? sel.value : 'ALL';
  if (title) {
    title.textContent = `👁️ Preview: ${getDashboardPrintSectionLabel(secKey)}`;
  }
  content.innerHTML = buildHtmlCetakDashboardSection(secKey);
}

function togglePreviewCetakDashboard() {
  const wrap = document.getElementById('wrapPreviewCetakDashboard');
  if (!wrap) return;
  if (wrap.classList.contains('hidden')) {
    renderPreviewCetakDashboard(true);
  } else {
    wrap.classList.add('hidden');
  }
}

function cetakLaporanDashboard(mode = 'print', explicitSectionKey = null) {
  const sel = document.getElementById('selectCetakDashboardSection');
  const secKey = explicitSectionKey || (sel ? sel.value : 'ALL');
  if (sel && explicitSectionKey) {
    sel.value = explicitSectionKey;
  }

  const bodyHtml = buildHtmlCetakDashboardSection(secKey);
  const fileBase = `LAPORAN_DASHBOARD_${secKey}_${new Date().toISOString().slice(0, 10)}`;

  if (mode === 'print' || mode === 'pdf') {
    const printArea = document.getElementById('printArea');
    printArea.className = '';
    printArea.innerHTML = bodyHtml;
    triggerPrint();
    return;
  }

  const isXls = mode === 'xls';
  if (isXls) {
    downloadHtmlTablesAsTrueExcel(bodyHtml, fileBase, `Dashboard ${secKey}`);
    return;
  }
  const mime = 'application/msword;charset=utf-8';
  const ext = 'doc';
  const fullDoc = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:w="urn:schemas-microsoft-com:office:word"
          xmlns:x="urn:schemas-microsoft-com:office:excel"
          xmlns="http://www.w3.org/TR/REC-html40">
    <head><meta charset="utf-8"><title>${fileBase}</title></head>
    <body>${bodyHtml}</body>
    </html>
  `;
  const blob = new Blob(['\ufeff', fullDoc], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${fileBase}.${ext}`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function cetakRincianDashboardLangsung(sectionKey) {
  cetakLaporanDashboard('print', sectionKey);
}

window.onSelectCetakDashboardChange = onSelectCetakDashboardChange;
window.renderPreviewCetakDashboard = renderPreviewCetakDashboard;
window.togglePreviewCetakDashboard = togglePreviewCetakDashboard;
window.cetakLaporanDashboard = cetakLaporanDashboard;
window.cetakRincianDashboardLangsung = cetakRincianDashboardLangsung;
window.buildHtmlCetakDashboardSection = buildHtmlCetakDashboardSection;

/**
 * ============================================================================
 * FORM CETAK KHUSUS PENGELOMPOKAN TUJUAN PERJALANAN & PERIHAL PERJALANAN
 * ============================================================================
 */
function buildHtmlCetakTujuanPerihalCustom() {
  const mode = document.getElementById('cetakTpMode') ? document.getElementById('cetakTpMode').value : 'KEDUANYA';
  const filterUp = document.getElementById('cetakTpFilterUp') ? document.getElementById('cetakTpFilterUp').value : 'ALL';
  const filterJenis = document.getElementById('cetakTpFilterJenis') ? document.getElementById('cetakTpFilterJenis').value : 'ALL';
  const filterKat = document.getElementById('cetakTpFilterKategori') ? document.getElementById('cetakTpFilterKategori').value : 'ALL';
  const keyword = document.getElementById('cetakTpKeyword') ? document.getElementById('cetakTpKeyword').value.toLowerCase().trim() : '';
  const formatDetail = document.getElementById('cetakTpFormatDetail') ? document.getElementById('cetakTpFormatDetail').value : 'REKAP';

  const allItems = Array.isArray(stateSppd) ? stateSppd : [];
  const baseSource = selectedIds.size > 0
    ? allItems.filter(x => selectedIds.has(String(x.id)))
    : allItems;

  const filteredItems = baseSource.filter(item => {
    const matchUp = filterUp === 'ALL' || String(item.no_up || 'UP 1').trim() === filterUp;
    const matchJenis = filterJenis === 'ALL' || item.jenis_perjalanan === filterJenis;
    const katItem = resolveKategoriTujuanPerjalanan(item);
    const matchKat = filterKat === 'ALL' || katItem.toLowerCase() === filterKat.toLowerCase();
    const text = `${item.tujuan || ''} ${item.kota_kabupaten || ''} ${item.perihal || ''} ${katItem} ${item.nama || ''} ${item.no_spt || ''}`.toLowerCase();
    const matchKw = !keyword || text.includes(keyword);
    return matchUp && matchJenis && matchKat && matchKw;
  });

  const totalBiaya = filteredItems.reduce((a, x) => a + Number(x.total_biaya || 0), 0);
  const thStyle = 'border:1px solid #000;padding:5px 6px;background:#f1f5f9;font-weight:bold;text-align:center;';
  const tdStyle = 'border:1px solid #000;padding:4px 6px;';
  const tdRight = 'border:1px solid #000;padding:4px 6px;text-align:right;white-space:nowrap;';
  const tdCenter = 'border:1px solid #000;padding:4px 6px;text-align:center;';

  const renderDetailRincianTable = (items) => {
    if (formatDetail !== 'REKAP_DAN_RINCIAN' || !items || items.length === 0) return '';
    return `
      <table style="width:100%;border-collapse:collapse;font-size:7.5pt;margin-top:4px;margin-bottom:10px;">
        <thead>
          <tr style="background:#f8fafc;">
            <th style="${thStyle}width:26px;">NO</th>
            <th style="${thStyle}">NAMA PEGAWAI &amp; NIP</th>
            <th style="${thStyle}">NO. SPT &amp; TGL</th>
            <th style="${thStyle}">UP &amp; JENIS</th>
            <th style="${thStyle}">TEMPAT &amp; KOTA TUJUAN</th>
            <th style="${thStyle}">PERIHAL PERJALANAN</th>
            <th style="${thStyle}">BIAYA (RP)</th>
          </tr>
        </thead>
        <tbody>
          ${items.map((it, i) => `
            <tr>
              <td style="${tdCenter}">${i + 1}</td>
              <td style="${tdStyle}"><strong>${escapeHtml(toTitleCase(hapusSemuaGelar(it.nama || '-')))}</strong><br><span style="color:#475569;">NIP. ${escapeHtml(it.nip || '-')}</span></td>
              <td style="${tdStyle}">${escapeHtml(it.no_spt || '-')}<br><span style="color:#475569;">${escapeHtml(formatTanggalIndo(it.tgl_berangkat))}</span></td>
              <td style="${tdCenter}"><strong>${escapeHtml(it.no_up || 'UP 1')}</strong><br>${escapeHtml(it.jenis_perjalanan || '-')}</td>
              <td style="${tdStyle}">${escapeHtml(it.tujuan || '-')} (${escapeHtml(it.kota_kabupaten || '-')})</td>
              <td style="${tdStyle}">${escapeHtml(it.perihal || '-')}</td>
              <td style="${tdRight};font-weight:bold;">${formatRupiah(it.total_biaya)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  };

  const blocks = [];

  // 1. Pengelompokan Berdasarkan Tujuan Perjalanan
  if (mode === 'KEDUANYA' || mode === 'TUJUAN_KATEGORI' || mode === 'TUJUAN_KOTA' || mode === 'TUJUAN_TEMPAT') {
    const subMode = mode === 'TUJUAN_KOTA' ? 'KOTA' : (mode === 'TUJUAN_TEMPAT' ? 'TEMPAT' : 'KATEGORI');
    const modeTitle = subMode === 'KOTA'
      ? 'WILAYAH / KOTA / KABUPATEN TUJUAN'
      : (subMode === 'TEMPAT' ? 'TEMPAT / INSTANSI TUJUAN' : 'KATEGORI TUJUAN PERJALANAN');

    const { sortedTujuan } = buildAggregatedTujuanAndPerihal(filteredItems, subMode);

    blocks.push(`
      <div style="margin-bottom:16px;">
        <div style="font-weight:bold;font-size:10pt;margin-bottom:6px;text-transform:uppercase;color:#0f172a;border-left:4px solid #0d9488;padding-left:8px;">
          A. PENGELOMPOKAN BERDASARKAN ${modeTitle} (${sortedTujuan.length} KELOMPOK)
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:8.5pt;">
          <thead>
            <tr>
              <th style="${thStyle}width:30px;">NO</th>
              <th style="${thStyle}">KELOMPOK TUJUAN PERJALANAN</th>
              <th style="${thStyle}">JML PEGAWAI</th>
              <th style="${thStyle}">JML PERIHAL</th>
              <th style="${thStyle}">DALAM DAERAH</th>
              <th style="${thStyle}">LUAR DAERAH</th>
              <th style="${thStyle}">BELANJA E-TOL</th>
              <th style="${thStyle}">TOTAL DOK</th>
              <th style="${thStyle}">TOTAL REALISASI (RP)</th>
            </tr>
          </thead>
          <tbody>
            ${sortedTujuan.length === 0 ? `<tr><td colspan="9" style="${tdCenter}">Tidak ada data yang sesuai filter.</td></tr>` : sortedTujuan.map((g, idx) => `
              <tr>
                <td style="${tdCenter}">${idx + 1}</td>
                <td style="${tdStyle};font-weight:bold;">
                  ${escapeHtml(g.label)}
                  ${g.kotaSet.size > 0 && subMode !== 'KOTA' ? `<div style="font-size:7.5pt;font-weight:normal;color:#475569;">Kota/Wilayah: ${escapeHtml(Array.from(g.kotaSet).slice(0, 4).join(', '))}</div>` : ''}
                </td>
                <td style="${tdCenter}">${g.pegawaiSet.size} Orang</td>
                <td style="${tdCenter}">${g.perihalSet.size} Perihal</td>
                <td style="${tdRight}">${formatRupiah(g.dalamRp)} (${g.dalamCnt}x)</td>
                <td style="${tdRight}">${formatRupiah(g.luarRp)} (${g.luarCnt}x)</td>
                <td style="${tdRight}">${formatRupiah(g.etolRp)} (${g.etolCnt}x)</td>
                <td style="${tdCenter};font-weight:bold;">${g.totalCnt} Dok</td>
                <td style="${tdRight};font-weight:bold;">${formatRupiah(g.totalRp)}</td>
              </tr>
            `).join('')}
            <tr style="background:#f8fafc;font-weight:bold;">
              <td colspan="7" style="${tdStyle}">TOTAL KESELURUHAN</td>
              <td style="${tdCenter}">${filteredItems.length} Dok</td>
              <td style="${tdRight}">${formatRupiah(totalBiaya)}</td>
            </tr>
          </tbody>
        </table>
        ${formatDetail === 'REKAP_DAN_RINCIAN' ? sortedTujuan.map((g, idx) => `
          <div style="margin-top:8px;page-break-inside:avoid;">
            <div style="font-weight:bold;font-size:8.5pt;color:#0f766e;">Rincian Kelompok Tujuan ${idx + 1}: ${escapeHtml(g.label)} (${g.totalCnt} Dokumen — ${formatRupiah(g.totalRp)})</div>
            ${renderDetailRincianTable(g.items)}
          </div>
        `).join('') : ''}
      </div>
    `);
  }

  // 2. Pengelompokan Berdasarkan Perihal Perjalanan
  if (mode === 'KEDUANYA' || mode === 'PERIHAL') {
    const { sortedPerihal } = buildAggregatedTujuanAndPerihal(filteredItems, 'KATEGORI');
    blocks.push(`
      <div style="margin-bottom:16px;">
        <div style="font-weight:bold;font-size:10pt;margin-bottom:6px;text-transform:uppercase;color:#0f172a;border-left:4px solid #4f46e5;padding-left:8px;">
          ${mode === 'KEDUANYA' ? 'B.' : 'A.'} PENGELOMPOKAN BERDASARKAN PERIHAL PERJALANAN DINAS (${sortedPerihal.length} PERIHAL)
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:8.5pt;">
          <thead>
            <tr>
              <th style="${thStyle}width:30px;">NO</th>
              <th style="${thStyle}">URAIAN PERIHAL PERJALANAN DINAS</th>
              <th style="${thStyle}">KATEGORI TUJUAN</th>
              <th style="${thStyle}">TEMPAT &amp; KOTA TUJUAN</th>
              <th style="${thStyle}">TAHAP UP</th>
              <th style="${thStyle}">JML PEGAWAI</th>
              <th style="${thStyle}">JML DOK</th>
              <th style="${thStyle}">TOTAL REALISASI (RP)</th>
            </tr>
          </thead>
          <tbody>
            ${sortedPerihal.length === 0 ? `<tr><td colspan="8" style="${tdCenter}">Tidak ada data perihal yang sesuai filter.</td></tr>` : sortedPerihal.map((p, idx) => `
              <tr>
                <td style="${tdCenter}">${idx + 1}</td>
                <td style="${tdStyle};font-weight:bold;">${escapeHtml(p.perihal)}</td>
                <td style="${tdCenter}">${escapeHtml(p.kategori)}</td>
                <td style="${tdStyle}">${escapeHtml(Array.from(p.tempatSet).slice(0, 3).join(', '))} (${escapeHtml(Array.from(p.kotaSet).join(', '))})</td>
                <td style="${tdCenter}">${escapeHtml(Array.from(p.upSet).sort().join(', '))}</td>
                <td style="${tdCenter}">${p.pegawaiSet.size} Orang</td>
                <td style="${tdCenter};font-weight:bold;">${p.totalCnt} Dok</td>
                <td style="${tdRight};font-weight:bold;">${formatRupiah(p.totalRp)}</td>
              </tr>
            `).join('')}
            <tr style="background:#f8fafc;font-weight:bold;">
              <td colspan="6" style="${tdStyle}">TOTAL KESELURUHAN PERIHAL PERJALANAN</td>
              <td style="${tdCenter}">${filteredItems.length} Dok</td>
              <td style="${tdRight}">${formatRupiah(totalBiaya)}</td>
            </tr>
          </tbody>
        </table>
        ${formatDetail === 'REKAP_DAN_RINCIAN' && mode === 'PERIHAL' ? sortedPerihal.map((p, idx) => `
          <div style="margin-top:8px;page-break-inside:avoid;">
            <div style="font-weight:bold;font-size:8.5pt;color:#4338ca;">Rincian Perihal ${idx + 1}: ${escapeHtml(p.perihal)} (${p.totalCnt} Dokumen — ${formatRupiah(p.totalRp)})</div>
            ${renderDetailRincianTable(p.items)}
          </div>
        `).join('') : ''}
      </div>
    `);
  }

  // 3. Matriks Hirarki: Kategori Tujuan -> Rincian Perihal di Dalamnya
  if (mode === 'MATRIKS_TUJUAN_PERIHAL') {
    const { sortedTujuan } = buildAggregatedTujuanAndPerihal(filteredItems, 'KATEGORI');
    blocks.push(`
      <div style="margin-bottom:16px;">
        <div style="font-weight:bold;font-size:10pt;margin-bottom:6px;text-transform:uppercase;color:#0f172a;border-left:4px solid #059669;padding-left:8px;">
          MATRIKS PENGELOMPOKAN TUJUAN PERJALANAN BESERTA RINCIAN PERIHAL DI DALAMNYA
        </div>
        ${sortedTujuan.map((g, idx) => {
          const subAgg = buildAggregatedTujuanAndPerihal(g.items, 'KATEGORI').sortedPerihal;
          return `
            <div style="margin-bottom:14px;page-break-inside:avoid;">
              <div style="background:#ecfdf5;border:1px solid #059669;padding:6px 8px;font-weight:bold;font-size:9pt;display:flex;justify-content:space-between;">
                <span>${idx + 1}. TUJUAN PERJALANAN: ${escapeHtml(g.label.toUpperCase())} (${subAgg.length} Perihal • ${g.pegawaiSet.size} Pegawai • ${g.totalCnt} Dokumen)</span>
                <span>Subtotal: ${formatRupiah(g.totalRp)}</span>
              </div>
              <table style="width:100%;border-collapse:collapse;font-size:8pt;">
                <thead>
                  <tr>
                    <th style="${thStyle}width:28px;">NO</th>
                    <th style="${thStyle}">URAIAN PERIHAL PERJALANAN DINAS</th>
                    <th style="${thStyle}">TEMPAT &amp; KOTA TUJUAN</th>
                    <th style="${thStyle}">TAHAP UP</th>
                    <th style="${thStyle}">JML PEGAWAI</th>
                    <th style="${thStyle}">JML DOK</th>
                    <th style="${thStyle}">REALISASI (RP)</th>
                  </tr>
                </thead>
                <tbody>
                  ${subAgg.map((p, pIdx) => `
                    <tr>
                      <td style="${tdCenter}">${pIdx + 1}</td>
                      <td style="${tdStyle};font-weight:bold;">${escapeHtml(p.perihal)}</td>
                      <td style="${tdStyle}">${escapeHtml(Array.from(p.tempatSet).slice(0, 3).join(', '))} (${escapeHtml(Array.from(p.kotaSet).join(', '))})</td>
                      <td style="${tdCenter}">${escapeHtml(Array.from(p.upSet).sort().join(', '))}</td>
                      <td style="${tdCenter}">${p.pegawaiSet.size} Orang</td>
                      <td style="${tdCenter};font-weight:bold;">${p.totalCnt} Dok</td>
                      <td style="${tdRight};font-weight:bold;">${formatRupiah(p.totalRp)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
              ${renderDetailRincianTable(g.items)}
            </div>
          `;
        }).join('')}
      </div>
    `);
  }

  const tglCetak = formatTanggalIndo(new Date().toISOString().slice(0, 10));
  const infoFilter = [
    `Pencairan: ${filterUp === 'ALL' ? 'Semua UP & TUP' : filterUp}`,
    `Jenis: ${filterJenis === 'ALL' ? 'Semua Jenis' : filterJenis}`,
    `Kategori Tujuan: ${filterKat === 'ALL' ? 'Semua Kategori' : filterKat}`,
    selectedIds.size > 0 ? `Data Terpilih: ${selectedIds.size} Baris Dicentang` : `Total Data: ${filteredItems.length} Dokumen`
  ].join(' • ');

  return `
    <div style="font-family:Arial,Helvetica,sans-serif;color:#000;line-height:1.35;font-size:9pt;">
      ${buildKopSuratDinkesHtml()}
      <div style="text-align:center;margin-bottom:14px;">
        <div style="font-size:12pt;font-weight:bold;text-transform:uppercase;text-decoration:underline;">
          LAPORAN PENGELOMPOKAN SPPD BERDASARKAN TUJUAN PERJALANAN DAN PERIHAL PERJALANAN
        </div>
        <div style="font-size:8.5pt;color:#334155;margin-top:3px;">
          ${escapeHtml(infoFilter)} • Dicetak: ${escapeHtml(tglCetak)}
        </div>
      </div>
      ${blocks.join('')}
      <table style="width:100%;margin-top:24px;font-size:9pt;text-align:center;page-break-inside:avoid;">
        <tr>
          <td style="width:50%;">
            <div>Mengetahui,</div>
            <div style="font-weight:bold;">Kuasa Pengguna Anggaran (KPA)</div>
            <div style="height:55px;"></div>
            <div style="font-weight:bold;text-decoration:underline;">Syahlan King Syahnan Siregar, S.E., MA</div>
            <div>NIP. 19840520 201001 1 009</div>
          </td>
          <td style="width:50%;">
            <div>Tangerang Selatan, ${escapeHtml(tglCetak)}</div>
            <div style="font-weight:bold;">Pejabat Pelaksana Teknis Kegiatan (PPTK)</div>
            <div style="height:55px;"></div>
            <div style="font-weight:bold;text-decoration:underline;">Ikhsan Permana, SKM</div>
            <div>NIP. 19780108 199803 1 002</div>
          </td>
        </tr>
      </table>
    </div>
  `;
}

function renderPreviewCetakTujuanPerihal(autoShow = false) {
  const wrap = document.getElementById('wrapPreviewCetakTujuanPerihal');
  const content = document.getElementById('contentPreviewCetakTujuanPerihal');
  if (!wrap || !content) return;
  if (autoShow) wrap.classList.remove('hidden');
  content.innerHTML = buildHtmlCetakTujuanPerihalCustom();
}

function onFormCetakTujuanPerihalChange() {
  const wrap = document.getElementById('wrapPreviewCetakTujuanPerihal');
  if (wrap && !wrap.classList.contains('hidden')) {
    renderPreviewCetakTujuanPerihal(true);
  }
}

function togglePreviewCetakTujuanPerihal() {
  const wrap = document.getElementById('wrapPreviewCetakTujuanPerihal');
  if (!wrap) return;
  if (wrap.classList.contains('hidden')) {
    renderPreviewCetakTujuanPerihal(true);
  } else {
    wrap.classList.add('hidden');
  }
}

function eksekusiCetakTujuanPerihal(mode = 'print') {
  const bodyHtml = buildHtmlCetakTujuanPerihalCustom();
  const modeVal = document.getElementById('cetakTpMode') ? document.getElementById('cetakTpMode').value : 'KEDUANYA';
  const fileBase = `LAPORAN_PENGELOMPOKAN_${modeVal}_${new Date().toISOString().slice(0, 10)}`;

  if (mode === 'print' || mode === 'pdf') {
    const printArea = document.getElementById('printArea');
    printArea.className = '';
    printArea.innerHTML = bodyHtml;
    triggerPrint();
    return;
  }

  const isXls = mode === 'xls';
  if (isXls) {
    downloadHtmlTablesAsTrueExcel(bodyHtml, fileBase, `Pengelompokan ${modeVal}`);
    return;
  }
  const mime = 'application/msword;charset=utf-8';
  const ext = 'doc';
  const fullDoc = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:w="urn:schemas-microsoft-com:office:word"
          xmlns:x="urn:schemas-microsoft-com:office:excel"
          xmlns="http://www.w3.org/TR/REC-html40">
    <head><meta charset="utf-8"><title>${fileBase}</title></head>
    <body>${bodyHtml}</body>
    </html>
  `;
  const blob = new Blob(['\ufeff', fullDoc], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${fileBase}.${ext}`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function switchAlatCetakGroup(group) {
  const groups = {
    dokumen: { panel: 'groupCetakDokumen', tab: 'tabCetakDokumen' },
    spj2026: { panel: 'groupCetakSpj2026', tab: 'tabCetakSpj2026' },
    dashboard: { panel: 'groupCetakDashboard', tab: 'tabCetakDashboard' },
    tujuan_perihal: { panel: 'groupCetakTujuanPerihal', tab: 'tabCetakTujuanPerihal' }
  };
  const activeCls = 'px-3 py-1.5 rounded-xl text-xs font-bold bg-teal-600 text-white shadow-2xs transition flex items-center gap-1.5';
  const inactiveCls = 'px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition flex items-center gap-1.5';

  Object.keys(groups).forEach(k => {
    const g = groups[k];
    const panelEl = document.getElementById(g.panel);
    const tabEl = document.getElementById(g.tab);
    const isTarget = k === group;
    if (panelEl) panelEl.classList.toggle('hidden', !isTarget);
    if (tabEl) tabEl.className = isTarget ? activeCls : inactiveCls;
  });
}
window.switchAlatCetakGroup = switchAlatCetakGroup;

window.buildHtmlCetakTujuanPerihalCustom = buildHtmlCetakTujuanPerihalCustom;
window.renderPreviewCetakTujuanPerihal = renderPreviewCetakTujuanPerihal;
window.onFormCetakTujuanPerihalChange = onFormCetakTujuanPerihalChange;
window.togglePreviewCetakTujuanPerihal = togglePreviewCetakTujuanPerihal;
window.eksekusiCetakTujuanPerihal = eksekusiCetakTujuanPerihal;
