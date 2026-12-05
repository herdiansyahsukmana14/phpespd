<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PaguConfig extends Model
{
    use HasFactory;

    protected $table = 'pagu_configs';

    protected $fillable = [
        'per_up',
        'per_tup',
        'per_triwulan',
        'per_trimester',
        'max_limit_pegawai_per_up',
        'max_limit_pegawai_per_tahun',
        'npd_config',
    ];

    protected function casts(): array
    {
        return [
            'per_up' => 'float',
            'per_tup' => 'float',
            'per_triwulan' => 'float',
            'per_trimester' => 'float',
            'max_limit_pegawai_per_up' => 'integer',
            'max_limit_pegawai_per_tahun' => 'integer',
            'npd_config' => 'array',
        ];
    }

    /**
     * Konfigurasi Default NPD, Pagu Murni (Rp 836.371.900) & Pagu Perubahan (Rp 883.371.900):
     * - Luar Daerah (5.1.02.04.001.00001): Murni Rp 686.371.900 | Perubahan Rp 783.371.900
     * - Dalam Daerah (5.1.02.04.001.00003): Murni Rp 150.000.000 | Perubahan Rp 100.000.000
     * - Jasa Jalan/Tol (5.1.02.02.01.0054): TW 1-4 = Rp 30.000.000 (Murni Rp 0 / Perubahan Rp 0 atau sesuai input)
     */
    public static function defaultNpd(): array
    {
        return [
            'pagu_murni_total' => 836371900,
            'pagu_perubahan_total' => 883371900,
            'tol' => [
                'murni' => 0,
                'perubahan' => 0,
                'tw' => [7500000, 7500000, 7500000, 7500000],
                'ak' => [5002500, 4529000, 7500000, 0],
                'tup' => 0,
            ],
            'luar' => [
                'murni' => 686371900,
                'perubahan' => 783371900,
                'tw' => [105000000, 260000000, 162000000, 159371900],
                'ak' => [64909500, 115552152, 271300951, 0],
                'tup' => 0,
            ],
            'dalam' => [
                'murni' => 150000000,
                'perubahan' => 100000000,
                'tw' => [25000000, 42000000, 42000000, 41000000],
                'ak' => [7000000, 6900000, 9200000, 0],
                'tup' => 0,
            ],
        ];
    }

    public static function current(): self
    {
        return static::firstOrCreate(
            ['id' => 1],
            [
                'per_up' => 100000000,
                'per_tup' => 100000000,
                'per_triwulan' => 210871900,
                'per_trimester' => 250000000,
                'max_limit_pegawai_per_up' => 106,
                'max_limit_pegawai_per_tahun' => 106,
                'npd_config' => self::defaultNpd(),
            ]
        );
    }

    public function toFrontendFormat(): array
    {
        $defaults = self::defaultNpd();
        $rawNpd = is_array($this->npd_config) ? $this->npd_config : [];
        $npd = array_replace_recursive($defaults, $rawNpd);

        // Sinkronisasi limit TUP per kodring dari tabel pagu_kodring jika tersedia
        $kodringMap = [
            '5.1.02.02.01.0054' => 'tol',
            '5.1.02.04.001.00001' => 'luar',
            '5.1.02.04.001.00003' => 'dalam',
        ];

        $kodringTups = PaguKodring::where('jenis', 'tup')->get();
        foreach ($kodringTups as $kt) {
            $kKey = $kodringMap[$kt->kodring] ?? $kt->kodring;
            if (isset($npd[$kKey])) {
                if ((float) $kt->limit_nominal > 0) {
                    $npd[$kKey]['tup'] = (float) $kt->limit_nominal;
                }
                if ((float) ($kt->tw1 + $kt->tw2 + $kt->tw3 + $kt->tw4) > 0) {
                    $npd[$kKey]['tw'] = [(float) $kt->tw1, (float) $kt->tw2, (float) $kt->tw3, (float) $kt->tw4];
                    $npd[$kKey]['ak'] = [(float) $kt->ak1, (float) $kt->ak2, (float) $kt->ak3, (float) $kt->ak4];
                }
            }
        }

        // Pastikan nilai murni & perubahan selalu berupa float yang valid
        $luarMurni = (float) ($npd['luar']['murni'] ?? 686371900);
        $luarPerubahan = (float) ($npd['luar']['perubahan'] ?? 783371900);
        $dalamMurni = (float) ($npd['dalam']['murni'] ?? 150000000);
        $dalamPerubahan = (float) ($npd['dalam']['perubahan'] ?? 100000000);
        $tolMurni = (float) ($npd['tol']['murni'] ?? 0);
        $tolPerubahan = (float) ($npd['tol']['perubahan'] ?? 0);

        $npd['luar']['murni'] = $luarMurni;
        $npd['luar']['perubahan'] = $luarPerubahan;
        $npd['dalam']['murni'] = $dalamMurni;
        $npd['dalam']['perubahan'] = $dalamPerubahan;
        $npd['tol']['murni'] = $tolMurni;
        $npd['tol']['perubahan'] = $tolPerubahan;

        $calcMurniTotal = $luarMurni + $dalamMurni + $tolMurni;
        $calcPerubahanTotal = $luarPerubahan + $dalamPerubahan + $tolPerubahan;

        $paguMurniTotal = (float) ($npd['pagu_murni_total'] ?? $calcMurniTotal) ?: $calcMurniTotal;
        $paguPerubahanTotal = (float) ($npd['pagu_perubahan_total'] ?? $calcPerubahanTotal) ?: $calcPerubahanTotal;

        $npd['pagu_murni_total'] = $paguMurniTotal;
        $npd['pagu_perubahan_total'] = $paguPerubahanTotal;

        return [
            'id' => $this->id,
            'perUp' => (float) $this->per_up,
            'perTup' => (float) $this->per_tup,
            'perTriwulan' => (float) $this->per_triwulan,
            'perTrimester' => (float) $this->per_trimester,
            'paguMurniTotal' => $paguMurniTotal,
            'paguPerubahanTotal' => $paguPerubahanTotal,
            'maxLimitPegawaiPerUp' => (int) $this->max_limit_pegawai_per_up,
            'maxLimitPegawaiPerTahun' => (int) $this->max_limit_pegawai_per_tahun,
            'npd' => $npd,
        ];
    }
}
