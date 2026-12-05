/**
 * assets/js/loader-pegawai.js
 * E-SPPD Dinas Kesehatan Kota Tangerang Selatan
 * Modul Khusus Master Data Pegawai (Sesuai Struktur Excel Sheet Potong - 18 Kolom + Rekening & NPWP)
 */

function escapeHtml(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

// State Master Data Pegawai
var statePegawai = [];
window.statePegawai = statePegawai;
let pegawaiCurrentPage = 1;
let pegawaiRowsPerPage = 50;
let pegawaiSearchKeyword = '';
let isPegawaiLoading = false;
let searchPegawaiDebounceTimer = null;

// Bersihkan seluruh cache pegawai lama di localStorage
try {
    ['LOCAL_CACHE_PEGAWAI', 'LOCAL_CACHE_PEGAWAI_V1', 'LOCAL_CACHE_PEGAWAI_V2', 'LOCAL_CACHE_PEGAWAI_V3'].forEach(k => {
        try { localStorage.removeItem(k); } catch (e) {}
    });
} catch (e) {}

/**
 * Normalisasi penulisan Gelar Akademik & Profesi sesuai EYD
 */
function perbaikiGelarEYD(teks) {
    if (!teks) return '';
    return teks
        .replace(/\bA\.Md\.Keb\b/gi, 'A.Md.Keb')
        .replace(/\bA\.Md\.Kep\b/gi, 'A.Md.Kep')
        .replace(/\bAmd\.Keb\b/gi, 'A.Md.Keb')
        .replace(/\bAmd\.Kep\b/gi, 'A.Md.Kep')
        .replace(/\bS\.Kep\b/gi, 'S.Kep')
        .replace(/\bM\.Kes\b/gi, 'M.Kes')
        .replace(/\bS\.Tr\.Keb\b/gi, 'S.Tr.Keb')
        .replace(/\bS\.ST\b/gi, 'S.ST')
        .replace(/\bS\.K\.M\b/gi, 'S.KM')
        .replace(/\bSKM\b/gi, 'S.KM')
        .replace(/\bdr\.\b/gi, 'dr.')
        .replace(/\bdrg\.\b/gi, 'drg.')
        .replace(/\bDr\.\b/gi, 'Dr.')
        .replace(/\bNers\b/gi, 'Ners')
        .replace(/\bNs\.\b/gi, 'Ns.')
        .replace(/\s+,/g, ',')
        .trim();
}

/**
 * Hapus Semua Gelar Akademik/Profesi untuk Output Resmi Tanpa Gelar
 */
function hapusSemuaGelar(namaLengkap) {
    if (!namaLengkap) return '';
    let bersih = String(namaLengkap).replace(/^(dr\.|drg\.|Dr\.\s*Hj\.|Dr\.|DR\.|H\.|Hj\.|Ners\.|Ns\.|Apt\.|Bdn\.|Bd\.)\s+/i, '');
    bersih = bersih.split(',')[0];
    return bersih.replace(/\s+/g, ' ').trim();
}

/**
 * Rangkai Nama Lengkap beserta Gelar Depan dan Gelar Belakang sesuai isi Sheet potong
 */
function formatNamaLengkapSheetPotong(namaTanpaGelar, gelarDepan, gelarBelakang) {
    const base = String(namaTanpaGelar || '').trim();
    const gd = String(gelarDepan || '').replace(/^-$/, '').trim();
    const gb = String(gelarBelakang || '').replace(/^-$/, '').trim();
    if (!base) return '';
    let full = base;
    if (gd && !full.toLowerCase().startsWith(gd.toLowerCase())) {
        full = `${gd} ${full}`;
    }
    if (gb && !full.toLowerCase().endsWith(gb.toLowerCase())) {
        full = `${full}, ${gb}`;
    }
    return perbaikiGelarEYD(full);
}

/**
 * Ekstrak kode golongan dan pangkat dari kolom PANGKAT/GOLONGAN Sheet potong
 */
function parsePangkatGolonganPotong(rawPangkatGol, fallbackGol = '') {
    const raw = String(rawPangkatGol || '').trim();
    if (!raw || raw === '-,-' || raw === '-') {
        return { pangkat: '', golongan: String(fallbackGol || '').trim(), pangkat_golongan: String(fallbackGol || '').trim() };
    }
    if (raw.includes(',')) {
        const parts = raw.split(',');
        const p1 = (parts[0] || '').trim().replace(/^-$/, '');
        const p2 = (parts.slice(1).join(',') || '').trim().replace(/^-$/, '');
        return {
            pangkat: p1,
            golongan: p2 || p1,
            pangkat_golongan: raw
        };
    }
    return {
        pangkat: raw,
        golongan: String(fallbackGol || raw).trim(),
        pangkat_golongan: raw
    };
}

/**
 * AMBIL LANGSUNG DATA MASTER PEGAWAI DARI DATABASE MYSQL LOKAL
 */
async function loadPegawaiFromDatabase(forceRefresh = true) {
    const tbody = document.getElementById('tbodyPegawai');
    const countTab = document.getElementById('countPegawaiTab');

    if ((!statePegawai || statePegawai.length === 0) && tbody) {
        tbody.innerHTML = `<tr><td colspan="7" class="py-14 text-center text-slate-500"><div class="inline-flex flex-col items-center justify-center gap-2"><span class="animate-spin text-3xl text-teal-600">⏳</span><span class="font-bold text-slate-700 text-sm">Mengambil Master Data Pegawai (Sheet Potong) dari Database MySQL...</span></div></td></tr>`;
    }

    isPegawaiLoading = true;
    try {
        let json = null;
        if (typeof callBackend === 'function') {
            try {
                json = await callBackend('getPegawai');
            } catch (e) {
                json = await callBackend('init');
            }
        } else {
            const res = await fetch('/api/pegawai', { method: 'GET', redirect: 'follow' });
            json = await res.json();
        }

        if (json && json.status === 'success') {
            const list = json.data?.pegawai || json.data || [];
            if (Array.isArray(list)) {
                statePegawai = list;
                window.statePegawai = list;
                if (countTab) countTab.textContent = statePegawai.length;
                populatePegawaiFilterOptions();
                renderPegawaiTable();
                if (typeof updateFilterUnitKerjaOptions === 'function') {
                    updateFilterUnitKerjaOptions();
                }
                return;
            }
        }
        throw new Error('Data pegawai tidak ditemukan dalam response server');
    } catch (err) {
        console.error('[Loader Pegawai] Gagal mengambil data dari server API:', err);
        statePegawai = [];
        window.statePegawai = [];
        if (countTab) countTab.textContent = '0';
        if (tbody) {
            tbody.innerHTML = `<tr><td colspan="7" class="py-12 text-center text-rose-600"><div class="flex flex-col items-center justify-center gap-2"><span class="text-2xl">⚠️</span><span class="font-bold">Gagal mengambil data Master Pegawai dari Database.</span><button onclick="loadPegawaiFromDatabase(true)" class="mt-2 px-3 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold shadow">🔄 Coba Lagi</button></div></td></tr>`;
        }
    } finally {
        isPegawaiLoading = false;
    }
}

/**
 * Isi dropdown filter Unit Kerja & Eselon berdasarkan isi Sheet potong
 */
function populatePegawaiFilterOptions() {
    const list = (window.statePegawai && window.statePegawai.length > 0) ? window.statePegawai : statePegawai;
    const selUnit = document.getElementById('filterPegawaiUnitKerja');
    const selEselon = document.getElementById('filterPegawaiEselon');

    if (selUnit) {
        const curUnit = selUnit.value || 'ALL';
        const units = new Set();
        list.forEach(p => {
            if (p.unit_kerja && String(p.unit_kerja).trim()) units.add(String(p.unit_kerja).trim());
        });
        const sortedUnits = Array.from(units).sort((a, b) => a.localeCompare(b, 'id'));
        selUnit.innerHTML = `<option value="ALL">Semua Unit Kerja (${sortedUnits.length})</option>` +
            sortedUnits.map(u => `<option value="${escapeHtml(u)}" ${u === curUnit ? 'selected' : ''}>${escapeHtml(u)}</option>`).join('');
    }

    if (selEselon) {
        const curEs = selEselon.value || 'ALL';
        const eselons = new Set();
        list.forEach(p => {
            if (p.eselon && String(p.eselon).trim()) eselons.add(String(p.eselon).trim());
        });
        const sortedEselons = Array.from(eselons).sort((a, b) => a.localeCompare(b, 'id'));
        selEselon.innerHTML = `<option value="ALL">Semua Eselon (${sortedEselons.length})</option>` +
            sortedEselons.map(es => `<option value="${escapeHtml(es)}" ${es === curEs ? 'selected' : ''}>${escapeHtml(es)}</option>`).join('');
    }
}

function onPegawaiFilterChange() {
    pegawaiCurrentPage = 1;
    renderPegawaiTable();
}

/**
 * Filter data pegawai berdasarkan kata kunci pencarian, status, unit kerja, dan eselon (Sheet potong)
 */
function getFilteredPegawai() {
    const input = document.getElementById('searchPegawai');
    const kw = (input ? input.value : (pegawaiSearchKeyword || '')).toLowerCase().trim();
    const filterStatus = document.getElementById('filterPegawaiStatus') ? document.getElementById('filterPegawaiStatus').value : 'ALL';
    const filterUnit = document.getElementById('filterPegawaiUnitKerja') ? document.getElementById('filterPegawaiUnitKerja').value : 'ALL';
    const filterEselon = document.getElementById('filterPegawaiEselon') ? document.getElementById('filterPegawaiEselon').value : 'ALL';

    const list = (window.statePegawai && window.statePegawai.length > 0) ? window.statePegawai : statePegawai;

    return list.filter(p => {
        if (filterStatus !== 'ALL' && String(p.status_pegawai || '').trim() !== filterStatus) {
            return false;
        }
        if (filterUnit !== 'ALL') {
            const uk = String(p.unit_kerja || '').trim();
            const suk = String(p.sub_unit_kerja || '').trim();
            const bid = String(p.bidang || '').trim();
            if (uk !== filterUnit && suk !== filterUnit && bid !== filterUnit) {
                return false;
            }
        }
        if (filterEselon !== 'ALL' && String(p.eselon || '').trim() !== filterEselon) {
            return false;
        }
        if (!kw) return true;

        const str = [
            p.nip, p.nik, p.nama, p.nama_tanpa_gelar, p.gelar_depan, p.gelar_belakang,
            p.status_pegawai, p.pangkat, p.golongan, p.pangkat_golongan, p.eselon,
            p.jabatan, p.bidang, p.unit_kerja, p.sub_unit_kerja, p.sub_sub_unit_kerja,
            p.agama, p.no_hp, p.email, p.no_rekening, p.npwp, p.tmt_pangkat, p.tmt_jabatan, p.tmt_kgb
        ].map(v => String(v || '')).join(' ').toLowerCase();

        return str.includes(kw);
    });
}

/**
 * Render Bar Ringkasan Statistik Master Pegawai dari Sheet potong
 */
function getKuotaPegawaiItem(p) {
    if (typeof window.resolveKuotaPerjalananPegawai === 'function') {
        return window.resolveKuotaPerjalananPegawai(p);
    }
    return {
        nomor: p.nomor_tabel_kuota || '4',
        sub_kategori: p.sub_kategori_kuota || 'Pelaksana ASN',
        uraian_tabel: p.kategori_kuota || 'Jabatan Administrator / Pengawas / JF / Pelaksana ASN',
        kuota_hari: typeof p.kuota_hari_tahunan !== 'undefined' ? p.kuota_hari_tahunan : 108,
        kuota_label: p.kuota_label || '108 Hari'
    };
}

function renderPegawaiSummaryStats(filteredList) {
    const wrap = document.getElementById('pegawaiSummaryStats');
    if (!wrap) return;
    const allList = (window.statePegawai && window.statePegawai.length > 0) ? window.statePegawai : statePegawai;
    const pnsCnt = filteredList.filter(p => String(p.status_pegawai || '').includes('P N S')).length;
    const pppkPenuhCnt = filteredList.filter(p => String(p.status_pegawai || '').trim() === 'P P P K').length;
    const pppkParuhCnt = filteredList.filter(p => String(p.status_pegawai || '').includes('Paruh Waktu')).length;
    const unitSet = new Set(filteredList.map(p => String(p.unit_kerja || '').trim()).filter(Boolean));

    let cnt144 = 0, cnt108 = 0, cnt96 = 0, cntBebas = 0;
    filteredList.forEach(p => {
        const k = getKuotaPegawaiItem(p);
        if (k.kuota_hari === 144) cnt144++;
        else if (k.kuota_hari === 108) cnt108++;
        else if (k.kuota_hari === 96) cnt96++;
        else cntBebas++;
    });

    wrap.innerHTML = `
        <span class="px-2.5 py-1 rounded-lg bg-teal-50 text-teal-800 border border-teal-200 font-bold">Total: ${filteredList.length.toLocaleString('id-ID')} / ${allList.length.toLocaleString('id-ID')} Pegawai</span>
        <span class="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-800 border border-blue-200 font-semibold">PNS: ${pnsCnt.toLocaleString('id-ID')}</span>
        <span class="px-2.5 py-1 rounded-lg bg-purple-50 text-purple-800 border border-purple-200 font-semibold">PPPK: ${pppkPenuhCnt.toLocaleString('id-ID')}</span>
        <span class="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 font-semibold">PPPK Paruh Waktu: ${pppkParuhCnt.toLocaleString('id-ID')}</span>
        <span class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-800 border border-rose-200 font-bold" title="Tabel No. 3: Jabatan Pimpinan Tinggi Pratama / Staf Khusus">📅 Kuota 144 Hari (JPT Pratama): ${cnt144.toLocaleString('id-ID')}</span>
        <span class="px-2.5 py-1 rounded-lg bg-sky-50 text-sky-800 border border-sky-200 font-bold" title="Tabel No. 4: Administrator / Pengawas / JF Madya / JF Muda / JF Pratama / Pelaksana ASN">📅 Kuota 108 Hari (ASN): ${cnt108.toLocaleString('id-ID')}</span>
        <span class="px-2.5 py-1 rounded-lg bg-orange-50 text-orange-800 border border-orange-200 font-bold" title="Tabel No. 5: Pelaksana Non ASN / PPPK Paruh Waktu">📅 Kuota 96 Hari (Non ASN): ${cnt96.toLocaleString('id-ID')}</span>
        ${cntBebas > 0 ? `<span class="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold">📅 Sesuai Kebutuhan: ${cntBebas}</span>` : ''}
        <span class="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold">Unit Kerja: ${unitSet.size}</span>
    `;
}

/**
 * RENDER TABEL MASTER PEGAWAI DENGAN SELURUH INFORMASI DARI SHEET POTONG
 */
function renderPegawaiTable() {
    const tbody = document.getElementById('tbodyPegawai');
    if (!tbody) return;

    if (window.statePegawai && window.statePegawai.length > 0) {
        statePegawai = window.statePegawai;
    }

    const countTab = document.getElementById('countPegawaiTab');
    if (countTab) countTab.textContent = (statePegawai || []).length;

    populatePegawaiFilterOptions();

    const filtered = getFilteredPegawai();
    renderPegawaiSummaryStats(filtered);

    const totalItems = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / pegawaiRowsPerPage));

    if (pegawaiCurrentPage > totalPages) {
        pegawaiCurrentPage = totalPages;
    }
    if (pegawaiCurrentPage < 1) {
        pegawaiCurrentPage = 1;
    }

    const startIdx = (pegawaiCurrentPage - 1) * pegawaiRowsPerPage;
    const endIdx = Math.min(startIdx + pegawaiRowsPerPage, totalItems);
    const pageItems = filtered.slice(startIdx, endIdx);

    if (pageItems.length === 0) {
        if (statePegawai.length === 0 && isPegawaiLoading) {
            return;
        }
        tbody.innerHTML = `<tr><td colspan="7" class="py-12 text-center text-slate-400"><div class="flex flex-col items-center justify-center gap-1"><span>🔍</span><span class="font-medium text-slate-500">Pegawai tidak ditemukan.</span><span class="text-xs text-slate-400">Coba cari dengan NIP, NIK, nama lengkap, jabatan, atau unit kerja lain.</span></div></td></tr>`;
        renderPegawaiPagination(0, 0, 0, 1);
        return;
    }

    tbody.innerHTML = pageItems.map(p => {
        const namaEyd = perbaikiGelarEYD(p.nama);
        const namaPolos = p.nama_tanpa_gelar ? String(p.nama_tanpa_gelar).trim() : hapusSemuaGelar(p.nama);
        const statusBadgeClass = String(p.status_pegawai || '').includes('P N S')
            ? 'bg-blue-100 text-blue-800 border-blue-200'
            : (String(p.status_pegawai || '').includes('Paruh')
                ? 'bg-amber-100 text-amber-800 border-amber-200'
                : 'bg-purple-100 text-purple-800 border-purple-200');

        const gelarInfo = [
            p.gelar_depan ? `GD: ${escapeHtml(p.gelar_depan)}` : '',
            p.gelar_belakang ? `GB: ${escapeHtml(p.gelar_belakang)}` : ''
        ].filter(Boolean).join(' • ');

        const kuota = getKuotaPegawaiItem(p);
        const realInfo = typeof window.hitungRealisasiHariPegawai === 'function'
            ? window.hitungRealisasiHariPegawai(p.nip, namaPolos)
            : { hari: 0, kali: 0 };
        const sisaHari = kuota.kuota_hari !== null ? Math.max(0, kuota.kuota_hari - realInfo.hari) : null;
        const kuotaBadgeCls = kuota.kuota_hari === 144
            ? 'bg-rose-50 text-rose-800 border-rose-200'
            : (kuota.kuota_hari === 96
                ? 'bg-orange-50 text-orange-800 border-orange-200'
                : 'bg-teal-50 text-teal-800 border-teal-200');

        return `
      <tr class="hover:bg-slate-50 transition border-b border-slate-100">
        <td class="py-3 px-3.5 font-mono text-xs text-slate-700 align-top">
          <div class="font-bold text-slate-900">${escapeHtml(p.nip)}</div>
          ${p.nik ? `<div class="text-[11px] text-slate-500 mt-0.5">NIK: ${escapeHtml(p.nik)}</div>` : ''}
        </td>
        <td class="py-3 px-3.5 align-top">
          <div class="font-bold text-slate-900 text-xs sm:text-sm">${escapeHtml(namaEyd)}</div>
          <div class="text-[11px] text-teal-700 mt-0.5">Tanpa Gelar: <strong>${escapeHtml(namaPolos)}</strong></div>
          <div class="flex flex-wrap items-center gap-1.5 mt-1">
            ${gelarInfo ? `<span class="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">${gelarInfo}</span>` : ''}
            ${p.agama ? `<span class="text-[10px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">${escapeHtml(p.agama)}</span>` : ''}
          </div>
        </td>
        <td class="py-3 px-3.5 align-top text-xs">
          ${p.status_pegawai ? `<span class="inline-block px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${statusBadgeClass} mb-1">${escapeHtml(p.status_pegawai)}</span>` : ''}
          <div class="font-semibold text-slate-800">${escapeHtml(p.pangkat_golongan || p.golongan || '-')}</div>
          ${p.eselon ? `<div class="text-[11px] text-sky-700 font-medium mt-0.5">Eselon: ${escapeHtml(p.eselon)}</div>` : ''}
          ${p.tmt_pangkat ? `<div class="text-[10px] text-slate-400">TMT Pangkat: ${escapeHtml(p.tmt_pangkat)}</div>` : ''}
          <div class="mt-1.5 inline-block px-2 py-0.5 rounded-lg text-[10px] font-extrabold border ${kuotaBadgeCls}">
            📅 Kuota [No. ${escapeHtml(kuota.nomor)}]: ${escapeHtml(kuota.kuota_label)}
          </div>
        </td>
        <td class="py-3 px-3.5 align-top text-xs text-slate-700">
          <div class="font-semibold text-slate-800 leading-snug">${escapeHtml(p.jabatan || '-')}</div>
          <div class="text-[10px] text-teal-800 font-bold mt-0.5">${escapeHtml(kuota.sub_kategori)}</div>
          <div class="text-[10px] text-slate-500 mt-0.5">
            Realisasi: <strong class="text-slate-800">${realInfo.hari} Hari</strong> (${realInfo.kali}x) •
            Sisa: <strong class="${sisaHari === 0 ? 'text-rose-700' : 'text-emerald-700'}">${sisaHari !== null ? `${sisaHari} Hari` : 'Sesuai kebutuhan'}</strong>
          </div>
          ${p.tmt_jabatan ? `<div class="text-[10px] text-slate-400 mt-0.5">TMT Jabatan: ${escapeHtml(p.tmt_jabatan)}</div>` : ''}
        </td>
        <td class="py-3 px-3.5 align-top text-xs text-slate-700">
          <div class="font-bold text-teal-900">${escapeHtml(p.unit_kerja || '-')}</div>
          ${p.sub_unit_kerja ? `<div class="text-[11px] text-slate-600 mt-0.5">Sub: ${escapeHtml(p.sub_unit_kerja)}</div>` : ''}
          ${p.sub_sub_unit_kerja ? `<div class="text-[11px] text-purple-700 mt-0.5">Sub-Sub: ${escapeHtml(p.sub_sub_unit_kerja)}</div>` : ''}
        </td>
        <td class="py-3 px-3.5 text-xs align-top text-slate-700">
          ${p.no_hp ? `<div class="font-mono text-[11px] text-slate-800">📱 ${escapeHtml(p.no_hp)}</div>` : ''}
          ${p.email ? `<div class="text-[11px] text-sky-700 truncate max-w-[180px]" title="${escapeHtml(p.email)}">✉️ ${escapeHtml(p.email)}</div>` : ''}
          ${p.no_rekening ? `<div class="font-mono text-[11px] font-semibold text-emerald-700 mt-0.5">🏦 ${escapeHtml(p.no_rekening)}</div>` : ''}
          ${p.npwp ? `<div class="font-mono text-[10px] text-slate-400">NPWP: ${escapeHtml(p.npwp)}</div>` : ''}
          ${p.tmt_kgb ? `<div class="text-[10px] text-amber-700 font-medium mt-0.5">TMT KGB: ${escapeHtml(p.tmt_kgb)}</div>` : ''}
        </td>
        <td class="py-3 px-3.5 text-center align-top whitespace-nowrap">
          <div class="flex items-center justify-center space-x-1.5">
            <button type="button" onclick="editPegawai('${escapeHtml(p.nip)}')" class="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold border border-blue-200 transition" title="Edit Data Pegawai">✏️ Edit</button>
            <button type="button" onclick="hapusPegawai('${escapeHtml(p.nip)}')" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold border border-rose-200 transition" title="Hapus Data Pegawai">🗑️ Hapus</button>
          </div>
        </td>
      </tr>`;
    }).join('');

    renderPegawaiPagination(totalItems, startIdx + 1, endIdx, totalPages);
}

