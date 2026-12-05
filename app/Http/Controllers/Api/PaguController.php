<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PaguConfig;
use App\Models\PaguKodring;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PaguController extends Controller
{
    public function index(): JsonResponse
    {
        $config = PaguConfig::current();
        $kodringList = PaguKodring::orderBy('kodring')->get();

        return response()->json([
            'status' => 'success',
            'data' => $config->toFrontendFormat(),
            'kodring' => $kodringList,
            'standar_transport' => PaguKodring::standarBiayaTransport(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        // Jika request berisi field untuk pagu_kodring individual
        if ($request->has('kodring') && $request->has('jenis')) {
            $validated = $request->validate([
                'kodring' => ['required', 'string', 'max:64'],
                'uraian' => ['nullable', 'string', 'max:255'],
                'jenis' => ['required', 'in:transport,bbm,tup,pagu_tahunan,pagu_murni,pagu_perubahan'],
                'tujuan_key' => ['nullable', 'string', 'max:128'],
                'limit' => ['nullable', 'numeric', 'min:0'],
                'limit_nominal' => ['nullable', 'numeric', 'min:0'],
            ]);

            $limitVal = (float) ($validated['limit_nominal'] ?? $validated['limit'] ?? 0);

            $record = PaguKodring::updateOrCreate(
                [
                    'kodring' => $validated['kodring'],
                    'jenis' => $validated['jenis'],
                    'tujuan_key' => $validated['tujuan_key'] ?? '*',
                ],
                [
                    'uraian' => $validated['uraian'] ?? null,
                    'limit_nominal' => $limitVal,
                ]
            );

            return response()->json([
                'status' => 'success',
                'message' => 'Limit Pagu Kodring berhasil disimpan.',
                'data' => $record,
            ], 201);
        }

        return $this->saveGlobalConfig($request);
    }

    public function show(string $id): JsonResponse
    {
        $config = PaguConfig::find($id) ?? PaguConfig::current();

        return response()->json([
            'status' => 'success',
            'data' => $config->toFrontendFormat(),
        ]);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        if ($request->has('kodring') || $request->has('limit') || $request->has('limit_nominal')) {
            $kodringRow = PaguKodring::find($id);
            if ($kodringRow) {
                $limitVal = (float) ($request->input('limit_nominal') ?? $request->input('limit') ?? $kodringRow->limit_nominal);
                $kodringRow->update(['limit_nominal' => $limitVal]);

                return response()->json([
                    'status' => 'success',
                    'data' => $kodringRow,
                ]);
            }
        }

        return $this->saveGlobalConfig($request);
    }

    public function destroy(string $id): JsonResponse
    {
        $kodringRow = PaguKodring::find($id);
        if ($kodringRow) {
            $kodringRow->delete();
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Data pagu berhasil dihapus.',
        ]);
    }

    protected function saveGlobalConfig(Request $request): JsonResponse
    {
        $config = PaguConfig::current();

        $perUp = (float) $request->input('perUp', $request->input('per_up', $config->per_up));
        $perTup = (float) $request->input('perTup', $request->input('per_tup', $config->per_tup));
        $perTriwulan = (float) $request->input('perTriwulan', $request->input('per_triwulan', $config->per_triwulan));
        $perTrimester = (float) $request->input('perTrimester', $request->input('per_trimester', $config->per_trimester));
        $maxUp = (int) $request->input('maxLimitPegawaiPerUp', $request->input('max_limit_pegawai_per_up', $config->max_limit_pegawai_per_up));
        $maxTahun = (int) $request->input('maxLimitPegawaiPerTahun', $request->input('max_limit_pegawai_per_tahun', $config->max_limit_pegawai_per_tahun));

        $existingNpd = is_array($config->npd_config) ? $config->npd_config : PaguConfig::defaultNpd();
        $incomingNpd = $request->input('npd', $request->input('npd_config', []));
        $npd = is_array($incomingNpd) && ! empty($incomingNpd)
            ? array_replace_recursive(PaguConfig::defaultNpd(), $existingNpd, $incomingNpd)
            : array_replace_recursive(PaguConfig::defaultNpd(), $existingNpd);

        if ($request->has('paguMurniTotal') || $request->has('pagu_murni_total')) {
            $npd['pagu_murni_total'] = (float) $request->input('paguMurniTotal', $request->input('pagu_murni_total', 836371900));
        }
        if ($request->has('paguPerubahanTotal') || $request->has('pagu_perubahan_total')) {
            $npd['pagu_perubahan_total'] = (float) $request->input('paguPerubahanTotal', $request->input('pagu_perubahan_total', 883371900));
        }

        // Jika TUP per kodring diisi, sinkronkan ke tabel pagu_kodring dan hitung total per_tup
        $kodringMap = [
            'tol' => ['kodring' => '5.1.02.02.01.0054', 'uraian' => 'Belanja Jasa Jalan/Tol'],
            'luar' => ['kodring' => '5.1.02.04.001.00001', 'uraian' => 'Belanja Perjalanan Dinas Biasa / Luar Daerah'],
            'dalam' => ['kodring' => '5.1.02.04.001.00003', 'uraian' => 'Belanja Perjalanan Dinas Dalam Daerah'],
        ];

        $sumTupKodring = 0;
        $sumMurni = 0;
        $sumPerubahan = 0;

        foreach ($kodringMap as $key => $meta) {
            if (isset($npd[$key])) {
                $tupVal = (float) ($npd[$key]['tup'] ?? 0);
                $murniVal = (float) ($npd[$key]['murni'] ?? 0);
                $perubahanVal = (float) ($npd[$key]['perubahan'] ?? 0);
                $tw = $npd[$key]['tw'] ?? [0, 0, 0, 0];
                $ak = $npd[$key]['ak'] ?? [0, 0, 0, 0];

                $npd[$key]['murni'] = $murniVal;
                $npd[$key]['perubahan'] = $perubahanVal;

                $sumTupKodring += $tupVal;
                $sumMurni += $murniVal;
                $sumPerubahan += $perubahanVal;

                PaguKodring::updateOrCreate(
                    [
                        'kodring' => $meta['kodring'],
                        'jenis' => 'tup',
                        'tujuan_key' => '*',
                    ],
                    [
                        'uraian' => $meta['uraian'],
                        'limit_nominal' => $tupVal,
                        'tw1' => (float) ($tw[0] ?? 0),
                        'tw2' => (float) ($tw[1] ?? 0),
                        'tw3' => (float) ($tw[2] ?? 0),
                        'tw4' => (float) ($tw[3] ?? 0),
                        'ak1' => (float) ($ak[0] ?? 0),
                        'ak2' => (float) ($ak[1] ?? 0),
                        'ak3' => (float) ($ak[2] ?? 0),
                        'ak4' => (float) ($ak[3] ?? 0),
                    ]
                );
            }
        }

        if ($sumMurni > 0 && ! $request->has('paguMurniTotal') && ! $request->has('pagu_murni_total')) {
            $npd['pagu_murni_total'] = $sumMurni;
        }
        if ($sumPerubahan > 0 && ! $request->has('paguPerubahanTotal') && ! $request->has('pagu_perubahan_total')) {
            $npd['pagu_perubahan_total'] = $sumPerubahan;
        }

        if ($sumTupKodring > 0) {
            $perTup = $sumTupKodring;
        }

        $config->update([
            'per_up' => $perUp,
            'per_tup' => $perTup,
            'per_triwulan' => $perTriwulan,
            'per_trimester' => $perTrimester,
            'max_limit_pegawai_per_up' => $maxUp,
            'max_limit_pegawai_per_tahun' => $maxTahun,
            'npd_config' => $npd,
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Konfigurasi Pagu Murni, Pagu Perubahan, Rincian TW & TUP per Kodring berhasil disimpan ke database.',
            'data' => $config->fresh()->toFrontendFormat(),
        ]);
    }
}
