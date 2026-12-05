<?php

namespace Database\Seeders;

use App\Models\PaguConfig;
use App\Models\PaguKodring;
use App\Models\Pegawai;
use App\Models\Sppd;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Seed User Utama & User Testing Lokal (Dev)
        User::updateOrCreate(
            ['email' => 'herdiansyah.sukmana14@gmail.com'],
            [
                'name' => 'Herdiansyah Sukmana',
                'google_id' => 'local-dev-herdiansyah',
                'avatar' => '/assets/images/brand/logo.png',
                'password' => Hash::make('password123'),
                'email_verified_at' => now(),
            ]
        );

        User::updateOrCreate(
            ['email' => 'admin@dinkes.tangsel.go.id'],
            [
                'name' => 'Admin E-SPPD Dinkes',
                'google_id' => 'admin-dinkes-tangsel',
                'avatar' => '/assets/images/brand/logo.png',
                'password' => Hash::make('admin123'),
                'email_verified_at' => now(),
            ]
        );

        // 2. Seed Pagu Config Default
        $defaultNpd = PaguConfig::defaultNpd();
        PaguConfig::updateOrCreate(
            ['id' => 1],
            [
                'per_up' => 100000000,
                'per_tup' => 100000000,
                'per_triwulan' => 210871900,
                'per_trimester' => 250000000,
                'max_limit_pegawai_per_up' => 106,
                'max_limit_pegawai_per_tahun' => 106,
                'npd_config' => $defaultNpd,
            ]
        );

        // 3. Seed Pagu Kodring (TUP, Transport, BBM per Kegiatan Kodring)
        $kodringRows = [
            [
                'kodring' => '5.1.02.02.01.0054',
                'uraian' => 'Belanja Jasa Jalan/Tol',
                'jenis' => 'tup',
                'tujuan_key' => '*',
                'limit_nominal' => 0,
                'tw1' => 7500000, 'tw2' => 7500000, 'tw3' => 7500000, 'tw4' => 7500000,
                'ak1' => 5002500, 'ak2' => 4529000, 'ak3' => 7500000, 'ak4' => 0,
            ],
            [
                'kodring' => '5.1.02.04.001.00001',
                'uraian' => 'Belanja Perjalanan Dinas Biasa / Luar Daerah',
                'jenis' => 'tup',
                'tujuan_key' => '*',
                'limit_nominal' => 0,
                'tw1' => 105000000, 'tw2' => 260000000, 'tw3' => 162000000, 'tw4' => 159371900,
                'ak1' => 64909500, 'ak2' => 115552152, 'ak3' => 271300951, 'ak4' => 0,
            ],
            [
                'kodring' => '5.1.02.04.001.00003',
                'uraian' => 'Belanja Perjalanan Dinas Dalam Daerah',
                'jenis' => 'tup',
                'tujuan_key' => '*',
                'limit_nominal' => 100000000,
                'tw1' => 25000000, 'tw2' => 42000000, 'tw3' => 42000000, 'tw4' => 41000000,
                'ak1' => 7000000, 'ak2' => 6900000, 'ak3' => 9200000, 'ak4' => 0,
            ],
        ];

        foreach ($kodringRows as $kr) {
            PaguKodring::updateOrCreate(
                [
                    'kodring' => $kr['kodring'],
                    'jenis' => $kr['jenis'],
                    'tujuan_key' => $kr['tujuan_key'],
                ],
                $kr
            );
        }

        // Seed standar biaya transport per tujuan ke pagu_kodring (jenis = transport)
        foreach (PaguKodring::standarBiayaTransport() as $std) {
            PaguKodring::updateOrCreate(
                [
                    'kodring' => '5.1.02.04.001.00001',
                    'jenis' => 'transport',
                    'tujuan_key' => substr($std['label'], 0, 128),
                ],
                [
                    'uraian' => 'Standar Biaya Transport & BBM PP: '.$std['label'],
                    'limit_nominal' => (float) $std['biaya'],
                ]
            );
        }

        // 4. Impor Data Master Pegawai (Sheet potong) & SPPD dari JSON
        $jsonPath = database_path('seeders/data/live_seed.json');
        $potongPath = database_path('seeders/data/pegawai_sheet_potong.json');

        $pegawaiList = [];
        $sppdList = [];

        if (file_exists($jsonPath)) {
            $rawContent = (string) file_get_contents($jsonPath);
            $rawContent = preg_replace('/^\xEF\xBB\xBF/', '', $rawContent);
            if (str_starts_with($rawContent, "\xFF\xFE") || str_starts_with($rawContent, "\xFE\xFF")) {
                $rawContent = mb_convert_encoding($rawContent, 'UTF-8', 'UTF-16');
            }
            $payload = json_decode($rawContent, true);
            $pegawaiList = $payload['data']['pegawai'] ?? [];
            $sppdList = $payload['data']['sppd'] ?? [];
        }

        if (file_exists($potongPath)) {
            $potongList = json_decode((string) file_get_contents($potongPath), true);
            if (is_array($potongList) && ! empty($potongList)) {
                $pegawaiList = $potongList;
            }
        }

        // Bangun peta no_rekening fallback dari SPPD dan database existing agar tidak ada rekening yang hilang saat seed
        $fallbackRekByNip = Pegawai::query()
            ->whereNotNull('no_rekening')
            ->where('no_rekening', '!=', '')
            ->where('no_rekening', '!=', '-')
            ->pluck('no_rekening', 'nip')
            ->all();
        $fallbackRekByNama = [];
        foreach ($sppdList as $sRow) {
            $sRek = trim((string) ($sRow['no_rekening'] ?? ''));
            if ($sRek === '' || $sRek === '-') {
                continue;
            }
            $sNip = str_replace(' ', '', trim((string) ($sRow['nip'] ?? '')));
            if ($sNip !== '' && empty($fallbackRekByNip[$sNip])) {
                $fallbackRekByNip[$sNip] = $sRek;
            }
            $sNamaClean = strtolower(str_replace(' ', '', Pegawai::buildFullName((string) ($sRow['nama'] ?? ''))['nama_tanpa_gelar']));
            if ($sNamaClean !== '' && empty($fallbackRekByNama[$sNamaClean])) {
                $fallbackRekByNama[$sNamaClean] = $sRek;
            }
        }

        if (! empty($pegawaiList)) {
            $now = now();
            $batchPegawai = [];
            $seenNips = [];

            foreach ($pegawaiList as $p) {
                $nip = trim((string) ($p['nip'] ?? ''));
                $rawNama = trim((string) ($p['nama'] ?? ($p['nama_tanpa_gelar'] ?? '')));
                if ($nip === '' || $rawNama === '' || isset($seenNips[$nip])) {
                    continue;
                }
                $seenNips[$nip] = true;

                $nameParts = Pegawai::buildFullName(
                    $p['nama_tanpa_gelar'] ?? $rawNama,
                    $p['gelar_depan'] ?? null,
                    $p['gelar_belakang'] ?? null
                );

                $pgParts = Pegawai::parsePangkatGolongan(
                    $p['pangkat_golongan'] ?? null,
                    $p['pangkat'] ?? null,
                    $p['golongan'] ?? null
                );

                $unitParts = Pegawai::resolveUnitAndBidang(
                    $p['unit_kerja'] ?? null,
                    $p['sub_unit_kerja'] ?? null,
                    $p['sub_sub_unit_kerja'] ?? null,
                    $p['bidang'] ?? null
                );

                $rekPeg = trim((string) ($p['no_rekening'] ?? ''));
                if ($rekPeg === '' || $rekPeg === '-') {
                    $nKey = strtolower(str_replace(' ', '', $nameParts['nama_tanpa_gelar']));
                    $rekPeg = $fallbackRekByNip[$nip] ?? $fallbackRekByNama[$nKey] ?? '';
                }
                if ($rekPeg !== '') {
                    $fallbackRekByNip[$nip] = $rekPeg;
                    $fallbackRekByNama[strtolower(str_replace(' ', '', $nameParts['nama_tanpa_gelar']))] = $rekPeg;
                }

                $batchPegawai[] = [
                    'nip' => $nip,
                    'nama' => $nameParts['nama'],
                    'nama_tanpa_gelar' => $nameParts['nama_tanpa_gelar'],
                    'status_pegawai' => trim((string) ($p['status_pegawai'] ?? '')),
                    'pangkat' => $pgParts['pangkat'],
                    'golongan' => $pgParts['golongan'],
                    'pangkat_golongan' => $pgParts['pangkat_golongan'],
                    'tmt_pangkat' => trim((string) ($p['tmt_pangkat'] ?? '')),
                    'eselon' => trim((string) ($p['eselon'] ?? '')),
                    'jabatan' => trim((string) ($p['jabatan'] ?? '')),
                    'tmt_jabatan' => trim((string) ($p['tmt_jabatan'] ?? '')),
                    'no_rekening' => $rekPeg,
                    'bidang' => $unitParts['bidang'],
                    'unit_kerja' => $unitParts['unit_kerja'],
                    'sub_unit_kerja' => $unitParts['sub_unit_kerja'],
                    'sub_sub_unit_kerja' => $unitParts['sub_sub_unit_kerja'],
                    'agama' => trim((string) ($p['agama'] ?? '')),
                    'gelar_depan' => $nameParts['gelar_depan'],
                    'gelar_belakang' => $nameParts['gelar_belakang'],
                    'npwp' => trim((string) ($p['npwp'] ?? '')),
                    'nik' => trim((string) ($p['nik'] ?? '')),
                    'no_hp' => trim((string) ($p['no_hp'] ?? '')),
                    'email' => trim((string) ($p['email'] ?? '')),
                    'tmt_kgb' => trim((string) ($p['tmt_kgb'] ?? '')),
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
            }

            foreach (array_chunk($batchPegawai, 500) as $chunk) {
                DB::table('pegawai')->upsert(
                    $chunk,
                    ['nip'],
                    [
                        'nama', 'nama_tanpa_gelar', 'status_pegawai', 'pangkat', 'golongan',
                        'pangkat_golongan', 'tmt_pangkat', 'eselon', 'jabatan', 'tmt_jabatan',
                        'no_rekening', 'bidang', 'unit_kerja', 'sub_unit_kerja', 'sub_sub_unit_kerja',
                        'agama', 'gelar_depan', 'gelar_belakang', 'npwp', 'nik',
                        'no_hp', 'email', 'tmt_kgb', 'updated_at',
                    ]
                );
            }
        }

        if (! empty($sppdList)) {
            $now = now();
            $batchSppd = [];

            foreach ($sppdList as $idx => $s) {
                $id = trim((string) ($s['id'] ?? ('SPPD-SEED-'.$idx)));
                $jenis = trim((string) ($s['jenis_perjalanan'] ?? 'Dalam Daerah'));
                $tglSpt = $this->normalizeDate($s['tgl_spt'] ?? null);
                $tglSpd = $this->normalizeDate($s['tgl_spd'] ?? null);
                $tglBerangkat = $this->normalizeDate($s['tgl_berangkat'] ?? null);
                $tglKembali = $this->normalizeDate($s['tgl_kembali'] ?? null);

                $batchSppd[] = [
                    'id' => $id,
                    'no_up' => trim((string) ($s['no_up'] ?? 'UP 1')) ?: 'UP 1',
                    'jenis_perjalanan' => $jenis,
                    'kodring' => Sppd::resolveKodring($jenis),
                    'no_spt' => trim((string) ($s['no_spt'] ?? '')),
                    'tgl_spt' => $tglSpt,
                    'no_spd' => trim((string) ($s['no_spd'] ?? '')),
                    'tgl_spd' => $tglSpd,
                    'nip' => trim((string) ($s['nip'] ?? '')),
                    'nama' => trim((string) ($s['nama'] ?? '-')) ?: '-',
                    'jabatan' => trim((string) ($s['jabatan'] ?? '')),
                    'golongan' => substr(trim((string) ($s['golongan'] ?? '')), 0, 32),
                    'no_rekening' => substr(trim((string) ($s['no_rekening'] ?? '')), 0, 64),
                    'bidang' => trim((string) ($s['bidang'] ?? '')),
                    'unit_kerja' => trim((string) ($s['unit_kerja'] ?? '')),
                    'perihal' => trim((string) ($s['perihal'] ?? '')),
                    'tujuan' => trim((string) ($s['tujuan'] ?? '')),
                    'kota_kabupaten' => trim((string) ($s['kota_kabupaten'] ?? '')),
                    'tgl_berangkat' => $tglBerangkat,
                    'tgl_kembali' => $tglKembali,
                    'lama_hari' => max(1, (int) ($s['lama_hari'] ?? 1)),
                    'biaya_transport' => (float) ($s['biaya_transport'] ?? 0),
                    'biaya_bbm' => (float) ($s['biaya_bbm'] ?? 0),
                    'biaya_harian' => (float) ($s['biaya_harian'] ?? 0),
                    'biaya_akomodasi' => (float) ($s['biaya_akomodasi'] ?? 0),
                    'total_biaya' => (float) ($s['total_biaya'] ?? 0),
                    'status' => trim((string) ($s['status'] ?? 'Disetujui')) ?: 'Disetujui',
                    'created_at' => $now->copy()->addSeconds($idx),
                    'updated_at' => $now->copy()->addSeconds($idx),
                ];
            }

            foreach (array_chunk($batchSppd, 100) as $chunk) {
                DB::table('sppd')->upsert(
                    $chunk,
                    ['id'],
                    [
                        'no_up', 'jenis_perjalanan', 'kodring', 'no_spt', 'tgl_spt', 'no_spd', 'tgl_spd',
                        'nip', 'nama', 'jabatan', 'golongan', 'no_rekening', 'bidang', 'unit_kerja',
                        'perihal', 'tujuan', 'kota_kabupaten', 'tgl_berangkat', 'tgl_kembali', 'lama_hari',
                        'biaya_transport', 'biaya_bbm', 'biaya_harian', 'biaya_akomodasi', 'total_biaya',
                        'status', 'updated_at',
                    ]
                );
            }
        }
    }

    protected function normalizeDate(mixed $val): ?string
    {
        $str = trim((string) $val);
        if ($str === '' || $str === '-') {
            return null;
        }
        try {
            return \Carbon\Carbon::parse($str)->format('Y-m-d');
        } catch (\Throwable) {
            return null;
        }
    }
}