/**
 * Render Kontrol Paginasi
 */
function renderPegawaiPagination(totalItems, start, end, totalPages) {
    let container = document.getElementById('pegawaiPagination');
    if (!container) {
        const secPegawai = document.getElementById('sectionPegawai');
        if (secPegawai) {
            container = document.createElement('div');
            container.id = 'pegawaiPagination';
            container.className = 'px-4 py-3.5 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3 text-xs';
            secPegawai.appendChild(container);
        } else {
            return;
        }
    }

    if (totalItems === 0) {
        container.innerHTML = `<span class="text-xs text-slate-400">Tidak ada data pegawai untuk ditampilkan.</span>`;
        return;
    }

    let pageNumbers = [];
    const maxPagesToShow = 5;
    let startPage = Math.max(1, pegawaiCurrentPage - 2);
    let endPage = Math.min(totalPages, startPage + maxPagesToShow - 1);

    if (endPage - startPage < maxPagesToShow - 1) {
        startPage = Math.max(1, endPage - maxPagesToShow + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
        pageNumbers.push(i);
    }

    const prevDisabled = pegawaiCurrentPage === 1 ? 'disabled' : '';
    const nextDisabled = pegawaiCurrentPage === totalPages ? 'disabled' : '';

    container.innerHTML = `
        <div class="flex items-center space-x-2 text-slate-600 text-xs font-medium">
            <span>Menampilkan <strong>${start}</strong> - <strong>${end}</strong> dari <strong>${Number(totalItems).toLocaleString('id-ID')}</strong> pegawai</span>
            <span class="text-slate-300">•</span>
            <span class="text-slate-500">Halaman <strong>${pegawaiCurrentPage}</strong> dari <strong>${totalPages}</strong></span>
        </div>

        <div class="flex items-center space-x-1 sm:space-x-1.5">
            <button type="button" onclick="setPegawaiPage(1)" class="pagination-btn" ${prevDisabled} title="Halaman Pertama">«</button>
            <button type="button" onclick="setPegawaiPage(${pegawaiCurrentPage - 1})" class="pagination-btn" ${prevDisabled} title="Halaman Sebelumnya">‹</button>

            ${startPage > 1 ? `<button type="button" onclick="setPegawaiPage(1)" class="pagination-btn">1</button>${startPage > 2 ? '<span class="px-1 text-slate-400">...</span>' : ''}` : ''}

            ${pageNumbers.map(num => `
                <button type="button" onclick="setPegawaiPage(${num})" class="pagination-btn ${num === pegawaiCurrentPage ? 'active' : ''}">
                    ${num}
                </button>
            `).join('')}

            ${endPage < totalPages ? `${endPage < totalPages - 1 ? '<span class="px-1 text-slate-400">...</span>' : ''}<button type="button" onclick="setPegawaiPage(${totalPages})" class="pagination-btn">${totalPages}</button>` : ''}

            <button type="button" onclick="setPegawaiPage(${pegawaiCurrentPage + 1})" class="pagination-btn" ${nextDisabled} title="Halaman Berikutnya">›</button>
            <button type="button" onclick="setPegawaiPage(${totalPages})" class="pagination-btn" ${nextDisabled} title="Halaman Terakhir">»</button>
        </div>

        <div class="flex items-center space-x-2 text-xs">
            <span class="text-slate-500">Per halaman:</span>
            <select onchange="changePegawaiRowsPerPage(this.value)" class="px-2 py-1 rounded-lg border border-slate-300 bg-white font-semibold text-slate-700 text-xs focus:ring-1 focus:ring-teal-500">
                <option value="25" ${pegawaiRowsPerPage === 25 ? 'selected' : ''}>25</option>
                <option value="50" ${pegawaiRowsPerPage === 50 ? 'selected' : ''}>50 (Standar)</option>
                <option value="100" ${pegawaiRowsPerPage === 100 ? 'selected' : ''}>100</option>
                <option value="200" ${pegawaiRowsPerPage === 200 ? 'selected' : ''}>200</option>
            </select>
        </div>
    `;
}

function setPegawaiPage(page) {
    pegawaiCurrentPage = Number(page);
    renderPegawaiTable();
    const section = document.getElementById('sectionPegawai');
    if (section && typeof section.scrollIntoView === 'function') {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

function changePegawaiRowsPerPage(limit) {
    pegawaiRowsPerPage = parseInt(limit, 10) || 50;
    pegawaiCurrentPage = 1;
    renderPegawaiTable();
}

document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('searchPegawai');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchPegawaiDebounceTimer);
            searchPegawaiDebounceTimer = setTimeout(() => {
                pegawaiSearchKeyword = e.target.value;
                pegawaiCurrentPage = 1;
                renderPegawaiTable();
            }, 200);
        });
    }
    loadPegawaiFromDatabase(true);
});

