<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\HargaHarian;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class HargaHarianController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = HargaHarian::with('wilayah');

        if ($search = trim((string) $request->query('search', ''))) {
            $query->whereHas('wilayah', function ($q) use ($search) {
                $q->where('nama_wilayah', 'like', "%{$search}%");
            });
        }

        $items = $query->orderBy('id', 'asc')->get()->map(fn (HargaHarian $h) => $this->formatRecord($h));

        return response()->json([
            'status' => 'success',
            'data' => $items,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $raw = $this->normalizePayload($request);

        $validated = validator($raw, [
            'id_wilayah' => ['required', 'integer', 'exists:wilayah,id'],
            'harga_luar1' => ['required', 'numeric', 'min:0'],
            'harga_luar2' => ['required', 'numeric', 'min:0'],
            'harga_dalam' => ['required', 'numeric', 'min:0'],
        ])->validate();

        $record = HargaHarian::create([
            'id_wilayah' => (int) $validated['id_wilayah'],
            'harga_luar1' => (int) $validated['harga_luar1'],
            'harga_luar2' => (int) $validated['harga_luar2'],
            'harga_dalam' => (int) $validated['harga_dalam'],
        ]);

        $record->load('wilayah');

        return response()->json([
            'status' => 'success',
            'message' => 'Data Master Uang Harian berhasil disimpan.',
            'data' => $this->formatRecord($record),
        ], 201);
    }

    public function show(string $id): JsonResponse
    {
        $record = HargaHarian::with('wilayah')->findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data' => $this->formatRecord($record),
        ]);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $record = HargaHarian::findOrFail($id);
        $raw = $this->normalizePayload($request);

        $validated = validator($raw, [
            'id_wilayah' => ['required', 'integer', 'exists:wilayah,id'],
            'harga_luar1' => ['required', 'numeric', 'min:0'],
            'harga_luar2' => ['required', 'numeric', 'min:0'],
            'harga_dalam' => ['required', 'numeric', 'min:0'],
        ])->validate();

        $record->update([
            'id_wilayah' => (int) $validated['id_wilayah'],
            'harga_luar1' => (int) $validated['harga_luar1'],
            'harga_luar2' => (int) $validated['harga_luar2'],
            'harga_dalam' => (int) $validated['harga_dalam'],
        ]);

        $record->load('wilayah');

        return response()->json([
            'status' => 'success',
            'message' => 'Data Master Uang Harian berhasil diperbarui.',
            'data' => $this->formatRecord($record),
        ]);
    }

    public function destroy(string $id): JsonResponse
    {
        $record = HargaHarian::findOrFail($id);
        $record->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Data Master Uang Harian berhasil dihapus.',
        ]);
    }

    protected function normalizePayload(Request $request): array
    {
        return [
            'id_wilayah' => $request->input('id_wilayah'),
            'harga_luar1' => $request->input('harga_luar1', $request->input('harga1', 0)),
            'harga_luar2' => $request->input('harga_luar2', $request->input('harga2', 0)),
            'harga_dalam' => $request->input('harga_dalam', 0),
        ];
    }

    public function formatRecord(HargaHarian $h): array
    {
        return [
            'id' => $h->id,
            'id_wilayah' => (int) $h->id_wilayah,
            'nama_wilayah' => $h->wilayah?->nama_wilayah ?? '-',
            'harga_luar1' => (int) $h->harga_luar1,
            'harga1' => (int) $h->harga_luar1,
            'harga_luar2' => (int) $h->harga_luar2,
            'harga2' => (int) $h->harga_luar2,
            'harga_dalam' => (int) $h->harga_dalam,
        ];
    }
}

