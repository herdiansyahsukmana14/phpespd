<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\PerwalShsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ShsController extends Controller
{
    public function __construct(private readonly PerwalShsService $shs)
    {
    }

    /**
     * Hitung simulasi/rincian biaya perjalanan dinas sesuai Perwal SHS 2026 (Hal. 70–112).
     */
    public function hitung(Request $request): JsonResponse
    {
        $jenis = $request->input('jenis', 'luar_daerah'); // dalam_kota | luar_daerah | luar_negeri
        $lamaHari = max(1, (int) $request->input('lama_hari', 1));
        $idWilayah = (int) $request->input('id_wilayah', 0);

        $jabatan = $request->input('jabatan');
        $golonganPegawai = $request->input('golongan_pegawai');

        if ($request->filled('id_pegawai')) {
            $peg = DB::table('pegawai')->where('id', (int) $request->input('id_pegawai'))->first();
            if ($peg) {
                $jabatan = $peg->jabatan;
                $golonganPegawai = $peg->golongan;
            }
        }

        $golongan = $request->filled('golongan')
            ? (string) $request->input('golongan')
            : $this->shs->resolveKolomPenginapan($jabatan, $golonganPegawai);

        if ($jenis === 'dalam_kota') {
            $durasi = (string) $request->input('durasi', 'kurang_sama_8_jam');
            $tarif = PerwalShsService::DALAM_KOTA_TARIF[$durasi] ?? PerwalShsService::DALAM_KOTA_TARIF['kurang_sama_8_jam'];

            return response()->json([
                'jenis' => 'dalam_kota',
                'tarif_harian' => $tarif,
                'total_uang_harian' => $tarif * $lamaHari,
            ]);
        }

        if ($jenis === 'luar_negeri') {
            $golLn = $request->filled('golongan_ln')
                ? (string) $request->input('golongan_ln')
                : $this->shs->resolveGolonganLuarNegeri($jabatan, $golonganPegawai);
            return response()->json([
                'jenis' => 'luar_negeri',
                'kolom_golongan' => $golLn,
                'uang_harian' => $this->shs->hitungLuarNegeri($idWilayah, $golLn, $lamaHari),
            ]);
        }

        // Default: luar_daerah (Perjalanan Dinas Biasa)
        $perihal = (string) $request->input('perihal', 'Koordinasi');
        $sewaKendaraan = filter_var($request->input('sewa_kendaraan', false), FILTER_VALIDATE_BOOLEAN);
        $jumlahPeserta = max(1, (int) $request->input('jumlah_peserta', 1));
        $pejabatPengecualian = filter_var($request->input('pejabat_pengecualian', false), FILTER_VALIDATE_BOOLEAN);
        $tanpaPenginapan = filter_var($request->input('tanpa_penginapan', false), FILTER_VALIDATE_BOOLEAN);
        $jumlahMalam = max(0, (int) $request->input('jumlah_malam', max(0, $lamaHari - 1)));
        $repKey = (string) $request->input('representasi', 'lainnya');
        $uangRep = PerwalShsService::UANG_REPRESENTASI[$repKey] ?? 0;

        return response()->json([
            'jenis' => 'luar_daerah',
            'uang_harian' => $this->shs->hitungUangHarianBiasa(
                $idWilayah,
                $perihal,
                $lamaHari,
                $sewaKendaraan,
                $jumlahPeserta,
                $pejabatPengecualian
            ),
            'penginapan' => $this->shs->hitungPenginapan($idWilayah, $golongan, $jumlahMalam, $tanpaPenginapan),
            'uang_representasi' => [
                'tarif' => $uangRep,
                'total' => $uangRep * $lamaHari,
            ],
        ]);
    }
}