/**
 * Autocomplete Dropdown Pegawai di Form Modal SPPD
 */
function filterDropdownPegawai(keyword) {
    const container = document.getElementById('listDropdownPegawai');
    if (!container) return;
    const kw = (keyword || '').toLowerCase().trim();

    if (!kw) {
        container.classList.add('hidden');
        return;
    }

    const filtered = statePegawai.filter(p =>
        String(p.nama || '').toLowerCase().includes(kw) ||
        String(p.nama_tanpa_gelar || '').toLowerCase().includes(kw) ||
        String(p.nip || '').toLowerCase().includes(kw) ||
        String(p.nik || '').toLowerCase().includes(kw) ||
        String(p.unit_kerja || '').toLowerCase().includes(kw)
    ).slice(0, 50);

    if (filtered.length === 0) {
        container.innerHTML = `<div class="p-3 text-xs text-slate-400 text-center">Pegawai tidak ditemukan</div>`;
        container.classList.remove('hidden');
        return;
    }

    container.innerHTML = filtered.map(p => {
        const namaEyd = perbaikiGelarEYD(p.nama);
        const namaTanpaGelar = p.nama_tanpa_gelar || hapusSemuaGelar(p.nama);
        return `
          <div onclick="pilihPegawaiItem('${escapeHtml(p.nip)}')" class="p-2.5 hover:bg-emerald-50 cursor-pointer text-xs transition border-b border-slate-100 last:border-b-0">
            <div class="font-bold text-slate-900">${escapeHtml(namaTanpaGelar)} <span class="font-normal text-slate-400">(${escapeHtml(namaEyd)})</span></div>
            <div class="text-slate-500">NIP: ${escapeHtml(p.nip)} • ${escapeHtml(p.pangkat_golongan || p.golongan || '-')} • ${escapeHtml(p.jabatan || '-')}</div>
            ${p.unit_kerja ? `<div class="text-[10px] text-teal-700 font-semibold">${escapeHtml(p.unit_kerja)}${p.sub_unit_kerja ? ' • ' + escapeHtml(p.sub_unit_kerja) : ''}</div>` : ''}
          </div>
        `;
    }).join('');
    container.classList.remove('hidden');
}

