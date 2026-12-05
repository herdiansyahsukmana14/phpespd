<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sppd', function (Blueprint $table) {
            $table->string('id', 64)->primary();
            $table->string('no_up', 32)->default('UP 1')->index();
            $table->string('jenis_perjalanan', 64)->default('Dalam Daerah')->index();
            $table->string('kodring', 64)->nullable()->index();
            $table->string('no_spt')->nullable();
            $table->date('tgl_spt')->nullable();
            $table->string('no_spd')->nullable();
            $table->date('tgl_spd')->nullable();
            $table->string('nip', 64)->nullable()->index();
            $table->string('nama');
            $table->string('jabatan')->nullable();
            $table->string('golongan', 32)->nullable();
            $table->string('no_rekening', 64)->nullable();
            $table->string('bidang')->nullable();
            $table->string('unit_kerja')->nullable();
            $table->text('perihal')->nullable();
            $table->string('tujuan')->nullable();
            $table->string('kota_kabupaten')->nullable();
            $table->date('tgl_berangkat')->nullable()->index();
            $table->date('tgl_kembali')->nullable();
            $table->integer('lama_hari')->default(1);
            $table->decimal('biaya_transport', 15, 2)->default(0);
            $table->decimal('biaya_bbm', 15, 2)->default(0);
            $table->decimal('biaya_harian', 15, 2)->default(0);
            $table->decimal('biaya_akomodasi', 15, 2)->default(0);
            $table->decimal('total_biaya', 15, 2)->default(0);
            $table->string('status', 64)->default('Disetujui');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sppd');
    }
};

