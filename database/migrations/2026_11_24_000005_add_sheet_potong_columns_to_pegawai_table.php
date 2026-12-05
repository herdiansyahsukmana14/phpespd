<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pegawai', function (Blueprint $table) {
            if (! Schema::hasColumn('pegawai', 'nama_tanpa_gelar')) {
                $table->string('nama_tanpa_gelar')->nullable()->after('nama');
            }
            if (! Schema::hasColumn('pegawai', 'status_pegawai')) {
                $table->string('status_pegawai', 64)->nullable()->after('nama_tanpa_gelar');
            }
            if (! Schema::hasColumn('pegawai', 'pangkat')) {
                $table->string('pangkat', 128)->nullable()->after('status_pegawai');
            }
            if (! Schema::hasColumn('pegawai', 'pangkat_golongan')) {
                $table->string('pangkat_golongan', 128)->nullable()->after('golongan');
            }
            if (! Schema::hasColumn('pegawai', 'tmt_pangkat')) {
                $table->string('tmt_pangkat', 32)->nullable()->after('pangkat_golongan');
            }
            if (! Schema::hasColumn('pegawai', 'eselon')) {
                $table->string('eselon', 64)->nullable()->after('tmt_pangkat');
            }
            if (! Schema::hasColumn('pegawai', 'tmt_jabatan')) {
                $table->string('tmt_jabatan', 32)->nullable()->after('jabatan');
            }
            if (! Schema::hasColumn('pegawai', 'sub_unit_kerja')) {
                $table->string('sub_unit_kerja')->nullable()->after('unit_kerja');
            }
            if (! Schema::hasColumn('pegawai', 'sub_sub_unit_kerja')) {
                $table->string('sub_sub_unit_kerja')->nullable()->after('sub_unit_kerja');
            }
            if (! Schema::hasColumn('pegawai', 'agama')) {
                $table->string('agama', 64)->nullable()->after('sub_sub_unit_kerja');
            }
            if (! Schema::hasColumn('pegawai', 'gelar_depan')) {
                $table->string('gelar_depan', 64)->nullable()->after('agama');
            }
            if (! Schema::hasColumn('pegawai', 'gelar_belakang')) {
                $table->string('gelar_belakang', 128)->nullable()->after('gelar_depan');
            }
            if (! Schema::hasColumn('pegawai', 'no_hp')) {
                $table->string('no_hp', 64)->nullable()->after('nik');
            }
            if (! Schema::hasColumn('pegawai', 'email')) {
                $table->string('email', 191)->nullable()->after('no_hp');
            }
            if (! Schema::hasColumn('pegawai', 'tmt_kgb')) {
                $table->string('tmt_kgb', 32)->nullable()->after('email');
            }
        });
    }

    public function down(): void
    {
        Schema::table('pegawai', function (Blueprint $table) {
            $cols = [
                'nama_tanpa_gelar',
                'status_pegawai',
                'pangkat',
                'pangkat_golongan',
                'tmt_pangkat',
                'eselon',
                'tmt_jabatan',
                'sub_unit_kerja',
                'sub_sub_unit_kerja',
                'agama',
                'gelar_depan',
                'gelar_belakang',
                'no_hp',
                'email',
                'tmt_kgb',
            ];
            foreach ($cols as $col) {
                if (Schema::hasColumn('pegawai', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
    }
};