/**
 * Pilih Pegawai dari Dropdown Autocomplete
 */
function pilihPegawaiItem(nip) {
    const peg = statePegawai.find(p => String(p.nip) === String(nip));
    if (!peg) return;

    const namaTanpaGelar = peg.nama_tanpa_gelar || hapusSemuaGelar(peg.nama);
    const inputCari = document.getElementById('inputCariPegawai');
    const inputNama = document.getElementById('nama');
    const inputNip = document.getElementById('nip');
    const inputJab = document.getElementById('jabatan');
    const inputGol = document.getElementById('golongan');
    const inputRek = document.getElementById('no_rekening');
    const inputBidang = document.getElementById('bidang');
    const inputUnitKerja = document.getElementById('unit_kerja');

    if (inputCari) inputCari.value = `${namaTanpaGelar} (${peg.nip})`;
    if (inputNama) inputNama.value = namaTanpaGelar;
    if (inputNip) inputNip.value = peg.nip || '';
    if (inputJab) inputJab.value = peg.jabatan || '';
    if (inputGol) inputGol.value = peg.golongan || '';
    if (inputRek) inputRek.value = peg.no_rekening || '';
    if (inputBidang) inputBidang.value = peg.bidang || peg.sub_unit_kerja || peg.unit_kerja || '';
    if (inputUnitKerja) inputUnitKerja.value = peg.unit_kerja || '';

    const container = document.getElementById('listDropdownPegawai');
    if (container) container.classList.add('hidden');

    if (typeof cekLimitPegawaiForm === 'function') {
        cekLimitPegawaiForm();
    }
    if (typeof updateReviewLivePreview === 'function') {
        updateReviewLivePreview();
    }
}

