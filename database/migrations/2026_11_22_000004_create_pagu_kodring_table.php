<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pagu_kodring', function (Blueprint $table) {
            $table->id();
            $table->string('kodring', 64)->index();
            $table->string('uraian')->nullable();
            $table->enum('jenis', ['transport', 'bbm', 'tup', 'pagu_tahunan'])->default('tup');
            $table->string('tujuan_key', 128)->default('*');
            $table->decimal('limit_nominal', 15, 2)->default(0);
            $table->decimal('tw1', 15, 2)->default(0);
            $table->decimal('tw2', 15, 2)->default(0);
            $table->decimal('tw3', 15, 2)->default(0);
            $table->decimal('tw4', 15, 2)->default(0);
            $table->decimal('ak1', 15, 2)->default(0);
            $table->decimal('ak2', 15, 2)->default(0);
            $table->decimal('ak3', 15, 2)->default(0);
            $table->decimal('ak4', 15, 2)->default(0);
            $table->timestamps();

            $table->unique(['kodring', 'jenis', 'tujuan_key'], 'pagu_kodring_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pagu_kodring');
    }
};

