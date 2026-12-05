<?php

use App\Http\Controllers\Api\HargaHarianController;
use App\Http\Controllers\Api\LegacyGatewayController;
use App\Http\Controllers\Api\PaguController;
use App\Http\Controllers\Api\PegawaiController;
use App\Http\Controllers\Api\ShsController;
use App\Http\Controllers\Api\SppdController;
use App\Http\Controllers\Api\WilayahController;
use Illuminate\Support\Facades\Route;

// RESTful API Resource Routes
Route::post('pegawai/import-potong', [PegawaiController::class, 'importSheetPotong'])->name('api.pegawai.import-potong');
Route::apiResource('pegawai', PegawaiController::class);
Route::apiResource('wilayah', WilayahController::class);
Route::apiResource('harga-harian', HargaHarianController::class);
Route::apiResource('sppd', SppdController::class);
Route::apiResource('pagu', PaguController::class);
Route::apiResource('pagu-kodring', PaguController::class);

// Endpoint khusus cek duplikat NIP & Nama Pegawai
Route::post('sppd/check-duplicate', [SppdController::class, 'checkDuplicate'])->name('api.sppd.check-duplicate');

// Endpoint perhitungan aturan Perwal SHS 2026 (Hal. 70-112)
Route::match(['get', 'post'], 'shs/hitung', [ShsController::class, 'hitung'])->name('api.shs.hitung');

// Endpoint kompatibilitas callBackend SPA (/api/gas & /api/init)
Route::match(['get', 'post'], 'gas', [LegacyGatewayController::class, 'handle'])->name('api.gas');
Route::get('init', [LegacyGatewayController::class, 'handle'])->defaults('action', 'init')->name('api.init');