/**
 * Helper Otomatis Sinkronisasi Nama Lengkap di Modal Pegawai
 */
function syncPegawaiFullNamePreview() {
    const elPolos = document.getElementById('peg_nama_tanpa_gelar');
    const elGd = document.getElementById('peg_gelar_depan');
    const elGb = document.getElementById('peg_gelar_belakang');
    const elFull = document.getElementById('peg_nama');
    if (!elPolos || !elFull) return;

    const full = formatNamaLengkapSheetPotong(
        elPolos.value,
        elGd ? elGd.value : '',
        elGb ? elGb.value : ''
    );
    if (full) {
        elFull.value = full;
    }
}

/**
 * Helper Otomatis Ekstrak Kode Golongan dari Pangkat/Golongan di Modal Pegawai
 */
function syncPegawaiGolonganFromPangkat() {
    const elPg = document.getElementById('peg_pangkat_golongan');
    const elGol = document.getElementById('peg_golongan');
    if (!elPg || !elGol) return;
    const parsed = parsePangkatGolonganPotong(elPg.value, elGol.value);
    if (parsed.golongan) {
        elGol.value = parsed.golongan;
    }
}

/**
 * Modal Master Pegawai: Buka Modal Tambah
 */
function openPegawaiModal() {
    document.getElementById('peg_edit_mode').value = 'false';
    document.getElementById('peg_old_nip').value = '';
    document.getElementById('modalPegawaiTitle').textContent = 'Tambah Master Pegawai (Sheet Potong)';

    const ids = [
        'peg_nip', 'peg_nik', 'peg_agama', 'peg_gelar_depan', 'peg_nama_tanpa_gelar',
        'peg_gelar_belakang', 'peg_nama', 'peg_pangkat_golongan', 'peg_golongan',
        'peg_eselon', 'peg_jabatan', 'peg_tmt_pangkat', 'peg_tmt_jabatan', 'peg_tmt_kgb',
        'peg_unit_kerja', 'peg_sub_unit_kerja', 'peg_sub_sub_unit_kerja', 'peg_bidang',
        'peg_no_hp', 'peg_email', 'peg_norek', 'peg_npwp'
    ];
    ids.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });
    if (document.getElementById('peg_status_pegawai')) {
        document.getElementById('peg_status_pegawai').value = 'P N S';
    }

    const modal = document.getElementById('modalPegawai');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

