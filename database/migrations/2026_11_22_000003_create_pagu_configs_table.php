<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pagu_configs', function (Blueprint $table) {
            $table->id();
            $table->decimal('per_up', 15, 2)->default(100000000);
            $table->decimal('per_tup', 15, 2)->default(100000000);
            $table->decimal('per_triwulan', 15, 2)->default(210871900);
            $table->decimal('per_trimester', 15, 2)->default(250000000);
            $table->integer('max_limit_pegawai_per_up')->default(106);
            $table->integer('max_limit_pegawai_per_tahun')->default(106);
            $table->json('npd_config')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pagu_configs');
    }
};

