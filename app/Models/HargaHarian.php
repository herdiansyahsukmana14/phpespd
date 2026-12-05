<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class HargaHarian extends Model
{
    use HasFactory;

    protected $table = 'harga_harian';

    public $timestamps = false;

    protected $fillable = [
        'id_wilayah',
        'harga_luar1',
        'harga_luar2',
        'harga_dalam',
    ];

    protected $casts = [
        'id_wilayah' => 'integer',
        'harga_luar1' => 'integer',
        'harga_luar2' => 'integer',
        'harga_dalam' => 'integer',
    ];

    public function wilayah(): BelongsTo
    {
        return $this->belongsTo(Wilayah::class, 'id_wilayah', 'id');
    }
}