/**
 * Modal Master Pegawai: Edit Pegawai
 */
function editPegawai(nip) {
    const p = statePegawai.find(x => String(x.nip) === String(nip));
    if (!p) return;

    document.getElementById('peg_edit_mode').value = 'true';
    document.getElementById('peg_old_nip').value = p.nip;
    document.getElementById('modalPegawaiTitle').textContent = 'Edit Master Pegawai (Sheet Potong)';

    const setVal = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.value = val || '';
    };

    setVal('peg_nip', p.nip);
    setVal('peg_nik', p.nik);
    setVal('peg_agama', p.agama);
    setVal('peg_gelar_depan', p.gelar_depan);
    setVal('peg_nama_tanpa_gelar', p.nama_tanpa_gelar || hapusSemuaGelar(p.nama));
    setVal('peg_gelar_belakang', p.gelar_belakang);
    setVal('peg_nama', perbaikiGelarEYD(p.nama));
    setVal('peg_status_pegawai', p.status_pegawai || 'P N S');
    setVal('peg_pangkat_golongan', p.pangkat_golongan || p.golongan);
    setVal('peg_golongan', p.golongan);
    setVal('peg_eselon', p.eselon);
    setVal('peg_jabatan', p.jabatan);
    setVal('peg_tmt_pangkat', p.tmt_pangkat);
    setVal('peg_tmt_jabatan', p.tmt_jabatan);
    setVal('peg_tmt_kgb', p.tmt_kgb);
    setVal('peg_unit_kerja', p.unit_kerja);
    setVal('peg_sub_unit_kerja', p.sub_unit_kerja);
    setVal('peg_sub_sub_unit_kerja', p.sub_sub_unit_kerja);
    setVal('peg_bidang', p.bidang);
    setVal('peg_no_hp', p.no_hp);
    setVal('peg_email', p.email);
    setVal('peg_norek', p.no_rekening);
    setVal('peg_npwp', p.npwp);

    const modal = document.getElementById('modalPegawai');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

