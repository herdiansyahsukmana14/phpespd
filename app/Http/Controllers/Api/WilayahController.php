<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Wilayah;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WilayahController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Wilayah::query();

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where('nama_wilayah', 'like', "%{$search}%");
        }

        $wilayah = $query->orderBy('id', 'asc')->get();

        return response()->json([
            'status' => 'success',
            'data' => $wilayah,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'nama_wilayah' => ['required', 'string', 'max:50'],
        ]);

        $wilayah = Wilayah::create([
            'nama_wilayah' => trim($validated['nama_wilayah']),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Data wilayah berhasil disimpan.',
            'data' => $wilayah,
        ], 201);
    }

    public function show(string $id): JsonResponse
    {
        $wilayah = Wilayah::findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data' => $wilayah,
        ]);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $wilayah = Wilayah::findOrFail($id);

        $validated = $request->validate([
            'nama_wilayah' => ['required', 'string', 'max:50'],
        ]);

        $wilayah->update([
            'nama_wilayah' => trim($validated['nama_wilayah']),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Data wilayah berhasil diperbarui.',
            'data' => $wilayah,
        ]);
    }

    public function destroy(string $id): JsonResponse
    {
        $wilayah = Wilayah::findOrFail($id);
        $wilayah->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Data wilayah berhasil dihapus.',
        ]);
    }
}

