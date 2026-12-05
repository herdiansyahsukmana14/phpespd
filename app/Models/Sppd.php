<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Sppd extends Model
{
    use HasFactory;

    protected $table = 'sppd';
    protected $primaryKey = 'id';
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'no_up',
        'jenis_perjalanan',
        'kodring',
        'no_spt',
        'tgl_spt',
        'no_spd',
        'tgl_spd',
        'nip',
        'nama',
        'jabatan',
        'golongan',
        'no_rekening',
        'bidang',
        'unit_kerja',
        'perihal',
        'tujuan',
        'kota_kabupaten',
        'tgl_berangkat',
        'tgl_kembali',
        'lama_hari',
        'biaya_transport',
        'biaya_bbm',
        'biaya_harian',
        'biaya_akomodasi',
        'total_biaya',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'tgl_spt' => 'date:Y-m-d',
            'tgl_spd' => 'date:Y-m-d',
            'tgl_berangkat' => 'date:Y-m-d',
            'tgl_kembali' => 'date:Y-m-d',
            'lama_hari' => 'integer',
            'biaya_transport' => 'float',
            'biaya_bbm' => 'float',
            'biaya_harian' => 'float',
            'biaya_akomodasi' => 'float',
            'total_biaya' => 'float',
        ];
    }

    /**
     * Relasi: SPPD dimiliki oleh satu Pegawai (berdasarkan NIP).
     */
    public function pegawai(): BelongsTo
    {
        return $this->belongsTo(Pegawai::class, 'nip', 'nip');
    }

    /**
     * Pemetaan otomatis Jenis Perjalanan ke Kodring Kegiatan.
     */
    public static function resolveKodring(?string $jenis): string
    {
        return match ($jenis) {
            'Luar Daerah' => '5.1.02.04.001.00001',
            'E-Tol' => '5.1.02.02.01.0054',
            default => '5.1.02.04.001.00003',
        };
    }
}