/**
 * Tutup Modal Pegawai
 */
function closePegawaiModal() {
    const modal = document.getElementById('modalPegawai');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

/**
 * Simpan Data Pegawai ke Database
 */
async function submitPegawaiForm(e) {
    e.preventDefault();
    const isEdit = document.getElementById('peg_edit_mode').value === 'true';
    const getVal = (id) => {
        const el = document.getElementById(id);
        return el ? el.value.trim() : '';
    };

    const parsedPg = parsePangkatGolonganPotong(getVal('peg_pangkat_golongan'), getVal('peg_golongan'));
    const namaPolos = getVal('peg_nama_tanpa_gelar') || hapusSemuaGelar(getVal('peg_nama'));
    const namaLengkap = perbaikiGelarEYD(getVal('peg_nama') || formatNamaLengkapSheetPotong(namaPolos, getVal('peg_gelar_depan'), getVal('peg_gelar_belakang')));

    const payload = {
        old_nip: getVal('peg_old_nip'),
        nip: getVal('peg_nip'),
        nik: getVal('peg_nik'),
        nama: namaLengkap,
        nama_tanpa_gelar: namaPolos,
        gelar_depan: getVal('peg_gelar_depan'),
        gelar_belakang: getVal('peg_gelar_belakang'),
        agama: getVal('peg_agama'),
        status_pegawai: getVal('peg_status_pegawai'),
        pangkat: parsedPg.pangkat,
        golongan: parsedPg.golongan,
        pangkat_golongan: parsedPg.pangkat_golongan,
        tmt_pangkat: getVal('peg_tmt_pangkat'),
        eselon: getVal('peg_eselon'),
        jabatan: getVal('peg_jabatan'),
        tmt_jabatan: getVal('peg_tmt_jabatan'),
        tmt_kgb: getVal('peg_tmt_kgb'),
        unit_kerja: getVal('peg_unit_kerja'),
        sub_unit_kerja: getVal('peg_sub_unit_kerja'),
        sub_sub_unit_kerja: getVal('peg_sub_sub_unit_kerja'),
        bidang: getVal('peg_bidang') || getVal('peg_sub_unit_kerja') || getVal('peg_unit_kerja'),
        no_hp: getVal('peg_no_hp'),
        email: getVal('peg_email'),
        no_rekening: getVal('peg_norek'),
        npwp: getVal('peg_npwp')
    };

    const action = isEdit ? 'updatePegawai' : 'createPegawai';

    try {
        let savedRecord = payload;
        if (typeof callBackend === 'function') {
            const res = await callBackend(action, payload);
            if (res && res.data) {
                savedRecord = res.data;
            }
        }

        if (isEdit) {
            const idx = statePegawai.findIndex(x => String(x.nip) === String(payload.old_nip));
            if (idx !== -1) statePegawai[idx] = savedRecord;
        } else {
            const existingIdx = statePegawai.findIndex(x => String(x.nip) === String(savedRecord.nip));
            if (existingIdx !== -1) {
                statePegawai[existingIdx] = savedRecord;
            } else {
                statePegawai.unshift(savedRecord);
            }
        }
        window.statePegawai = statePegawai;

        closePegawaiModal();
        renderPegawaiTable();
        if (typeof updateFilterUnitKerjaOptions === 'function') {
            updateFilterUnitKerjaOptions();
        }
        twAlert('Berhasil Disimpan', 'Data master pegawai berhasil disimpan ke database!', 'success');
    } catch (err) {
        twAlert('Gagal Menyimpan Pegawai', err.message, 'error');
    }
}

/**
 * Hapus Pegawai dari Database
 */
async function hapusPegawai(nip) {
    const ok = await twConfirm(
        'Hapus Data Pegawai?',
        'Apakah Anda yakin ingin menghapus data pegawai dengan NIP ' + nip + '?',
        { type: 'warning', confirmText: 'Ya, Hapus', cancelText: 'Batal', danger: true }
    );
    if (!ok) return;
    try {
        if (typeof callBackend === 'function') {
            await callBackend('deletePegawai', { nip });
        }
        statePegawai = statePegawai.filter(x => String(x.nip) !== String(nip));
        window.statePegawai = statePegawai;
        renderPegawaiTable();
        twAlert('Berhasil Dihapus', 'Pegawai berhasil dihapus dari database.', 'success');
    } catch (err) {
        twAlert('Gagal Menghapus Pegawai', err.message, 'error');
    }
}

/**
 * Sinkronisasi Master Data Pegawai dari Dataset Sheet Potong Excel ke Database
 */
async function syncPegawaiSheetPotong() {
    const btn = document.getElementById('btnSyncSheetPotong');
    if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<span>⏳</span><span>Menyinkronkan...</span>';
    }
    try {
        let json = null;
        if (typeof callBackend === 'function') {
            json = await callBackend('importPegawaiPotong', {});
        } else {
            const res = await fetch('/api/pegawai/import-potong', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                body: JSON.stringify({})
            });
            json = await res.json();
        }

        await loadPegawaiFromDatabase(true);
        if (typeof twAlert === 'function') {
            twAlert(
                'Sinkronisasi Sheet Potong Berhasil',
                (json && json.message) || `Berhasil menyinkronkan ${statePegawai.length.toLocaleString('id-ID')} data Master Pegawai dari Sheet potong!`,
                'success'
            );
        }
    } catch (err) {
        if (typeof twAlert === 'function') {
            twAlert('Gagal Sinkronisasi', err.message || 'Terjadi kesalahan saat menyinkronkan Sheet potong.', 'error');
        }
    } finally {
        if (btn) {
            btn.disabled = false;
            btn.innerHTML = '<span>🔄</span><span>Sinkron Sheet Potong</span>';
        }
    }
}

