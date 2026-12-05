<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\HargaHarian;
use App\Models\PaguConfig;
use App\Models\Pegawai;
use App\Models\Sppd;
use App\Models\Wilayah;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LegacyGatewayController extends Controller
{
    public function handle(Request $request): JsonResponse
    {
        $action = $request->query('action');
        $payload = [];

        if ($request->isMethod('post')) {
            $raw = $request->getContent();
            $decoded = json_decode($raw, true);
            if (is_array($decoded)) {
                $action = $decoded['action'] ?? $action;
                $payload = $decoded['payload'] ?? $decoded;
            } else {
                $action = $request->input('action', $action);
                $payload = $request->input('payload', $request->all());
            }
        }

        $sppdCtrl = app(SppdController::class);
        $pegCtrl = app(PegawaiController::class);
        $wilCtrl = app(WilayahController::class);
        $hhCtrl = app(HargaHarianController::class);
        $paguCtrl = app(PaguController::class);

        return match ($action) {
            'init' => response()->json([
                'status' => 'success',
                'data' => [
                    'sppd' => Sppd::orderBy('created_at', 'asc')->get()->map(fn (Sppd $s) => $sppdCtrl->formatSppdRecord($s)),
                    'pegawai' => Pegawai::orderBy('id', 'asc')->get(),
                    'wilayah' => Wilayah::orderBy('id', 'asc')->get(),
                    'harga_harian' => HargaHarian::with('wilayah')->orderBy('id', 'asc')->get()->map(fn (HargaHarian $h) => $hhCtrl->formatRecord($h)),
                    'pagu' => PaguConfig::current()->toFrontendFormat(),
                ],
            ]),
            'getPegawai' => response()->json([
                'status' => 'success',
                'data' => Pegawai::orderBy('id', 'asc')->get(),
            ]),
            'getWilayah' => response()->json([
                'status' => 'success',
                'data' => Wilayah::orderBy('id', 'asc')->get(),
            ]),
            'getHargaHarian' => response()->json([
                'status' => 'success',
                'data' => HargaHarian::with('wilayah')->orderBy('id', 'asc')->get()->map(fn (HargaHarian $h) => $hhCtrl->formatRecord($h)),
            ]),
            'createSppd' => $sppdCtrl->store(new Request($payload)),
            'updateSppd' => $sppdCtrl->update(new Request($payload), (string) ($payload['id'] ?? '')),
            'deleteSppd' => $sppdCtrl->destroy((string) ($payload['id'] ?? '')),
            'createPegawai' => $pegCtrl->store(new Request($payload)),
            'updatePegawai' => $pegCtrl->update(new Request($payload), (string) ($payload['old_nip'] ?? $payload['nip'] ?? '')),
            'deletePegawai' => $pegCtrl->destroy((string) ($payload['nip'] ?? $payload['id'] ?? '')),
            'importPegawaiPotong' => $pegCtrl->importSheetPotong(new Request($payload)),
            'createWilayah' => $wilCtrl->store(new Request($payload)),
            'updateWilayah' => $wilCtrl->update(new Request($payload), (string) ($payload['id'] ?? '')),
            'deleteWilayah' => $wilCtrl->destroy((string) ($payload['id'] ?? '')),
            'createHargaHarian' => $hhCtrl->store(new Request($payload)),
            'updateHargaHarian' => $hhCtrl->update(new Request($payload), (string) ($payload['id'] ?? '')),
            'deleteHargaHarian' => $hhCtrl->destroy((string) ($payload['id'] ?? '')),
            'savePagu' => $paguCtrl->store(new Request($payload)),
            default => response()->json([
                'status' => 'error',
                'message' => 'Action tidak dikenali: '.(string) $action,
            ], 400),
        };
    }
}

