<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Pegawai;
use App\Models\Sppd;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PegawaiController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Pegawai::query();

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('nama', 'like', "%{$search}%")
                    ->orWhere('nama_tanpa_gelar', 'like', "%{$search}%")
                    ->orWhere('nip', 'like', "%{$search}%")
                    ->orWhere('nik', 'like', "%{$search}%")
                    ->orWhere('jabatan', 'like', "%{$search}%")
                    ->orWhere('pangkat_golongan', 'like', "%{$search}%")
                    ->orWhere('golongan', 'like', "%{$search}%")
                    ->orWhere('eselon', 'like', "%{$search}%")
                    ->orWhere('status_pegawai', 'like', "%{$search}%")
                    ->orWhere('bidang', 'like', "%{$search}%")
                    ->orWhere('unit_kerja', 'like', "%{$search}%")
                    ->orWhere('sub_unit_kerja', 'like', "%{$search}%")
                    ->orWhere('sub_sub_unit_kerja', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('no_hp', 'like', "%{$search}%");
            });
        }

        if ($status = trim((string) $request->query('status_pegawai', ''))) {
            if ($status !== 'ALL') {
                $query->where('status_pegawai', $status);
            }
        }

        if ($unitKerja = trim((string) $request->query('unit_kerja', ''))) {
            if ($unitKerja !== 'ALL') {
                $query->where(function ($q) use ($unitKerja) {
                    $q->where('unit_kerja', $unitKerja)
                        ->orWhere('sub_unit_kerja', $unitKerja)
                        ->orWhere('sub_sub_unit_kerja', $unitKerja)
                        ->orWhere('bidang', $unitKerja);
                });
            }
        }

        if ($eselon = trim((string) $request->query('eselon', ''))) {
            if ($eselon !== 'ALL') {
                $query->where('eselon', $eselon);
            }
        }

        $pegawai = $query->orderBy('id', 'asc')->get();

        return response()->json([
            'status' => 'success',
            'data' => $pegawai,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validatePegawaiPayload($request);
        $attributes = $this->buildPegawaiAttributes($validated);

        $pegawai = Pegawai::updateOrCreate(
            ['nip' => trim($validated['nip'])],
            $attributes
        );

        $this->syncPegawaiBidangToSppd($pegawai);

        return response()->json([
            'status' => 'success',
            'message' => 'Data pegawai berhasil disimpan.',
            'data' => $pegawai,
        ], 201);
    }

    public function show(string $idOrNip): JsonResponse
    {
        $pegawai = Pegawai::where('nip', $idOrNip)->orWhere('id', $idOrNip)->firstOrFail();

        return response()->json([
            'status' => 'success',
            'data' => $pegawai,
        ]);
    }

    public function update(Request $request, string $idOrNip): JsonResponse
    {
        $oldNip = $request->input('old_nip', $idOrNip);
        $pegawai = Pegawai::where('nip', $oldNip)
            ->orWhere('nip', $idOrNip)
            ->orWhere('id', $idOrNip)
            ->firstOrFail();

        $validated = $this->validatePegawaiPayload($request);
        $attributes = $this->buildPegawaiAttributes($validated, $pegawai);

        $pegawai->update(array_merge(['nip' => trim($validated['nip'])], $attributes));

        $this->syncPegawaiBidangToSppd($pegawai, $oldNip);

        return response()->json([
            'status' => 'success',
            'message' => 'Data pegawai berhasil diperbarui.',
            'data' => $pegawai,
        ]);
    }

    public function destroy(string $idOrNip): JsonResponse
    {
        $pegawai = Pegawai::where('nip', $idOrNip)->orWhere('id', $idOrNip)->firstOrFail();
        $pegawai->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Data pegawai berhasil dihapus.',
        ]);
    }

    /**
     * Sinkronisasi / Import massal Master Data Pegawai sesuai format Sheet potong
     * (mendukung input rows dari frontend Excel/JSON maupun reload dari dataset pegawai_sheet_potong.json).
     */
    public function importSheetPotong(Request $request): JsonResponse
    {
        $rows = $request->input('rows');

        if (! is_array($rows) || empty($rows)) {
            $potongPath = database_path('seeders/data/pegawai_sheet_potong.json');
            if (! file_exists($potongPath)) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Data sumber Sheet potong tidak ditemukan.',
                ], 404);
            }
            $rows = json_decode((string) file_get_contents($potongPath), true) ?: [];
        }

        $existingByNip = Pegawai::query()
            ->select(['nip', 'nama_tanpa_gelar', 'no_rekening', 'npwp', 'bidang', 'unit_kerja'])
            ->get()
            ->keyBy('nip');

        // Kumpulkan juga no_rekening yang sudah tercatat pada riwayat SPPD sebagai fallback jika di Excel Sheet potong kosong
        $ownedReks = $existingByNip->pluck('no_rekening')
            ->map(fn ($r) => trim((string) $r))
            ->filter(fn ($r) => $r !== '' && $r !== '-')
            ->flip()
            ->all();

        $sppdRekByNip = [];
        $sppdRekByNama = [];
        foreach (Sppd::query()->select(['nip', 'nama', 'no_rekening'])->whereNotNull('no_rekening')->where('no_rekening', '!=', '')->where('no_rekening', '!=', '-')->get() as $sRow) {
            $sRek = trim((string) $sRow->no_rekening);
            if ($sRek === '' || $sRek === '-') {
                continue;
            }
            $sNip = str_replace(' ', '', trim((string) $sRow->nip));
            $sNamaParts = Pegawai::buildFullName((string) $sRow->nama);
            $sNamaKey = strtolower(str_replace(' ', '', trim($sNamaParts['nama_tanpa_gelar'])));
            if ($sNamaKey !== '' && empty($sppdRekByNama[$sNamaKey])) {
                $sppdRekByNama[$sNamaKey] = $sRek;
            }
            if ($sNip !== '' && empty($sppdRekByNip[$sNip]) && ! isset($ownedReks[$sRek])) {
                $sppdRekByNip[$sNip] = $sRek;
            }
        }

        $now = now();
        $batch = [];
        $seenNips = [];

        foreach ($rows as $row) {
            if (! is_array($row)) {
                continue;
            }

            // Pemetaan fleksibel baik key snake_case maupun header asli Sheet potong Excel
            $nip = trim((string) ($row['nip'] ?? $row['NIP'] ?? ''));
            $nip = str_replace(' ', '', $nip);
            $rawNama = trim((string) ($row['nama_tanpa_gelar'] ?? $row['NAMA'] ?? $row['nama'] ?? ''));
            if ($nip === '' || $rawNama === '' || isset($seenNips[$nip])) {
                continue;
            }
            $seenNips[$nip] = true;

            $gelarDepan = trim((string) ($row['gelar_depan'] ?? $row['GELAR DEPAN'] ?? $row['GELAR DEPAN '] ?? ''));
            $gelarBelakang = trim((string) ($row['gelar_belakang'] ?? $row['GELAR BELAKANG'] ?? $row['GELAR BELAKANG '] ?? ''));
            $rawPangkatGol = trim((string) ($row['pangkat_golongan'] ?? $row['PANGKAT/GOLONGAN'] ?? ''));
            $rawPangkat = trim((string) ($row['pangkat'] ?? ''));
            $rawGol = trim((string) ($row['golongan'] ?? ''));

            $unitKerja = trim((string) ($row['unit_kerja'] ?? $row['NAMA UNIT KERJA'] ?? ''));
            $subUnitKerja = trim((string) ($row['sub_unit_kerja'] ?? $row['NAMA SUB UNIT KERJA'] ?? ''));
            $subSubUnitKerja = trim((string) ($row['sub_sub_unit_kerja'] ?? $row['NAMA SUB SUB UNIT KERJA'] ?? ''));
            $explicitBidang = trim((string) ($row['bidang'] ?? ''));

            $existing = $existingByNip->get($nip);

            $nameParts = Pegawai::buildFullName($rawNama, $gelarDepan, $gelarBelakang);
            if (! empty($row['nama']) && $gelarDepan === '' && $gelarBelakang === '') {
                $nameParts['nama'] = trim((string) $row['nama']);
            }

            $pgParts = Pegawai::parsePangkatGolongan($rawPangkatGol, $rawPangkat, $rawGol);
            $unitParts = Pegawai::resolveUnitAndBidang(
                $unitKerja ?: ($existing?->unit_kerja ?? ''),
                $subUnitKerja,
                $subSubUnitKerja,
                $explicitBidang
            );

            $noRek = trim((string) ($row['no_rekening'] ?? $row['NO. REKENING'] ?? ''));
            if ($noRek === '' && $existing && trim((string) $existing->no_rekening) !== '') {
                $noRek = trim((string) $existing->no_rekening);
            }
            if ($noRek === '') {
                $namaKeyNoSpace = strtolower(str_replace(' ', '', trim($nameParts['nama_tanpa_gelar'])));
                if ($namaKeyNoSpace !== '' && isset($sppdRekByNama[$namaKeyNoSpace]) && ! isset($ownedReks[$sppdRekByNama[$namaKeyNoSpace]])) {
                    $noRek = $sppdRekByNama[$namaKeyNoSpace];
                } elseif (isset($sppdRekByNip[$nip])) {
                    $noRek = $sppdRekByNip[$nip];
                }
            }

            $npwp = trim((string) ($row['npwp'] ?? $row['NPWP'] ?? ''));
            if ($npwp === '' && $existing) {
                $npwp = (string) $existing->npwp;
            }

            $batch[] = [
                'nip' => $nip,
                'nama' => $nameParts['nama'],
                'nama_tanpa_gelar' => $nameParts['nama_tanpa_gelar'],
                'status_pegawai' => trim((string) ($row['status_pegawai'] ?? $row['STATUS'] ?? '')),
                'pangkat' => $pgParts['pangkat'],
                'golongan' => $pgParts['golongan'],
                'pangkat_golongan' => $pgParts['pangkat_golongan'],
                'tmt_pangkat' => trim((string) ($row['tmt_pangkat'] ?? $row['TMT PANGKAT'] ?? '')),
                'eselon' => trim((string) ($row['eselon'] ?? $row['ESELON'] ?? '')),
                'jabatan' => trim((string) ($row['jabatan'] ?? $row['JABATAN'] ?? '')),
                'tmt_jabatan' => trim((string) ($row['tmt_jabatan'] ?? $row['TMT JABATAN'] ?? '')),
                'no_rekening' => $noRek,
                'bidang' => $unitParts['bidang'],
                'unit_kerja' => $unitParts['unit_kerja'],
                'sub_unit_kerja' => $unitParts['sub_unit_kerja'],
                'sub_sub_unit_kerja' => $unitParts['sub_sub_unit_kerja'],
                'agama' => trim((string) ($row['agama'] ?? $row['AGAMA'] ?? '')),
                'gelar_depan' => $nameParts['gelar_depan'],
                'gelar_belakang' => $nameParts['gelar_belakang'],
                'npwp' => $npwp,
                'nik' => str_replace(' ', '', trim((string) ($row['nik'] ?? $row['NIK'] ?? $row['NIK '] ?? ''))),
                'no_hp' => trim((string) ($row['no_hp'] ?? $row['NO. HP'] ?? $row['NO. HP '] ?? '')),
                'email' => trim((string) ($row['email'] ?? $row['EMAIL'] ?? $row['EMAIL '] ?? '')),
                'tmt_kgb' => trim((string) ($row['tmt_kgb'] ?? $row['TMT KGB'] ?? $row['TMT KGB '] ?? '')),
                'created_at' => $now,
                'updated_at' => $now,
            ];
        }

        foreach (array_chunk($batch, 500) as $chunk) {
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

        return response()->json([
            'status' => 'success',
            'message' => 'Berhasil mengimpor dan menyinkronkan '.count($batch).' data Master Pegawai dari Sheet potong.',
            'imported_count' => count($batch),
            'total_pegawai' => Pegawai::count(),
        ]);
    }

    protected function validatePegawaiPayload(Request $request): array
    {
        return $request->validate([
            'nip' => ['required', 'string', 'max:64'],
            'nama' => ['required', 'string', 'max:255'],
            'nama_tanpa_gelar' => ['nullable', 'string', 'max:255'],
            'status_pegawai' => ['nullable', 'string', 'max:64'],
            'pangkat' => ['nullable', 'string', 'max:128'],
            'golongan' => ['nullable', 'string', 'max:64'],
            'pangkat_golongan' => ['nullable', 'string', 'max:128'],
            'tmt_pangkat' => ['nullable', 'string', 'max:32'],
            'eselon' => ['nullable', 'string', 'max:64'],
            'jabatan' => ['nullable', 'string', 'max:255'],
            'tmt_jabatan' => ['nullable', 'string', 'max:32'],
            'no_rekening' => ['nullable', 'string', 'max:64'],
            'bidang' => ['nullable', 'string', 'max:255'],
            'unit_kerja' => ['nullable', 'string', 'max:255'],
            'sub_unit_kerja' => ['nullable', 'string', 'max:255'],
            'sub_sub_unit_kerja' => ['nullable', 'string', 'max:255'],
            'agama' => ['nullable', 'string', 'max:64'],
            'gelar_depan' => ['nullable', 'string', 'max:64'],
            'gelar_belakang' => ['nullable', 'string', 'max:128'],
            'npwp' => ['nullable', 'string', 'max:64'],
            'nik' => ['nullable', 'string', 'max:64'],
            'no_hp' => ['nullable', 'string', 'max:64'],
            'email' => ['nullable', 'string', 'max:191'],
            'tmt_kgb' => ['nullable', 'string', 'max:32'],
        ]);
    }

    protected function buildPegawaiAttributes(array $validated, ?Pegawai $existing = null): array
    {
        $rawNama = trim((string) ($validated['nama_tanpa_gelar'] ?? $validated['nama']));
        $gelarDepan = array_key_exists('gelar_depan', $validated)
            ? (string) $validated['gelar_depan']
            : ($existing?->gelar_depan ?? '');
        $gelarBelakang = array_key_exists('gelar_belakang', $validated)
            ? (string) $validated['gelar_belakang']
            : ($existing?->gelar_belakang ?? '');

        $nameParts = Pegawai::buildFullName($rawNama, $gelarDepan, $gelarBelakang);
        if (! empty($validated['nama']) && trim((string) $gelarDepan) === '' && trim((string) $gelarBelakang) === '') {
            $nameParts['nama'] = trim((string) $validated['nama']);
        }

        $rawPangkatGol = $validated['pangkat_golongan'] ?? ($existing?->pangkat_golongan ?? null);
        $rawPangkat = $validated['pangkat'] ?? ($existing?->pangkat ?? null);
        $rawGol = $validated['golongan'] ?? ($existing?->golongan ?? null);

        // Jika golongan diubah manual tapi pangkat_golongan tidak dikirim, sesuaikan
        if (array_key_exists('golongan', $validated) && ! array_key_exists('pangkat_golongan', $validated)) {
            $rawGol = trim((string) $validated['golongan']);
            $rawPangkatGol = ($rawPangkat && $rawGol && $rawPangkat !== $rawGol)
                ? "{$rawPangkat},{$rawGol}"
                : $rawGol;
        }

        $pgParts = Pegawai::parsePangkatGolongan($rawPangkatGol, $rawPangkat, $rawGol);

        $unitKerja = array_key_exists('unit_kerja', $validated) ? $validated['unit_kerja'] : ($existing?->unit_kerja ?? '');
        $subUnitKerja = array_key_exists('sub_unit_kerja', $validated) ? $validated['sub_unit_kerja'] : ($existing?->sub_unit_kerja ?? '');
        $subSubUnitKerja = array_key_exists('sub_sub_unit_kerja', $validated) ? $validated['sub_sub_unit_kerja'] : ($existing?->sub_sub_unit_kerja ?? '');
        $bidang = array_key_exists('bidang', $validated) ? $validated['bidang'] : ($existing?->bidang ?? '');

        $unitParts = Pegawai::resolveUnitAndBidang($unitKerja, $subUnitKerja, $subSubUnitKerja, $bidang);

        return [
            'nama' => $nameParts['nama'],
            'nama_tanpa_gelar' => $nameParts['nama_tanpa_gelar'],
            'status_pegawai' => trim((string) ($validated['status_pegawai'] ?? $existing?->status_pegawai ?? '')),
            'pangkat' => $pgParts['pangkat'],
            'golongan' => $pgParts['golongan'],
            'pangkat_golongan' => $pgParts['pangkat_golongan'],
            'tmt_pangkat' => trim((string) ($validated['tmt_pangkat'] ?? $existing?->tmt_pangkat ?? '')),
            'eselon' => trim((string) ($validated['eselon'] ?? $existing?->eselon ?? '')),
            'jabatan' => trim((string) ($validated['jabatan'] ?? $existing?->jabatan ?? '')),
            'tmt_jabatan' => trim((string) ($validated['tmt_jabatan'] ?? $existing?->tmt_jabatan ?? '')),
            'no_rekening' => trim((string) ($validated['no_rekening'] ?? $existing?->no_rekening ?? '')),
            'bidang' => $unitParts['bidang'],
            'unit_kerja' => $unitParts['unit_kerja'],
            'sub_unit_kerja' => $unitParts['sub_unit_kerja'],
            'sub_sub_unit_kerja' => $unitParts['sub_sub_unit_kerja'],
            'agama' => trim((string) ($validated['agama'] ?? $existing?->agama ?? '')),
            'gelar_depan' => $nameParts['gelar_depan'],
            'gelar_belakang' => $nameParts['gelar_belakang'],
            'npwp' => trim((string) ($validated['npwp'] ?? $existing?->npwp ?? '')),
            'nik' => trim((string) ($validated['nik'] ?? $existing?->nik ?? '')),
            'no_hp' => trim((string) ($validated['no_hp'] ?? $existing?->no_hp ?? '')),
            'email' => trim((string) ($validated['email'] ?? $existing?->email ?? '')),
            'tmt_kgb' => trim((string) ($validated['tmt_kgb'] ?? $existing?->tmt_kgb ?? '')),
        ];
    }

    protected function syncPegawaiBidangToSppd(Pegawai $pegawai, ?string $oldNip = null): void
    {
        $updates = [];
        if (trim((string) $pegawai->bidang) !== '') {
            $updates['bidang'] = trim((string) $pegawai->bidang);
        }
        if (trim((string) $pegawai->unit_kerja) !== '') {
            $updates['unit_kerja'] = trim((string) $pegawai->unit_kerja);
        }
        $cleanRek = trim((string) $pegawai->no_rekening);
        if ($cleanRek !== '' && $cleanRek !== '-') {
            $updates['no_rekening'] = $cleanRek;
        }
        if (empty($updates)) {
            return;
        }

        $cleanNip = trim((string) $pegawai->nip);
        $baseName = strtolower(trim((string) ($pegawai->nama_tanpa_gelar ?: preg_replace('/^(drg\.|dr\.|hj\.|h\.|ns\.|apt\.)\s*/i', '', explode(',', (string) $pegawai->nama)[0]))));

        Sppd::query()
            ->where(function ($q) use ($cleanNip, $oldNip, $baseName) {
                if ($cleanNip !== '') {
                    $q->orWhere('nip', $cleanNip);
                }
                if ($oldNip && trim($oldNip) !== '') {
                    $q->orWhere('nip', trim($oldNip));
                }
                if ($baseName !== '') {
                    $q->orWhereRaw('LOWER(TRIM(nama)) = ?', [$baseName])
                        ->orWhereRaw('LOWER(TRIM(nama)) LIKE ?', [$baseName.',%']);
                }
            })
            ->update($updates);
    }
}