/**
 * Export Data Master Pegawai sesuai 18 Kolom Sheet Potong (+ No Rekening & NPWP) ke File Excel (.xls)
 */
function exportPegawaiSheetPotongExcel() {
    const filtered = getFilteredPegawai();
    if (!filtered || filtered.length === 0) {
        if (typeof twAlert === 'function') {
            twAlert('Data Kosong', 'Tidak ada data pegawai untuk diekspor.', 'warning');
        }
        return;
    }

    const headers = [
        'NIP', 'NAMA', 'STATUS', 'PANGKAT/GOLONGAN', 'TMT PANGKAT', 'ESELON',
        'JABATAN', 'TMT JABATAN', 'NAMA UNIT KERJA', 'NAMA SUB UNIT KERJA',
        'NAMA SUB SUB UNIT KERJA', 'AGAMA', 'GELAR DEPAN', 'GELAR BELAKANG',
        'NIK', 'NO. HP', 'EMAIL', 'TMT KGB', 'NO. REKENING BJB', 'NPWP',
        'KATEGORI KUOTA PERWALI', 'KUOTA HARI/TAHUN', 'REALISASI HARI', 'SISA KUOTA HARI'
    ];

    const rowsHtml = filtered.map(p => {
        const namaPolos = p.nama_tanpa_gelar || hapusSemuaGelar(p.nama || '');
        const kuota = getKuotaPegawaiItem(p);
        const realInfo = typeof window.hitungRealisasiHariPegawai === 'function'
            ? window.hitungRealisasiHariPegawai(p.nip, namaPolos)
            : { hari: 0, kali: 0 };
        const sisaHari = kuota.kuota_hari !== null ? Math.max(0, kuota.kuota_hari - realInfo.hari) : 'Sesuai kebutuhan';
        return `
        <tr>
            <td style="mso-number-format:'\\@';">${escapeHtml(p.nip || '')}</td>
            <td>${escapeHtml(namaPolos)}</td>
            <td>${escapeHtml(p.status_pegawai || '')}</td>
            <td>${escapeHtml(p.pangkat_golongan || p.golongan || '')}</td>
            <td>${escapeHtml(p.tmt_pangkat || '')}</td>
            <td>${escapeHtml(p.eselon || '')}</td>
            <td>${escapeHtml(p.jabatan || '')}</td>
            <td>${escapeHtml(p.tmt_jabatan || '')}</td>
            <td>${escapeHtml(p.unit_kerja || '')}</td>
            <td>${escapeHtml(p.sub_unit_kerja || '')}</td>
            <td>${escapeHtml(p.sub_sub_unit_kerja || '')}</td>
            <td>${escapeHtml(p.agama || '')}</td>
            <td>${escapeHtml(p.gelar_depan || '')}</td>
            <td>${escapeHtml(p.gelar_belakang || '')}</td>
            <td style="mso-number-format:'\\@';">${escapeHtml(p.nik || '')}</td>
            <td style="mso-number-format:'\\@';">${escapeHtml(p.no_hp || '')}</td>
            <td>${escapeHtml(p.email || '')}</td>
            <td>${escapeHtml(p.tmt_kgb || '')}</td>
            <td style="mso-number-format:'\\@';">${escapeHtml(p.no_rekening || '')}</td>
            <td style="mso-number-format:'\\@';">${escapeHtml(p.npwp || '')}</td>
            <td>[No. ${escapeHtml(kuota.nomor)}] ${escapeHtml(kuota.sub_kategori)}</td>
            <td>${escapeHtml(kuota.kuota_label)}</td>
            <td>${realInfo.hari}</td>
            <td>${escapeHtml(String(sisaHari))}</td>
        </tr>`;
    }).join('');

    const html = `
        <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
        <head><meta charset="UTF-8"><!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>potong</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]--></head>
        <body>
            <table border="1">
                <thead>
                    <tr style="background:#0f766e;color:#ffffff;font-weight:bold;">
                        ${headers.map(h => `<th>${escapeHtml(h)}</th>`).join('')}
                    </tr>
                </thead>
                <tbody>${rowsHtml}</tbody>
            </table>
        </body>
        </html>
    `;

    const blob = new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Master_Pegawai_Sheet_Potong_${new Date().toISOString().slice(0, 10)}.xls`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Global Window Exports
window.statePegawai = statePegawai;
window.perbaikiGelarEYD = perbaikiGelarEYD;
window.hapusSemuaGelar = hapusSemuaGelar;
window.formatNamaLengkapSheetPotong = formatNamaLengkapSheetPotong;
window.parsePangkatGolonganPotong = parsePangkatGolonganPotong;
window.renderPegawaiTable = renderPegawaiTable;
window.loadPegawaiFromDatabase = loadPegawaiFromDatabase;
window.onPegawaiFilterChange = onPegawaiFilterChange;
window.setPegawaiPage = setPegawaiPage;
window.changePegawaiRowsPerPage = changePegawaiRowsPerPage;
window.filterDropdownPegawai = filterDropdownPegawai;
window.pilihPegawaiItem = pilihPegawaiItem;
window.syncPegawaiFullNamePreview = syncPegawaiFullNamePreview;
window.syncPegawaiGolonganFromPangkat = syncPegawaiGolonganFromPangkat;
window.openPegawaiModal = openPegawaiModal;
window.editPegawai = editPegawai;
window.closePegawaiModal = closePegawaiModal;
window.submitPegawaiForm = submitPegawaiForm;
window.hapusPegawai = hapusPegawai;
window.syncPegawaiSheetPotong = syncPegawaiSheetPotong;
window.exportPegawaiSheetPotongExcel = exportPegawaiSheetPotongExcel;
window.escapeHtml = escapeHtml;
