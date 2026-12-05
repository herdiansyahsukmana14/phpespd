<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PaguConfig;
use App\Models\PaguKodring;
use App\Models\Pegawai;
use App\Models\Sppd;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SppdController extends Controller
{
    /**
     * Cache per-request untuk lookup cepat no_rekening Master Pegawai berdasarkan NIP & Nama.
     *
     * @var array{by_nip: array<string, string>, by_nama: array<string, string>}|null
     */
    protected ?array $pegawaiRekeningLookup = null;
    public function index(Request $request): JsonResponse
    {
        $query = Sppd::query();

        if ($noUp = $request->query('no_up')) {
            if ($noUp !== 'ALL') {
                $query->where('no_up', $noUp);
            }
        }

        if ($jenis = $request->query('jenis_perjalanan')) {
            if ($jenis !== 'ALL') {
                $query->where('jenis_perjalanan', $jenis);
            }
        }

        $items = $query->orderBy('created_at', 'desc')->get()->map(function (Sppd $item) {
            return $this->formatSppdRecord($item);
        });

        return response()->json([
            'status' => 'success',
            'data' => $items,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validateSppdRequest($request);

        // Evaluasi duplikat pegawai (NIP / Nama) & Pagu
        $validationError = $this->checkPaguAndLimitConstraints($validated, null, (bool) $request->input('force_save', true));
        if ($validationError !== null) {
            return response()->json([
                'status' => 'error',
                'message' => $validationError['message'],
                'errors' => $validationError['errors'],
            ], 422);
        }

        $id = $validated['id'] ?? ('SPPD-'.(int) round(microtime(true) * 1000));
        $jenis = $validated['jenis_perjalanan'] ?? 'Dalam Daerah';
        $kodring = $validated['kodring'] ?? Sppd::resolveKodring($jenis);

        $durasi = $this->calculateDuration($validated['tgl_berangkat'] ?? null, $validated['tgl_kembali'] ?? null);
        $transport = (float) ($validated['biaya_transport'] ?? 0);
        $bbm = (float) ($validated['biaya_bbm'] ?? 0);
        $harian = (float) ($validated['biaya_harian'] ?? 0);
        $akomodasi = (float) ($validated['biaya_akomodasi'] ?? 0);
        $total = isset($validated['total_biaya']) && (float) $validated['total_biaya'] > 0
            ? (float) $validated['total_biaya']
            : ($transport + $bbm + $harian + $akomodasi);

        $sppd = Sppd::updateOrCreate(
            ['id' => $id],
            [
                'no_up' => $validated['no_up'] ?? 'UP 1',
                'jenis_perjalanan' => $jenis,
                'kodring' => $kodring,
                'no_spt' => $validated['no_spt'] ?? '',
                'tgl_spt' => $validated['tgl_spt'] ?? now()->toDateString(),
                'no_spd' => $validated['no_spd'] ?? '',
                'tgl_spd' => $validated['tgl_spd'] ?? now()->toDateString(),
                'nip' => $validated['nip'] ?? '',
                'nama' => $validated['nama'],
                'jabatan' => $validated['jabatan'] ?? '',
                'golongan' => $validated['golongan'] ?? '',
                'no_rekening' => $this->resolveNoRekeningForSppd(
                    $validated['no_rekening'] ?? '',
                    $validated['nip'] ?? '',
                    $validated['nama'] ?? ''
                ),
                'bidang' => $validated['bidang'] ?? '',
                'unit_kerja' => $validated['unit_kerja'] ?? '',
                'perihal' => $validated['perihal'] ?? '',
                'tujuan' => $validated['tujuan'] ?? '',
                'kota_kabupaten' => $validated['kota_kabupaten'] ?? '',
                'tgl_berangkat' => $validated['tgl_berangkat'] ?? now()->toDateString(),
                'tgl_kembali' => $validated['tgl_kembali'] ?? now()->toDateString(),
                'lama_hari' => $durasi,
                'biaya_transport' => $transport,
                'biaya_bbm' => $bbm,
                'biaya_harian' => $harian,
                'biaya_akomodasi' => $akomodasi,
                'total_biaya' => $total,
                'status' => $validated['status'] ?? 'Disetujui',
            ]
        );

        // Sinkronisasi otomatis ke Master Pegawai jika NIP diisi
        if (! empty($sppd->nip)) {
            $peg = Pegawai::firstOrCreate(
                ['nip' => $sppd->nip],
                [
                    'nama' => $sppd->nama,
                    'nama_tanpa_gelar' => Pegawai::buildFullName($sppd->nama)['nama_tanpa_gelar'],
                    'jabatan' => $sppd->jabatan,
                    'golongan' => $sppd->golongan,
                    'no_rekening' => $sppd->no_rekening,
                    'bidang' => $sppd->bidang,
                    'unit_kerja' => $sppd->unit_kerja,
                ]
            );
            if (trim((string) $peg->no_rekening) === '' && trim((string) $sppd->no_rekening) !== '' && trim((string) $sppd->no_rekening) !== '-') {
                $peg->update(['no_rekening' => trim((string) $sppd->no_rekening)]);
                $this->pegawaiRekeningLookup = null;
            }
        }

        // Cek peringatan duplikat NIP/Nama dan Transport+BBM melebihi pagu tujuan
        $duplicateAlert = $this->checkDuplicatePegawai($sppd->nip, $sppd->nama, $sppd->id);
        $transportAlert = PaguKodring::evaluateTransportBbm(
            (float) $sppd->biaya_transport,
            (float) $sppd->biaya_bbm,
            $sppd->kota_kabupaten,
            $sppd->tujuan
        );

        return response()->json([
            'status' => 'success',
            'message' => 'Data SPPD berhasil disimpan.',
            'data' => $this->formatSppdRecord($sppd),
            'warnings' => [
                'duplicate_pegawai' => $duplicateAlert,
                'transport_bbm_pagu' => $transportAlert,
            ],
        ], 201);
    }

    public function show(string $id): JsonResponse
    {
        $sppd = Sppd::findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data' => $this->formatSppdRecord($sppd),
        ]);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $sppd = Sppd::findOrFail($id);
        $validated = $this->validateSppdRequest($request, true);

        $merged = array_merge($sppd->toArray(), $validated);
        $validationError = $this->checkPaguAndLimitConstraints($merged, $sppd->id, (bool) $request->input('force_save', true));
        if ($validationError !== null) {
            return response()->json([
                'status' => 'error',
                'message' => $validationError['message'],
                'errors' => $validationError['errors'],
            ], 422);
        }

        $jenis = $merged['jenis_perjalanan'] ?? $sppd->jenis_perjalanan;
        $kodring = $merged['kodring'] ?? Sppd::resolveKodring($jenis);
        $durasi = $this->calculateDuration($merged['tgl_berangkat'] ?? null, $merged['tgl_kembali'] ?? null);

        $transport = (float) ($merged['biaya_transport'] ?? 0);
        $bbm = (float) ($merged['biaya_bbm'] ?? 0);
        $harian = (float) ($merged['biaya_harian'] ?? 0);
        $akomodasi = (float) ($merged['biaya_akomodasi'] ?? 0);
        $total = isset($validated['total_biaya'])
            ? (float) $validated['total_biaya']
            : ($transport + $bbm + $harian + $akomodasi);

        $resolvedRekUpdate = $this->resolveNoRekeningForSppd(
            $merged['no_rekening'] ?? $sppd->no_rekening,
            $merged['nip'] ?? $sppd->nip,
            $merged['nama'] ?? $sppd->nama
        );

        $sppd->update([
            'no_up' => $merged['no_up'] ?? $sppd->no_up,
            'jenis_perjalanan' => $jenis,
            'kodring' => $kodring,
            'no_spt' => $merged['no_spt'] ?? $sppd->no_spt,
            'tgl_spt' => $merged['tgl_spt'] ?? $sppd->tgl_spt,
            'no_spd' => $merged['no_spd'] ?? $sppd->no_spd,
            'tgl_spd' => $merged['tgl_spd'] ?? $sppd->tgl_spd,
            'nip' => $merged['nip'] ?? $sppd->nip,
            'nama' => $merged['nama'] ?? $sppd->nama,
            'jabatan' => $merged['jabatan'] ?? $sppd->jabatan,
            'golongan' => $merged['golongan'] ?? $sppd->golongan,
            'no_rekening' => $resolvedRekUpdate,
            'bidang' => $merged['bidang'] ?? $sppd->bidang,
            'unit_kerja' => $merged['unit_kerja'] ?? $sppd->unit_kerja,
            'perihal' => $merged['perihal'] ?? $sppd->perihal,
            'tujuan' => $merged['tujuan'] ?? $sppd->tujuan,
            'kota_kabupaten' => $merged['kota_kabupaten'] ?? $sppd->kota_kabupaten,
            'tgl_berangkat' => $merged['tgl_berangkat'] ?? $sppd->tgl_berangkat,
            'tgl_kembali' => $merged['tgl_kembali'] ?? $sppd->tgl_kembali,
            'lama_hari' => $durasi,
            'biaya_transport' => $transport,
            'biaya_bbm' => $bbm,
            'biaya_harian' => $harian,
            'biaya_akomodasi' => $akomodasi,
            'total_biaya' => $total,
            'status' => $merged['status'] ?? $sppd->status,
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Data SPPD berhasil diperbarui.',
            'data' => $this->formatSppdRecord($sppd),
        ]);
    }

    public function destroy(string $id): JsonResponse
    {
        $sppd = Sppd::findOrFail($id);
        $sppd->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Data SPPD berhasil dihapus.',
        ]);
    }

    /**
     * Endpoint khusus cek duplikat NIP & Nama Pegawai pada SPPD.
     */
    public function checkDuplicate(Request $request): JsonResponse
    {
        $nip = trim((string) $request->input('nip', ''));
        $nama = trim((string) $request->input('nama', ''));
        $excludeId = $request->input('exclude_id');

        $result = $this->checkDuplicatePegawai($nip, $nama, $excludeId);

        return response()->json([
            'status' => 'success',
            'data' => $result,
        ]);
    }

    protected function validateSppdRequest(Request $request, bool $isUpdate = false): array
    {
        $rules = [
            'id' => ['nullable', 'string', 'max:64'],
            'no_up' => [$isUpdate ? 'sometimes' : 'nullable', 'string', 'max:32'],
            'jenis_perjalanan' => [$isUpdate ? 'sometimes' : 'required', 'string', 'max:64'],
            'kodring' => ['nullable', 'string', 'max:64'],
            'no_spt' => ['nullable', 'string', 'max:255'],
            'tgl_spt' => ['nullable', 'date'],
            'no_spd' => ['nullable', 'string', 'max:255'],
            'tgl_spd' => ['nullable', 'date'],
            'nip' => ['nullable', 'string', 'max:64'],
            'nama' => [$isUpdate ? 'sometimes' : 'required', 'string', 'max:255'],
            'jabatan' => ['nullable', 'string', 'max:255'],
            'golongan' => ['nullable', 'string', 'max:32'],
            'no_rekening' => ['nullable', 'string', 'max:64'],
            'bidang' => ['nullable', 'string', 'max:255'],
            'unit_kerja' => ['nullable', 'string', 'max:255'],
            'perihal' => ['nullable', 'string'],
            'tujuan' => ['nullable', 'string', 'max:255'],
            'kota_kabupaten' => ['nullable', 'string', 'max:255'],
            'tgl_berangkat' => ['nullable', 'date'],
            'tgl_kembali' => ['nullable', 'date'],
            'biaya_transport' => ['nullable', 'numeric', 'min:0'],
            'biaya_bbm' => ['nullable', 'numeric', 'min:0'],
            'biaya_harian' => ['nullable', 'numeric', 'min:0'],
            'biaya_akomodasi' => ['nullable', 'numeric', 'min:0'],
            'total_biaya' => ['nullable', 'numeric', 'min:0'],
            'status' => ['nullable', 'string', 'max:64'],
        ];

        return $request->validate($rules);
    }

    protected function checkPaguAndLimitConstraints(array $data, ?string $excludeId, bool $allowTransportExceed = true): ?array
    {
        $pagu = PaguConfig::current();
        $paguFormatted = $pagu->toFrontendFormat();
        $npd = $paguFormatted['npd'];

        $jenis = $data['jenis_perjalanan'] ?? 'Dalam Daerah';
        $noUp = $data['no_up'] ?? 'UP 1';
        $kodring = $data['kodring'] ?? Sppd::resolveKodring($jenis);

        // 0. Tolak keras jika pegawai yang sama (NIP atau Nama sama tanpa gelar) sudah berangkat di tanggal yang sama/bentrok
        if ($jenis !== 'E-Tol') {
            $nipClean = trim((string) ($data['nip'] ?? ''));
            $namaClean = $this->normalizeNamaPegawai($data['nama'] ?? '');

            try {
                $tglBerangkat = ! empty($data['tgl_berangkat'])
                    ? Carbon::parse($data['tgl_berangkat'])->toDateString()
                    : now()->toDateString();
            } catch (\Throwable) {
                $tglBerangkat = now()->toDateString();
            }

            try {
                $tglKembali = ! empty($data['tgl_kembali'])
                    ? Carbon::parse($data['tgl_kembali'])->toDateString()
                    : $tglBerangkat;
            } catch (\Throwable) {
                $tglKembali = $tglBerangkat;
            }

            if ($tglKembali < $tglBerangkat) {
                $tglKembali = $tglBerangkat;
            }

            if ($nipClean !== '' || $namaClean !== '') {
                $candidates = Sppd::query()
                    ->where('jenis_perjalanan', '!=', 'E-Tol')
                    ->when($excludeId, fn ($q) => $q->where('id', '!=', $excludeId))
                    ->whereDate('tgl_berangkat', '<=', $tglKembali)
                    ->where(function ($q) use ($tglBerangkat) {
                        $q->whereDate('tgl_kembali', '>=', $tglBerangkat)
                            ->orWhere(function ($q2) use ($tglBerangkat) {
                                $q2->whereNull('tgl_kembali')
                                    ->whereDate('tgl_berangkat', '>=', $tglBerangkat);
                            });
                    })
                    ->get();

                $bentrok = $candidates->first(function (Sppd $item) use ($nipClean, $namaClean) {
                    $itemNip = trim((string) ($item->nip ?? ''));
                    $itemNama = $this->normalizeNamaPegawai($item->nama);

                    return ($nipClean !== '' && $itemNip !== '' && $itemNip === $nipClean)
                        || ($namaClean !== '' && $itemNama !== '' && $itemNama === $namaClean);
                });

                if ($bentrok !== null) {
                    $namaDisplay = trim((string) ($bentrok->nama ?: ($data['nama'] ?? 'Pegawai')));
                    $bStart = $bentrok->tgl_berangkat?->format('d-m-Y') ?? $tglBerangkat;
                    $bEnd = $bentrok->tgl_kembali?->format('d-m-Y');
                    $rentang = ($bEnd && $bEnd !== $bStart) ? "{$bStart} s/d {$bEnd}" : $bStart;
                    $tujuanDisplay = trim((string) ($bentrok->kota_kabupaten ?: $bentrok->tujuan ?: '-'));
                    $sptDisplay = trim((string) ($bentrok->no_spt ?: '-'));

                    return [
                        'message' => "SPPD DITOLAK! Pegawai {$namaDisplay} sudah terdaftar berangkat pada tanggal yang sama ({$rentang}, Tujuan: {$tujuanDisplay}, SPT: {$sptDisplay}). SPPD tidak dapat dilanjutkan.",
                        'errors' => [
                            'tgl_berangkat' => ["SPPD ditolak: Pegawai {$namaDisplay} sudah memiliki SPPD pada tanggal {$rentang}."],
                        ],
                    ];
                }

                // 0b. Validasi Kuota Hari Perjalanan Dinas Tahunan sesuai Tabel Peraturan Wali Kota (144 / 108 / 96 / Sesuai kebutuhan)
                $pegMaster = null;
                if ($nipClean !== '' && $nipClean !== '-') {
                    $pegMaster = Pegawai::where('nip', $nipClean)->first();
                }
                if (! $pegMaster && $namaClean !== '') {
                    $pegMaster = Pegawai::whereRaw('LOWER(TRIM(nama_tanpa_gelar)) = ?', [$namaClean])->first();
                }

                $kuotaInfo = Pegawai::resolveKuotaPerjalanan(
                    $data['status_pegawai'] ?? $pegMaster?->status_pegawai,
                    $data['eselon'] ?? $pegMaster?->eselon,
                    $data['golongan'] ?? ($pegMaster?->golongan ?: $pegMaster?->pangkat_golongan),
                    $data['jabatan'] ?? $pegMaster?->jabatan,
                    $data['unit_kerja'] ?? ($pegMaster?->unit_kerja ?: $pegMaster?->bidang),
                    $nipClean ?: $pegMaster?->nip
                );

                if ($kuotaInfo['kuota_hari'] !== null) {
                    $durasiDiajukan = $this->calculateDuration($tglBerangkat, $tglKembali);
                    $riwayatTahunan = Sppd::query()
                        ->where('jenis_perjalanan', '!=', 'E-Tol')
                        ->when($excludeId, fn ($q) => $q->where('id', '!=', $excludeId))
                        ->where(function ($q) use ($nipClean, $namaClean) {
                            if ($nipClean !== '' && $nipClean !== '-') {
                                $q->orWhere('nip', $nipClean);
                            }
                            if ($namaClean !== '') {
                                $q->orWhereRaw('LOWER(TRIM(nama)) = ?', [$namaClean]);
                            }
                        })
                        ->get(['tgl_berangkat', 'tgl_kembali', 'lama_hari']);

                    $hariTerpakai = $riwayatTahunan->sum(function (Sppd $r) {
                        $lh = (int) $r->lama_hari;

                        return $lh > 0 ? $lh : $this->calculateDuration($r->tgl_berangkat?->format('Y-m-d'), $r->tgl_kembali?->format('Y-m-d'));
                    });

                    $totalHariBaru = $hariTerpakai + $durasiDiajukan;
                    $batasHari = (int) $kuotaInfo['kuota_hari'];

                    if ($totalHariBaru > $batasHari) {
                        $namaDisp = trim((string) ($pegMaster?->nama_tanpa_gelar ?: ($data['nama'] ?? 'Pegawai')));

                        return [
                            'message' => "SPPD DITOLAK! Kuota perjalanan dinas tahunan pegawai {$namaDisp} ({$kuotaInfo['sub_kategori']} — Kuota Maksimal: {$batasHari} Hari/Tahun) telah terlampaui. Hari terpakai: {$hariTerpakai} Hari, diajukan: {$durasiDiajukan} Hari (Total: {$totalHariBaru} Hari > {$batasHari} Hari).",
                            'errors' => [
                                'lama_hari' => ["Kuota perjalanan dinas tahunan ({$batasHari} Hari) untuk {$kuotaInfo['sub_kategori']} terlampaui (Terpakai: {$hariTerpakai} Hari + Diajukan: {$durasiDiajukan} Hari = {$totalHariBaru} Hari)."],
                            ],
                        ];
                    }
                }
            }
        }

        $transport = (float) ($data['biaya_transport'] ?? 0);
        $bbm = (float) ($data['biaya_bbm'] ?? 0);
        $harian = (float) ($data['biaya_harian'] ?? 0);
        $akomodasi = (float) ($data['biaya_akomodasi'] ?? 0);
        $inputTotal = isset($data['total_biaya']) && (float) $data['total_biaya'] > 0
            ? (float) $data['total_biaya']
            : ($transport + $bbm + $harian + $akomodasi);

        // 1. Cek limit Pagu Kodring spesifik jika diset di tabel pagu_kodring
        $kodringLimits = PaguKodring::where('kodring', $kodring)->get()->keyBy('jenis');

        if (isset($kodringLimits['transport']) && $kodringLimits['transport']->limit_nominal > 0) {
            if ($transport > (float) $kodringLimits['transport']->limit_nominal) {
                return [
                    'message' => "Biaya transport melebihi batas pagu kodring {$kodring}.",
                    'errors' => ['biaya_transport' => ["Biaya transport melebihi pagu kodring ({$kodringLimits['transport']->limit_nominal})."]],
                ];
            }
        }

        if (isset($kodringLimits['bbm']) && $kodringLimits['bbm']->limit_nominal > 0) {
            if ($bbm > (float) $kodringLimits['bbm']->limit_nominal) {
                return [
                    'message' => "Biaya BBM melebihi batas pagu kodring {$kodring}.",
                    'errors' => ['biaya_bbm' => ["Biaya BBM melebihi pagu kodring ({$kodringLimits['bbm']->limit_nominal})."]],
                ];
            }
        }

        // 2. Cek TUP & Pagu Jenis Perjalanan (Dalam Daerah / Luar Daerah / E-Tol)
        $keyKodring = match ($jenis) {
            'Dalam Daerah' => 'dalam',
            'Luar Daerah' => 'luar',
            default => 'tol',
        };

        $totTol = max((float) ($npd['tol']['perubahan'] ?? 0), (float) ($npd['tol']['murni'] ?? 0), array_sum($npd['tol']['tw'] ?? [0, 0, 0, 0]));
        $totLuar = max((float) ($npd['luar']['perubahan'] ?? 0), (float) ($npd['luar']['murni'] ?? 0), array_sum($npd['luar']['tw'] ?? [0, 0, 0, 0]));
        $totDalam = max((float) ($npd['dalam']['perubahan'] ?? 0), (float) ($npd['dalam']['murni'] ?? 0), array_sum($npd['dalam']['tw'] ?? [0, 0, 0, 0]));

        $paguJenisMax = match ($jenis) {
            'Dalam Daerah' => (float) ($npd['dalam']['perubahan'] ?? 0) > 0 ? (float) $npd['dalam']['perubahan'] : $totDalam,
            'Luar Daerah' => (float) ($npd['luar']['perubahan'] ?? 0) > 0 ? (float) $npd['luar']['perubahan'] : $totLuar,
            default => (float) ($npd['tol']['perubahan'] ?? 0) > 0 ? (float) $npd['tol']['perubahan'] : $totTol,
        };

        $realJenisAll = (float) Sppd::where('jenis_perjalanan', $jenis)
            ->when($excludeId, fn ($q) => $q->where('id', '!=', $excludeId))
            ->sum('total_biaya');

        if ($paguJenisMax > 0 && ($realJenisAll + $inputTotal) > $paguJenisMax) {
            return [
                'message' => "Realisasi {$jenis} melebihi Pagu {$jenis} ({$paguJenisMax})!",
                'errors' => ['total_biaya' => ["Realisasi {$jenis} melebihi Pagu {$jenis}."]],
            ];
        }

        if ($noUp === 'TUP') {
            $tupKodringLimit = (float) ($npd[$keyKodring]['tup'] ?? 0);
            if (isset($kodringLimits['tup']) && (float) $kodringLimits['tup']->limit_nominal > 0) {
                $tupKodringLimit = max($tupKodringLimit, (float) $kodringLimits['tup']->limit_nominal);
            }

            if ($tupKodringLimit > 0) {
                // Untuk Dalam Daerah, pagu TUP kodring disamakan dengan Pagu Dalam Daerah (total UP + TUP = Rp 51.300.000 dari Pagu Rp 100.000.000)
                $realTupKodring = $jenis === 'Dalam Daerah'
                    ? $realJenisAll
                    : (float) Sppd::where('no_up', 'TUP')
                        ->where('jenis_perjalanan', $jenis)
                        ->when($excludeId, fn ($q) => $q->where('id', '!=', $excludeId))
                        ->sum('total_biaya');

                if (($realTupKodring + $inputTotal) > $tupKodringLimit) {
                    return [
                        'message' => "Realisasi {$jenis} (UP + TUP) melebihi Pagu {$jenis} ({$tupKodringLimit})!",
                        'errors' => ['total_biaya' => ["Realisasi TUP melebihi pagu TUP kodring {$kodring}."]],
                    ];
                }
            }
        } else {
            // Untuk UP 1 s/d UP 20, batasi per tahap UP sesuai per_up
            $paguTahapMax = (float) $pagu->per_up;
            $realUp = (float) Sppd::where('no_up', $noUp)
                ->when($excludeId, fn ($q) => $q->where('id', '!=', $excludeId))
                ->sum('total_biaya');

            if ($paguTahapMax > 0 && ($realUp + $inputTotal) > $paguTahapMax) {
                return [
                    'message' => "Realisasi {$noUp} melebihi Pagu Pencairan {$noUp} ({$paguTahapMax})!",
                    'errors' => ['total_biaya' => ["Realisasi {$noUp} melebihi Pagu Pencairan."]],
                ];
            }
        }

        // 3. Cek Pagu Total Tahunan
        $paguTotalMax = max(
            (float) ($npd['pagu_perubahan_total'] ?? 0) + (float) ($npd['tol']['perubahan'] ?? array_sum($npd['tol']['tw'] ?? [0, 0, 0, 0])),
            (float) ($npd['pagu_murni_total'] ?? 0) + (float) ($npd['tol']['murni'] ?? array_sum($npd['tol']['tw'] ?? [0, 0, 0, 0])),
            $totTol + $totLuar + $totDalam
        );

        $realTotal = (float) Sppd::when($excludeId, fn ($q) => $q->where('id', '!=', $excludeId))->sum('total_biaya');
        if ($paguTotalMax > 0 && ($realTotal + $inputTotal) > $paguTotalMax) {
            return [
                'message' => "Total realisasi melebihi Pagu Total Tahunan ({$paguTotalMax})!",
                'errors' => ['total_biaya' => ['Total realisasi melebihi Pagu Total Tahunan.']],
            ];
        }

        return null;
    }

    public function checkDuplicatePegawai(?string $nip, ?string $nama, ?string $excludeId = null): array
    {
        $nipClean = trim((string) $nip);
        $namaClean = strtolower(trim((string) $nama));

        if ($nipClean === '' && $namaClean === '') {
            return ['is_duplicate' => false, 'count' => 0, 'items' => []];
        }

        $matches = Sppd::query()
            ->when($excludeId, fn ($q) => $q->where('id', '!=', $excludeId))
            ->where(function ($q) use ($nipClean, $namaClean) {
                if ($nipClean !== '') {
                    $q->orWhere('nip', $nipClean);
                }
                if ($namaClean !== '') {
                    $q->orWhereRaw('LOWER(TRIM(nama)) = ?', [$namaClean]);
                }
            })
            ->orderBy('tgl_berangkat', 'desc')
            ->get();

        return [
            'is_duplicate' => $matches->count() > 0,
            'count' => $matches->count(),
            'items' => $matches->take(5)->map(fn (Sppd $s) => [
                'id' => $s->id,
                'no_up' => $s->no_up,
                'no_spt' => $s->no_spt,
                'nama' => $s->nama,
                'nip' => $s->nip,
                'tujuan' => $s->tujuan,
                'kota_kabupaten' => $s->kota_kabupaten,
                'tgl_berangkat' => $s->tgl_berangkat?->format('Y-m-d'),
            ])->values()->all(),
        ];
    }

    protected function normalizeNamaPegawai(?string $nama): string
    {
        $clean = trim((string) $nama);
        if ($clean === '') {
            return '';
        }
        if (str_contains($clean, ',')) {
            $clean = trim(explode(',', $clean, 2)[0]);
        }
        $frontRegex = '/^(prof\.?|dr\.?|drs\.?|dra\.?|ir\.?|apt\.?|ns\.?|h\.?|hj\.?|st\.?|sst\.?)\s+/i';
        while (preg_match($frontRegex, $clean)) {
            $clean = trim((string) preg_replace($frontRegex, '', $clean));
        }
        $backRegex = '/\s+(S\.?K\.?M\.?|M\.?K\.?M\.?|M\.?Kes\.?|M\.?Si\.?|S\.?I\.?P\.?|S\.?E\.?|M\.?A\.?|S\.?H\.?|S\.?Kep\.?|A\.?Md\.?(?:Farm|Keb|Kep|AK)?\.?)$/i';
        while (preg_match($backRegex, $clean)) {
            $clean = trim((string) preg_replace($backRegex, '', $clean));
        }

        return strtolower((string) preg_replace('/\s+/', ' ', $clean));
    }

    protected function calculateDuration(?string $start, ?string $end): int
    {
        if (! $start || ! $end) {
            return 1;
        }
        try {
            $d1 = Carbon::parse($start)->startOfDay();
            $d2 = Carbon::parse($end)->startOfDay();
            $diff = $d1->diffInDays($d2, false) + 1;

            return $diff > 0 ? (int) $diff : 1;
        } catch (\Throwable) {
            return 1;
        }
    }

    protected function getPegawaiRekeningLookup(): array
    {
        if ($this->pegawaiRekeningLookup !== null) {
            return $this->pegawaiRekeningLookup;
        }

        $byNip = [];
        $byNama = [];
        foreach (Pegawai::query()->select(['nip', 'nama', 'nama_tanpa_gelar', 'no_rekening'])->whereNotNull('no_rekening')->where('no_rekening', '!=', '')->where('no_rekening', '!=', '-')->get() as $p) {
            $rek = trim((string) $p->no_rekening);
            if ($rek === '' || $rek === '-') {
                continue;
            }
            $nip = trim((string) $p->nip);
            if ($nip !== '' && $nip !== '-') {
                $byNip[$nip] = $rek;
            }
            $nKey = $this->normalizeNamaPegawai($p->nama_tanpa_gelar ?: $p->nama);
            if ($nKey !== '') {
                $byNama[$nKey] = $rek;
                $byNama[str_replace(' ', '', $nKey)] = $rek;
            }
        }

        return $this->pegawaiRekeningLookup = [
            'by_nip' => $byNip,
            'by_nama' => $byNama,
        ];
    }

    protected function resolveNoRekeningForSppd(?string $rawRek, ?string $nip, ?string $nama): string
    {
        $rek = trim((string) $rawRek);
        if ($rek !== '' && $rek !== '-') {
            return $rek;
        }

        $lookup = $this->getPegawaiRekeningLookup();
        $namaKey = $this->normalizeNamaPegawai($nama);
        $namaNoSpace = str_replace(' ', '', $namaKey);
        $nipClean = trim((string) $nip);

        if ($namaKey !== '' && isset($lookup['by_nama'][$namaKey])) {
            return $lookup['by_nama'][$namaKey];
        }
        if ($namaNoSpace !== '' && isset($lookup['by_nama'][$namaNoSpace])) {
            return $lookup['by_nama'][$namaNoSpace];
        }
        if ($nipClean !== '' && isset($lookup['by_nip'][$nipClean])) {
            return $lookup['by_nip'][$nipClean];
        }

        // Fallback terakhir: cek riwayat SPPD pegawai yang sama yang sudah memiliki no_rekening
        if ($nipClean !== '' || $namaKey !== '') {
            $histRek = Sppd::query()
                ->whereNotNull('no_rekening')
                ->where('no_rekening', '!=', '')
                ->where('no_rekening', '!=', '-')
                ->where(function ($q) use ($nipClean, $namaKey) {
                    if ($nipClean !== '') {
                        $q->orWhere('nip', $nipClean);
                    }
                    if ($namaKey !== '') {
                        $q->orWhereRaw('LOWER(TRIM(nama)) = ?', [$namaKey]);
                    }
                })
                ->value('no_rekening');

            if ($histRek && trim((string) $histRek) !== '' && trim((string) $histRek) !== '-') {
                return trim((string) $histRek);
            }
        }

        return '';
    }

    public function formatSppdRecord(Sppd $item): array
    {
        $eval = PaguKodring::evaluateTransportBbm(
            (float) $item->biaya_transport,
            (float) $item->biaya_bbm,
            $item->kota_kabupaten,
            $item->tujuan
        );

        $resolvedRek = $this->resolveNoRekeningForSppd($item->no_rekening, $item->nip, $item->nama);

        return [
            'id' => $item->id,
            'no_up' => $item->no_up,
            'jenis_perjalanan' => $item->jenis_perjalanan,
            'kodring' => $item->kodring ?: Sppd::resolveKodring($item->jenis_perjalanan),
            'no_spt' => $item->no_spt,
            'tgl_spt' => $item->tgl_spt?->format('Y-m-d'),
            'no_spd' => $item->no_spd,
            'tgl_spd' => $item->tgl_spd?->format('Y-m-d'),
            'nip' => $item->nip,
            'nama' => $item->nama,
            'jabatan' => $item->jabatan,
            'golongan' => $item->golongan,
            'no_rekening' => $resolvedRek,
            'bidang' => $item->bidang,
            'unit_kerja' => $item->unit_kerja,
            'perihal' => $item->perihal,
            'tujuan' => $item->tujuan,
            'kota_kabupaten' => $item->kota_kabupaten,
            'tgl_berangkat' => $item->tgl_berangkat?->format('Y-m-d'),
            'tgl_kembali' => $item->tgl_kembali?->format('Y-m-d'),
            'lama_hari' => (int) $item->lama_hari,
            'biaya_transport' => (float) $item->biaya_transport,
            'biaya_bbm' => (float) $item->biaya_bbm,
            'biaya_harian' => (float) $item->biaya_harian,
            'biaya_akomodasi' => (float) $item->biaya_akomodasi,
            'total_biaya' => (float) $item->total_biaya,
            'status' => $item->status,
            'transport_bbm_exceeded' => $eval['isExceeded'],
            'max_pagu_transport' => $eval['maxPagu'],
            'created_at' => $item->created_at?->toISOString(),
            'updated_at' => $item->updated_at?->toISOString(),
        ];
    }
}

