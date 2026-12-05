<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;

/**
 * Aturan & Perhitungan Standar Harga Satuan (SHS) Perjalanan Dinas
 * Berdasarkan Peraturan Wali Kota Tangerang Selatan Nomor 23 Tahun 2025 (Halaman 70–112).
 */
class PerwalShsService
{
    /**
     * Batas maksimal hari perjalanan dinas per tahun (Hal. 71).
     */
    public const BATAS_HARI_TAHUNAN = [
        'pejabat_tinggi_madya' => null, // Sesuai kebutuhan
        'tapd_inspektorat_setwan_ajudan' => null, // Sesuai kebutuhan
        'eselon_2_staf_khusus' => 144,
        'asn_administrator_pelaksana' => 108,
        'pppk_non_asn' => 96,
    ];

    /**
     * Tarif Uang Representasi Perjalanan Dinas Biasa per OH (Hal. 74).
     */
    public const UANG_REPRESENTASI = [
        'wali_kota_pimpinan_dprd' => 250000,
        'eselon_2_anggota_dprd' => 150000,
        'lainnya' => 0,
    ];

    /**
     * Tarif Uang Harian Perjalanan Dinas Dalam Kota per OH (Hal. 91).
     */
    public const DALAM_KOTA_TARIF = [
        'kurang_sama_8_jam' => 100000, // Uang Transportasi Lokal
        'lebih_8_jam' => 150000,       // Uang Harian
        'diklat' => 110000,            // Diklat / Pelatihan Dasar
        'transport_uang_saku_pp' => 150000, // Hal. 92
    ];

    /**
     * Tarif Uang Harian Paket Meeting Dalam Kota Tangerang Selatan per OH (Hal. 101).
     */
    public const MEETING_DALAM_KOTA = [
        'fullboard' => 120000,
        'fullday_halfday' => 85000,
    ];

    /**
     * Hitung Uang Harian Perjalanan Dinas Biasa (Hal. 72–74).
     *
     * @param int    $idWilayah
     * @param string $perihal        Koordinasi|Konsultasi|Bimbingan teknis|Diklat|Pelatihan Dasar|Sosialisasi|Workshop|FGD
     * @param int    $lamaHari
     * @param bool   $sewaKendaraan  Apakah difasilitasi sewa kendaraan di lokasi tujuan
     * @param int    $jumlahPeserta  Jumlah peserta rombongan
     * @param bool   $pejabatPengecualian True jika Wali Kota/Wakil/Pimpinan DPRD/Sekda/Kepala PD
     */
    public function hitungUangHarianBiasa(
        int $idWilayah,
        string $perihal,
        int $lamaHari = 1,
        bool $sewaKendaraan = false,
        int $jumlahPeserta = 1,
        bool $pejabatPengecualian = false
    ): array {
        $tarif = DB::table('harga_harian')->where('id_wilayah', $idWilayah)->first();
        if (!$tarif) {
            return ['tarif_dasar' => 0, 'persentase' => 100, 'tarif_efektif' => 0, 'total' => 0];
        }

        $p = strtolower(trim($perihal));
        $isKoordinasi = in_array($p, ['koordinasi', 'konsultasi', 'koordinasi dan konsultasi', 'koordinasi & konsultasi', 'koordinasi/konsultasi'], true)
            || str_starts_with($p, 'koordinasi')
            || str_starts_with($p, 'konsultasi');
        $tarifDasar = $isKoordinasi ? (int) $tarif->harga_luar1 : (int) $tarif->harga_luar2;

        // Hal. 72 huruf a-c: Jika >= 5 orang & pakai sewa kendaraan, maksimal 60% (kecuali pejabat tertentu tetap 100%)
        $persentase = ($sewaKendaraan && $jumlahPeserta >= 5 && !$pejabatPengecualian) ? 60 : 100;
        $tarifEfektif = (int) round($tarifDasar * ($persentase / 100));

        return [
            'tarif_dasar' => $tarifDasar,
            'persentase' => $persentase,
            'tarif_efektif' => $tarifEfektif,
            'total' => $tarifEfektif * max(1, $lamaHari),
        ];
    }

    /**
     * Pemetaan jabatan & golongan pegawai ke kolom tarif tabel `penginapan`.
     */
    public function resolveKolomPenginapan(?string $jabatan, ?string $golongan): string
    {
        $jab = strtolower(trim((string) $jabatan));
        $gol = strtoupper(trim((string) $golongan));

        if (preg_match('/wali\s*kota|wakil\s*wali\s*kota|ketua\s*dprd|sekretaris\s*daerah|eselon\s*i\b/i', $jab)) {
            return 'eselon_1';
        }
        if (preg_match('/kepala\s*dinas|anggota\s*dprd|eselon\s*ii\b/i', $jab)) {
            return 'eselon_2';
        }
        if (preg_match('/sekretaris\s*dinas|kepala\s*bidang|eselon\s*iii\b/i', $jab) || preg_match('/\bIV[\.\/\s]?[A-E]?\b/', $gol)) {
            return 'eselon_3_gol_4';
        }

        return 'eselon_4_gol_321';
    }

