<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Pegawai extends Model
{
    use HasFactory;

    protected $table = 'pegawai';

    protected $fillable = [
        'nip',
        'nama',
        'nama_tanpa_gelar',
        'status_pegawai',
        'pangkat',
        'golongan',
        'pangkat_golongan',
        'tmt_pangkat',
        'eselon',
        'jabatan',
        'tmt_jabatan',
        'no_rekening',
        'bidang',
        'unit_kerja',
        'sub_unit_kerja',
        'sub_sub_unit_kerja',
        'agama',
        'gelar_depan',
        'gelar_belakang',
        'npwp',
        'nik',
        'no_hp',
        'email',
        'tmt_kgb',
    ];

    protected $appends = [
        'kuota_hari_tahunan',
        'kuota_label',
        'kategori_kuota',
        'sub_kategori_kuota',
        'nomor_tabel_kuota',
    ];

    public function getKuotaInfoAttribute(): array
    {
        return self::resolveKuotaPerjalanan(
            $this->status_pegawai,
            $this->eselon,
            $this->golongan ?: $this->pangkat_golongan,
            $this->jabatan,
            $this->unit_kerja ?: $this->bidang,
            $this->nip
        );
    }

    public function getKuotaHariTahunanAttribute(): ?int
    {
        return $this->kuota_info['kuota_hari'];
    }

    public function getKuotaLabelAttribute(): string
    {
        return $this->kuota_info['kuota_label'];
    }

    public function getKategoriKuotaAttribute(): string
    {
        return $this->kuota_info['uraian_tabel'];
    }

    public function getSubKategoriKuotaAttribute(): string
    {
        return $this->kuota_info['sub_kategori'];
    }

    public function getNomorTabelKuotaAttribute(): string
    {
        return $this->kuota_info['nomor'];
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
    public static function resolveKuotaPerjalanan(
        ?string $statusPegawai,
        ?string $eselon,
        ?string $golongan,
        ?string $jabatan,
        ?string $unitKerja = null,
        ?string $nip = null
    ): array {
        $status = strtoupper(trim((string) $statusPegawai));
        $es = strtoupper(trim((string) $eselon));
        $gol = strtoupper(trim((string) $golongan));
        $jab = strtoupper(trim((string) $jabatan));
        $unit = strtoupper(trim((string) $unitKerja));
        $nipClean = preg_replace('/\s+/', '', trim((string) $nip));

        // 1. No. 1: Pejabat Tinggi Madya (Eselon I / Sekda / Wali Kota / Wakil Wali Kota — bukan Ajudan/Sespri/Staf Ahli/Asisten)
        $isAjudanSespriProtokol = (bool) preg_match('/\b(AJUDAN|SEKRETARIS\s+PRIBADI|SESPRI|PETUGAS\s+PROTOKOLER|PROTOKOLER)\b/i', $jab);
        $isStafAhliAtauAsisten = (bool) preg_match('/\b(STAF\s+AHLI|STAF\s+KHUSUS|ASISTEN)\b/i', $jab);
        if (
            ! $isAjudanSespriProtokol
            && ! $isStafAhliAtauAsisten
            && (
                in_array($es, ['I.A', 'I.B', 'I', 'ESELON I'], true)
                || preg_match('/\b(PEJABAT\s+TINGGI\s+MADYA|PIMPINAN\s+TINGGI\s+MADYA|SEKRETARIS\s+DAERAH|WALI\s*KOTA|WAKIL\s+WALI\s*KOTA)\b/i', $jab)
            )
        ) {
            return [
                'nomor' => '1',
                'kode_kategori' => 'pejabat_tinggi_madya',
                'uraian_tabel' => 'Pejabat Tinggi Madya',
                'sub_kategori' => 'Pejabat Tinggi Madya',
                'kuota_hari' => null,
                'kuota_label' => 'Sesuai kebutuhan',
            ];
        }

        // Deteksi level jabatan struktural / fungsional untuk keperluan No. 2, 3, 4
        $isJptPratama = in_array($es, ['II.A', 'II.B', 'II', 'ESELON II'], true)
            || (bool) preg_match('/\b(PIMPINAN\s+TINGGI\s+PRATAMA|KEPALA\s+DINAS|KEPALA\s+BADAN|KEPALA\s+INSPEKTORAT|INSPEKTUR|SEKRETARIS\s+DPRD|STAF\s+AHLI\s+WALI\s*KOTA|ASISTEN\s+DAERAH|ASISTEN\s+SEKRETARIS\s+DAERAH)\b/i', $jab);
        $isStafKhusus = (bool) preg_match('/\bSTAF\s+KHUSUS\b/i', $jab);
        $isAdministrator = in_array($es, ['III.A', 'III.B', 'III', 'ESELON III'], true)
            || (bool) preg_match('/\b(JABATAN\s+ADMINISTRATOR|SEKRETARIS\s+DINAS|SEKRETARIS\s+BADAN|SEKRETARIS\s+INSPEKTORAT|KEPALA\s+BIDANG|KEPALA\s+BAGIAN|DIREKTUR\s+RUMAH\s+SAKIT|DIREKTUR\s+RSUD|CAMAT)\b/i', $jab);
        $isPengawas = in_array($es, ['IV.A', 'IV.B', 'IV', 'ESELON IV'], true)
            || (bool) preg_match('/\b(JABATAN\s+PENGAWAS|KEPALA\s+SUB\s*BAGIAN|KEPALA\s+SUB\s+BAGGIAN|KASUBBAG|KEPALA\s+SEKSI|KASI\b|KEPALA\s+UPTD|LURAH)\b/i', $jab);
        $isJfMadya = (bool) preg_match('/\b(AHLI\s+MADYA|MADYA|UTAMA|AHLI\s+UTAMA)\b/i', $jab)
            || (str_contains($es, 'FUNGSIONAL TERTENTU') && (bool) preg_match('/\b(IV\/[A-E]|XI|XII)\b/', $gol));
        $isJfMuda = (bool) preg_match('/\b(AHLI\s+MUDA|MUDA|PENYELIA)\b/i', $jab)
            || (str_contains($es, 'FUNGSIONAL TERTENTU') && (bool) preg_match('/\b(III\/[CD]|X)\b/', $gol));
        $isJfPratama = (bool) preg_match('/\b(AHLI\s+PERTAMA|PERTAMA|PRATAMA|MAHIR|TERAMPIL|PEMULA)\b/i', $jab)
            || str_contains($es, 'FUNGSIONAL TERTENTU');

        // 2a. JPT Pratama / Administrator / JF Madya selaku TAPD
        if (preg_match('/\bTAPD\b|TIM\s+ANGGARAN\s+PEMERINTAH\s+DAERAH/i', $jab.' '.$unit) && ($isJptPratama || $isAdministrator || $isJfMadya)) {
            return [
                'nomor' => '2a',
                'kode_kategori' => 'tapd_inspektorat_setwan_ajudan',
                'uraian_tabel' => 'JPT Pratama / Administrator / JF Madya selaku TAPD',
                'sub_kategori' => 'Unsur TAPD',
                'kuota_hari' => null,
                'kuota_label' => 'Sesuai kebutuhan',
            ];
        }

        // 2b. JPT Pratama / Administrator / JF Madya pada Inspektorat
        if (str_contains($jab.' '.$unit, 'INSPEKTORAT') && ($isJptPratama || $isAdministrator || $isJfMadya)) {
            return [
                'nomor' => '2b',
                'kode_kategori' => 'tapd_inspektorat_setwan_ajudan',
                'uraian_tabel' => 'JPT Pratama / Administrator / JF Madya pada Inspektorat',
                'sub_kategori' => 'Pejabat/JF Madya Inspektorat',
                'kuota_hari' => null,
                'kuota_label' => 'Sesuai kebutuhan',
            ];
        }

        // 2c. JPT Pratama / Administrator / Pengawas / JF Muda pada Sekretariat DPRD
        if (preg_match('/SEKRETARIAT\s+DPRD|SETWAN/i', $jab.' '.$unit) && ($isJptPratama || $isAdministrator || $isPengawas || $isJfMuda)) {
            return [
                'nomor' => '2c',
                'kode_kategori' => 'tapd_inspektorat_setwan_ajudan',
                'uraian_tabel' => 'JPT Pratama / Administrator / Pengawas / JF Muda pada Sekretariat DPRD',
                'sub_kategori' => 'Pejabat/JF Muda Sekretariat DPRD',
                'kuota_hari' => null,
                'kuota_label' => 'Sesuai kebutuhan',
            ];
        }

        // 2d. Ajudan / Sekretaris Pribadi / Petugas Protokoler Wali Kota / Wakil Wali Kota / Sekda / Pimpinan DPRD
        if (preg_match('/\b(AJUDAN|SEKRETARIS\s+PRIBADI|SESPRI|PETUGAS\s+PROTOKOLER|PROTOKOLER)\b/i', $jab)) {
            return [
                'nomor' => '2d',
                'kode_kategori' => 'tapd_inspektorat_setwan_ajudan',
                'uraian_tabel' => 'Ajudan / Sekretaris Pribadi / Petugas Protokoler Pimpinan',
                'sub_kategori' => 'Ajudan / Sespri / Protokoler',
                'kuota_hari' => null,
                'kuota_label' => 'Sesuai kebutuhan',
            ];
        }

        // 3. No. 3: Jabatan Pimpinan Tinggi Pratama / Staf Khusus -> 144 Hari
        if ($isJptPratama || $isStafKhusus) {
            return [
                'nomor' => '3',
                'kode_kategori' => 'eselon_2_staf_khusus',
                'uraian_tabel' => 'Jabatan Pimpinan Tinggi Pratama / Staf Khusus',
                'sub_kategori' => $isStafKhusus ? 'Staf Khusus' : 'Jabatan Pimpinan Tinggi Pratama (Eselon II)',
                'kuota_hari' => 144,
                'kuota_label' => '144 Hari',
            ];
        }

        // Deteksi Pelaksana Non ASN (No. 5) vs ASN (No. 4)
        $isNonAsnStatus = str_contains($status, 'NON ASN')
            || str_contains($status, 'NON-ASN')
            || str_contains($status, 'PARUH WAKTU')
            || str_contains($status, 'HONORER')
            || str_contains($status, 'THL')
            || str_contains($status, 'KONTRAK')
            || (bool) preg_match('/\b(NON\s*ASN|TENAGA\s+HARIAN\s+LEPAS|HONORER)\b/i', $jab);

        $isAsnStatus = str_contains($status, 'P N S')
            || str_contains($status, 'PNS')
            || ($status === 'P P P K' || $status === 'PPPK' || $status === 'ASN');

        // Jika status kosong, cek apakah memiliki NIP ASN 18 digit atau golongan ruang ASN
        if (! $isNonAsnStatus && ! $isAsnStatus) {
            $has18DigitNip = (bool) preg_match('/^\d{18}$/', $nipClean);
            $hasAsnGol = (bool) preg_match('/^(I|II|III|IV|V|VI|VII|VIII|IX|X|XI|XII)(\/[A-E])?$/i', $gol);
            if ($has18DigitNip || $hasAsnGol || $isAdministrator || $isPengawas || $isJfMadya || $isJfMuda || $isJfPratama) {
                $isAsnStatus = true;
            } else {
                $isNonAsnStatus = true;
            }
        }

        // 5. No. 5: Pelaksana Non ASN -> 96 Hari
        if ($isNonAsnStatus && ! $isAdministrator && ! $isPengawas) {
            $subLabel = str_contains($status, 'PARUH WAKTU')
                ? 'Pelaksana Non ASN / PPPK Paruh Waktu'
                : 'Pelaksana Non ASN';

            return [
                'nomor' => '5',
                'kode_kategori' => 'pppk_non_asn',
                'uraian_tabel' => 'Pelaksana Non ASN',
                'sub_kategori' => $subLabel,
                'kuota_hari' => 96,
                'kuota_label' => '96 Hari',
            ];
        }

        // 4. No. 4: Jabatan Administrator / Jabatan Pengawas / JF Madya / JF Muda / JF Pratama / Pelaksana ASN -> 108 Hari
        $subKat4 = 'Pelaksana ASN';
        if ($isAdministrator) {
            $subKat4 = 'Jabatan Administrator (Eselon III)';
        } elseif ($isPengawas) {
            $subKat4 = 'Jabatan Pengawas (Eselon IV)';
        } elseif ($isJfMadya) {
            $subKat4 = 'Jabatan Fungsional Madya';
        } elseif ($isJfMuda) {
            $subKat4 = 'Jabatan Fungsional Muda';
        } elseif ($isJfPratama) {
            $subKat4 = 'Jabatan Fungsional Pratama';
        }

        return [
            'nomor' => '4',
            'kode_kategori' => 'asn_administrator_pelaksana',
            'uraian_tabel' => 'Jabatan Administrator / Jabatan Pengawas / JF Madya / JF Muda / JF Pratama / Pelaksana ASN',
            'sub_kategori' => $subKat4,
            'kuota_hari' => 108,
            'kuota_label' => '108 Hari',
        ];
    }

    /**
     * Relasi: Satu Pegawai memiliki banyak SPPD (berdasarkan NIP).
     */
    public function sppd(): HasMany
    {
        return $this->hasMany(Sppd::class, 'nip', 'nip');
    }

    /**
     * Format PANGKAT/GOLONGAN dari Sheet potong (misal "Penata Tingkat I,III/d" atau "XI,XI")
     * menjadi array ['pangkat' => ..., 'golongan' => ..., 'pangkat_golongan' => ...].
     */
    public static function parsePangkatGolongan(?string $rawPangkatGol, ?string $fallbackPangkat = null, ?string $fallbackGol = null): array
    {
        $raw = trim((string) $rawPangkatGol);
        if ($raw === '' || $raw === '-,-' || $raw === '-') {
            $p = trim((string) $fallbackPangkat);
            $g = trim((string) $fallbackGol);
            $pg = ($p !== '' && $g !== '' && $p !== $g) ? "{$p},{$g}" : ($g !== '' ? $g : $p);

            return [
                'pangkat' => $p,
                'golongan' => $g,
                'pangkat_golongan' => $pg,
            ];
        }

        if (str_contains($raw, ',')) {
            [$part1, $part2] = array_map('trim', explode(',', $raw, 2));
            $part1 = $part1 === '-' ? '' : $part1;
            $part2 = $part2 === '-' ? '' : $part2;

            return [
                'pangkat' => $part1,
                'golongan' => $part2 !== '' ? $part2 : $part1,
                'pangkat_golongan' => $raw,
            ];
        }

        return [
            'pangkat' => trim((string) $fallbackPangkat) ?: $raw,
            'golongan' => trim((string) $fallbackGol) ?: $raw,
            'pangkat_golongan' => $raw,
        ];
    }

    /**
     * Rangkai Nama Lengkap beserta Gelar Depan & Gelar Belakang sesuai format Sheet potong.
     */
    public static function buildFullName(?string $namaPolos, ?string $gelarDepan = null, ?string $gelarBelakang = null): array
    {
        $base = trim((string) $namaPolos);
        $gd = trim((string) $gelarDepan);
        $gb = trim((string) $gelarBelakang);

        if ($gd === '-') {
            $gd = '';
        }
        if ($gb === '-') {
            $gb = '';
        }

        // Jika namaPolos sudah mengandung koma/gelar dan gd/gb kosong, ekstrak nama tanpa gelar
        $cleanTanpaGelar = preg_replace('/^(drg\.|dr\.|dr\s+|drg\s+|Dr\.\s*Hj\.|Dr\.|DR\.|Hj\.|H\.|Ners\.|Ns\.|Apt\.|Bdn\.|Bd\.)\s*/i', '', $base);
        $cleanTanpaGelar = trim(explode(',', (string) $cleanTanpaGelar)[0]);

        $fullName = $cleanTanpaGelar !== '' ? $cleanTanpaGelar : $base;
        if ($gd !== '') {
            if (! str_starts_with(strtolower($fullName), strtolower($gd))) {
                $fullName = $gd.' '.$fullName;
            }
        }
        if ($gb !== '') {
            if (! str_ends_with(strtolower($fullName), strtolower($gb))) {
                $fullName = $fullName.', '.$gb;
            }
        } elseif ($gd === '' && $gb === '' && str_contains($base, ',')) {
            $fullName = $base;
        }

        return [
            'nama' => trim($fullName),
            'nama_tanpa_gelar' => $cleanTanpaGelar !== '' ? $cleanTanpaGelar : trim($base),
            'gelar_depan' => $gd,
            'gelar_belakang' => $gb,
        ];
    }

    /**
     * Resolusi Bidang & Unit Kerja dari struktur Sheet potong:
     * NAMA UNIT KERJA, NAMA SUB UNIT KERJA, NAMA SUB SUB UNIT KERJA
     */
    public static function resolveUnitAndBidang(
        ?string $unitKerja,
        ?string $subUnitKerja = null,
        ?string $subSubUnitKerja = null,
        ?string $explicitBidang = null
    ): array {
        $uk = trim((string) $unitKerja);
        $suk = trim((string) $subUnitKerja);
        $ssuk = trim((string) $subSubUnitKerja);
        $bid = trim((string) $explicitBidang);

        if ($bid === '') {
            if ($ssuk !== '' && $suk !== '') {
                $bid = "{$suk} - {$ssuk}";
            } elseif ($suk !== '') {
                $bid = $suk;
            } else {
                $bid = $uk;
            }
        }

        if ($uk === '' && $bid !== '') {
            $uk = $bid;
        }

        return [
            'unit_kerja' => $uk,
            'sub_unit_kerja' => $suk,
            'sub_sub_unit_kerja' => $ssuk,
            'bidang' => $bid,
        ];
    }
}
