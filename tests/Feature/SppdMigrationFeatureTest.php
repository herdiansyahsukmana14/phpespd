<?php

namespace Tests\Feature;

use App\Models\PaguConfig;
use App\Models\PaguKodring;
use App\Models\Pegawai;
use App\Models\Sppd;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SppdMigrationFeatureTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Seed konfigurasi dasar pagu
        PaguConfig::create([
            'per_up' => 100000000,
            'per_tup' => 50000000,
            'per_triwulan' => 210871900,
            'per_trimester' => 250000000,
            'max_limit_pegawai_per_up' => 106,
            'max_limit_pegawai_per_tahun' => 106,
            'npd_config' => PaguConfig::defaultNpd(),
        ]);
    }

    public function test_pegawai_crud_and_has_many_sppd_relation(): void
    {
        $createRes = $this->postJson('/api/pegawai', [
            'nip' => '198801042023212001',
            'nama' => 'Ari Luthfiana Ulya',
            'jabatan' => 'Administrator Kesehatan',
            'golongan' => 'IX',
            'no_rekening' => '0063274070100',
            'bidang' => 'Sekretariat',
            'unit_kerja' => 'Subbag Umum',
            'npwp' => '1234567890',
        ]);

        $createRes->assertStatus(201)->assertJsonPath('status', 'success');

        $pegawai = Pegawai::where('nip', '198801042023212001')->firstOrFail();

        Sppd::create([
            'id' => 'SPPD-TEST-REL-1',
            'no_up' => 'UP 1',
            'jenis_perjalanan' => 'Dalam Daerah',
            'kodring' => '5.1.02.04.001.00003',
            'nip' => $pegawai->nip,
            'nama' => $pegawai->nama,
            'tujuan' => 'Dinkes',
            'kota_kabupaten' => 'Tangerang Selatan',
            'tgl_berangkat' => '2026-10-01',
            'tgl_kembali' => '2026-10-01',
            'biaya_harian' => 150000,
            'total_biaya' => 150000,
        ]);

        // Verifikasi relasi Eloquent Pegawai hasMany Sppd & Sppd belongsTo Pegawai
        $this->assertCount(1, $pegawai->sppd);
        $this->assertEquals('SPPD-TEST-REL-1', $pegawai->sppd->first()->id);
        $this->assertEquals($pegawai->nama, $pegawai->sppd->first()->pegawai->nama);

        // Update Pegawai
        $updateRes = $this->putJson('/api/pegawai/198801042023212001', [
            'nip' => '198801042023212001',
            'nama' => 'Ari Luthfiana Ulya, S.KM',
            'jabatan' => 'Adminkes Ahli Pertama',
        ]);
        $updateRes->assertStatus(200)->assertJsonPath('data.jabatan', 'Adminkes Ahli Pertama');

        // Delete Pegawai
        $delRes = $this->deleteJson('/api/pegawai/198801042023212001');
        $delRes->assertStatus(200);
        $this->assertDatabaseMissing('pegawai', ['nip' => '198801042023212001']);
    }

    public function test_sppd_crud_and_transport_bbm_pagu_red_alert_flag(): void
    {
        // Kota Cilegon standar pagu PP = Rp 940.000. Kita input Transport 600.000 + BBM 500.000 = 1.100.000 (Melebihi Pagu)
        $res = $this->postJson('/api/sppd', [
            'id' => 'SPPD-CILEGON-01',
            'no_up' => 'UP 1',
            'jenis_perjalanan' => 'Luar Daerah',
            'no_spt' => '000.1.2.3/100/SEKRET',
            'tgl_spt' => '2026-10-10',
            'no_spd' => '000.1.2.3/100/SPD',
            'tgl_spd' => '2026-10-10',
            'nip' => '199001012020011001',
            'nama' => 'Budi Santoso',
            'jabatan' => 'Staf',
            'tujuan' => 'PT Wantec International',
            'kota_kabupaten' => 'Kota Cilegon',
            'tgl_berangkat' => '2026-10-10',
            'tgl_kembali' => '2026-10-10',
            'biaya_transport' => 600000,
            'biaya_bbm' => 500000,
            'biaya_harian' => 150000,
            'biaya_akomodasi' => 0,
            'total_biaya' => 1250000,
        ]);

        $res->assertStatus(201)
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.transport_bbm_exceeded', true)
            ->assertJsonPath('warnings.transport_bbm_pagu.isExceeded', true)
            ->assertJsonPath('warnings.transport_bbm_pagu.maxPagu', 940000);
    }

    public function test_duplicate_nip_and_nama_switch_alert_detection(): void
    {
        // Input perjalanan pertama
        $this->postJson('/api/sppd', [
            'id' => 'SPPD-DUP-1',
            'no_up' => 'UP 1',
            'jenis_perjalanan' => 'Dalam Daerah',
            'nip' => '198505052015011002',
            'nama' => 'Herdiansyah Sukmana',
            'tujuan' => 'Puskesmas Serpong',
            'kota_kabupaten' => 'Tangerang Selatan',
            'tgl_berangkat' => '2026-10-12',
            'tgl_kembali' => '2026-10-12',
            'biaya_harian' => 150000,
            'total_biaya' => 150000,
        ])->assertStatus(201);

        // Input perjalanan kedua dengan NIP & Nama yang sama -> harus mendeteksi duplikat di warnings & endpoint checkDuplicate
        $secondRes = $this->postJson('/api/sppd', [
            'id' => 'SPPD-DUP-2',
            'no_up' => 'UP 1',
            'jenis_perjalanan' => 'Dalam Daerah',
            'nip' => '198505052015011002',
            'nama' => 'Herdiansyah Sukmana',
            'tujuan' => 'RSUD Tangsel',
            'kota_kabupaten' => 'Tangerang Selatan',
            'tgl_berangkat' => '2026-10-15',
            'tgl_kembali' => '2026-10-15',
            'biaya_harian' => 150000,
            'total_biaya' => 150000,
        ]);

        $secondRes->assertStatus(201)
            ->assertJsonPath('warnings.duplicate_pegawai.is_duplicate', true)
            ->assertJsonPath('warnings.duplicate_pegawai.count', 1);

        $checkRes = $this->postJson('/api/sppd/check-duplicate', [
            'nip' => '198505052015011002',
            'nama' => 'Herdiansyah Sukmana',
        ]);

        $checkRes->assertStatus(200)
            ->assertJsonPath('data.is_duplicate', true)
            ->assertJsonPath('data.count', 2);
    }

    public function test_pagu_kodring_tup_and_transport_limit_validation(): void
    {
        // Set limit TUP untuk kodring Dalam Daerah (5.1.02.04.001.00003) sebesar Rp 500.000
        $this->postJson('/api/pagu-kodring', [
            'kodring' => '5.1.02.04.001.00003',
            'jenis' => 'tup',
            'limit' => 500000,
        ])->assertStatus(201);

        // Coba input SPPD dengan kelompok TUP sebesar Rp 750.000 (Melebihi limit TUP Kodring Rp 500.000) -> Harus ditolak (422)
        $exceedRes = $this->postJson('/api/sppd', [
            'no_up' => 'TUP',
            'jenis_perjalanan' => 'Dalam Daerah',
            'nip' => '199101012022011003',
            'nama' => 'Siti Aminah',
            'tujuan' => 'Bappelitbangda',
            'kota_kabupaten' => 'Tangerang Selatan',
            'tgl_berangkat' => '2026-10-20',
            'tgl_kembali' => '2026-10-20',
            'biaya_harian' => 750000,
            'total_biaya' => 750000,
        ]);

        $exceedRes->assertStatus(422)
            ->assertJsonPath('status', 'error');
    }

    public function test_local_dev_login_shortcut_authenticates_test_user(): void
    {
        $response = $this->post('/dev-login');
        $response->assertRedirect('/dashboard');
        $this->assertAuthenticated();
        $this->assertEquals('herdiansyah.sukmana14@gmail.com', auth()->user()->email);
    }

    public function test_pegawai_sheet_potong_fields_and_import_function(): void
    {
        $importRes = $this->postJson('/api/pegawai/import-potong', [
            'rows' => [
                [
                    'NIP' => '198508262010012007',
                    'NAMA' => 'Ucik Hendrawaty',
                    'STATUS' => 'P N S',
                    'PANGKAT/GOLONGAN' => 'Penata Tingkat I,III/d',
                    'TMT PANGKAT' => '2022-04-01',
                    'ESELON' => 'Fungsional Tertentu',
                    'JABATAN' => 'Tenaga Promosi Kesehatan dan Ilmu Perilaku Pertama',
                    'TMT JABATAN' => '2023-01-01',
                    'NAMA UNIT KERJA' => 'UPTD PUSKESMAS CIATER',
                    'NAMA SUB UNIT KERJA' => '',
                    'NAMA SUB SUB UNIT KERJA' => '',
                    'AGAMA' => 'Islam',
                    'GELAR DEPAN' => '',
                    'GELAR BELAKANG' => 'S.K.M., M.M.',
                    'NIK' => '3674076608850004',
                    'NO. HP' => '085245035559',
                    'EMAIL' => 'uci010811@gmail.com',
                    'TMT KGB' => '2026-01-01',
                ],
                [
                    'NIP' => '198505302010011021',
                    'NAMA' => 'Mohamad Harry Kusuma Wijaya',
                    'STATUS' => 'P N S',
                    'PANGKAT/GOLONGAN' => 'Pembina,IV/a',
                    'TMT PANGKAT' => '2026-04-01',
                    'ESELON' => 'IV.a',
                    'JABATAN' => 'KEPALA SUB BAGIAN KEUANGAN',
                    'TMT JABATAN' => '2021-12-31',
                    'NAMA UNIT KERJA' => 'RUMAH SAKIT UMUM DAERAH PONDOK AREN',
                    'NAMA SUB UNIT KERJA' => 'BAGIAN TATA USAHA',
                    'NAMA SUB SUB UNIT KERJA' => 'SUB BAGIAN KEUANGAN',
                    'AGAMA' => 'Islam',
                    'GELAR DEPAN' => '',
                    'GELAR BELAKANG' => 'S.E., M.Si.',
                    'NIK' => '3671073005850005',
                    'NO. HP' => '081212222479',
                    'EMAIL' => 'madwijaya30@gmail.com',
                    'TMT KGB' => '2026-01-01',
                ],
            ],
        ]);

        $importRes->assertStatus(200)
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('imported_count', 2);

        $ucik = Pegawai::where('nip', '198508262010012007')->firstOrFail();
        $this->assertEquals('Ucik Hendrawaty, S.K.M., M.M.', $ucik->nama);
        $this->assertEquals('Ucik Hendrawaty', $ucik->nama_tanpa_gelar);
        $this->assertEquals('P N S', $ucik->status_pegawai);
        $this->assertEquals('Penata Tingkat I', $ucik->pangkat);
        $this->assertEquals('III/d', $ucik->golongan);
        $this->assertEquals('Penata Tingkat I,III/d', $ucik->pangkat_golongan);
        $this->assertEquals('UPTD PUSKESMAS CIATER', $ucik->unit_kerja);
        $this->assertEquals('3674076608850004', $ucik->nik);
        $this->assertEquals('085245035559', $ucik->no_hp);
        $this->assertEquals('uci010811@gmail.com', $ucik->email);
        $this->assertEquals('2026-01-01', $ucik->tmt_kgb);

        $harry = Pegawai::where('nip', '198505302010011021')->firstOrFail();
        $this->assertEquals('BAGIAN TATA USAHA - SUB BAGIAN KEUANGAN', $harry->bidang);
        $this->assertEquals('RUMAH SAKIT UMUM DAERAH PONDOK AREN', $harry->unit_kerja);
        $this->assertEquals('BAGIAN TATA USAHA', $harry->sub_unit_kerja);
        $this->assertEquals('SUB BAGIAN KEUANGAN', $harry->sub_sub_unit_kerja);
    }

    public function test_pagu_murni_and_perubahan_configuration_and_save(): void
    {
        $getRes = $this->getJson('/api/pagu');
        $getRes->assertStatus(200)
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.paguMurniTotal', 836371900)
            ->assertJsonPath('data.paguPerubahanTotal', 883371900)
            ->assertJsonPath('data.npd.luar.murni', 686371900)
            ->assertJsonPath('data.npd.luar.perubahan', 783371900)
            ->assertJsonPath('data.npd.dalam.murni', 150000000)
            ->assertJsonPath('data.npd.dalam.perubahan', 100000000);

        $saveRes = $this->postJson('/api/pagu', [
            'perUp' => 100000000,
            'perTup' => 100000000,
            'perTriwulan' => 210871900,
            'perTrimester' => 250000000,
            'npd' => [
                'tol' => ['murni' => 0, 'perubahan' => 0, 'tw' => [7500000, 7500000, 7500000, 7500000], 'ak' => [5002500, 4529000, 7500000, 0], 'tup' => 0],
                'luar' => ['murni' => 686371900, 'perubahan' => 783371900, 'tw' => [105000000, 260000000, 162000000, 159371900], 'ak' => [64909500, 115552152, 271300951, 0], 'tup' => 0],
                'dalam' => ['murni' => 150000000, 'perubahan' => 100000000, 'tw' => [25000000, 42000000, 42000000, 41000000], 'ak' => [7000000, 6900000, 9200000, 0], 'tup' => 0],
            ],
        ]);

        $saveRes->assertStatus(200)
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.paguMurniTotal', 836371900)
            ->assertJsonPath('data.paguPerubahanTotal', 883371900);
    }

    public function test_same_pegawai_same_departure_date_sppd_is_rejected(): void
    {
        // 1. Input perjalanan pertama (10-12 Oktober 2026) -> Berhasil
        $this->postJson('/api/sppd', [
            'id' => 'SPPD-TGL-1',
            'no_up' => 'UP 1',
            'jenis_perjalanan' => 'Luar Daerah',
            'no_spt' => '000.1.2.3/010/SEKRET',
            'nip' => '199001012020011001',
            'nama' => 'Budi Santoso',
            'tujuan' => 'Dinkes Banten',
            'kota_kabupaten' => 'Kota Serang',
            'tgl_berangkat' => '2026-10-10',
            'tgl_kembali' => '2026-10-12',
            'biaya_harian' => 150000,
            'total_biaya' => 450000,
        ])->assertStatus(201);

        // 2. Pegawai sama (NIP sama) di tanggal berangkat yang sama -> Ditolak 422
        $sameNipRes = $this->postJson('/api/sppd', [
            'id' => 'SPPD-TGL-2',
            'no_up' => 'UP 1',
            'jenis_perjalanan' => 'Dalam Daerah',
            'no_spt' => '000.1.2.3/011/SEKRET',
            'nip' => '199001012020011001',
            'nama' => 'Budi Santoso',
            'tujuan' => 'Puskesmas Ciputat',
            'kota_kabupaten' => 'Tangerang Selatan',
            'tgl_berangkat' => '2026-10-10',
            'tgl_kembali' => '2026-10-10',
            'biaya_harian' => 100000,
            'total_biaya' => 100000,
        ]);

        $sameNipRes->assertStatus(422)
            ->assertJsonPath('status', 'error')
            ->assertJsonStructure(['errors' => ['tgl_berangkat']]);
        $this->assertDatabaseMissing('sppd', ['id' => 'SPPD-TGL-2']);

        // 3. Pegawai dengan nama sama (meski bergelar & tanpa/beda NIP) pada tanggal bentrok (11 Okt) -> Ditolak 422
        $sameNameRes = $this->postJson('/api/sppd', [
            'id' => 'SPPD-TGL-3',
            'no_up' => 'UP 1',
            'jenis_perjalanan' => 'Dalam Daerah',
            'nip' => '',
            'nama' => 'dr. Budi Santoso, S.KM',
            'tujuan' => 'RSUD Tangsel',
            'kota_kabupaten' => 'Tangerang Selatan',
            'tgl_berangkat' => '2026-10-11',
            'tgl_kembali' => '2026-10-11',
            'biaya_harian' => 100000,
            'total_biaya' => 100000,
        ]);

        $sameNameRes->assertStatus(422)
            ->assertJsonPath('status', 'error')
            ->assertJsonStructure(['errors' => ['tgl_berangkat']]);
        $this->assertDatabaseMissing('sppd', ['id' => 'SPPD-TGL-3']);

        // 4. Update SPPD milik sendiri pada tanggal yang sama -> Tetap berhasil
        $this->putJson('/api/sppd/SPPD-TGL-1', [
            'tujuan' => 'Dinkes Provinsi Banten',
            'tgl_berangkat' => '2026-10-10',
            'tgl_kembali' => '2026-10-12',
        ])->assertStatus(200);

        // 5. Pegawai yang sama berangkat di tanggal berbeda (13 Okt) -> Berhasil
        $this->postJson('/api/sppd', [
            'id' => 'SPPD-TGL-4',
            'no_up' => 'UP 1',
            'jenis_perjalanan' => 'Dalam Daerah',
            'nip' => '199001012020011001',
            'nama' => 'Budi Santoso',
            'tujuan' => 'Puskesmas Setu',
            'kota_kabupaten' => 'Tangerang Selatan',
            'tgl_berangkat' => '2026-10-13',
            'tgl_kembali' => '2026-10-13',
            'biaya_harian' => 100000,
            'total_biaya' => 100000,
        ])->assertStatus(201);

        // 6. E-Tol pada tanggal yang sama (10 Okt) -> Tetap diperbolehkan
        $this->postJson('/api/sppd', [
            'id' => 'SPPD-TOL-1',
            'no_up' => 'UP 1',
            'jenis_perjalanan' => 'E-Tol',
            'nip' => '199001012020011001',
            'nama' => 'Budi Santoso',
            'tujuan' => 'Tol Serpong',
            'kota_kabupaten' => 'Tangerang Selatan',
            'tgl_berangkat' => '2026-10-10',
            'tgl_kembali' => '2026-10-10',
            'biaya_transport' => 50000,
            'total_biaya' => 50000,
        ])->assertStatus(201);
    }

    public function test_sppd_auto_fills_no_rekening_from_pegawai_and_syncs_back(): void
    {
        // 1. Buat Master Pegawai dengan no_rekening BJB
        Pegawai::create([
            'nip' => '200005302025211024',
            'nama' => 'GALIH RACHESHA, A.Md.Kep.',
            'nama_tanpa_gelar' => 'GALIH RACHESHA',
            'jabatan' => 'Perawat',
            'golongan' => 'VII',
            'no_rekening' => '0122805182100',
            'unit_kerja' => 'UPTD PUSKESMAS',
        ]);

        // 2. Input SPPD dengan no_rekening kosong -> harus otomatis terisi dari Master Pegawai
        $res = $this->postJson('/api/sppd', [
            'id' => 'SPPD-REK-AUTO-1',
            'no_up' => 'UP 1',
            'jenis_perjalanan' => 'Dalam Daerah',
            'nip' => '200005302025211024',
            'nama' => 'Galih rachesha',
            'no_rekening' => '',
            'tujuan' => 'Dinkes',
            'kota_kabupaten' => 'Tangerang Selatan',
            'tgl_berangkat' => '2026-11-01',
            'tgl_kembali' => '2026-11-01',
            'biaya_harian' => 150000,
            'total_biaya' => 150000,
        ]);

        $res->assertStatus(201)
            ->assertJsonPath('data.no_rekening', '0122805182100');
        $this->assertDatabaseHas('sppd', [
            'id' => 'SPPD-REK-AUTO-1',
            'no_rekening' => '0122805182100',
        ]);

        // 3. Jika Master Pegawai diupdate no_rekening-nya, SPPD terkait juga ikut tersinkron
        $this->putJson('/api/pegawai/200005302025211024', [
            'nip' => '200005302025211024',
            'nama' => 'GALIH RACHESHA, A.Md.Kep.',
            'no_rekening' => '0122805182999',
        ])->assertStatus(200);

        $this->assertDatabaseHas('sppd', [
            'id' => 'SPPD-REK-AUTO-1',
            'no_rekening' => '0122805182999',
        ]);
    }

    public function test_kuota_perjalanan_by_status_golongan_and_jabatan_regulation_table(): void
    {
        // 1. No. 1: Pejabat Tinggi Madya -> Sesuai kebutuhan (null)
        $madya = Pegawai::resolveKuotaPerjalanan('P N S', 'I.b', 'IV/d', 'Sekretaris Daerah');
        $this->assertEquals('1', $madya['nomor']);
        $this->assertNull($madya['kuota_hari']);
        $this->assertEquals('Sesuai kebutuhan', $madya['kuota_label']);

        // 2. No. 2a-2d: TAPD / Inspektorat / Sekretariat DPRD / Ajudan -> Sesuai kebutuhan (null)
        $inspektorat = Pegawai::resolveKuotaPerjalanan('P N S', 'III.a', 'IV/b', 'Sekretaris Inspektorat', 'INSPEKTORAT');
        $this->assertEquals('2b', $inspektorat['nomor']);
        $this->assertNull($inspektorat['kuota_hari']);

        $ajudan = Pegawai::resolveKuotaPerjalanan('P N S', 'Fungsional Umum', 'III/a', 'Ajudan Wali Kota');
        $this->assertEquals('2d', $ajudan['nomor']);
        $this->assertNull($ajudan['kuota_hari']);

        // 3. No. 3: Jabatan Pimpinan Tinggi Pratama / Staf Khusus -> 144 Hari
        $jpt = Pegawai::resolveKuotaPerjalanan('P N S', 'II.b', 'IV/b', 'KEPALA DINAS KESEHATAN');
        $this->assertEquals('3', $jpt['nomor']);
        $this->assertEquals(144, $jpt['kuota_hari']);

        // 4. No. 4: Administrator / Pengawas / JF Madya / JF Muda / JF Pratama / Pelaksana ASN -> 108 Hari
        $admin = Pegawai::resolveKuotaPerjalanan('P N S', 'III.b', 'IV/a', 'KEPALA BIDANG PELAYANAN KESEHATAN');
        $this->assertEquals('4', $admin['nomor']);
        $this->assertEquals(108, $admin['kuota_hari']);

        $pppkAsn = Pegawai::resolveKuotaPerjalanan('P P P K', 'Fungsional Umum', 'V', 'Pengadministrasi Perkantoran');
        $this->assertEquals('4', $pppkAsn['nomor']);
        $this->assertEquals(108, $pppkAsn['kuota_hari']);

        // 5. No. 5: Pelaksana Non ASN / PPPK Paruh Waktu -> 96 Hari
        $nonAsn = Pegawai::resolveKuotaPerjalanan('P P P K (Paruh Waktu)', 'Fungsional Umum', '', 'Operator Layanan Operasional');
        $this->assertEquals('5', $nonAsn['nomor']);
        $this->assertEquals(96, $nonAsn['kuota_hari']);

        // 6. Uji penolakan API SPPD ketika Pelaksana Non ASN melewati kuota 96 Hari
        Pegawai::create([
            'nip' => '199901012025211999',
            'nama' => 'Rudi Non Asn',
            'nama_tanpa_gelar' => 'Rudi Non Asn',
            'status_pegawai' => 'P P P K (Paruh Waktu)',
            'eselon' => 'Fungsional Umum',
            'golongan' => '',
            'jabatan' => 'Operator Layanan Operasional',
        ]);

        // Buat riwayat SPPD selama 95 hari
        Sppd::create([
            'id' => 'SPPD-KUOTA-95',
            'no_up' => 'UP 1',
            'jenis_perjalanan' => 'Dalam Daerah',
            'kodring' => '5.1.02.04.001.00003',
            'nip' => '199901012025211999',
            'nama' => 'Rudi Non Asn',
            'tujuan' => 'Puskesmas',
            'kota_kabupaten' => 'Tangerang Selatan',
            'tgl_berangkat' => '2026-01-01',
            'tgl_kembali' => '2026-04-05',
            'lama_hari' => 95,
            'biaya_harian' => 100000,
            'total_biaya' => 100000,
        ]);

        // Ajukan 2 hari lagi (95 + 2 = 97 Hari > 96 Hari) -> Harus ditolak 422
        $exceedRes = $this->postJson('/api/sppd', [
            'id' => 'SPPD-KUOTA-EXCEED',
            'no_up' => 'UP 1',
            'jenis_perjalanan' => 'Dalam Daerah',
            'nip' => '199901012025211999',
            'nama' => 'Rudi Non Asn',
            'tujuan' => 'Puskesmas',
            'kota_kabupaten' => 'Tangerang Selatan',
            'tgl_berangkat' => '2026-05-01',
            'tgl_kembali' => '2026-05-02',
            'biaya_harian' => 100000,
            'total_biaya' => 200000,
        ]);

        $exceedRes->assertStatus(422)
            ->assertJsonPath('status', 'error')
            ->assertJsonStructure(['errors' => ['lama_hari']]);
    }
}

