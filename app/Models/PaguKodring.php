<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PaguKodring extends Model
{
    use HasFactory;

    protected $table = 'pagu_kodring';

    protected $fillable = [
        'kodring',
        'uraian',
        'jenis',
        'tujuan_key',
        'limit_nominal',
        'tw1',
        'tw2',
        'tw3',
        'tw4',
        'ak1',
        'ak2',
        'ak3',
        'ak4',
    ];

    protected function casts(): array
    {
        return [
            'limit_nominal' => 'float',
            'tw1' => 'float',
            'tw2' => 'float',
            'tw3' => 'float',
            'tw4' => 'float',
            'ak1' => 'float',
            'ak2' => 'float',
            'ak3' => 'float',
            'ak4' => 'float',
        ];
    }

    /**
     * Standar Biaya Transportasi & BBM Perjalanan Dinas (Asal: Tangerang Selatan -> Tujuan, Satuan: PP)
     */
    public static function standarBiayaTransport(): array
    {
        return [
            // 1. Banten
            ['label' => 'Kabupaten Lebak', 'biaya' => 1110000, 'keywords' => ['kabupaten lebak', 'kab. lebak', 'kab lebak', 'lebak', 'rangkasbitung']],
            ['label' => 'Kabupaten Pandeglang', 'biaya' => 1082000, 'keywords' => ['kabupaten pandeglang', 'kab. pandeglang', 'kab pandeglang', 'pandeglang']],
            ['label' => 'Kabupaten Serang', 'biaya' => 694000, 'keywords' => ['kabupaten serang', 'kab. serang', 'kab serang']],
            ['label' => 'Kota Serang', 'biaya' => 694000, 'keywords' => ['kota serang', 'serang']],
            ['label' => 'Kabupaten Tangerang', 'biaya' => 500000, 'keywords' => ['kabupaten tangerang', 'kab. tangerang', 'kab tangerang', 'tigaraksa']],
            ['label' => 'Kota Cilegon', 'biaya' => 940000, 'keywords' => ['kota cilegon', 'cilegon', 'merak']],
            ['label' => 'Kota Tangerang', 'biaya' => 300000, 'keywords' => ['kota tangerang']],

            // 2. Jawa Barat
            ['label' => 'Kab/Kota Bekasi, Kab/Kota Bogor, Kota Depok', 'biaya' => 572000, 'keywords' => ['kabupaten bekasi', 'kab. bekasi', 'kab bekasi', 'kota bekasi', 'bekasi', 'cikarang', 'kabupaten bogor', 'kab. bogor', 'kab bogor', 'kota bogor', 'bogor', 'cibinong', 'kota depok', 'depok']],
            ['label' => 'Kab. Karawang, Kab. Purwakarta, Kab. Cianjur', 'biaya' => 700000, 'keywords' => ['kabupaten karawang', 'kab. karawang', 'kab karawang', 'karawang', 'kabupaten purwakarta', 'kab. purwakarta', 'kab purwakarta', 'purwakarta', 'kabupaten cianjur', 'kab. cianjur', 'kab cianjur', 'cianjur']],
            ['label' => 'Kab. Subang, Kab/Kota Bandung, Kota Cimahi, Kab. Bandung Barat, Kab/Kota Sukabumi', 'biaya' => 900000, 'keywords' => ['kabupaten subang', 'kab. subang', 'kab subang', 'subang', 'kabupaten bandung barat', 'kab. bandung barat', 'kab bandung barat', 'bandung barat', 'lembang', 'ngamprah', 'kabupaten bandung', 'kab. bandung', 'kab bandung', 'kota bandung', 'bandung', 'soreang', 'kota cimahi', 'cimahi', 'kabupaten sukabumi', 'kab. sukabumi', 'kab sukabumi', 'kota sukabumi', 'sukabumi', 'pelabuhanratu']],
            ['label' => 'Kab/Kota Tasikmalaya, Kab. Garut, Kab. Majalengka, Kab. Sumedang, Kab. Indramayu', 'biaya' => 1200000, 'keywords' => ['kabupaten tasikmalaya', 'kab. tasikmalaya', 'kab tasikmalaya', 'kota tasikmalaya', 'tasikmalaya', 'tasik', 'kabupaten garut', 'kab. garut', 'kab garut', 'garut', 'kabupaten majalengka', 'kab. majalengka', 'kab majalengka', 'majalengka', 'kabupaten sumedang', 'kab. sumedang', 'kab sumedang', 'sumedang', 'kabupaten indramayu', 'kab. indramayu', 'kab indramayu', 'indramayu']],
            ['label' => 'Kab/Kota Cirebon, Kab. Kuningan, Kab. Ciamis, Kota Banjar, Kota Pangandaran', 'biaya' => 1400000, 'keywords' => ['kabupaten cirebon', 'kab. cirebon', 'kab cirebon', 'kota cirebon', 'cirebon', 'sumber', 'kabupaten kuningan', 'kab. kuningan', 'kab kuningan', 'kuningan', 'kabupaten ciamis', 'kab. ciamis', 'kab ciamis', 'ciamis', 'kota banjar', 'banjar', 'kabupaten pangandaran', 'kab. pangandaran', 'kota pangandaran', 'pangandaran']],

            // 3 - 9. Provinsi Lainnya
            ['label' => 'DKI Jakarta', 'biaya' => 572000, 'keywords' => ['dki jakarta', 'jakarta pusat', 'jakarta selatan', 'jakarta barat', 'jakarta timur', 'jakarta utara', 'kepulauan seribu', 'jakarta', 'dki']],
            ['label' => 'Lampung', 'biaya' => 2500000, 'keywords' => ['bandar lampung', 'kota metro', 'lampung selatan', 'lampung tengah', 'lampung utara', 'lampung barat', 'lampung timur', 'lampung', 'tanggamus', 'pesawaran', 'pringsewu']],
            ['label' => 'DIY (Yogyakarta)', 'biaya' => 2500000, 'keywords' => ['daerah istimewa yogyakarta', 'di yogyakarta', 'd.i. yogyakarta', 'yogyakarta', 'jogjakarta', 'jogja', 'yogya', 'sleman', 'bantul', 'kulon progo', 'gunungkidul', 'gunung kidul', 'diy']],
            ['label' => 'Jawa Tengah', 'biaya' => 2000000, 'keywords' => ['jawa tengah', 'jateng', 'semarang', 'surakarta', 'solo', 'magelang', 'pekalongan', 'tegal', 'salatiga', 'banyumas', 'purwokerto', 'cilacap', 'kebumen', 'purworejo', 'wonosobo', 'temanggung', 'kendal', 'demak', 'grobogan', 'pati', 'kudus', 'jepara', 'rembang', 'blora', 'sragen', 'karanganyar', 'wonogiri', 'sukoharjo', 'klaten', 'boyolali', 'brebes', 'pemalang', 'batang', 'purbalingga', 'banjarnegara']],
            ['label' => 'Jawa Timur', 'biaya' => 3500000, 'keywords' => ['jawa timur', 'jatim', 'surabaya', 'malang', 'batu', 'sidoarjo', 'gresik', 'mojokerto', 'pasuruan', 'probolinggo', 'banyuwangi', 'jember', 'kediri', 'blitar', 'madiun', 'tulungagung', 'ponorogo', 'pacitan', 'trenggalek', 'nganjuk', 'jombang', 'bojonegoro', 'tuban', 'lamongan', 'lumajang', 'bondowoso', 'situbondo', 'ngawi', 'magetan', 'bangkalan', 'sampang', 'pamekasan', 'sumenep', 'madura']],
            ['label' => 'Sumatera Selatan', 'biaya' => 3000000, 'keywords' => ['sumatera selatan', 'sumsel', 'palembang', 'prabumulih', 'lubuklinggau', 'lubuk linggau', 'pagar alam', 'pagaralam', 'banyuasin', 'ogan ilir', 'ogan komering', 'muara enim', 'lahat', 'musi']],
            ['label' => 'Bali', 'biaya' => 5500000, 'keywords' => ['provinsi bali', 'pulau bali', 'denpasar', 'badung', 'gianyar', 'tabanan', 'buleleng', 'singaraja', 'klungkung', 'bangli', 'karangasem', 'jembrana', 'kuta', 'ubud', 'nusa dua', 'sanur', 'bali']],
        ];
    }

    public static function evaluateTransportBbm(float $transport, float $bbm, ?string $kotaKab, ?string $tempatTujuan = ''): array
    {
        $rawKota = strtolower(trim(preg_replace('/\s+/', ' ', (string) $kotaKab)));
        $rawTujuan = strtolower(trim(preg_replace('/\s+/', ' ', (string) $tempatTujuan)));
        $totalTransBbm = $transport + $bbm;

        if (($rawKota === 'tangerang selatan' || $rawKota === 'kota tangerang selatan' || $rawKota === 'tangsel') && $rawTujuan === '') {
            return [
                'hasStandard' => false,
                'isExceeded' => false,
                'totalTransBbm' => $totalTransBbm,
                'maxPagu' => 0,
                'selisih' => 0,
                'labelTujuan' => '',
            ];
        }

        $checkText = function (string $txt) {
            if ($txt === '') {
                return null;
            }
            $cleaned = trim(preg_replace('/kota\s+tangerang\s+selatan|tangerang\s+selatan|tangsel/i', '', $txt));
            if ($cleaned === '') {
                return null;
            }

            $bestMatch = null;
            $bestLen = 0;

            foreach (self::standarBiayaTransport() as $group) {
                foreach ($group['keywords'] as $kw) {
                    $escaped = preg_quote($kw, '/');
                    if (preg_match('/(^|[^a-z0-9])'.$escaped.'([^a-z0-9]|$)/i', $cleaned)) {
                        if (strlen($kw) > $bestLen) {
                            $bestLen = strlen($kw);
                            $bestMatch = [
                                'label' => $group['label'],
                                'biaya' => (float) $group['biaya'],
                            ];
                        }
                    }
                }
            }

            return $bestMatch;
        };

        $match = $checkText($rawKota) ?? $checkText($rawTujuan);

        if (! $match) {
            return [
                'hasStandard' => false,
                'isExceeded' => false,
                'totalTransBbm' => $totalTransBbm,
                'maxPagu' => 0,
                'selisih' => 0,
                'labelTujuan' => '',
            ];
        }

        $isExceeded = $totalTransBbm > $match['biaya'];

        return [
            'hasStandard' => true,
            'isExceeded' => $isExceeded,
            'totalTransBbm' => $totalTransBbm,
            'maxPagu' => $match['biaya'],
            'selisih' => max(0, $totalTransBbm - $match['biaya']),
            'labelTujuan' => $match['label'],
        ];
    }
}