    /**
     * Pemetaan jabatan & golongan pegawai ke kolom tarif tabel `perjalanan_luar_negeri`.
     */
    public function resolveGolonganLuarNegeri(?string $jabatan, ?string $golongan): string
    {
        $map = [
            'eselon_1' => 'golongan_1',
            'eselon_2' => 'golongan_2',
            'eselon_3_gol_4' => 'golongan_3',
            'eselon_4_gol_321' => 'golongan_4',
        ];

        return $map[$this->resolveKolomPenginapan($jabatan, $golongan)] ?? 'golongan_4';
    }

    /**
     * Hitung Biaya Penginapan Perjalanan Dinas Biasa (Hal. 75–77).
     * Jika tidak menggunakan penginapan, diberikan lumpsum 30% dari tarif hotel.
     */
    public function hitungPenginapan(
        int $idWilayah,
        string $golongan = 'eselon_4_gol_321',
        int $jumlahMalam = 1,
        bool $tanpaPenginapan = false
    ): array {
        $row = DB::table('penginapan')->where('id_wilayah', $idWilayah)->first();
        if (!$row) {
            return ['tarif_hotel' => 0, 'persentase' => 100, 'tarif_efektif' => 0, 'total' => 0];
        }

        $allowed = ['eselon_1', 'eselon_2', 'eselon_3_gol_4', 'eselon_4_gol_321'];
        $col = in_array($golongan, $allowed, true) ? $golongan : 'eselon_4_gol_321';
        $tarifHotel = (int) $row->{$col};

        $persentase = $tanpaPenginapan ? 30 : 100;
        $tarifEfektif = (int) round($tarifHotel * ($persentase / 100));

        return [
            'tarif_hotel' => $tarifHotel,
            'persentase' => $persentase,
            'tarif_efektif' => $tarifEfektif,
            'total' => $tarifEfektif * max(0, $jumlahMalam),
        ];
    }

    /**
     * Hitung Uang Harian Perjalanan Dinas Luar Negeri dalam USD (Hal. 102–107).
     */
    public function hitungLuarNegeri(int $idWilayah, string $golongan = 'golongan_4', int $lamaHari = 1): array
    {
        $row = DB::table('perjalanan_luar_negeri')->where('id_wilayah', $idWilayah)->first();
        if (!$row) {
            return ['tarif_usd' => 0, 'total_usd' => 0];
        }

        $allowed = ['golongan_1', 'golongan_2', 'golongan_3', 'golongan_4'];
        $col = in_array($golongan, $allowed, true) ? $golongan : 'golongan_4';
        $tarifUsd = (int) $row->{$col};

        return [
            'negara' => $row->negara,
            'kawasan' => $row->kawasan,
            'tarif_usd' => $tarifUsd,
            'total_usd' => $tarifUsd * max(1, $lamaHari),
        ];
    }

    /**
     * Validasi sisa kuota hari perjalanan dinas dalam 1 tahun anggaran (Hal. 71).
     */
    public function cekKuotaHariTahunan(string $kategoriPegawai, int $hariTerpakai, int $hariDiajukan): array
    {
        $batas = array_key_exists($kategoriPegawai, self::BATAS_HARI_TAHUNAN)
            ? self::BATAS_HARI_TAHUNAN[$kategoriPegawai]
            : 108;
        if ($batas === null) {
            return ['valid' => true, 'batas' => null, 'terpakai' => $hariTerpakai, 'sisa' => null];
        }

        $total = $hariTerpakai + $hariDiajukan;
        return [
            'valid' => $total <= $batas,
            'batas' => $batas,
            'terpakai' => $hariTerpakai,
            'sisa' => max(0, $batas - $total),
        ];
    }

    /**
     * Resolusi kategori & kuota hari perjalanan dinas tahunan pegawai sesuai Tabel Perwal SHS Hal. 71.
     */
    public function resolveKuotaPegawai(
        ?string $statusPegawai,
        ?string $eselon,
        ?string $golongan,
        ?string $jabatan,
        ?string $unitKerja = null,
        ?string $nip = null
    ): array {
        return \App\Models\Pegawai::resolveKuotaPerjalanan(
            $statusPegawai,
            $eselon,
            $golongan,
            $jabatan,
            $unitKerja,
            $nip
        );
    }
}

