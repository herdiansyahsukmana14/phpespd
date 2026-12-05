@extends('layouts.app')

@section('title', 'E-SPPD — Dinas Kesehatan Kota Tangerang Selatan')

@section('body_class', 'bg-slate-50/70 text-slate-800 min-h-screen md:h-screen md:overflow-hidden flex flex-col md:flex-row antialiased selection:bg-teal-600 selection:text-white')

@section('content')
    <!-- MOBILE TOP BAR (HP & Tablet) - Tema Khas Kota Tangerang Selatan -->
    <header
        class="md:hidden bg-white/95 backdrop-blur-md text-slate-800 shadow-xs sticky top-0 z-30 no-print flex items-center justify-between px-4 py-3 border-b border-sky-200/80">
        <div class="flex items-center space-x-3">
            <button type="button" onclick="toggleSidebar()"
                class="p-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 focus:outline-none focus:ring-2 focus:ring-sky-500 active:scale-95 transition"
                aria-label="Buka Menu">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16">
                    </path>
                </svg>
            </button>
            <div class="flex items-center space-x-2.5">
                <img src="{{ asset('assets/images/brand/logo_tangsel.jpg') }}" alt="Logo Kota Tangerang Selatan"
                    class="w-9 h-9 rounded-xl shadow-2xs object-contain bg-white p-0.5 border border-sky-200 flex-shrink-0">
                <div>
                    <h1 class="font-extrabold text-xs sm:text-sm leading-tight text-slate-900">E-SPPD Dinkes</h1>
                    <p class="text-[10px] text-sky-700 font-bold leading-tight">Kota Tangerang Selatan</p>
                </div>
            </div>
        </div>
        <div class="flex items-center space-x-1.5">
            <button onclick="switchTab('dashboard')" title="Buka Menu Dashboard"
                class="p-1.5 rounded-xl text-slate-600 hover:text-sky-700 hover:bg-sky-50 transition active:scale-95 text-xs font-semibold flex items-center">
                <span>📊</span>
            </button>
            <button onclick="openSppdModal()"
                class="px-3 py-1.5 rounded-xl text-xs font-bold tangsel-btn-primary flex items-center gap-1 active:scale-95 transition">
                <span>➕</span> SPPD
            </button>
            <button onclick="loadInitialData()" title="Refresh Data"
                class="p-1.5 rounded-xl text-slate-600 hover:text-sky-700 hover:bg-sky-50 transition active:scale-95">
                🔄
            </button>
            <button onclick="logoutUser()" id="mobileHeaderAvatarBtn" title="Keluar / Logout Akun"
                class="p-0.5 rounded-full border border-sky-400/50 overflow-hidden active:scale-95 transition">
                <img id="mobileHeaderAvatar" src="{{ asset('assets/images/brand/logo_tangsel.jpg') }}" alt="Logo Tangsel"
                    class="w-7 h-7 rounded-full object-contain bg-white">
            </button>
        </div>
    </header>

    <!-- MOBILE SIDEBAR BACKDROP OVERLAY -->
    <div id="sidebarBackdrop" onclick="toggleSidebar()"
        class="fixed inset-0 bg-slate-900/40 z-40 backdrop-blur-xs transition-opacity duration-300 hidden md:hidden no-print">
    </div>

    <!-- SIDEBAR MENU KIRI (TEMA IDENTITAS KOTA TANGERANG SELATAN) -->
    <aside id="sidebarMenu"
        class="fixed inset-y-0 left-0 z-50 w-72 bg-white text-slate-700 shadow-xl md:shadow-xs flex flex-col justify-between transition-all duration-300 ease-in-out -translate-x-full md:translate-x-0 md:static md:inset-auto md:h-full md:z-30 no-print flex-shrink-0 border-r border-slate-200/90">

        <!-- Pita Aksentuasi Warna Logo Tangsel -->
        <div>
            <div class="tangsel-ribbon-bar w-full"></div>

            <!-- Sidebar Header Branding dengan Logo Resmi Kota Tangerang Selatan -->
            <div class="p-5 border-b border-sky-100/90 bg-gradient-to-br from-sky-50/80 via-white to-emerald-50/50">
                <div class="flex items-center justify-between">
                    <div class="flex items-center space-x-3.5 min-w-0">
                        <div class="w-12 h-12 rounded-2xl bg-white border-2 border-sky-200/90 p-1 shadow-sm flex items-center justify-center flex-shrink-0">
                            <img src="{{ asset('assets/images/brand/logo_tangsel.jpg') }}" alt="Logo Kota Tangerang Selatan"
                                class="w-full h-full object-contain">
                        </div>
                        <div class="min-w-0">
                            <span class="inline-block px-2 py-0.5 rounded-md text-[9px] font-extrabold uppercase tracking-wider bg-sky-100 text-sky-800 border border-sky-200/80 mb-0.5">Pemkot Tangsel</span>
                            <h2 class="font-extrabold text-base text-slate-900 tracking-tight leading-tight truncate">
                                E-SPPD Dinkes</h2>
                            <p class="text-xs text-sky-700 font-bold leading-tight truncate">Dinas Kesehatan</p>
                        </div>
                    </div>
                    <!-- Tombol Toggle Sembunyikan / Tampilkan Sidebar -->
                    <button type="button" onclick="toggleSidebar()"
                        class="p-2 rounded-xl text-slate-400 hover:text-sky-700 hover:bg-sky-50 transition focus:outline-none"
                        title="Sembunyikan / Tampilkan Menu">
                        <svg class="w-5 h-5 hidden md:block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M11 19l-7-7 7-7m8 14l-7-7 7-7"></path>
                        </svg>
                        <svg class="w-5 h-5 md:hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12">
                            </path>
                        </svg>
                    </button>
                </div>
            </div>
        </div>

        <!-- Scrollable Navigation Items -->
        <div class="flex-1 overflow-y-auto px-4 py-5 space-y-6">

            <!-- TOMBOL AKSI UTAMA -->
            <div class="space-y-2.5">
                <button onclick="openSppdModal(); closeMobileSidebar();"
                    class="w-full py-3 px-3.5 rounded-2xl text-xs sm:text-sm font-extrabold tangsel-btn-primary flex items-center justify-center gap-2 transition transform active:scale-95">
                    <span class="text-base">➕</span>
                    <span>Buat SPPD Baru</span>
                </button>
                <button onclick="openSppdModal('E-Tol'); closeMobileSidebar();"
                    class="w-full py-2.5 px-3.5 rounded-2xl text-xs font-extrabold tangsel-btn-gold flex items-center justify-center gap-2 transition transform active:scale-95">
                    <span>🛣️</span>
                    <span>+ Input E-Tol Baru</span>
                </button>
            </div>

            <!-- NAVIGASI MENU -->
            <div>
                <p class="px-3 mb-2 text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Menu Utama</p>
                <nav class="space-y-2">
                    <button onclick="switchTab('dashboard'); closeMobileSidebar();" id="tabBtnDashboard"
                        class="w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-semibold bg-teal-600 text-white shadow-xs transition">
                        <span class="flex items-center gap-3">
                            <span class="text-base">📊</span>
                            <span>Dashboard</span>
                        </span>
                    </button>

                    <button onclick="switchTab('sppd'); closeMobileSidebar();" id="tabBtnSppd"
                        class="w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-medium text-slate-600 hover:text-sky-900 hover:bg-sky-50/80 transition">
                        <span class="flex items-center gap-3">
                            <span class="text-base">📋</span>
                            <span>Rekap SPPD &amp; E-Tol</span>
                        </span>
                        <span id="countSppdTab"
                            class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-50 text-sky-800 border border-sky-200">0</span>
                    </button>

                    <!-- MENU INDUK: MASTER DATA (SUB MENU: PEGAWAI, WILAYAH, UANG HARIAN) -->
                    <div class="space-y-1.5">
                        <button type="button" onclick="toggleMasterDataSubmenu()" id="tabBtnMasterData"
                            class="w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-medium text-slate-600 hover:text-sky-900 hover:bg-sky-50/80 transition">
                            <span class="flex items-center gap-3">
                                <span class="text-base">🗂️</span>
                                <span>Master Data</span>
                            </span>
                            <span id="chevronMasterData" class="text-xs transition-transform duration-200">▾</span>
                        </button>

                        <div id="submenuMasterData" class="pl-4 space-y-1.5 border-l-2 border-sky-200 ml-4 hidden">
                            <button onclick="switchTab('pegawai'); closeMobileSidebar();" id="tabBtnPegawai"
                                class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-600 hover:text-sky-900 hover:bg-sky-50/80 transition">
                                <span class="flex items-center gap-2.5">
                                    <span class="text-sm">👥</span>
                                    <span>Master Pegawai</span>
                                </span>
                                <span id="countPegawaiTab"
                                    class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-50 text-sky-800 border border-sky-200">0</span>
                            </button>

                            <button onclick="switchTab('wilayah'); closeMobileSidebar();" id="tabBtnWilayah"
                                class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-600 hover:text-sky-900 hover:bg-sky-50/80 transition">
                                <span class="flex items-center gap-2.5">
                                    <span class="text-sm">🗺️</span>
                                    <span>Master Wilayah</span>
                                </span>
                                <span id="countWilayahTab"
                                    class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-50 text-sky-800 border border-sky-200">0</span>
                            </button>

                            <button onclick="switchTab('uang_harian'); closeMobileSidebar();" id="tabBtnUangHarian"
                                class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-600 hover:text-sky-900 hover:bg-sky-50/80 transition">
                                <span class="flex items-center gap-2.5">
                                    <span class="text-sm">💵</span>
                                    <span>Master Uang Harian</span>
                                </span>
                                <span id="countUangHarianTab"
                                    class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-50 text-sky-800 border border-sky-200">0</span>
                            </button>

                            <button onclick="openPaguModal(); closeMobileSidebar();" id="tabBtnAturPagu"
                                class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-600 hover:text-sky-900 hover:bg-sky-50/80 transition">
                                <span class="flex items-center gap-2.5">
                                    <span class="text-sm">📊</span>
                                    <span>Atur Pagu, TW &amp; Limit</span>
                                </span>
                            </button>
                        </div>
                    </div>

                    <button onclick="switchTab('alat_cetak'); closeMobileSidebar();" id="tabBtnAlatCetak"
                        class="w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-medium text-slate-600 hover:text-sky-900 hover:bg-sky-50/80 transition">
                        <span class="flex items-center gap-3">
                            <span class="text-base">🖨️</span>
                            <span>Alat Cetak</span>
                        </span>
                    </button>
                </nav>
            </div>

        </div>

        <!-- Sidebar Footer Motto Kota Tangerang Selatan -->
        <div class="p-4 border-t border-sky-100 bg-gradient-to-r from-sky-50/70 via-white to-amber-50/40 text-[11px] text-slate-500 flex flex-col gap-1">
            <div class="flex items-center justify-between text-slate-800 font-bold">
                <span class="flex items-center gap-1.5">
                    <span class="w-2 h-2 rounded-full bg-sky-500"></span>
                    <span>Dinkes Tangsel</span>
                </span>
                <span class="text-[10px] px-2 py-0.5 rounded-md bg-gradient-to-r from-sky-600 to-teal-600 text-white font-extrabold shadow-2xs">TA 2026</span>
            </div>
            <p class="text-[10px] font-bold tracking-wide text-rose-600/90 uppercase">Cerdas • Modern • Religius</p>
        </div>
    </aside>

    <!-- AREA KONTEN UTAMA (KANAN) -->
    <main class="flex-1 min-w-0 flex flex-col min-h-screen md:h-screen md:overflow-y-auto no-print">

        <!-- DESKTOP TOP HEADER -->
        <header
            class="hidden md:flex items-center justify-between px-7 py-4 bg-white/90 backdrop-blur-md border-b border-sky-100 sticky top-0 z-20 shadow-2xs">
            <div class="flex items-center space-x-4">
                <button type="button" onclick="toggleSidebar()"
                    class="p-2.5 rounded-xl bg-white hover:bg-sky-50 hover:text-sky-700 text-slate-700 border border-slate-200/90 shadow-2xs transition flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                    title="Sembunyikan / Buka Menu Sidebar">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M4 6h16M4 12h16M4 18h16"></path>
                    </svg>
                    <span id="btnSidebarLabel" class="text-xs font-bold hidden lg:inline">Menu</span>
                </button>
                <div>
                    <h1 id="currentViewTitle" class="text-xl font-extrabold text-slate-900 leading-tight tracking-tight">Dashboard</h1>
                    <p id="currentViewDesc" class="text-xs text-slate-500 mt-0.5">Ringkasan Kontrol Pagu Anggaran &amp; Realisasi SPPD / E-Tol</p>
                </div>
            </div>
            <div id="desktopSppdActions" class="flex items-center space-x-2.5">
                <button onclick="openSppdModal('E-Tol')"
                    class="px-3.5 py-2 rounded-xl text-xs font-extrabold tangsel-btn-gold transition">
                    🛣️ + Input E-Tol
                </button>
                <button onclick="openSppdModal()"
                    class="px-4 py-2 rounded-xl text-xs font-extrabold tangsel-btn-primary transition">
                    + Buat SPPD Baru
                </button>

                <!-- User Logout Desktop Button -->
                <div id="desktopHeaderUser" class="pl-3 border-l border-slate-200 flex items-center">
                    <button type="button" onclick="logoutUser()" title="Keluar / Logout Akun"
                        class="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1">
                            </path>
                        </svg>
                    </button>
                </div>
            </div>
        </header>

        <!-- CONTAINER ISI HALAMAN (LEBIH LEGA & TIDAK BERDESAKAN) -->
        <div class="p-4 sm:p-6 lg:p-8 pb-20 max-w-7xl w-full mx-auto space-y-6">

            <div id="containerSppdStats" class="space-y-6">

                <!-- BANNER IDENTITAS DINAS KESEHATAN KOTA TANGERANG SELATAN -->
                <div class="tangsel-hero-gradient rounded-3xl p-5 sm:p-6 text-white shadow-lg relative overflow-hidden border border-sky-400/30">
                    <!-- Ornamen Latar Lembut -->
                    <div class="pointer-events-none absolute -right-10 -top-12 w-56 h-56 rounded-full bg-white/10 blur-2xl"></div>
                    <div class="pointer-events-none absolute right-24 -bottom-16 w-48 h-48 rounded-full bg-amber-300/20 blur-2xl"></div>

                    <div class="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                        <!-- Kiri: Logo Resmi & Identitas Kota Tangerang Selatan -->
                        <div class="flex items-center gap-4">
                            <div class="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl bg-white p-1.5 shadow-md flex items-center justify-center flex-shrink-0 ring-4 ring-white/20">
                                <img src="{{ asset('assets/images/brand/logo_tangsel.jpg') }}" alt="Lambang Kota Tangerang Selatan"
                                    class="w-full h-full object-contain">
                            </div>
                            <div>
                                <div class="flex flex-wrap items-center gap-2 mb-1">
                                    <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-amber-400 text-slate-950 shadow-2xs">
                                        Pemerintah Kota Tangerang Selatan
                                    </span>
                                    <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/15 text-sky-50 border border-white/25">
                                        Cerdas • Modern • Religius
                                    </span>
                                </div>
                                <h2 class="text-lg sm:text-2xl font-extrabold tracking-tight leading-snug">
                                    Dinas Kesehatan Kota Tangerang Selatan
                                </h2>
                                <p id="lblDashboardFilterInfo" class="text-xs sm:text-sm text-sky-100/95 font-medium mt-0.5">
                                    Sistem Informasi &amp; Rekapitulasi Perjalanan Dinas (E-SPPD) Tahun Anggaran 2026
                                </p>
                            </div>
                        </div>

                        <!-- Kanan: Filter Cepat Pencairan & Jenis Perjalanan (Langsung menyatu & rapi) -->
                        <div class="bg-white/15 backdrop-blur-md p-3.5 rounded-2xl border border-white/25 flex flex-wrap items-center gap-2.5 self-start lg:self-center">
                            <div class="flex items-center gap-1.5">
                                <label for="dashFilterUp" class="text-xs font-extrabold text-sky-50">Pencairan:</label>
                                <select id="dashFilterUp" onchange="onDashboardFilterChange()"
                                    class="px-3 py-1.5 rounded-xl border border-white/40 text-xs font-extrabold bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-300 cursor-pointer shadow-2xs">
                                    <option value="ALL">Semua Pencairan (UP &amp; TUP)</option>
                                    @for ($i = 1; $i <= 20; $i++)
                                        <option value="UP {{ $i }}">UP {{ $i }} (Tahap {{ $i }})</option>
                                    @endfor
                                    <option value="TUP">TUP (Tambahan UP)</option>
                                </select>
                            </div>

                            <div class="flex items-center gap-1.5">
                                <label for="dashFilterJenis" class="text-xs font-extrabold text-sky-50">Jenis:</label>
                                <select id="dashFilterJenis" onchange="onDashboardFilterChange()"
                                    class="px-3 py-1.5 rounded-xl border border-white/40 text-xs font-extrabold bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-300 cursor-pointer shadow-2xs">
                                    <option value="ALL">Semua Jenis (Total)</option>
                                    <option value="Dalam Daerah">Dalam Daerah</option>
                                    <option value="Luar Daerah">Luar Daerah / Biasa</option>
                                    <option value="E-Tol">Belanja E-Tol</option>
                                </select>
                            </div>

                            <button type="button" onclick="resetDashboardFilter()"
                                class="px-3 py-1.5 rounded-xl text-xs font-extrabold bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-2xs transition cursor-pointer">
                                🔄 Reset
                            </button>
                        </div>
                    </div>
                </div>

                <!-- PENGINGAT & MONITORING PAGU ANGGARAN (PAGU MURNI vs PAGU PERUBAHAN & REALISASI) -->
                <div id="cardPaguContainer"
                    class="mb-5 bg-white rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-xs transition-shadow p-4 sm:p-5 space-y-4">
                    <div id="headerPaguCard"
                        class="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
                        <!-- SISI KIRI: ICON, JUDUL, KODRING & STATUS -->
                        <div class="flex flex-col sm:flex-row sm:items-center gap-2.5 lg:gap-3 w-full lg:w-auto">
                            <div class="flex items-center justify-between w-full sm:w-auto gap-2">
                                <div class="flex items-center gap-2.5 min-w-0">
                                    <div
                                        class="w-8 h-8 rounded-xl bg-teal-50 border border-teal-200/80 flex items-center justify-center text-teal-700 font-bold text-sm shadow-2xs flex-shrink-0">
                                        📊
                                    </div>
                                    <div class="min-w-0">
                                        <div class="flex items-center gap-1.5 flex-wrap">
                                            <span
                                                class="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-slate-800 leading-tight">Pengingat
                                                Kontrol Pagu Anggaran (Murni &amp; Perubahan)</span>
                                            <span
                                                class="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-slate-100 text-slate-600 border border-slate-200">1.02.01.2.06.0009</span>
                                        </div>
                                    </div>
                                </div>

                                <!-- Tombol Toggle KHUSUS HP -->
                                <button type="button" onclick="toggleMobileDashboard()" id="btnToggleMobileDashboard"
                                    class="md:hidden flex-shrink-0 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 transition flex items-center gap-1 shadow-2xs active:scale-95"
                                    title="Sembunyikan / Tampilkan Ringkasan di HP">
                                    <span id="txtToggleMobileDashboard">Tutup</span>
                                    <svg id="iconToggleMobileDashboard"
                                        class="w-3.5 h-3.5 transition-transform duration-200" fill="none"
                                        stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                            d="M5 15l7-7 7 7"></path>
                                    </svg>
                                </button>
                            </div>

                            <!-- Badge Status Global Pagu -->
                            <div class="flex items-center w-full sm:w-auto justify-center sm:justify-start">
                                <span id="badgeStatusGlobalPagu"
                                    class="w-full sm:w-auto text-center justify-center sm:justify-start px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 shadow-2xs flex items-center gap-1">
                                    ✅ Seluruh Pagu Anggaran Aman
                                </span>
                            </div>
                        </div>

                        <!-- SISI KANAN: FILTER PERIODE PANTAU & TOMBOL ATUR PAGU -->
                        <div
                            class="flex flex-col sm:flex-row sm:items-center gap-2 lg:gap-2.5 text-xs w-full lg:w-auto">
                            <button type="button" onclick="openPaguModal()"
                                class="px-3 py-1.5 rounded-xl text-xs font-extrabold bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 transition flex items-center justify-center gap-1 shadow-2xs">
                                <span>⚙️</span>
                                <span>Atur Pagu Murni &amp; Perubahan</span>
                            </button>
                            <div class="flex items-center gap-1.5 text-slate-500 font-semibold text-xs flex-shrink-0">
                                <svg class="w-3.5 h-3.5 text-teal-600" fill="none" stroke="currentColor"
                                    viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                        d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z">
                                    </path>
                                </svg>
                                <span>Filter Periode Pantau:</span>
                            </div>

                            <div class="grid grid-cols-2 gap-2 w-full sm:w-auto sm:flex sm:items-center">
                                <div class="relative w-full sm:w-auto">
                                    <select id="selectPantauTriwulan" onchange="renderPaguAlerts()"
                                        class="w-full sm:w-auto appearance-none bg-slate-50 hover:bg-white border border-slate-200 hover:border-teal-500 text-slate-700 text-xs font-semibold py-1.5 pl-3 pr-7 rounded-xl shadow-2xs focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition cursor-pointer">
                                        <option value="TW1">Triwulan I (Jan–Mar)</option>
                                        <option value="TW2">Triwulan II (Apr–Jun)</option>
                                        <option value="TW3">Triwulan III (Jul–Sep)</option>
                                        <option value="TW4" selected>Triwulan IV (Okt–Des)</option>
                                    </select>
                                    <div
                                        class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400">
                                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                                d="M19 9l-7 7-7-7"></path>
                                        </svg>
                                    </div>
                                </div>

                                <div class="relative w-full sm:w-auto">
                                    <select id="selectPantauTrimester" onchange="renderPaguAlerts()"
                                        class="w-full sm:w-auto appearance-none bg-slate-50 hover:bg-white border border-slate-200 hover:border-teal-500 text-slate-700 text-xs font-semibold py-1.5 pl-3 pr-7 rounded-xl shadow-2xs focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition cursor-pointer">
                                        <option value="TM1">Trimester I (Jan–Apr)</option>
                                        <option value="TM2">Trimester II (Mei–Agu)</option>
                                        <option value="TM3" selected>Trimester III (Sep–Des)</option>
                                    </select>
                                    <div
                                        class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400">
                                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                                d="M19 9l-7 7-7-7"></path>
                                        </svg>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- GRID 8 KARTU KONTROL PAGU ANGGARAN (DILENGKAPI DETAIL MURNI, PERUBAHAN & SELISIH REALISASI) -->
                    <div id="gridPaguCards"
                        class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 2xl:grid-cols-8 gap-3">
                        <div id="boxPaguTotal"
                            class="p-3 rounded-2xl bg-white border border-slate-200 hover:border-teal-400 hover:shadow-xs transition-all duration-200 flex flex-col justify-between">
                            <div>
                                <div class="flex items-center justify-between">
                                    <span
                                        class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Pagu
                                        Total</span>
                                    <span class="w-2 h-2 rounded-full bg-teal-500"></span>
                                </div>
                                <p id="txtPaguTotal" class="text-xs font-bold text-slate-800 mt-1">Pagu: Rp 883.371.900</p>
                                <div id="subInfoPaguTotal" class="text-[10px] text-slate-500 mt-1 space-y-0.5 leading-tight"></div>
                            </div>
                            <p id="txtSisaPaguTotal"
                                class="text-[11px] font-bold text-emerald-700 mt-2 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200/60 whitespace-nowrap">
                                Sisa: Rp 883.371.900</p>
                        </div>

                        <div id="boxPaguDalam"
                            class="p-3 rounded-2xl bg-white border border-slate-200 hover:border-teal-400 hover:shadow-xs transition-all duration-200 flex flex-col justify-between">
                            <div>
                                <div class="flex items-center justify-between">
                                    <span
                                        class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Dalam
                                        Daerah (.0003)</span>
                                    <span class="w-2 h-2 rounded-full bg-blue-500"></span>
                                </div>
                                <p id="txtPaguDalam" class="text-xs font-bold text-slate-800 mt-1">Pagu: Rp 100.000.000</p>
                                <div id="subInfoPaguDalam" class="text-[10px] text-slate-500 mt-1 space-y-0.5 leading-tight"></div>
                            </div>
                            <p id="txtSisaPaguDalam"
                                class="text-[11px] font-bold text-emerald-700 mt-2 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200/60 whitespace-nowrap">
                                Sisa: Rp 100.000.000</p>
                        </div>

                        <div id="boxPaguLuar"
                            class="p-3 rounded-2xl bg-white border border-slate-200 hover:border-teal-400 hover:shadow-xs transition-all duration-200 flex flex-col justify-between">
                            <div>
                                <div class="flex items-center justify-between">
                                    <span
                                        class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Luar
                                        Daerah (.0001)</span>
                                    <span class="w-2 h-2 rounded-full bg-purple-500"></span>
                                </div>
                                <p id="txtPaguLuar" class="text-xs font-bold text-slate-800 mt-1">Pagu: Rp 783.371.900</p>
                                <div id="subInfoPaguLuar" class="text-[10px] text-slate-500 mt-1 space-y-0.5 leading-tight"></div>
                            </div>
                            <p id="txtSisaPaguLuar"
                                class="text-[11px] font-bold text-emerald-700 mt-2 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200/60 whitespace-nowrap">
                                Sisa: Rp 783.371.900</p>
                        </div>

                        <div id="boxPaguEtol"
                            class="p-3 rounded-2xl bg-white border border-slate-200 hover:border-teal-400 hover:shadow-xs transition-all duration-200 flex flex-col justify-between">
                            <div>
                                <div class="flex items-center justify-between">
                                    <span
                                        class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Jasa
                                        Jalan/Tol (.0054)</span>
                                    <span class="w-2 h-2 rounded-full bg-amber-500"></span>
                                </div>
                                <p id="txtPaguEtol" class="text-xs font-bold text-slate-800 mt-1">Pagu: Rp 30.000.000</p>
                                <div id="subInfoPaguEtol" class="text-[10px] text-slate-500 mt-1 space-y-0.5 leading-tight"></div>
                            </div>
                            <p id="txtSisaPaguEtol"
                                class="text-[11px] font-bold text-emerald-700 mt-2 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200/60 whitespace-nowrap">
                                Sisa: Rp 30.000.000</p>
                        </div>

                        <div id="boxPaguUp"
                            class="p-3 rounded-2xl bg-white border border-slate-200 hover:border-teal-400 hover:shadow-xs transition-all duration-200 flex flex-col justify-between">
                            <div>
                                <div class="flex items-center justify-between">
                                    <span
                                        class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Pagu
                                        <span id="lblUpAktif">UP 1</span></span>
                                    <span class="w-2 h-2 rounded-full bg-teal-600"></span>
                                </div>
                                <p id="txtPaguUp" class="text-xs font-bold text-slate-800 mt-1">Pagu: Rp 100.000.000</p>
                                <div id="subInfoPaguUp" class="text-[10px] text-slate-500 mt-1 space-y-0.5 leading-tight"></div>
                            </div>
                            <p id="txtSisaPaguUp"
                                class="text-[11px] font-bold text-emerald-700 mt-2 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200/60 whitespace-nowrap">
                                Sisa: Rp 96.920.000</p>
                        </div>

                        <div id="boxPaguTup"
                            class="p-3 rounded-2xl bg-white border border-slate-200 hover:border-teal-400 hover:shadow-xs transition-all duration-200 flex flex-col justify-between">
                            <div>
                                <div class="flex items-center justify-between">
                                    <span
                                        class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Pagu
                                        TUP</span>
                                    <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
                                </div>
                                <p id="txtPaguTup" class="text-xs font-bold text-slate-800 mt-1">Pagu: Rp 100.000.000</p>
                                <div id="subInfoPaguTup" class="text-[10px] text-slate-500 mt-1 space-y-0.5 leading-tight"></div>
                            </div>
                            <p id="txtSisaPaguTup"
                                class="text-[11px] font-bold text-emerald-700 mt-2 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200/60 whitespace-nowrap">
                                Sisa: Rp 100.000.000</p>
                        </div>

                        <div id="boxPaguTriwulan"
                            class="p-3 rounded-2xl bg-white border border-slate-200 hover:border-teal-400 hover:shadow-xs transition-all duration-200 flex flex-col justify-between">
                            <div>
                                <div class="flex items-center justify-between">
                                    <span
                                        class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Pagu
                                        <span id="lblTriwulan">TW4</span></span>
                                    <span class="w-2 h-2 rounded-full bg-sky-500"></span>
                                </div>
                                <p id="txtPaguTriwulan" class="text-xs font-bold text-slate-800 mt-1">Pagu: Rp 210.871.900</p>
                                <div id="subInfoPaguTriwulan" class="text-[10px] text-slate-500 mt-1 space-y-0.5 leading-tight"></div>
                            </div>
                            <p id="txtSisaPaguTriwulan"
                                class="text-[11px] font-bold text-emerald-700 mt-2 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200/60 whitespace-nowrap">
                                Sisa: Rp 207.791.900</p>
                        </div>

                        <div id="boxPaguTrimester"
                            class="p-3 rounded-2xl bg-white border border-slate-200 hover:border-teal-400 hover:shadow-xs transition-all duration-200 flex flex-col justify-between">
                            <div>
                                <div class="flex items-center justify-between">
                                    <span
                                        class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Pagu
                                        <span id="lblTrimester">TM3</span></span>
                                    <span class="w-2 h-2 rounded-full bg-indigo-500"></span>
                                </div>
                                <p id="txtPaguTrimester" class="text-xs font-bold text-slate-800 mt-1">Pagu: Rp 250.000.000</p>
                                <div id="subInfoPaguTrimester" class="text-[10px] text-slate-500 mt-1 space-y-0.5 leading-tight"></div>
                            </div>
                            <p id="txtSisaPaguTrimester"
                                class="text-[11px] font-bold text-emerald-700 mt-2 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200/60 whitespace-nowrap">
                                Sisa: Rp 246.920.000</p>
                        </div>
                    </div>

                    <!-- TABEL & KARTU REALISASI SERTA SELISIH PAGU MURNI vs PAGU PERUBAHAN & TOTAL -->
                    <div id="wrapPerbandinganPaguMurniPerubahan" class="pt-3 border-t border-slate-100">
                        <!-- Diisi dinamis oleh JS renderPaguAlerts() -->
                    </div>
                </div>

                <!-- 5 KARTU UTAMA RINGKASAN REALISASI (DESAIN LEGA & KHAS TANGSEL - INTERAKTIF KLIK FILTER) -->
                <div id="gridStatsCards" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                    <div id="cardStatTotal" onclick="pilihJenisKartuDashboard('ALL')" title="Klik untuk menampilkan Semua Jenis Perjalanan atau membuka Rekap SPPD"
                        class="bg-white p-5 rounded-2xl border border-slate-200/90 border-t-4 border-t-sky-600 shadow-2xs flex flex-col justify-between cursor-pointer hover:shadow-md hover:-translate-y-0.5 hover:border-sky-400 active:scale-[0.99] transition-all select-none">
                        <div>
                            <div class="flex items-center justify-between">
                                <p class="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">Total Transaksi</p>
                                <span class="w-7 h-7 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center text-xs">📑</span>
                            </div>
                            <div class="flex items-baseline space-x-1.5 mt-2">
                                <p id="statTotalSppd" class="text-2xl sm:text-3xl font-extrabold text-slate-900">0</p>
                                <span class="text-xs font-bold text-slate-500">Dokumen</span>
                            </div>
                        </div>
                        <p id="statSubTotalSppd"
                            class="text-[11px] font-medium text-slate-500 mt-3 pt-2.5 border-t border-slate-100">0
                            Dalam • 0 Luar • 0 E-Tol</p>
                    </div>

                    <div id="cardStatDalam" onclick="pilihJenisKartuDashboard('Dalam Daerah')" title="Klik untuk memfilter atau melihat data Dalam Daerah"
                        class="bg-white p-5 rounded-2xl border border-blue-200/80 border-t-4 border-t-blue-600 shadow-2xs flex flex-col justify-between cursor-pointer hover:shadow-md hover:-translate-y-0.5 hover:border-blue-400 active:scale-[0.99] transition-all select-none">
                        <div>
                            <div class="flex items-center justify-between">
                                <p class="text-[11px] font-extrabold text-blue-700 uppercase tracking-wider">Dalam Daerah</p>
                                <span
                                    class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-blue-100 text-blue-800">
                                    <span id="statDalamDaerah">0</span> Kali
                                </span>
                            </div>
                            <p id="statBiayaDalam" class="text-xl sm:text-2xl font-extrabold text-blue-600 mt-2">Rp 0</p>
                        </div>
                        <p class="text-[11px] font-medium text-slate-500 mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between">
                            <span>5.1.02.04.001.00003 Dalam Daerah</span>
                            <span class="text-[10px] font-bold text-blue-600">Lihat ➔</span>
                        </p>
                    </div>

                    <div id="cardStatLuar" onclick="pilihJenisKartuDashboard('Luar Daerah')" title="Klik untuk memfilter atau melihat data Luar Daerah"
                        class="bg-white p-5 rounded-2xl border border-purple-200/80 border-t-4 border-t-purple-600 shadow-2xs flex flex-col justify-between cursor-pointer hover:shadow-md hover:-translate-y-0.5 hover:border-purple-400 active:scale-[0.99] transition-all select-none">
                        <div>
                            <div class="flex items-center justify-between">
                                <p class="text-[11px] font-extrabold text-purple-700 uppercase tracking-wider">Luar Daerah</p>
                                <span
                                    class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-purple-100 text-purple-800">
                                    <span id="statLuarDaerah">0</span> Kali
                                </span>
                            </div>
                            <p id="statBiayaLuar" class="text-xl sm:text-2xl font-extrabold text-purple-600 mt-2">Rp 0</p>
                        </div>
                        <p class="text-[11px] font-medium text-slate-500 mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between">
                            <span>5.1.02.04.001.00001 Dinas Biasa</span>
                            <span class="text-[10px] font-bold text-purple-600">Lihat ➔</span>
                        </p>
                    </div>

                    <div id="cardStatEtol" onclick="pilihJenisKartuDashboard('E-Tol')" title="Klik untuk memfilter atau melihat data Belanja E-Tol"
                        class="bg-white p-5 rounded-2xl border border-amber-200/80 border-t-4 border-t-amber-500 shadow-2xs flex flex-col justify-between cursor-pointer hover:shadow-md hover:-translate-y-0.5 hover:border-amber-400 active:scale-[0.99] transition-all select-none">
                        <div>
                            <div class="flex items-center justify-between">
                                <p class="text-[11px] font-extrabold text-amber-700 uppercase tracking-wider">Belanja E-Tol</p>
                                <span
                                    class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-100 text-amber-800">
                                    <span id="statEtolCount">0</span> Kali
                                </span>
                            </div>
                            <p id="statBiayaEtol" class="text-xl sm:text-2xl font-extrabold text-amber-600 mt-2">Rp 0</p>
                        </div>
                        <p class="text-[11px] font-medium text-slate-500 mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between">
                            <span>5.1.02.02.01.0054 Jasa Jalan/Tol</span>
                            <span class="text-[10px] font-bold text-amber-600">Lihat ➔</span>
                        </p>
                    </div>

                    <div id="cardStatRealisasi" onclick="pilihJenisKartuDashboard('ALL', true)" title="Klik untuk melihat seluruh rincian transaksi di Rekap SPPD & E-Tol"
                        class="bg-gradient-to-br from-sky-50/90 via-white to-emerald-50/90 p-5 rounded-2xl border border-emerald-300 border-t-4 border-t-emerald-600 shadow-2xs flex flex-col justify-between cursor-pointer hover:shadow-md hover:-translate-y-0.5 hover:border-emerald-500 active:scale-[0.99] transition-all select-none">
                        <div>
                            <div class="flex items-center justify-between">
                                <p class="text-[11px] font-extrabold text-emerald-800 uppercase tracking-wider">Total Realisasi</p>
                                <span class="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs">💰</span>
                            </div>
                            <p id="statTotalBiaya" class="text-xl sm:text-2xl font-extrabold text-emerald-700 mt-2">Rp 0</p>
                        </div>
                        <p id="statSubRealisasiGabungan"
                            class="text-[10px] text-emerald-800 font-semibold mt-3 pt-2.5 border-t border-emerald-200/60 leading-tight">
                            Dalam (Rp 0) + Luar (Rp 0) + Tol (Rp 0)</p>
                    </div>
                </div>

                <!-- VISUALISASI GRAFIK REALISASI KESELURUHAN & TIAP UP -->
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <!-- GRAFIK 1: KOMPOSISI & REALISASI KESELURUHAN (DONUT + PROGRESS PAGU) -->
                    <div class="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-5 sm:p-6 flex flex-col justify-between">
                        <div>
                            <div class="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
                                <div class="flex items-center gap-3">
                                    <div class="w-10 h-10 rounded-2xl bg-gradient-to-br from-sky-500 to-teal-600 flex items-center justify-center text-white font-bold text-base shadow-xs">
                                        🍩
                                    </div>
                                    <div>
                                        <h3 class="text-sm font-extrabold text-slate-900 uppercase tracking-wide">Realisasi Keseluruhan</h3>
                                        <p id="lblChartOverallSubtitle" class="text-xs text-slate-500">Proporsi Realisasi vs Pagu Anggaran</p>
                                    </div>
                                </div>
                                <span id="badgeChartOverallPct" class="px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200">0%</span>
                            </div>

                            <!-- Donut Chart + Legend -->
                            <div id="containerChartOverallDonut" class="my-5 flex flex-col sm:flex-row items-center justify-center gap-6">
                                <!-- Diisi dinamis oleh JS -->
                            </div>
                        </div>

                        <!-- Progress Bar per Jenis terhadap Pagu Masing-masing -->
                        <div id="containerChartOverallBars" class="space-y-3 pt-4 border-t border-slate-100">
                            <!-- Diisi dinamis oleh JS -->
                        </div>
                    </div>

                    <!-- GRAFIK 2: GRAFIK BATANG REALISASI TIAP UP & TUP -->
                    <div class="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-5 sm:p-6 flex flex-col justify-between">
                        <div>
                            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
                                <div class="flex items-center gap-3">
                                    <div class="w-10 h-10 rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center text-white font-bold text-base shadow-xs">
                                        📊
                                    </div>
                                    <div>
                                        <h3 class="text-sm font-extrabold text-slate-900 uppercase tracking-wide">Realisasi Tiap Pencairan (UP &amp; TUP)</h3>
                                        <p class="text-xs text-slate-500">Klik batang grafik untuk memfilter detail tahap pencairan</p>
                                    </div>
                                </div>
                                <!-- Legend Warna -->
                                <div class="flex flex-wrap items-center gap-3 text-xs font-bold">
                                    <span class="flex items-center gap-1.5 text-blue-700"><span class="w-2.5 h-2.5 rounded-xs bg-blue-500 inline-block"></span>Dalam Daerah</span>
                                    <span class="flex items-center gap-1.5 text-purple-700"><span class="w-2.5 h-2.5 rounded-xs bg-purple-600 inline-block"></span>Luar Daerah</span>
                                    <span class="flex items-center gap-1.5 text-amber-700"><span class="w-2.5 h-2.5 rounded-xs bg-amber-500 inline-block"></span>E-Tol</span>
                                </div>
                            </div>

                            <!-- Area Bar Chart Vertikal Interaktif -->
                            <div id="containerChartPerUp" class="mt-5 pt-2 pb-2 overflow-x-auto">
                                <!-- Diisi dinamis oleh JS -->
                            </div>
                        </div>

                        <!-- Highlight Info Footer -->
                        <div id="footerChartPerUp" class="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                            <!-- Diisi dinamis oleh JS -->
                        </div>
                    </div>
                </div>

                <!-- GRAFIK 3: GRAFIK REALISASI PER TRIWULAN (TW I - TW IV) -->
                <div class="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-5 sm:p-6">
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
                        <div class="flex items-center gap-3">
                            <div class="w-10 h-10 rounded-2xl bg-gradient-to-br from-sky-600 to-blue-700 flex items-center justify-center text-white font-bold text-base shadow-xs">
                                📅
                            </div>
                            <div>
                                <h3 class="text-sm font-extrabold text-slate-900 uppercase tracking-wide">Realisasi Per Triwulan (TW I – TW IV)</h3>
                                <p id="lblChartTriwulanSubtitle" class="text-xs text-slate-500">Perbandingan realisasi anggaran dan rincian jenis perjalanan tiap triwulan terhadap Pagu Triwulan</p>
                            </div>
                        </div>
                        <div class="flex flex-wrap items-center gap-3 text-xs font-bold">
                            <span class="flex items-center gap-1.5 text-blue-700"><span class="w-2.5 h-2.5 rounded-xs bg-blue-500 inline-block"></span>Dalam Daerah</span>
                            <span class="flex items-center gap-1.5 text-purple-700"><span class="w-2.5 h-2.5 rounded-xs bg-purple-600 inline-block"></span>Luar Daerah</span>
                            <span class="flex items-center gap-1.5 text-amber-700"><span class="w-2.5 h-2.5 rounded-xs bg-amber-500 inline-block"></span>E-Tol</span>
                        </div>
                    </div>

                    <!-- Grid 4 Kartu + Grafik Batang Triwulan -->
                    <div id="containerChartTriwulan" class="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <!-- Diisi dinamis oleh JS -->
                    </div>
                </div>

                <!-- GRAFIK 4 & 5: REKAP KEBERANGKATAN PER ORANG (1 TAHUN) & TOTAL BIDANG PERJALANAN DINAS -->
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <!-- PANEL KIRI: TOTAL BIDANG YANG MELAKUKAN PERJALANAN DINAS -->
                    <div class="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-5 sm:p-6 flex flex-col justify-between">
                        <div>
                            <div class="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
                                <div class="flex items-center gap-3">
                                    <div class="w-10 h-10 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center text-white font-bold text-base shadow-xs">
                                        🏢
                                    </div>
                                    <div>
                                        <h3 class="text-sm font-extrabold text-slate-900 uppercase tracking-wide">Realisasi Per Bidang / Unit Kerja</h3>
                                        <p class="text-xs text-slate-500">Total bidang yang melakukan perjalanan dinas dalam 1 tahun</p>
                                    </div>
                                </div>
                                <div class="flex flex-wrap items-center gap-2">
                                    <select id="filterUpPanelBidang" onchange="renderStats()"
                                        class="px-2.5 py-1.5 rounded-xl border border-purple-200 text-xs font-extrabold bg-purple-50/70 text-purple-900 focus:outline-none focus:ring-2 focus:ring-purple-500 cursor-pointer">
                                        <option value="ALL">Semua Pencairan</option>
                                        @for ($i = 1; $i <= 20; $i++)
                                            <option value="UP {{ $i }}">UP {{ $i }}</option>
                                        @endfor
                                        <option value="TUP">TUP</option>
                                    </select>
                                    <span id="badgeTotalBidangAktif" class="px-3 py-1 rounded-full text-xs font-extrabold bg-purple-100 text-purple-800 border border-purple-200">0 Bidang</span>
                                </div>
                            </div>

                            <!-- Daftar Grafik Bidang -->
                            <div id="containerChartBidang" class="mt-4 space-y-3 max-h-[420px] overflow-y-auto pr-1">
                                <!-- Diisi dinamis oleh JS -->
                            </div>
                        </div>

                        <div id="footerChartBidang" class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                            <!-- Diisi dinamis oleh JS -->
                        </div>
                    </div>

                    <!-- PANEL KANAN: TOTAL KEBERANGKATAN PER ORANG DALAM 1 TAHUN -->
                    <div class="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-5 sm:p-6 flex flex-col justify-between">
                        <div>
                            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                                <div class="flex items-center gap-3">
                                    <div class="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center text-white font-bold text-base shadow-xs">
                                        👤
                                    </div>
                                    <div>
                                        <h3 class="text-sm font-extrabold text-slate-900 uppercase tracking-wide">Total Keberangkatan Pegawai (1 Tahun)</h3>
                                        <p id="lblSubTotalPegawaiBerangkat" class="text-xs text-slate-500">Frekuensi keberangkatan per orang dalam 1 tahun anggaran</p>
                                    </div>
                                </div>

                                <div class="flex flex-wrap items-center gap-2">
                                    <select id="filterUpPanelPegawai" onchange="renderTabelKeberangkatanPegawai()"
                                        class="px-2.5 py-1.5 rounded-xl border border-sky-200 text-xs font-extrabold bg-sky-50/70 text-sky-900 focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer">
                                        <option value="ALL">Semua Pencairan</option>
                                        @for ($i = 1; $i <= 20; $i++)
                                            <option value="UP {{ $i }}">UP {{ $i }}</option>
                                        @endfor
                                        <option value="TUP">TUP</option>
                                    </select>
                                    <input type="text" id="inputSearchRekapOrang" oninput="renderTabelKeberangkatanPegawai()"
                                        placeholder="🔍 Cari nama / NIP / bidang..."
                                        class="w-full sm:w-48 px-3.5 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 transition">
                                    <span id="badgeTotalOrangBerangkat" class="px-3 py-1.5 rounded-full text-xs font-extrabold bg-sky-100 text-sky-800 border border-sky-200 whitespace-nowrap">0 Pegawai</span>
                                </div>
                            </div>

                            <!-- Tabel Scrollable Frekuensi Keberangkatan per Pegawai -->
                            <div class="mt-4 overflow-x-auto max-h-[380px] overflow-y-auto border border-slate-200/80 rounded-2xl">
                                <table class="w-full text-left border-collapse text-xs">
                                    <thead class="sticky top-0 z-10 bg-slate-100/95 backdrop-blur-xs text-slate-600 border-b border-slate-200 font-bold uppercase text-[10px]">
                                        <tr>
                                            <th class="py-3 px-3.5 w-10 text-center">No</th>
                                            <th class="py-3 px-3.5">Nama Pegawai &amp; Bidang</th>
                                            <th class="py-3 px-2.5 text-center text-blue-700">Dalam</th>
                                            <th class="py-3 px-2.5 text-center text-purple-700">Luar</th>
                                            <th class="py-3 px-2.5 text-center text-amber-700">E-Tol</th>
                                            <th class="py-3 px-3.5 text-center text-sky-800">Total Berangkat</th>
                                            <th class="py-3 px-3.5 text-right text-emerald-800">Total Realisasi</th>
                                        </tr>
                                    </thead>
                                    <tbody id="tbodyRekapKeberangkatanOrang" class="divide-y divide-slate-200/70 bg-white">
                                        <!-- Diisi dinamis oleh JS -->
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div id="footerRekapKeberangkatanOrang" class="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                            <!-- Diisi dinamis oleh JS -->
                        </div>
                    </div>
                </div>

                <!-- GRAFIK 6 & 7: PENGELOMPOKAN BERDASARKAN TUJUAN PERJALANAN & PERIHAL PERJALANAN -->
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <!-- PANEL KIRI: PENGELOMPOKAN BERDASARKAN TUJUAN PERJALANAN (KATEGORI & LOKASI/INSTANSI) -->
                    <div class="lg:col-span-6 bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-5 sm:p-6 flex flex-col justify-between">
                        <div>
                            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                                <div class="flex items-center gap-3">
                                    <div class="w-10 h-10 rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center text-white font-bold text-base shadow-xs">
                                        🎯
                                    </div>
                                    <div>
                                        <h3 class="text-sm font-extrabold text-slate-900 uppercase tracking-wide">Pengelompokan Tujuan Perjalanan</h3>
                                        <p class="text-xs text-slate-500">Rekap berdasarkan Kategori Tujuan, Wilayah/Kota, atau Tempat Tujuan</p>
                                    </div>
                                </div>
                                <div class="flex flex-wrap items-center gap-2">
                                    <select id="filterUpPanelTujuan" onchange="renderDashboardTujuanAndPerihal()"
                                        class="px-2.5 py-1.5 rounded-xl border border-teal-200 text-xs font-extrabold bg-teal-50/70 text-teal-900 focus:outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer">
                                        <option value="ALL">Semua Pencairan</option>
                                        @for ($i = 1; $i <= 20; $i++)
                                            <option value="UP {{ $i }}">UP {{ $i }}</option>
                                        @endfor
                                        <option value="TUP">TUP</option>
                                    </select>
                                    <select id="selectModeGroupingTujuan" onchange="renderDashboardTujuanAndPerihal()"
                                        class="px-2.5 py-1.5 rounded-xl border border-teal-200 text-xs font-extrabold bg-teal-50/70 text-teal-900 focus:outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer">
                                        <option value="KATEGORI">🎯 Kategori Tujuan (Koordinasi, Bimtek, dll)</option>
                                        <option value="KOTA">🗺️ Kota / Kabupaten / Provinsi Tujuan</option>
                                        <option value="TEMPAT">🏛️ Tempat / Instansi Tujuan</option>
                                    </select>
                                    <span id="badgeTotalGroupTujuan" class="px-2.5 py-1 rounded-full text-xs font-extrabold bg-teal-100 text-teal-800 border border-teal-200 whitespace-nowrap">0 Kelompok</span>
                                </div>
                            </div>

                            <!-- Filter Pencarian Cepat Tujuan -->
                            <div class="mt-3 flex items-center justify-between gap-2">
                                <input type="text" id="inputSearchGroupTujuan" oninput="renderDashboardTujuanAndPerihal()"
                                    placeholder="🔍 Cari kategori / kota / instansi tujuan..."
                                    class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition">
                                <button type="button" onclick="cetakRincianDashboardLangsung('PENGELOMPOKAN_TUJUAN_PERIHAL')"
                                    class="px-3 py-2 rounded-xl text-xs font-extrabold bg-teal-700 hover:bg-teal-800 text-white transition whitespace-nowrap shadow-2xs"
                                    title="Cetak Laporan Pengelompokan Tujuan & Perihal">
                                    🖨️ Cetak
                                </button>
                            </div>

                            <!-- Tabel & Bar Pengelompokan Tujuan Perjalanan -->
                            <div class="mt-3.5 overflow-x-auto max-h-[380px] overflow-y-auto border border-slate-200/80 rounded-2xl">
                                <table class="w-full text-left border-collapse text-xs">
                                    <thead class="sticky top-0 z-10 bg-slate-100/95 backdrop-blur-xs text-slate-600 border-b border-slate-200 font-bold uppercase text-[10px]">
                                        <tr>
                                            <th class="py-2.5 px-3 w-9 text-center">No</th>
                                            <th class="py-2.5 px-3">Kelompok Tujuan Perjalanan</th>
                                            <th class="py-2.5 px-2 text-center text-blue-700">Dalam</th>
                                            <th class="py-2.5 px-2 text-center text-purple-700">Luar</th>
                                            <th class="py-2.5 px-2 text-center text-amber-700">E-Tol</th>
                                            <th class="py-2.5 px-2.5 text-center text-teal-800">Total</th>
                                            <th class="py-2.5 px-3 text-right text-emerald-800">Realisasi (Rp)</th>
                                        </tr>
                                    </thead>
                                    <tbody id="tbodyGroupingTujuan" class="divide-y divide-slate-200/70 bg-white">
                                        <!-- Diisi dinamis oleh JS -->
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div id="footerGroupingTujuan" class="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                            <!-- Diisi dinamis oleh JS -->
                        </div>
                    </div>

                    <!-- PANEL KANAN: PENGELOMPOKAN BERDASARKAN PERIHAL PERJALANAN -->
                    <div class="lg:col-span-6 bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-5 sm:p-6 flex flex-col justify-between">
                        <div>
                            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                                <div class="flex items-center gap-3">
                                    <div class="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold text-base shadow-xs">
                                        📝
                                    </div>
                                    <div>
                                        <h3 class="text-sm font-extrabold text-slate-900 uppercase tracking-wide">Pengelompokan Perihal Perjalanan</h3>
                                        <p class="text-xs text-slate-500">Rekap agenda/perihal perjalanan dinas beserta jumlah pegawai &amp; realisasi</p>
                                    </div>
                                </div>
                                <div class="flex flex-wrap items-center gap-2">
                                    <select id="filterUpPanelPerihal" onchange="renderDashboardTujuanAndPerihal()"
                                        class="px-2.5 py-1.5 rounded-xl border border-indigo-200 text-xs font-extrabold bg-indigo-50/70 text-indigo-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer">
                                        <option value="ALL">Semua Pencairan</option>
                                        @for ($i = 1; $i <= 20; $i++)
                                            <option value="UP {{ $i }}">UP {{ $i }}</option>
                                        @endfor
                                        <option value="TUP">TUP</option>
                                    </select>
                                    <select id="selectFilterKategoriPerihal" onchange="renderDashboardTujuanAndPerihal()"
                                        class="px-2.5 py-1.5 rounded-xl border border-indigo-200 text-xs font-extrabold bg-indigo-50/70 text-indigo-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer">
                                        <option value="ALL">Semua Kategori Tujuan</option>
                                        <option value="Koordinasi dan Konsultasi">Koordinasi dan Konsultasi</option>
                                        <option value="Bimbingan teknis">Bimbingan teknis</option>
                                        <option value="Diklat">Diklat</option>
                                        <option value="Pelatihan Dasar">Pelatihan Dasar</option>
                                        <option value="Sosialisasi">Sosialisasi</option>
                                        <option value="Workshop">Workshop</option>
                                        <option value="FGD (Focus Group Discussion)">FGD (Focus Group Discussion)</option>
                                        <option value="Rapat / Monev / Evaluasi">Rapat / Monev / Evaluasi</option>
                                        <option value="Belanja Jasa Jalan/Tol">Belanja Jasa Jalan/Tol</option>
                                    </select>
                                    <span id="badgeTotalGroupPerihal" class="px-2.5 py-1 rounded-full text-xs font-extrabold bg-indigo-100 text-indigo-800 border border-indigo-200 whitespace-nowrap">0 Perihal</span>
                                </div>
                            </div>

                            <!-- Filter Pencarian Cepat Perihal -->
                            <div class="mt-3 flex items-center justify-between gap-2">
                                <input type="text" id="inputSearchGroupPerihal" oninput="renderDashboardTujuanAndPerihal()"
                                    placeholder="🔍 Cari uraian perihal / agenda / tempat tujuan..."
                                    class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition">
                                <button type="button" onclick="bukaFormCetakTujuanPerihalDariDashboard()"
                                    class="px-3 py-2 rounded-xl text-xs font-extrabold bg-indigo-600 hover:bg-indigo-700 text-white transition whitespace-nowrap shadow-2xs"
                                    title="Buka Form Cetak Pengelompokan Tujuan & Perihal di Menu Alat Cetak">
                                    ⚙️ Form Cetak
                                </button>
                            </div>

                            <!-- Tabel Scrollable Pengelompokan Perihal Perjalanan -->
                            <div class="mt-3.5 overflow-x-auto max-h-[380px] overflow-y-auto border border-slate-200/80 rounded-2xl">
                                <table class="w-full text-left border-collapse text-xs">
                                    <thead class="sticky top-0 z-10 bg-slate-100/95 backdrop-blur-xs text-slate-600 border-b border-slate-200 font-bold uppercase text-[10px]">
                                        <tr>
                                            <th class="py-2.5 px-3 w-9 text-center">No</th>
                                            <th class="py-2.5 px-3">Uraian Perihal &amp; Kategori Tujuan</th>
                                            <th class="py-2.5 px-2.5 text-center text-indigo-800">Dokumen</th>
                                            <th class="py-2.5 px-2.5 text-center text-sky-800">Pegawai</th>
                                            <th class="py-2.5 px-3 text-right text-emerald-800">Total Realisasi</th>
                                        </tr>
                                    </thead>
                                    <tbody id="tbodyGroupingPerihal" class="divide-y divide-slate-200/70 bg-white">
                                        <!-- Diisi dinamis oleh JS -->
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div id="footerGroupingPerihal" class="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                            <!-- Diisi dinamis oleh JS -->
                        </div>
                    </div>
                </div>

                <!-- TABEL REKAPITULASI TIAP PENCAIRAN & JENIS PERJALANAN -->
                <div class="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
                    <div class="px-5 py-4 border-b border-slate-200 bg-gradient-to-r from-sky-50/70 via-white to-emerald-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div class="flex items-center gap-3">
                            <div class="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center font-bold text-sm">📋</div>
                            <div>
                                <h3 class="text-sm font-extrabold text-slate-900 uppercase tracking-wide">Tabel Rekapitulasi Pencairan per Jenis Perjalanan</h3>
                                <p class="text-xs text-slate-500">Klik baris pencairan untuk memfilter kartu dan grafik di atas</p>
                            </div>
                        </div>
                        <span class="px-3 py-1 rounded-full text-[11px] font-bold bg-sky-50 text-sky-800 border border-sky-200">Interaktif • Klik Baris</span>
                    </div>
                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse text-xs">
                            <thead>
                                <tr class="bg-slate-100/80 text-slate-600 border-b border-slate-200 font-bold uppercase text-[11px]">
                                    <th class="py-3 px-5">Tahap Pencairan</th>
                                    <th class="py-3 px-5 text-right text-blue-700">Dalam Daerah</th>
                                    <th class="py-3 px-5 text-right text-purple-700">Luar Daerah</th>
                                    <th class="py-3 px-5 text-right text-amber-700">Belanja E-Tol</th>
                                    <th class="py-3 px-5 text-right text-emerald-800">Total Semua Perjalanan</th>
                                </tr>
                            </thead>
                            <tbody id="tbodyDashboardRekapPencairan" class="divide-y divide-slate-200/70">
                                <tr>
                                    <td colspan="5" class="py-6 text-center text-slate-400">Memuat ringkasan pencairan...</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <!-- BAR TOMBOL CETAK SI, NDPP, DAN NPD REVIEW (MENU ALAT CETAK) -->
            <div id="batchActionBar"
                class="p-4 rounded-2xl bg-white border border-slate-200/90 text-slate-800 flex flex-col gap-3 shadow-2xs hidden">
                <!-- NAVIGASI KELOMPOK JENIS CETAK -->
                <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80">
                    <div class="flex flex-wrap items-center gap-1.5" id="alatCetakGroupTabs">
                        <button type="button" onclick="switchAlatCetakGroup('dokumen')" id="tabCetakDokumen"
                            class="px-3 py-1.5 rounded-xl text-xs font-bold bg-teal-600 text-white shadow-2xs transition flex items-center gap-1.5">
                            <span>📄</span>
                            <span>Dokumen Resmi &amp; Rekap</span>
                        </button>
                        <button type="button" onclick="switchAlatCetakGroup('spj2026')" id="tabCetakSpj2026"
                            class="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition flex items-center gap-1.5">
                            <span>📂</span>
                            <span>Format SPJ 2026</span>
                        </button>
                        <button type="button" onclick="switchAlatCetakGroup('dashboard')" id="tabCetakDashboard"
                            class="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition flex items-center gap-1.5">
                            <span>📊</span>
                            <span>Laporan Dashboard</span>
                        </button>
                        <button type="button" onclick="switchAlatCetakGroup('tujuan_perihal')" id="tabCetakTujuanPerihal"
                            class="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition flex items-center gap-1.5">
                            <span>🎯</span>
                            <span>Tujuan &amp; Perihal</span>
                        </button>
                    </div>
                    <div class="flex items-center space-x-2 text-xs">
                        <span class="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold"
                            id="selectedCountBadge">0 Dipilih</span>
                    </div>
                </div>

                <!-- KELOMPOK 1: DOKUMEN RESMI & REKAP SPPD -->
                <div id="groupCetakDokumen" class="space-y-2.5">
                    <div class="text-xs text-slate-600 font-medium">Centang data di tabel lalu klik cetak dokumen resmi:</div>
                    <div class="flex flex-wrap items-center gap-2">
                    <button id="btnOpenBulkEdit" type="button" onclick="openBulkEditModal()"
                        class="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-rose-500 hover:bg-rose-400 text-white transition shadow-2xs flex items-center gap-1">
                        ✏️ Edit Massal UP / Jenis
                    </button>
                    <button onclick="openDocConfigModal('SI')"
                        class="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-amber-400 hover:bg-amber-300 text-slate-950 transition shadow-2xs">
                        🏦 Cetak SI Transfer (Bank BJB)
                    </button>
                    <button onclick="openDocConfigModal('NDPP')"
                        class="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-sky-500 hover:bg-sky-600 text-white transition shadow-2xs">
                        📄 Cetak Nota Dinas (NDPP)
                    </button>
                    <button onclick="openDocConfigModal('NPD')"
                        class="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition shadow-2xs">
                        📊 Cetak NPD Review (UP/TUP)
                    </button>
                    <button onclick="openDocConfigModal('TAKTIS')"
                        class="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white transition shadow-2xs flex items-center gap-1.5">
                        <span>💰</span>
                        <span>Cetak Taktis 20%</span>
                    </button>
                    <button type="button" onclick="exportRekapExcel()"
                        class="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-teal-700 hover:bg-teal-800 text-white transition shadow-2xs flex items-center gap-1.5">
                        <span>📥</span>
                        <span>Export Rekap Excel</span>
                    </button>
                    <button type="button" onclick="cetakRekapSppd()"
                        class="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-slate-700 hover:bg-slate-800 text-white transition shadow-2xs flex items-center gap-1.5">
                        <span>🖨️</span>
                        <span>Cetak Rekap PDF</span>
                    </button>
                    </div>
                </div>

                <!-- KELOMPOK 2: FORMAT SPJ 2026 (SURAT TUGAS, FORM SPPD, LPT, KASPOS) -->
                <div id="groupCetakSpj2026" class="hidden space-y-3">
                    <div class="flex flex-wrap items-center justify-between gap-3">
                    <div class="flex flex-wrap items-center gap-2">
                        <span class="text-xs font-bold text-teal-900">📂 Format SPJ 2026 (Data Input SPPD):</span>
                        <select id="selectFormatSpj2026"
                            onchange="onSelectFormatSpj2026Change()"
                            class="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold bg-slate-50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer">
                            <option value="SURAT_TUGAS">📝 Draft Surat Perintah Tugas (SPT 2026)</option>
                            <option value="FORM_SPPD">📋 Draft Form SPPD / SPD 2026</option>
                            <option value="LPT">📑 Contoh Laporan Pelaksanaan Tugas (LPT 2026)</option>
                            <option value="KASPOS">🧾 Kwitansi Kas Pos (KASPOS 2026 Dalam &amp; Luar Daerah)</option>
                        </select>
                        <select id="selectUkuranKertasSpj"
                            onchange="renderPreviewFormatSpj2026(false)"
                            title="Pilih Ukuran Kertas Cetak (A4 atau F4/Folio)"
                            class="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer">
                            <option value="F4">📄 Kertas F4 / Folio (215×330 mm)</option>
                            <option value="A4">📄 Kertas A4 (210×297 mm)</option>
                        </select>
                        <button type="button" onclick="openKasposConfigModal('review')" id="btnAturPenandatanganSpj"
                            class="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 transition">
                            ⚙️ Atur Penandatangan
                        </button>
                        <button type="button" onclick="onClickReviewFormatSpj2026()" id="btnTogglePreviewSpj2026"
                            class="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 transition">
                            👁️ Review Format
                        </button>
                    </div>
                    <div class="flex flex-wrap items-center gap-2">
                        <button type="button" onclick="unduhFormatSpj2026('doc')"
                            class="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white transition shadow-2xs flex items-center gap-1.5">
                            <span>📘</span>
                            <span>Download .DOC</span>
                        </button>
                        <button type="button" onclick="unduhFormatSpj2026('xls')"
                            class="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white transition shadow-2xs flex items-center gap-1.5">
                            <span>📗</span>
                            <span>Download .XLS</span>
                        </button>
                        <button type="button" onclick="unduhFormatSpj2026('pdf')"
                            class="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-red-600 hover:bg-red-700 text-white transition shadow-2xs flex items-center gap-1.5">
                            <span>📕</span>
                            <span>Cetak / Download .PDF</span>
                        </button>
                    </div>
                </div>

                <!-- PANEL LIVE REVIEW FORMAT SPJ 2026 -->
                <div id="wrapPreviewSpj2026" class="hidden pt-3 border-t border-slate-200/80">
                    <div class="flex items-center justify-between mb-2">
                        <span id="titlePreviewSpj2026" class="text-xs font-extrabold text-teal-900 uppercase tracking-wide">👁️ Review Dokumen Format SPJ 2026</span>
                        <button type="button" onclick="document.getElementById('wrapPreviewSpj2026').classList.add('hidden')"
                            class="text-xs font-bold text-slate-500 hover:text-rose-600 px-2 py-0.5 rounded bg-slate-100 hover:bg-rose-50 transition">
                            ✕ Tutup Review
                        </button>
                    </div>
                    <div id="contentPreviewSpj2026"
                        class="max-h-96 overflow-y-auto bg-slate-50 border border-slate-300 rounded-xl p-4 shadow-inner">
                    </div>
                </div>
                </div>

                <!-- KELOMPOK 3: CETAK TAMPILAN DASHBOARD -->
                <div id="groupCetakDashboard" class="hidden space-y-2.5 bg-gradient-to-r from-sky-50/60 via-white to-emerald-50/60 p-3.5 rounded-xl border border-sky-200/70">
                    <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
                        <div class="flex flex-wrap items-center gap-2">
                            <span class="text-xs font-extrabold text-sky-900 flex items-center gap-1.5">
                                <span>📊</span>
                                <span>Cetak Tampilan Dashboard (Keseluruhan &amp; Tiap Rincian):</span>
                            </span>
                            <select id="selectCetakDashboardSection"
                                onchange="onSelectCetakDashboardChange()"
                                class="px-3 py-1.5 rounded-lg border border-sky-300 text-xs font-bold bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer shadow-2xs">
                                <option value="ALL">📑 1. Cetak Keseluruhan Semua Tampilan Dashboard (Lengkap)</option>
                                <option value="PAGU_MURNI_PERUBAHAN">💰 2. Rincian Pagu Murni vs Pagu Perubahan, Realisasi &amp; Selisih</option>
                                <option value="KONTROL_PAGU_8_KARTU">📊 3. Rincian 8 Kartu Kontrol Pagu Anggaran (Total, Dalam, Luar, Tol, UP, TUP, TW, TM)</option>
                                <option value="RINGKASAN_5_KARTU">📌 4. Rincian 5 Kartu Ringkasan Realisasi &amp; Proporsi Keseluruhan</option>
                                <option value="REALISASI_PER_UP">📈 5. Rincian Realisasi Tiap Pencairan (UP 1–UP 20 &amp; TUP)</option>
                                <option value="REALISASI_TRIWULAN">📅 6. Rincian Realisasi Per Triwulan (TW I – TW IV)</option>
                                <option value="REALISASI_BIDANG">🏢 7. Rincian Realisasi Per Bidang / Unit Kerja (1 Tahun)</option>
                                <option value="FREKUENSI_PEGAWAI">👤 8. Rincian Total Keberangkatan Pegawai (Frekuensi Per Orang 1 Tahun)</option>
                                <option value="TABEL_REKAP_PENCAIRAN">📋 9. Rincian Tabel Rekapitulasi Pencairan per Jenis Perjalanan</option>
                                <option value="PENGELOMPOKAN_TUJUAN_PERIHAL">🎯 10. Pengelompokan Berdasarkan Tujuan Perjalanan &amp; Perihal Perjalanan</option>
                            </select>
                            <button type="button" onclick="togglePreviewCetakDashboard()"
                                class="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-sky-100 hover:bg-sky-200 text-sky-900 border border-sky-300 transition">
                                👁️ Preview Rincian Dashboard
                            </button>
                        </div>
                        <div class="flex flex-wrap items-center gap-2">
                            <button type="button" onclick="cetakLaporanDashboard('print')"
                                class="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-sky-700 hover:bg-sky-800 text-white transition shadow-2xs flex items-center gap-1.5">
                                <span>🖨️</span>
                                <span>Cetak / PDF Pilihan</span>
                            </button>
                            <button type="button" onclick="cetakLaporanDashboard('xls')"
                                class="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white transition shadow-2xs flex items-center gap-1.5">
                                <span>📗</span>
                                <span>Export Excel Pilihan (.XLS)</span>
                            </button>
                            <button type="button" onclick="cetakLaporanDashboard('doc')"
                                class="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-blue-700 hover:bg-blue-800 text-white transition shadow-2xs flex items-center gap-1.5">
                                <span>📘</span>
                                <span>Download Word Pilihan (.DOC)</span>
                            </button>
                        </div>
                    </div>

                    <!-- TOMBOL PINTAS CETAK TIAP RINCIAN DASHBOARD -->
                    <div class="flex flex-wrap items-center gap-1.5 pt-2 border-t border-sky-200/60">
                        <span class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mr-1">Cetak Cepat:</span>
                        <button type="button" onclick="cetakRincianDashboardLangsung('ALL')"
                            class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-teal-700 hover:bg-teal-800 text-white transition shadow-2xs">
                            🖨️ Semua Dashboard
                        </button>
                        <button type="button" onclick="cetakRincianDashboardLangsung('PAGU_MURNI_PERUBAHAN')"
                            class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white hover:bg-sky-50 text-sky-900 border border-sky-300 transition">
                            💰 Pagu Murni &amp; Perubahan
                        </button>
                        <button type="button" onclick="cetakRincianDashboardLangsung('KONTROL_PAGU_8_KARTU')"
                            class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white hover:bg-sky-50 text-slate-700 border border-slate-300 transition">
                            📊 8 Kartu Pagu
                        </button>
                        <button type="button" onclick="cetakRincianDashboardLangsung('RINGKASAN_5_KARTU')"
                            class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white hover:bg-sky-50 text-slate-700 border border-slate-300 transition">
                            📌 5 Kartu Realisasi
                        </button>
                        <button type="button" onclick="cetakRincianDashboardLangsung('REALISASI_PER_UP')"
                            class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white hover:bg-sky-50 text-slate-700 border border-slate-300 transition">
                            📈 Tiap UP &amp; TUP
                        </button>
                        <button type="button" onclick="cetakRincianDashboardLangsung('REALISASI_TRIWULAN')"
                            class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white hover:bg-sky-50 text-slate-700 border border-slate-300 transition">
                            📅 Per Triwulan (TW I–IV)
                        </button>
                        <button type="button" onclick="cetakRincianDashboardLangsung('REALISASI_BIDANG')"
                            class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white hover:bg-sky-50 text-slate-700 border border-slate-300 transition">
                            🏢 Per Bidang / Unit Kerja
                        </button>
                        <button type="button" onclick="cetakRincianDashboardLangsung('FREKUENSI_PEGAWAI')"
                            class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white hover:bg-sky-50 text-slate-700 border border-slate-300 transition">
                            👤 Keberangkatan Pegawai
                        </button>
                        <button type="button" onclick="cetakRincianDashboardLangsung('TABEL_REKAP_PENCAIRAN')"
                            class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white hover:bg-sky-50 text-slate-700 border border-slate-300 transition">
                            📋 Tabel Rekap Pencairan
                        </button>
                        <button type="button" onclick="cetakRincianDashboardLangsung('PENGELOMPOKAN_TUJUAN_PERIHAL')"
                            class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-300 transition">
                            🎯 Tujuan &amp; Perihal
                        </button>
                    </div>

                    <!-- PANEL LIVE PREVIEW CETAK DASHBOARD -->
                    <div id="wrapPreviewCetakDashboard" class="hidden pt-2.5 border-t border-sky-200/80">
                        <div class="flex items-center justify-between mb-2">
                            <span id="titlePreviewCetakDashboard" class="text-xs font-extrabold text-sky-900 uppercase tracking-wide">👁️ Preview Laporan Cetak Tampilan Dashboard</span>
                            <button type="button" onclick="document.getElementById('wrapPreviewCetakDashboard').classList.add('hidden')"
                                class="text-xs font-bold text-slate-500 hover:text-rose-600 px-2 py-0.5 rounded bg-white hover:bg-rose-50 border border-slate-200 transition">
                                ✕ Tutup Preview
                            </button>
                        </div>
                        <div id="contentPreviewCetakDashboard"
                            class="max-h-96 overflow-y-auto bg-white border border-slate-300 rounded-xl p-4 shadow-inner">
                        </div>
                    </div>
                </div>

                <!-- KELOMPOK 4: FORM CETAK PENGELOMPOKAN TUJUAN PERJALANAN & PERIHAL PERJALANAN -->
                <div id="groupCetakTujuanPerihal" class="hidden">
                <div id="formCetakTujuanPerihalContainer" class="space-y-3 bg-gradient-to-r from-teal-50/70 via-white to-indigo-50/60 p-4 rounded-xl border border-teal-200/80">
                    <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 border-b border-teal-200/60 pb-2.5">
                        <div>
                            <div class="text-xs sm:text-sm font-extrabold text-teal-950 flex items-center gap-2">
                                <span>🎯</span>
                                <span>Form Cetak Pengelompokan Berdasarkan Tujuan Perjalanan &amp; Perihal Perjalanan</span>
                            </div>
                            <p class="text-[11px] text-slate-600 mt-0.5">Filter, kelompokkan, preview, dan cetak laporan SPPD berdasarkan Kategori Tujuan, Lokasi/Instansi Tujuan, dan Perihal Perjalanan</p>
                        </div>
                        <div class="flex flex-wrap items-center gap-2">
                            <button type="button" onclick="togglePreviewCetakTujuanPerihal()"
                                class="px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-100 hover:bg-indigo-200 text-indigo-900 border border-indigo-300 transition">
                                👁️ Preview Laporan
                            </button>
                            <button type="button" onclick="eksekusiCetakTujuanPerihal('print')"
                                class="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-teal-700 hover:bg-teal-800 text-white transition shadow-2xs flex items-center gap-1.5">
                                <span>🖨️</span>
                                <span>Cetak / PDF</span>
                            </button>
                            <button type="button" onclick="eksekusiCetakTujuanPerihal('xls')"
                                class="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white transition shadow-2xs flex items-center gap-1.5">
                                <span>📗</span>
                                <span>Export .XLS</span>
                            </button>
                            <button type="button" onclick="eksekusiCetakTujuanPerihal('doc')"
                                class="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-blue-700 hover:bg-blue-800 text-white transition shadow-2xs flex items-center gap-1.5">
                                <span>📘</span>
                                <span>Download .DOC</span>
                            </button>
                        </div>
                    </div>

                    <!-- Form Filter & Opsi Pengelompokan Cetak -->
                    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 text-xs">
                        <div>
                            <label class="block text-[10px] font-extrabold uppercase text-slate-600 mb-1">1. Mode Pengelompokan</label>
                            <select id="cetakTpMode" onchange="onFormCetakTujuanPerihalChange()"
                                class="w-full px-2.5 py-1.5 rounded-lg border border-teal-300 bg-white font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500">
                                <option value="KEDUANYA">📑 Tujuan &amp; Perihal (Lengkap)</option>
                                <option value="TUJUAN_KATEGORI">🎯 Per Kategori Tujuan (Koordinasi, Bimtek, dll)</option>
                                <option value="TUJUAN_KOTA">🗺️ Per Kota / Kabupaten / Provinsi Tujuan</option>
                                <option value="TUJUAN_TEMPAT">🏛️ Per Tempat / Instansi Tujuan</option>
                                <option value="PERIHAL">📝 Per Uraian Perihal Perjalanan</option>
                                <option value="MATRIKS_TUJUAN_PERIHAL">📊 Gabungan Tujuan ➔ Rincian Perihal</option>
                            </select>
                        </div>

                        <div>
                            <label class="block text-[10px] font-extrabold uppercase text-slate-600 mb-1">2. Filter Pencairan (UP/TUP)</label>
                            <select id="cetakTpFilterUp" onchange="onFormCetakTujuanPerihalChange()"
                                class="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500">
                                <option value="ALL">Semua Pencairan (UP &amp; TUP)</option>
                                @for ($i = 1; $i <= 20; $i++)
                                    <option value="UP {{ $i }}">UP {{ $i }}</option>
                                @endfor
                                <option value="TUP">TUP (Tambahan UP)</option>
                            </select>
                        </div>

                        <div>
                            <label class="block text-[10px] font-extrabold uppercase text-slate-600 mb-1">3. Filter Jenis Perjalanan</label>
                            <select id="cetakTpFilterJenis" onchange="onFormCetakTujuanPerihalChange()"
                                class="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500">
                                <option value="ALL">Semua Jenis (Dalam, Luar, E-Tol)</option>
                                <option value="Dalam Daerah">Dalam Daerah (.0003)</option>
                                <option value="Luar Daerah">Luar Daerah (.0001)</option>
                                <option value="E-Tol">Belanja E-Tol (.0054)</option>
                            </select>
                        </div>

                        <div>
                            <label class="block text-[10px] font-extrabold uppercase text-slate-600 mb-1">4. Filter Kategori Tujuan</label>
                            <select id="cetakTpFilterKategori" onchange="onFormCetakTujuanPerihalChange()"
                                class="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500">
                                <option value="ALL">Semua Kategori Tujuan</option>
                                <option value="Koordinasi dan Konsultasi">Koordinasi dan Konsultasi</option>
                                <option value="Bimbingan teknis">Bimbingan teknis</option>
                                <option value="Diklat">Diklat</option>
                                <option value="Pelatihan Dasar">Pelatihan Dasar</option>
                                <option value="Sosialisasi">Sosialisasi</option>
                                <option value="Workshop">Workshop</option>
                                <option value="FGD (Focus Group Discussion)">FGD (Focus Group Discussion)</option>
                                <option value="Rapat / Monev / Evaluasi">Rapat / Monev / Evaluasi</option>
                                <option value="Belanja Jasa Jalan/Tol">Belanja Jasa Jalan/Tol</option>
                            </select>
                        </div>

                        <div>
                            <label class="block text-[10px] font-extrabold uppercase text-slate-600 mb-1">5. Filter Kata Kunci Tujuan / Perihal</label>
                            <input type="text" id="cetakTpKeyword" oninput="onFormCetakTujuanPerihalChange()"
                                placeholder="Ketik tujuan / perihal..."
                                class="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500">
                        </div>

                        <div>
                            <label class="block text-[10px] font-extrabold uppercase text-slate-600 mb-1">6. Format Tabel Cetak</label>
                            <select id="cetakTpFormatDetail" onchange="onFormCetakTujuanPerihalChange()"
                                class="w-full px-2.5 py-1.5 rounded-lg border border-indigo-300 bg-indigo-50/50 font-bold text-indigo-950 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                                <option value="REKAP">📊 Rekapitulasi Per Kelompok</option>
                                <option value="REKAP_DAN_RINCIAN">📋 Rekap + Rincian Nama Pegawai &amp; SPT</option>
                            </select>
                        </div>
                    </div>

                    <!-- Panel Live Preview Form Cetak Tujuan & Perihal -->
                    <div id="wrapPreviewCetakTujuanPerihal" class="hidden pt-2.5 border-t border-teal-200/80">
                        <div class="flex items-center justify-between mb-2">
                            <span id="titlePreviewCetakTujuanPerihal" class="text-xs font-extrabold text-teal-900 uppercase tracking-wide">👁️ Preview Laporan Pengelompokan Tujuan &amp; Perihal Perjalanan</span>
                            <button type="button" onclick="document.getElementById('wrapPreviewCetakTujuanPerihal').classList.add('hidden')"
                                class="text-xs font-bold text-slate-500 hover:text-rose-600 px-2 py-0.5 rounded bg-white hover:bg-rose-50 border border-slate-200 transition">
                                ✕ Tutup Preview
                            </button>
                        </div>
                        <div id="contentPreviewCetakTujuanPerihal"
                            class="max-h-96 overflow-y-auto bg-white border border-slate-300 rounded-xl p-4 shadow-inner">
                        </div>
                    </div>
                </div>
                </div>
            </div>

            <!-- SECTION 1: TABEL SPPD & E-TOL -->
            <section id="sectionSppd" class="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden hidden">
                <div
                    class="p-4 border-b border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row gap-3 justify-between items-center">
                    <div class="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                        <div class="relative">
                            <select id="filterUp" onchange="onSppdFilterChange(); renderPaguAlerts();"
                                class="appearance-none bg-white hover:bg-slate-50 border border-slate-200 hover:border-teal-500 text-slate-700 text-xs sm:text-sm font-semibold py-2 pl-3.5 pr-8 rounded-xl shadow-2xs focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition cursor-pointer">
                                <option value="ALL">Semua Kelompok UP</option>
                                @for ($i = 1; $i <= 20; $i++)
                                    <option value="UP {{ $i }}">UP {{ $i }}</option>
                                @endfor
                                <option value="TUP">TUP (Tambahan Uang Persediaan)</option>
                            </select>
                            <div
                                class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-400">
                                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                        d="M19 9l-7 7-7-7"></path>
                                </svg>
                            </div>
                        </div>

                        <div class="relative">
                            <select id="filterJenis" onchange="onSppdFilterChange()"
                                class="appearance-none bg-white hover:bg-slate-50 border border-slate-200 hover:border-teal-500 text-slate-700 text-xs sm:text-sm font-semibold py-2 pl-3.5 pr-8 rounded-xl shadow-2xs focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition cursor-pointer">
                                <option value="ALL">Semua Jenis (Dalam, Luar, E-Tol)</option>
                                <option value="Dalam Daerah">Dalam Daerah (5.1.02.04.001.00003)</option>
                                <option value="Luar Daerah">Luar Daerah (5.1.02.04.001.00001)</option>
                                <option value="E-Tol">Belanja Jasa Jalan/Tol (5.1.02.02.01.0054)</option>
                            </select>
                            <div
                                class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-400">
                                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                        d="M19 9l-7 7-7-7"></path>
                                </svg>
                            </div>
                        </div>

                        <!-- FILTER UNIT KERJA / BIDANG -->
                        <div class="relative">
                            <select id="filterUnitKerja" onchange="onSppdFilterChange()"
                                class="appearance-none bg-white hover:bg-slate-50 border border-slate-200 hover:border-teal-500 text-slate-700 text-xs sm:text-sm font-semibold py-2 pl-3.5 pr-8 rounded-xl shadow-2xs focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition cursor-pointer">
                                <option value="ALL">Semua Unit Kerja / Bidang</option>
                            </select>
                            <div
                                class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-400">
                                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                        d="M19 9l-7 7-7-7"></path>
                                </svg>
                            </div>
                        </div>

                        <input type="text" id="searchSppd" oninput="onSppdFilterChange()"
                            placeholder="Cari Nama, NIP, No. SPT..."
                            class="w-full sm:w-64 px-3.5 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 shadow-2xs transition">
                    </div>
                    <div class="text-xs text-slate-500" id="tableInfoText">Memuat data...</div>
                </div>

                <div class="overflow-x-auto">
                    <table class="w-full text-left border-collapse">
                        <thead>
                            <tr
                                class="bg-slate-50 text-slate-600 text-xs uppercase font-semibold border-b border-slate-200">
                                <th class="py-3 px-4 w-10 text-center">
                                    <input type="checkbox" id="checkAllSppd" onchange="toggleSelectAll(this.checked)"
                                        class="rounded border-slate-300">
                                </th>
                                <th class="py-3 px-4">No. SPT / SPD &amp; UP</th>
                                <th class="py-3 px-4">Jenis / Kodring</th>
                                <th class="py-3 px-4">Pegawai (Tanpa Gelar) &amp; Jabatan</th>
                                <th class="py-3 px-4">Perihal &amp; Tujuan</th>
                                <th class="py-3 px-4">Tanggal</th>
                                <th class="py-3 px-4 text-right">Total Biaya</th>
                                <th class="py-3 px-4 text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody id="tbodySppd" class="divide-y divide-slate-200 text-sm">
                            <tr>
                                <td colspan="8" class="py-8 text-center text-slate-400">⏳ Memuat data SPPD dari
                                    database MySQL...</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div id="sppdPagination"
                    class="px-4 py-3.5 border-t border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3 text-xs">
                </div>
            </section>

            <!-- SECTION 2: TABEL MASTER PEGAWAI (SESUAI STRUKTUR SHEET POTONG) -->
            <section id="sectionPegawai"
                class="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden hidden">
                <div
                    class="p-4 border-b border-slate-200 bg-slate-50/50 flex flex-col gap-3">
                    <div class="flex flex-col lg:flex-row gap-3 justify-between items-stretch lg:items-center">
                        <div class="flex flex-wrap items-center gap-2 flex-1">
                            <input type="text" id="searchPegawai"
                                oninput="if(typeof renderPegawaiTable==='function')renderPegawaiTable()"
                                placeholder="🔍 Cari NIP, NIK, Nama, Jabatan, Unit Kerja, No. HP, Email..."
                                class="w-full sm:w-72 px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500">
                            <select id="filterPegawaiStatus" onchange="if(typeof onPegawaiFilterChange==='function')onPegawaiFilterChange()"
                                class="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer">
                                <option value="ALL">Semua Status (PNS / PPPK)</option>
                                <option value="P N S">P N S</option>
                                <option value="P P P K">P P P K</option>
                                <option value="P P P K (Paruh Waktu)">P P P K (Paruh Waktu)</option>
                            </select>
                            <select id="filterPegawaiUnitKerja" onchange="if(typeof onPegawaiFilterChange==='function')onPegawaiFilterChange()"
                                class="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer max-w-xs">
                                <option value="ALL">Semua Unit Kerja (Sheet Potong)</option>
                            </select>
                            <select id="filterPegawaiEselon" onchange="if(typeof onPegawaiFilterChange==='function')onPegawaiFilterChange()"
                                class="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer">
                                <option value="ALL">Semua Eselon</option>
                            </select>
                        </div>
                        <div class="flex flex-wrap items-center gap-2">
                            <button type="button" onclick="syncPegawaiSheetPotong()" id="btnSyncSheetPotong"
                                class="px-3.5 py-2 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white transition shadow-2xs flex items-center gap-1.5"
                                title="Sinkronisasi ulang 3.307 data Master Pegawai dari Sheet potong Excel">
                                <span>🔄</span>
                                <span>Sinkron Sheet Potong</span>
                            </button>
                            <button type="button" onclick="exportPegawaiSheetPotongExcel()"
                                class="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition shadow-2xs flex items-center gap-1.5"
                                title="Export Data Master Pegawai sesuai kolom Sheet potong">
                                <span>📥</span>
                                <span>Export Sheet Potong</span>
                            </button>
                            <button type="button" onclick="openPegawaiModal()"
                                class="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-teal-700 hover:bg-teal-800 text-white transition shadow-2xs">
                                + Tambah Pegawai
                            </button>
                        </div>
                    </div>
                    <!-- Ringkasan Statistik Master Pegawai Sheet Potong -->
                    <div id="pegawaiSummaryStats" class="flex flex-wrap items-center gap-2 text-[11px] text-slate-600">
                    </div>

                    <!-- Tabel Acuan Kuota Hari Perjalanan Dinas Tahunan (Perwal SHS Hal. 71) -->
                    <details class="group bg-white rounded-xl border border-teal-200/90 shadow-2xs overflow-hidden text-xs">
                        <summary class="px-3.5 py-2 bg-gradient-to-r from-teal-50 via-emerald-50/70 to-sky-50 cursor-pointer font-extrabold text-teal-900 flex items-center justify-between">
                            <span>📋 Tabel Ketentuan Kuota Hari Perjalanan Dinas Tahunan Berdasarkan Status Kepegawaian, Golongan &amp; Jabatan (Perwal SHS Hal. 71)</span>
                            <span class="text-[11px] font-semibold text-teal-700 group-open:rotate-180 transition">▼</span>
                        </summary>
                        <div class="p-3 overflow-x-auto">
                            <table class="w-full text-left border-collapse border border-slate-300 text-[11px]">
                                <thead>
                                    <tr class="bg-slate-100 text-slate-800 font-extrabold uppercase">
                                        <th class="border border-slate-300 py-1.5 px-2.5 w-10 text-center">No</th>
                                        <th class="border border-slate-300 py-1.5 px-3">Uraian Jabatan / Status Kepegawaian</th>
                                        <th class="border border-slate-300 py-1.5 px-3">Realisasi Pemetaan Database (Status / Eselon / Golongan)</th>
                                        <th class="border border-slate-300 py-1.5 px-3 w-36 text-center">Jumlah (Hari)</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-slate-200">
                                    <tr>
                                        <td class="border border-slate-300 py-1.5 px-2.5 text-center font-bold">1.</td>
                                        <td class="border border-slate-300 py-1.5 px-3 font-semibold">Pejabat Tinggi Madya</td>
                                        <td class="border border-slate-300 py-1.5 px-3 text-slate-600">Eselon I.a / I.b, Sekretaris Daerah, Wali Kota / Wakil Wali Kota</td>
                                        <td class="border border-slate-300 py-1.5 px-3 text-center font-extrabold text-emerald-700">Sesuai kebutuhan</td>
                                    </tr>
                                    <tr>
                                        <td class="border border-slate-300 py-1.5 px-2.5 text-center font-bold align-top" rowspan="4">2.</td>
                                        <td class="border border-slate-300 py-1.5 px-3">a. Jabatan Pimpinan Tinggi Pratama / Jabatan Administrator / Jabatan Fungsional Madya selaku TAPD</td>
                                        <td class="border border-slate-300 py-1.5 px-3 text-slate-600">Unsur TAPD (Eselon II / III / JF Madya Gol. IV)</td>
                                        <td class="border border-slate-300 py-1.5 px-3 text-center font-extrabold text-emerald-700">Sesuai kebutuhan</td>
                                    </tr>
                                    <tr>
                                        <td class="border border-slate-300 py-1.5 px-3">b. Jabatan Pimpinan Tinggi Pratama / Jabatan Administrator / Jabatan Fungsional Madya pada Inspektorat</td>
                                        <td class="border border-slate-300 py-1.5 px-3 text-slate-600">Unit Kerja Inspektorat (Eselon II / III / JF Madya)</td>
                                        <td class="border border-slate-300 py-1.5 px-3 text-center font-extrabold text-emerald-700">Sesuai kebutuhan</td>
                                    </tr>
                                    <tr>
                                        <td class="border border-slate-300 py-1.5 px-3">c. Jabatan Pimpinan Tinggi Pratama / Jabatan Administrator / Jabatan Pengawas / Jabatan Fungsional Muda pada Sekretariat DPRD</td>
                                        <td class="border border-slate-300 py-1.5 px-3 text-slate-600">Unit Kerja Sekretariat DPRD (Eselon II / III / IV / JF Muda)</td>
                                        <td class="border border-slate-300 py-1.5 px-3 text-center font-extrabold text-emerald-700">Sesuai kebutuhan</td>
                                    </tr>
                                    <tr>
                                        <td class="border border-slate-300 py-1.5 px-3">d. Ajudan / Sekretaris Pribadi / Petugas Protokoler Wali Kota / Wakil Wali Kota / Sekretaris Daerah / Pimpinan DPRD</td>
                                        <td class="border border-slate-300 py-1.5 px-3 text-slate-600">Jabatan Ajudan, Sekretaris Pribadi (Sespri), Petugas Protokoler</td>
                                        <td class="border border-slate-300 py-1.5 px-3 text-center font-extrabold text-emerald-700">Sesuai kebutuhan</td>
                                    </tr>
                                    <tr class="bg-rose-50/40">
                                        <td class="border border-slate-300 py-1.5 px-2.5 text-center font-bold">3.</td>
                                        <td class="border border-slate-300 py-1.5 px-3 font-bold text-slate-900">Jabatan Pimpinan Tinggi Pratama / Staf Khusus</td>
                                        <td class="border border-slate-300 py-1.5 px-3 text-slate-600">Status <strong>P N S</strong> • Eselon <strong>II.a / II.b</strong> (Kepala Dinas Kesehatan / Kepala Badan / Staf Ahli / Asisten) &amp; Staf Khusus</td>
                                        <td class="border border-slate-300 py-1.5 px-3 text-center font-extrabold text-rose-700">144</td>
                                    </tr>
                                    <tr class="bg-sky-50/40">
                                        <td class="border border-slate-300 py-1.5 px-2.5 text-center font-bold">4.</td>
                                        <td class="border border-slate-300 py-1.5 px-3 font-bold text-slate-900">Jabatan Administrator / Jabatan Pengawas / Jabatan Fungsional Madya / Jabatan Fungsional Muda / Jabatan Fungsional Pratama / Pelaksana ASN</td>
                                        <td class="border border-slate-300 py-1.5 px-3 text-slate-600">Status <strong>P N S</strong> &amp; <strong>P P P K</strong> (ASN Penuh Waktu) • Eselon <strong>III.a/III.b</strong> (Administrator), <strong>IV.a/IV.b</strong> (Pengawas), <strong>Fungsional Tertentu</strong> (Gol. II–IV &amp; V–XI), serta <strong>Fungsional Umum / Pelaksana ASN</strong></td>
                                        <td class="border border-slate-300 py-1.5 px-3 text-center font-extrabold text-sky-800">108</td>
                                    </tr>
                                    <tr class="bg-amber-50/40">
                                        <td class="border border-slate-300 py-1.5 px-2.5 text-center font-bold">5.</td>
                                        <td class="border border-slate-300 py-1.5 px-3 font-bold text-slate-900">Pelaksana Non ASN</td>
                                        <td class="border border-slate-300 py-1.5 px-3 text-slate-600">Status <strong>P P P K (Paruh Waktu)</strong> (Non-Golongan / Eks Non-ASN) &amp; <strong>Non ASN / THL / Honorer</strong></td>
                                        <td class="border border-slate-300 py-1.5 px-3 text-center font-extrabold text-amber-800">96</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </details>
                </div>
                <div class="overflow-x-auto">
                    <table class="w-full text-left border-collapse">
                        <thead>
                            <tr
                                class="bg-slate-50 text-slate-600 text-[11px] uppercase font-bold border-b border-slate-200">
                                <th class="py-3 px-3.5">NIP &amp; NIK</th>
                                <th class="py-3 px-3.5">Nama Lengkap, Gelar &amp; Agama</th>
                                <th class="py-3 px-3.5">Status, Pangkat/Gol &amp; Eselon</th>
                                <th class="py-3 px-3.5">Jabatan &amp; TMT</th>
                                <th class="py-3 px-3.5">Unit Kerja, Sub Unit &amp; Sub-Sub Unit</th>
                                <th class="py-3 px-3.5">Kontak, Rek BJB &amp; KGB</th>
                                <th class="py-3 px-3.5 text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody id="tbodyPegawai" class="divide-y divide-slate-200 text-sm">
                            <tr>
                                <td colspan="7" class="py-12 text-center text-slate-400">
                                    <div class="inline-flex items-center gap-2">
                                        <span class="animate-spin text-teal-600 text-lg">⏳</span>
                                        <span>Memuat data master pegawai (Sheet potong) dari MySQL...</span>
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div id="pegawaiPagination"
                    class="px-4 py-3.5 border-t border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3 text-xs">
                </div>
            </section>

            <!-- SECTION 3: TABEL MASTER WILAYAH -->
            <section id="sectionWilayah"
                class="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden hidden">
                <div
                    class="p-4 border-b border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row gap-3 justify-between items-center">
                    <input type="text" id="searchWilayah"
                        oninput="onWilayahFilterChange()"
                        placeholder="Cari Nama Wilayah / Provinsi..."
                        class="w-full sm:w-80 px-3.5 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 shadow-2xs transition">
                    <button onclick="openWilayahModal()"
                        class="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white shadow-2xs transition flex items-center gap-1.5">
                        <span>+ Tambah Wilayah</span>
                    </button>
                </div>
                <div class="overflow-x-auto">
                    <table class="w-full text-left border-collapse">
                        <thead>
                            <tr
                                class="bg-slate-50 text-slate-600 text-xs uppercase font-semibold border-b border-slate-200">
                                <th class="py-3 px-4 w-20 text-center">No</th>
                                <th class="py-3 px-4 w-28">ID Wilayah</th>
                                <th class="py-3 px-4">Nama Wilayah</th>
                                <th class="py-3 px-4 w-44 text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody id="tbodyWilayah" class="divide-y divide-slate-200 text-sm">
                            <tr>
                                <td colspan="4" class="py-12 text-center text-slate-400">
                                    <div class="inline-flex items-center gap-2">
                                        <span class="animate-spin text-teal-600 text-lg">⏳</span>
                                        <span>Memuat data master wilayah dari MySQL...</span>
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div id="wilayahPagination"
                    class="px-4 py-3.5 border-t border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3 text-xs">
                </div>
            </section>

            <!-- SECTION 4: TABEL MASTER UANG HARIAN -->
            <section id="sectionUangHarian"
                class="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden hidden">
                <div
                    class="p-4 border-b border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row gap-3 justify-between items-center">
                    <input type="text" id="searchUangHarian"
                        oninput="onUangHarianFilterChange()"
                        placeholder="Cari Nama Wilayah / Nominal Uang Harian..."
                        class="w-full sm:w-80 px-3.5 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 shadow-2xs transition">
                    <button onclick="openUangHarianModal()"
                        class="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white shadow-2xs transition flex items-center gap-1.5">
                        <span>+ Tambah Uang Harian</span>
                    </button>
                </div>
                <div class="overflow-x-auto">
                    <table class="w-full text-left border-collapse">
                        <thead>
                            <tr
                                class="bg-slate-50 text-slate-600 text-xs uppercase font-semibold border-b border-slate-200">
                                <th class="py-3 px-4 w-16 text-center">No</th>
                                <th class="py-3 px-4">Wilayah / Provinsi</th>
                                <th class="py-3 px-4 text-right">
                                    <div>Harga Luar 1 (Rp)</div>
                                    <div class="text-[10px] font-normal normal-case text-slate-400">Koordinasi / Konsultasi</div>
                                </th>
                                <th class="py-3 px-4 text-right">
                                    <div>Harga Luar 2 (Rp)</div>
                                    <div class="text-[10px] font-normal normal-case text-slate-400">Bimtek, Diklat, Pelatihan, Sosialisasi, Workshop, FGD</div>
                                </th>
                                <th class="py-3 px-4 text-right">
                                    <div>Harga Dalam (Rp)</div>
                                    <div class="text-[10px] font-normal normal-case text-slate-400">SPPD Dalam Wilayah</div>
                                </th>
                                <th class="py-3 px-4 w-44 text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody id="tbodyUangHarian" class="divide-y divide-slate-200 text-sm">
                            <tr>
                                <td colspan="6" class="py-12 text-center text-slate-400">
                                    <div class="inline-flex items-center gap-2">
                                        <span class="animate-spin text-teal-600 text-lg">⏳</span>
                                        <span>Memuat data master uang harian dari MySQL...</span>
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div id="uangHarianPagination"
                    class="px-4 py-3.5 border-t border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3 text-xs">
                </div>
            </section>

        </div>
    </main>

    <!-- MODAL PENGATURAN PAGU ANGGARAN, TRIWULAN NPD & LIMIT PEGAWAI -->
    <div id="modalPaguConfig"
        class="fixed inset-0 bg-slate-900/60 z-50 hidden items-center justify-center p-4 overflow-y-auto no-print">
        <div class="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden my-8">
            <div class="px-6 py-4 bg-white border-b border-slate-200 text-slate-900 flex justify-between items-center">
                <h3 class="font-bold text-base">📊 Pengaturan Pagu Anggaran, Rincian TW (NPD Review) &amp; Limit Pegawai</h3>
                <button onclick="closePaguModal()" class="text-slate-400 hover:text-slate-700 text-xl">×</button>
            </div>
            <form onsubmit="savePaguConfig(event)" class="p-6 space-y-4 text-xs max-h-[82vh] overflow-y-auto">
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div>
                        <label class="block font-bold text-slate-600 uppercase mb-1">Pagu Per UP Pencairan (Rp)</label>
                        <input type="number" id="cfgPaguUp" required
                            class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm">
                    </div>
                    <div>
                        <label class="block font-bold text-emerald-700 uppercase mb-1">Pagu TUP Pencairan (Rp)</label>
                        <input type="number" id="cfgPaguTup" required
                            class="w-full px-3 py-2 rounded-lg border border-emerald-400 bg-emerald-50/40 font-semibold text-sm">
                    </div>
                    <div>
                        <label class="block font-bold text-slate-600 uppercase mb-1">Pagu Per Triwulan Umum (Rp)</label>
                        <input type="number" id="cfgPaguTriwulan" required
                            class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm">
                    </div>
                    <div>
                        <label class="block font-bold text-slate-600 uppercase mb-1">Pagu Per Trimester Umum (Rp)</label>
                        <input type="number" id="cfgPaguTrimester" required
                            class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm">
                    </div>
                </div>

                <!-- PENGATURAN PAGU MURNI & PAGU PERUBAHAN (SESUAI GAMBAR 1) -->
                <div class="p-3.5 rounded-xl bg-gradient-to-r from-sky-50 via-teal-50/60 to-purple-50/60 border border-sky-200 space-y-3">
                    <div class="flex flex-wrap items-center justify-between gap-2 border-b border-sky-200/80 pb-2">
                        <div>
                            <h4 class="font-extrabold text-sky-900 uppercase">Pagu Anggaran Murni &amp; Pagu Perubahan (TA 2026)</h4>
                            <p class="text-[11px] text-slate-600">Otomatis menghitung total Pagu Murni, Pagu Perubahan, serta selisih dengan realisasi</p>
                        </div>
                        <span id="badgeSelisihMurniPerubahanModal" class="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300">
                            Selisih = Realisasi − Pagu
                        </span>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div class="bg-white p-2.5 rounded-xl border border-sky-200">
                            <label class="block font-bold text-sky-800 uppercase mb-1">Total Pagu Murni (Rp)</label>
                            <input type="number" id="cfgPaguMurniTotal" value="836371900" readonly
                                class="w-full px-3 py-1.5 rounded-lg border border-sky-300 bg-sky-50/50 font-extrabold text-sky-900 text-sm">
                            <p class="text-[10px] text-slate-500 mt-1">Luar Daerah Murni + Dalam Daerah Murni</p>
                        </div>
                        <div class="bg-white p-2.5 rounded-xl border border-purple-200">
                            <label class="block font-bold text-purple-800 uppercase mb-1">Total Pagu Perubahan (Rp)</label>
                            <input type="number" id="cfgPaguPerubahanTotal" value="883371900" readonly
                                class="w-full px-3 py-1.5 rounded-lg border border-purple-300 bg-purple-50/50 font-extrabold text-purple-900 text-sm">
                            <p class="text-[10px] text-slate-500 mt-1">Luar Daerah Perubahan + Dalam Daerah Perubahan</p>
                        </div>
                        <div class="bg-white p-2.5 rounded-xl border border-emerald-200 flex flex-col gap-1 sm:col-span-3">
                            <div class="font-bold text-emerald-800 uppercase">Ringkasan Realisasi &amp; Selisih per Jenis Perjalanan (Realisasi − Pagu)</div>
                            <div id="infoLiveRealisasiPaguModal" class="text-[11px] space-y-0.5 text-slate-700 font-semibold">
                                <div>Realisasi: Rp 0</div>
                                <div>Sisa Murni: Rp 836.371.900</div>
                                <div>Sisa Perubahan: Rp 883.371.900</div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- RINCIAN PAGU & AKUMULASI SEBELUMNYA UNTUK CETAK NPD REVIEW -->
                <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                    <h4 class="font-bold text-teal-900 uppercase">Rincian Anggaran &amp; Akumulasi Pencairan Sebelumnya (Untuk Tabel NPD Review)</h4>

                    <!-- 1. JASA JALAN / TOL (5.1.02.02.01.0054) -->
                    <div class="p-2.5 bg-white rounded-lg border border-amber-200 space-y-2">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                            <div class="font-bold text-amber-800">1. Belanja Jasa Jalan/Tol (5.1.02.02.01.0054) — Total Otomatis dari TW 1-4</div>
                            <div class="flex flex-wrap items-center gap-2">
                                <div class="flex items-center gap-1">
                                    <label class="text-[10px] font-bold text-sky-800 uppercase">Pagu Murni (Rp):</label>
                                    <input type="number" id="tol_murni" value="0" oninput="hitungTotalPaguMurniPerubahanModal()" class="w-32 px-2 py-1 border border-sky-300 bg-sky-50/40 rounded font-bold text-sky-900">
                                </div>
                                <div class="flex items-center gap-1">
                                    <label class="text-[10px] font-bold text-purple-800 uppercase">Pagu Perubahan (Rp):</label>
                                    <input type="number" id="tol_perubahan" value="0" oninput="hitungTotalPaguMurniPerubahanModal()" class="w-32 px-2 py-1 border border-purple-300 bg-purple-50/40 rounded font-bold text-purple-900">
                                </div>
                                <div class="flex items-center gap-1">
                                    <label class="text-[10px] font-extrabold text-emerald-800 uppercase">Pagu TUP Kodring Ini (Rp):</label>
                                    <input type="number" id="tol_tup" placeholder="0" oninput="hitungTotalTupOtomatisModal()" class="w-32 px-2 py-1 border border-emerald-400 bg-emerald-50/50 rounded font-bold text-emerald-900">
                                </div>
                            </div>
                        </div>
                        <div id="selisihKodring_tol" class="flex flex-wrap gap-2 text-[11px]"></div>
                        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            <div><label class="text-[10px] text-slate-500">Anggaran TW 1</label><input type="number" id="tol_tw1" class="w-full px-2 py-1 border rounded"></div>
                            <div><label class="text-[10px] text-slate-500">Anggaran TW 2</label><input type="number" id="tol_tw2" class="w-full px-2 py-1 border rounded"></div>
                            <div><label class="text-[10px] text-slate-500">Anggaran TW 3</label><input type="number" id="tol_tw3" class="w-full px-2 py-1 border rounded"></div>
                            <div><label class="text-[10px] text-slate-500">Anggaran TW 4</label><input type="number" id="tol_tw4" class="w-full px-2 py-1 border rounded"></div>
                            <div><label class="text-[10px] text-slate-500">Akumulasi Sblm TW 1</label><input type="number" id="tol_ak1" class="w-full px-2 py-1 border rounded bg-slate-50"></div>
                            <div><label class="text-[10px] text-slate-500">Akumulasi Sblm TW 2</label><input type="number" id="tol_ak2" class="w-full px-2 py-1 border rounded bg-slate-50"></div>
                            <div><label class="text-[10px] text-slate-500">Akumulasi Sblm TW 3</label><input type="number" id="tol_ak3" class="w-full px-2 py-1 border rounded bg-slate-50"></div>
                            <div><label class="text-[10px] text-slate-500">Akumulasi Sblm TW 4</label><input type="number" id="tol_ak4" class="w-full px-2 py-1 border rounded bg-slate-50"></div>
                        </div>
                    </div>

                    <!-- 2. PERJALANAN DINAS BIASA / LUAR DAERAH (5.1.02.04.001.00001) -->
                    <div class="p-2.5 bg-white rounded-lg border border-purple-200 space-y-2">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                            <div class="font-bold text-purple-800">2. Belanja Perjalanan Dinas Biasa / Luar Daerah (5.1.02.04.001.00001)</div>
                            <div class="flex flex-wrap items-center gap-2">
                                <div class="flex items-center gap-1">
                                    <label class="text-[10px] font-extrabold text-sky-800 uppercase">Pagu Murni (Rp):</label>
                                    <input type="number" id="luar_murni" value="686371900" oninput="hitungTotalPaguMurniPerubahanModal()" class="w-36 px-2 py-1 border border-sky-400 bg-sky-50/60 rounded font-extrabold text-sky-900">
                                </div>
                                <div class="flex items-center gap-1">
                                    <label class="text-[10px] font-extrabold text-purple-800 uppercase">Pagu Perubahan (Rp):</label>
                                    <input type="number" id="luar_perubahan" value="783371900" oninput="hitungTotalPaguMurniPerubahanModal()" class="w-36 px-2 py-1 border border-purple-400 bg-purple-50/60 rounded font-extrabold text-purple-900">
                                </div>
                                <div class="flex items-center gap-1">
                                    <label class="text-[10px] font-extrabold text-emerald-800 uppercase">Pagu TUP Kodring Ini (Rp):</label>
                                    <input type="number" id="luar_tup" placeholder="0" oninput="hitungTotalTupOtomatisModal()" class="w-32 px-2 py-1 border border-emerald-400 bg-emerald-50/50 rounded font-bold text-emerald-900">
                                </div>
                            </div>
                        </div>
                        <div id="selisihKodring_luar" class="flex flex-wrap gap-2 text-[11px]"></div>
                        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            <div><label class="text-[10px] text-slate-500">Anggaran TW 1</label><input type="number" id="luar_tw1" class="w-full px-2 py-1 border rounded"></div>
                            <div><label class="text-[10px] text-slate-500">Anggaran TW 2</label><input type="number" id="luar_tw2" class="w-full px-2 py-1 border rounded"></div>
                            <div><label class="text-[10px] text-slate-500">Anggaran TW 3</label><input type="number" id="luar_tw3" class="w-full px-2 py-1 border rounded"></div>
                            <div><label class="text-[10px] text-slate-500">Anggaran TW 4</label><input type="number" id="luar_tw4" class="w-full px-2 py-1 border rounded"></div>
                            <div><label class="text-[10px] text-slate-500">Akumulasi Sblm TW 1</label><input type="number" id="luar_ak1" class="w-full px-2 py-1 border rounded bg-slate-50"></div>
                            <div><label class="text-[10px] text-slate-500">Akumulasi Sblm TW 2</label><input type="number" id="luar_ak2" class="w-full px-2 py-1 border rounded bg-slate-50"></div>
                            <div><label class="text-[10px] text-slate-500">Akumulasi Sblm TW 3</label><input type="number" id="luar_ak3" class="w-full px-2 py-1 border rounded bg-slate-50"></div>
                            <div><label class="text-[10px] text-slate-500">Akumulasi Sblm TW 4</label><input type="number" id="luar_ak4" class="w-full px-2 py-1 border rounded bg-slate-50"></div>
                        </div>
                    </div>

                    <!-- 3. PERJALANAN DINAS DALAM DAERAH (5.1.02.04.001.00003) -->
                    <div class="p-2.5 bg-white rounded-lg border border-blue-200 space-y-2">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                            <div class="font-bold text-blue-800">3. Belanja Perjalanan Dinas Dalam Daerah (5.1.02.04.001.00003)</div>
                            <div class="flex flex-wrap items-center gap-2">
                                <div class="flex items-center gap-1">
                                    <label class="text-[10px] font-extrabold text-sky-800 uppercase">Pagu Murni (Rp):</label>
                                    <input type="number" id="dalam_murni" value="150000000" oninput="hitungTotalPaguMurniPerubahanModal()" class="w-36 px-2 py-1 border border-sky-400 bg-sky-50/60 rounded font-extrabold text-sky-900">
                                </div>
                                <div class="flex items-center gap-1">
                                    <label class="text-[10px] font-extrabold text-purple-800 uppercase">Pagu Perubahan (Rp):</label>
                                    <input type="number" id="dalam_perubahan" value="100000000" oninput="hitungTotalPaguMurniPerubahanModal()" class="w-36 px-2 py-1 border border-purple-400 bg-purple-50/60 rounded font-extrabold text-purple-900">
                                </div>
                                <div class="flex items-center gap-1">
                                    <label class="text-[10px] font-extrabold text-emerald-800 uppercase">Pagu TUP Kodring Ini (Rp):</label>
                                    <input type="number" id="dalam_tup" placeholder="0" oninput="hitungTotalTupOtomatisModal()" class="w-32 px-2 py-1 border border-emerald-400 bg-emerald-50/50 rounded font-bold text-emerald-900">
                                </div>
                            </div>
                        </div>
                        <div id="selisihKodring_dalam" class="flex flex-wrap gap-2 text-[11px]"></div>
                        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            <div><label class="text-[10px] text-slate-500">Anggaran TW 1</label><input type="number" id="dalam_tw1" class="w-full px-2 py-1 border rounded"></div>
                            <div><label class="text-[10px] text-slate-500">Anggaran TW 2</label><input type="number" id="dalam_tw2" class="w-full px-2 py-1 border rounded"></div>
                            <div><label class="text-[10px] text-slate-500">Anggaran TW 3</label><input type="number" id="dalam_tw3" class="w-full px-2 py-1 border rounded"></div>
                            <div><label class="text-[10px] text-slate-500">Anggaran TW 4</label><input type="number" id="dalam_tw4" class="w-full px-2 py-1 border rounded"></div>
                            <div><label class="text-[10px] text-slate-500">Akumulasi Sblm TW 1</label><input type="number" id="dalam_ak1" class="w-full px-2 py-1 border rounded bg-slate-50"></div>
                            <div><label class="text-[10px] text-slate-500">Akumulasi Sblm TW 2</label><input type="number" id="dalam_ak2" class="w-full px-2 py-1 border rounded bg-slate-50"></div>
                            <div><label class="text-[10px] text-slate-500">Akumulasi Sblm TW 3</label><input type="number" id="dalam_ak3" class="w-full px-2 py-1 border rounded bg-slate-50"></div>
                            <div><label class="text-[10px] text-slate-500">Akumulasi Sblm TW 4</label><input type="number" id="dalam_ak4" class="w-full px-2 py-1 border rounded bg-slate-50"></div>
                        </div>
                    </div>
                </div>

                <div class="pt-2 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label class="block font-bold text-rose-700 uppercase mb-1">Maks. Perjalanan / Pegawai / UP</label>
                        <input type="number" id="cfgLimitUp" min="1" required
                            class="w-full px-3 py-2 rounded-lg border border-rose-300 bg-rose-50/40 font-bold text-sm">
                    </div>
                    <div>
                        <label class="block font-bold text-rose-700 uppercase mb-1">Maks. Perjalanan / Pegawai / Tahun</label>
                        <input type="number" id="cfgLimitTahun" min="1" required
                            class="w-full px-3 py-2 rounded-lg border border-rose-300 bg-rose-50/40 font-bold text-sm">
                    </div>
                </div>
                <div class="flex justify-end space-x-2 pt-3 border-t border-slate-200">
                    <button type="button" onclick="closePaguModal()"
                        class="px-4 py-2 rounded-lg border border-slate-300 text-sm">Batal</button>
                    <button type="submit"
                        class="px-5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-semibold text-sm shadow">
                        💾 Simpan Pengaturan
                    </button>
                </div>
            </form>
        </div>
    </div>

    <!-- MODAL KONFIGURASI CETAK SI / NDPP / NPD REVIEW -->
    <div id="modalDocConfig" class="fixed inset-0 bg-slate-900/60 z-50 items-center justify-center p-4 no-print hidden">
        <div class="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div class="px-6 py-4 bg-white border-b border-slate-200 text-slate-900 flex justify-between items-center">
                <h3 id="docModalTitle" class="font-bold text-base">Cetak Nota Dinas Permohonan Pembayaran - NDPP</h3>
                <button onclick="closeDocConfigModal()" class="text-slate-400 hover:text-slate-700 text-xl">×</button>
            </div>
            <form onsubmit="confirmPrintDoc(event)" class="p-6 space-y-3.5 text-xs">
                <input type="hidden" id="docTypeInput" value="NDPP">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label class="block font-semibold text-slate-600 uppercase mb-1">Nomor Surat (SI / NDPP / NPD)</label>
                        <input type="text" id="docNomorSurat" value="900.1.3.6 / 0577 / KEU"
                            class="w-full px-3 py-2 rounded-lg border border-slate-300">
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-600 uppercase mb-1">No. DPA / DPAP (Khusus NPD)</label>
                        <input type="text" id="docNoDpa" value="DPA/A.1/1.02.0.00.0.00.02.0000/001/2026"
                            class="w-full px-3 py-2 rounded-lg border border-slate-300">
                    </div>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label class="block font-semibold text-slate-600 uppercase mb-1">Atas Nama Rekening Sumber</label>
                        <input type="text" id="docNamaRekSumber" value="BPP DINKES SEKRET SDK"
                            class="w-full px-3 py-2 rounded-lg border border-slate-300">
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-600 uppercase mb-1">No. Rekening Sumber BJB</label>
                        <input type="text" id="docNoRekSumber" value="0132046328001"
                            class="w-full px-3 py-2 rounded-lg border border-slate-300">
                    </div>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label class="block font-semibold text-slate-600 uppercase mb-1">Penandatangan SPT (Kepala Dinas)</label>
                        <input type="text" id="kasposNamaKadis" value="dr. Allin Hendalin Mahdaniar, MKM" placeholder="Nama Kepala Dinas"
                            class="w-full px-3 py-1.5 rounded-lg border border-slate-300">
                        <input type="text" id="kasposPangkatKadis" value="Pembina Tk.I / IV b" placeholder="Pangkat / Golongan"
                            class="w-full mt-1 px-3 py-1 rounded border border-slate-200 text-slate-500">
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-600 uppercase mb-1">Jabatan &amp; NIP Kepala Dinas</label>
                        <input type="text" id="kasposJabatanKadis" value="Kepala Dinas," placeholder="Jabatan Penandatangan SPT"
                            class="w-full px-3 py-1.5 rounded-lg border border-slate-300">
                        <input type="text" id="kasposNipKadis" value="19761015 200701 2 007" placeholder="NIP Kepala Dinas"
                            class="w-full mt-1 px-3 py-1 rounded border border-slate-200 text-slate-500">
                    </div>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label class="block font-semibold text-slate-600 uppercase mb-1">Spesimen 1: Kuasa Pengguna Anggaran (KPA / PPK)</label>
                        <input type="text" id="docNamaKpa" value="Syahlan King Syahnan Siregar, S.E., MA"
                            class="w-full px-3 py-1.5 rounded-lg border border-slate-300">
                        <input type="text" id="docNipKpa" value="198405202010011009" placeholder="NIP KPA"
                            class="w-full mt-1 px-3 py-1 rounded border border-slate-200 text-slate-500">
                        <input type="text" id="docKtpKpa" value="3674042005840006" placeholder="No. KTP KPA"
                            class="w-full mt-1 px-3 py-1 rounded border border-slate-200 text-slate-500">
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-600 uppercase mb-1">Spesimen 2: Bendahara Pengeluaran Pembantu</label>
                        <input type="text" id="docNamaBpp" value="Perdania, S.K.M"
                            class="w-full px-3 py-1.5 rounded-lg border border-slate-300">
                        <input type="text" id="docNipBpp" value="198609292010012005" placeholder="NIP BPP"
                            class="w-full mt-1 px-3 py-1 rounded border border-slate-200 text-slate-500">
                        <input type="text" id="docKtpBpp" value="3674046909860002" placeholder="No. KTP BPP"
                            class="w-full mt-1 px-3 py-1 rounded border border-slate-200 text-slate-500">
                    </div>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label class="block font-semibold text-slate-600 uppercase mb-1">Pejabat Pelaksana Teknis Kegiatan (PPTK)</label>
                        <input type="text" id="docNamaPptk" value="IKHSAN PERMANA, SKM"
                            class="w-full px-3 py-1.5 rounded-lg border border-slate-300">
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-600 uppercase mb-1">NIP PPTK</label>
                        <input type="text" id="docNipPptk" value="19780108 199803 1 002"
                            class="w-full px-3 py-1.5 rounded-lg border border-slate-300">
                    </div>
                </div>
                <div class="flex justify-end space-x-2 pt-3 border-t border-slate-200">
                    <button type="button" onclick="closeDocConfigModal()"
                        class="px-4 py-2 rounded-lg border border-slate-300">Batal</button>
                    <button type="submit"
                        class="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow">
                        🖨️ Tampilkan &amp; Cetak
                    </button>
                </div>
            </form>
        </div>
    </div>

    <!-- MODAL KONFIGURASI KWITANSI KAS POS (KASPOS 2026 DALAM & LUAR DAERAH) -->
    <div id="modalKasposConfig" class="fixed inset-0 bg-slate-900/60 z-50 items-center justify-center p-4 no-print hidden">
        <div class="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div class="px-6 py-4 bg-white border-b border-slate-200 text-slate-900 flex justify-between items-center">
                <h3 id="kasposModalTitle" class="font-bold text-base">Kwitansi Kas Pos - KASPOS 2026 (0 Penerima)</h3>
                <button type="button" onclick="closeKasposConfigModal()" class="text-slate-400 hover:text-slate-700 text-xl">×</button>
            </div>
            <form onsubmit="confirmKasposConfigModal(event)" class="p-6 space-y-3.5 text-xs">
                <input type="hidden" id="kasposNextAction" value="review">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label class="block font-semibold text-slate-600 uppercase mb-1">Nomor Surat (SI / NDPP / NPD)</label>
                        <input type="text" id="kasposNomorSurat" value="900.1.3.6 / 0577 / KEU"
                            class="w-full px-3 py-2 rounded-lg border border-slate-300">
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-600 uppercase mb-1">No. DPA / DPAP (Khusus NPD)</label>
                        <input type="text" id="kasposNoDpa" value="DPA/A.1/1.02.0.00.0.00.02.0000/001/2026"
                            class="w-full px-3 py-2 rounded-lg border border-slate-300">
                    </div>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label class="block font-semibold text-slate-600 uppercase mb-1">Atas Nama Rekening Sumber</label>
                        <input type="text" id="kasposNamaRekSumber" value="Bendahara Pengeluaran Pembantu Dinas Kesehatan Kota Tangerang Selatan"
                            class="w-full px-3 py-2 rounded-lg border border-slate-300">
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-600 uppercase mb-1">No. Rekening Sumber BJB</label>
                        <input type="text" id="kasposNoRekSumber" value="0132046328001"
                            class="w-full px-3 py-2 rounded-lg border border-slate-300">
                    </div>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label class="block font-semibold text-slate-600 uppercase mb-1">Penandatangan SPT (Kepala Dinas)</label>
                        <input type="text" id="kasposNamaKadis" value="dr. Allin Hendalin Mahdaniar, MKM" placeholder="Nama Kepala Dinas"
                            class="w-full px-3 py-1.5 rounded-lg border border-slate-300">
                        <input type="text" id="kasposPangkatKadis" value="Pembina Tk.I / IV b" placeholder="Pangkat / Golongan"
                            class="w-full mt-1 px-3 py-1 rounded border border-slate-200 text-slate-500">
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-600 uppercase mb-1">Jabatan &amp; NIP Kepala Dinas</label>
                        <input type="text" id="kasposJabatanKadis" value="Kepala Dinas," placeholder="Jabatan Penandatangan SPT"
                            class="w-full px-3 py-1.5 rounded-lg border border-slate-300">
                        <input type="text" id="kasposNipKadis" value="19761015 200701 2 007" placeholder="NIP Kepala Dinas"
                            class="w-full mt-1 px-3 py-1 rounded border border-slate-200 text-slate-500">
                    </div>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label class="block font-semibold text-slate-600 uppercase mb-1">Spesimen 1: Kuasa Pengguna Anggaran (KPA / PPK)</label>
                        <input type="text" id="kasposNamaKpa" value="Indra Gunawan, S.K.M, M.Si"
                            class="w-full px-3 py-1.5 rounded-lg border border-slate-300">
                        <input type="text" id="kasposNipKpa" value="19771020 200112 1 005" placeholder="NIP KPA"
                            class="w-full mt-1 px-3 py-1 rounded border border-slate-200 text-slate-500">
                        <input type="text" id="kasposKtpKpa" value="3674042005840006" placeholder="No. KTP KPA"
                            class="w-full mt-1 px-3 py-1 rounded border border-slate-200 text-slate-500">
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-600 uppercase mb-1">Spesimen 2: Bendahara Pengeluaran Pembantu</label>
                        <input type="text" id="kasposNamaBpp" value="Perdania, SKM"
                            class="w-full px-3 py-1.5 rounded-lg border border-slate-300">
                        <input type="text" id="kasposNipBpp" value="19860929 201001 2 005" placeholder="NIP BPP"
                            class="w-full mt-1 px-3 py-1 rounded border border-slate-200 text-slate-500">
                        <input type="text" id="kasposKtpBpp" value="3674046909860002" placeholder="No. KTP BPP"
                            class="w-full mt-1 px-3 py-1 rounded border border-slate-200 text-slate-500">
                    </div>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label class="block font-semibold text-slate-600 uppercase mb-1">Pejabat Pelaksana Teknis Kegiatan (PPTK)</label>
                        <input type="text" id="kasposNamaPptk" value="Ikhsan Permana, SKM"
                            class="w-full px-3 py-1.5 rounded-lg border border-slate-300">
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-600 uppercase mb-1">NIP PPTK</label>
                        <input type="text" id="kasposNipPptk" value="19780108 199803 1 002"
                            class="w-full px-3 py-1.5 rounded-lg border border-slate-300">
                    </div>
                </div>
                <div class="flex justify-end space-x-2 pt-3 border-t border-slate-200">
                    <button type="button" onclick="closeKasposConfigModal()"
                        class="px-4 py-2 rounded-lg border border-slate-300">Batal</button>
                    <button type="submit" id="btnSubmitKasposModal"
                        class="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow">
                        🖨️ Tampilkan &amp; Cetak
                    </button>
                </div>
            </form>
        </div>
    </div>

    <!-- MODAL FORM CREATE / EDIT SPPD & E-TOL -->
    <div id="modalSppd"
        class="fixed inset-0 bg-slate-900/65 backdrop-blur-xs z-40 items-center justify-center p-2 sm:p-4 overflow-y-auto no-print hidden">
        <div class="bg-white rounded-2xl max-w-[1380px] w-full shadow-2xl border border-slate-200 overflow-hidden my-1 sm:my-2">
            <!-- Modal Header -->
            <div class="px-5 py-3 bg-white text-slate-900 flex justify-between items-center border-b border-slate-200">
                <div class="flex items-center gap-2.5">
                    <span class="text-lg">📋</span>
                    <h3 id="modalSppdTitle" class="font-bold text-base sm:text-lg tracking-tight">Formulir Input SPPD Baru</h3>
                </div>
                <div class="hidden lg:flex items-center text-xs font-medium text-slate-600 gap-3 bg-slate-50 px-4 py-1.5 rounded-full border border-slate-200">
                    <div class="flex items-center gap-1.5 text-teal-800 font-bold">
                        <span class="w-5 h-5 rounded-full bg-teal-600 text-white flex items-center justify-center text-[11px] font-extrabold">1</span>
                        <span>Administrasi Surat</span>
                    </div>
                    <span class="text-slate-300">───➔</span>
                    <div class="flex items-center gap-1.5 text-teal-800 font-bold">
                        <span class="w-5 h-5 rounded-full bg-teal-600 text-white flex items-center justify-center text-[11px] font-extrabold">2</span>
                        <span>Destinasi &amp; Waktu</span>
                    </div>
                    <span class="text-slate-300">───➔</span>
                    <div class="flex items-center gap-1.5 text-teal-800 font-bold">
                        <span class="w-5 h-5 rounded-full bg-teal-600 text-white flex items-center justify-center text-[11px] font-extrabold">3</span>
                        <span>Biaya &amp; Rekening</span>
                    </div>
                </div>
                <button type="button" onclick="closeSppdModal()"
                    class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition text-2xl leading-none"
                    aria-label="Tutup">×</button>
            </div>

            <form id="formSppd" onsubmit="submitSppdForm(event)" class="p-4 sm:p-5 space-y-3.5">
                <input type="hidden" id="sppd_id" value="">

                <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
                    <!-- KARTU 1: DATA SURAT -->
                    <div class="bg-slate-50/90 p-4 rounded-xl border border-slate-200/90 shadow-2xs flex flex-col justify-between space-y-2.5">
                        <div class="space-y-2.5">
                            <div class="border-b border-slate-200 pb-1.5 flex items-center justify-between">
                                <span class="text-xs font-extrabold text-teal-900 tracking-wide uppercase">1. DATA SURAT (Langkah 1)</span>
                                <span class="text-[10px] font-semibold px-2 py-0.5 rounded bg-teal-100 text-teal-800">Administrasi</span>
                            </div>

                            <div class="grid grid-cols-2 gap-2.5">
                                <div>
                                    <label class="block text-xs font-semibold text-slate-700 mb-1">Kelompok UP *</label>
                                    <select id="no_up" required onchange="cekLimitPegawaiForm()"
                                        class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white font-bold text-emerald-700 focus:ring-2 focus:ring-teal-500">
                                        @for ($i = 1; $i <= 20; $i++)
                                            <option value="UP {{ $i }}">UP {{ $i }} (Tahap {{ $i }})</option>
                                        @endfor
                                        <option value="TUP">TUP</option>
                                    </select>
                                </div>
                                <div>
                                    <label class="block text-xs font-semibold text-slate-700 mb-1">Jenis Belanja *</label>
                                    <select id="jenis_perjalanan" required onchange="onJenisPerjalananChange()"
                                        class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm font-semibold bg-white focus:ring-2 focus:ring-teal-500">
                                        <option value="Dalam Daerah">Dalam Daerah</option>
                                        <option value="Luar Daerah">Luar Daerah / Biasa</option>
                                        <option value="E-Tol">Jasa Jalan / E-Tol</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label class="block text-xs font-semibold text-slate-700 mb-1">No. SPT *</label>
                                <input type="text" id="no_spt" required oninput="cekDanKunciSptSpdIdentik(); updateReviewLivePreview();" onchange="cekDanKunciSptSpdIdentik()" placeholder="000.1.2.3/ 0143/ SEKRET TAHUN 2026"
                                    class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white focus:ring-2 focus:ring-teal-500">
                            </div>

                            <div>
                                <div class="flex justify-between items-center mb-1">
                                    <label class="text-xs font-semibold text-slate-700">Tanggal SPT *</label>
                                    <span id="lbl_preview_tgl_spt" class="text-[11px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200"></span>
                                </div>
                                <input type="date" id="tgl_spt" required onchange="cekDanKunciSptSpdIdentik(); updateDateLabelsPreview(); updateReviewLivePreview();"
                                    class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white focus:ring-2 focus:ring-teal-500">
                            </div>

                            <div>
                                <label class="block text-xs font-semibold text-slate-700 mb-1">No. SPD / Referensi *</label>
                                <input type="text" id="no_spd" required oninput="cekDanKunciSptSpdIdentik(); updateReviewLivePreview();" onchange="cekDanKunciSptSpdIdentik()" placeholder="000.1.2.3/ 0143/ Sekret"
                                    class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white focus:ring-2 focus:ring-teal-500">
                            </div>

                            <div>
                                <div class="flex justify-between items-center mb-1">
                                    <label class="text-xs font-semibold text-slate-700">Tanggal SPD *</label>
                                    <span id="lbl_preview_tgl_spd" class="text-[11px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200"></span>
                                </div>
                                <input type="date" id="tgl_spd" required onchange="syncTglBerangkatDariSpd(); cekDanKunciSptSpdIdentik(); updateDateLabelsPreview(); updateReviewLivePreview();"
                                    class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white focus:ring-2 focus:ring-teal-500">
                            </div>
                        </div>
                    </div>

                    <!-- KARTU 2: PEGAWAI & DESTINASI -->
                    <div class="bg-slate-50/90 p-4 rounded-xl border border-slate-200/90 shadow-2xs flex flex-col justify-between space-y-2.5">
                        <div class="space-y-2.5">
                            <div class="border-b border-slate-200 pb-1.5 flex items-center justify-between">
                                <span class="text-xs font-extrabold text-teal-900 tracking-wide uppercase">2. PEGAWAI &amp; DESTINASI</span>
                                <span class="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">Pelaksana</span>
                            </div>

                            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                <div class="relative">
                                    <label class="block text-xs font-semibold text-slate-700 mb-1">Cari Pegawai Master</label>
                                    <input type="text" id="inputCariPegawai" oninput="filterDropdownPegawai(this.value)"
                                        placeholder="🔍 Ketik Nama / NIP..."
                                        class="w-full px-3 py-2 rounded-lg border border-teal-400 text-xs sm:text-sm bg-teal-50/40 focus:outline-none focus:ring-2 focus:ring-teal-500"
                                        autocomplete="off">
                                    <div id="listDropdownPegawai"
                                        class="hidden absolute left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-2xl max-h-56 overflow-y-auto z-50 divide-y divide-slate-100 w-72">
                                    </div>
                                </div>
                                <div>
                                    <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Pegawai *</label>
                                    <input type="text" id="nama" required oninput="cekLimitPegawaiForm(); updateReviewLivePreview();" onblur="this.value=toSentenceCase(hapusSemuaGelar(this.value)); cekLimitPegawaiForm(); updateReviewLivePreview(); cekAlertPegawaiSama();"
                                        placeholder="Nama tanpa gelar"
                                        class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white font-bold text-slate-900 focus:ring-2 focus:ring-teal-500">
                                </div>
                            </div>

                            <div class="grid grid-cols-12 gap-2.5">
                                <div class="col-span-5">
                                    <label class="block text-xs font-semibold text-slate-700 mb-1">NIP *</label>
                                    <input type="text" id="nip" required oninput="cekLimitPegawaiForm(); updateReviewLivePreview();" onblur="cekAlertPegawaiSama()"
                                        placeholder="19xxxxxxxxxxxxxx"
                                        class="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white font-mono">
                                </div>
                                <div class="col-span-5">
                                    <label class="block text-xs font-semibold text-slate-700 mb-1">Jabatan *</label>
                                    <input type="text" id="jabatan" required oninput="cekLimitPegawaiForm()" placeholder="Jabatan"
                                        class="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white">
                                </div>
                                <div class="col-span-2">
                                    <label class="block text-xs font-semibold text-slate-700 mb-1">Gol</label>
                                    <input type="text" id="golongan" oninput="cekLimitPegawaiForm()" placeholder="IV/a"
                                        class="w-full px-2 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white text-center font-semibold">
                                </div>
                            </div>

                            <!-- DROPDOWN WILAYAH TUJUAN (KHUSUS LUAR DAERAH / BIASA) -->
                            <div id="wrapWilayahTujuan" class="hidden">
                                <div class="flex justify-between items-center mb-1">
                                    <label class="text-xs font-semibold text-purple-800">Wilayah / Provinsi Tujuan *</label>
                                    <span id="badgeTarifWilayah" class="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-800 border border-purple-200"></span>
                                </div>
                                <select id="wilayah_tujuan" onchange="onWilayahTujuanChange()"
                                    class="w-full px-3 py-2 rounded-lg border-2 border-purple-300 text-xs sm:text-sm bg-white font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500">
                                    <option value="">-- Pilih Wilayah Tujuan --</option>
                                </select>
                            </div>

                            <div id="gridTujuanKota" class="grid grid-cols-2 gap-2.5">
                                <div id="wrapTempatTujuan">
                                    <label class="block text-xs font-semibold text-slate-700 mb-1">Tempat / Instansi Tujuan *</label>
                                    <input type="text" id="tujuan" required oninput="hitungTotalForm(); updateReviewLivePreview();" placeholder="PT Wantec International"
                                        class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white">
                                </div>
                                <div id="wrapKotaKabupaten">
                                    <div class="flex justify-between items-center mb-1 gap-1">
                                        <label class="text-xs font-semibold text-slate-700">Kota / Kabupaten Tujuan *</label>
                                        <span id="badgePaguTransportKota" class="hidden text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-teal-100 text-teal-800 border border-teal-300 whitespace-nowrap"></span>
                                    </div>
                                    <input type="text" id="kota_kabupaten" required value="Tangerang Selatan" oninput="hitungTotalForm(); updateReviewLivePreview();" placeholder="Tangerang Selatan"
                                        class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white">
                                </div>
                            </div>

                            <div>
                                <div class="flex justify-between items-center mb-1">
                                    <label class="block text-xs font-semibold text-slate-700">Tujuan Perjalanan *</label>
                                    <span id="badgeKategoriTarifHarian" class="text-[10px] font-bold px-2 py-0.5 rounded bg-teal-100 text-teal-800 border border-teal-200"></span>
                                </div>
                                <select id="tujuan_perjalanan" required onchange="onTujuanPerjalananChange()"
                                    class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500">
                                    <option value="Koordinasi dan Konsultasi">Koordinasi dan Konsultasi</option>
                                    <option value="Bimbingan teknis">Bimbingan teknis</option>
                                    <option value="Diklat">Diklat</option>
                                    <option value="Pelatihan Dasar">Pelatihan Dasar</option>
                                    <option value="Sosialisasi">Sosialisasi</option>
                                    <option value="Workshop">Workshop</option>
                                    <option value="FGD (Focus Group Discussion)">FGD (Focus Group Discussion)</option>
                                </select>
                            </div>

                            <div>
                                <label class="block text-xs font-semibold text-slate-700 mb-1">Perihal Perjalanan Dinas *</label>
                                <input type="text" id="perihal" required value="Koordinasi dan Konsultasi " oninput="updateReviewLivePreview()"
                                    placeholder="Lanjutkan uraian perihal perjalanan dinas..."
                                    class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500">
                            </div>

                            <input type="hidden" id="bidang" value="">
                            <input type="hidden" id="unit_kerja" value="">
                        </div>

                        <!-- PANEL REKAPITULASI KUOTA PEGAWAI -->
                        <div id="infoFrekuensiPegawai"
                            class="p-3 rounded-xl bg-teal-50/90 border border-teal-300 text-xs text-teal-950 shadow-2xs space-y-2">
                            <div class="flex items-center justify-between border-b border-teal-200/80 pb-1.5">
                                <span class="font-extrabold text-[11px] uppercase tracking-wider text-teal-900 flex items-center gap-1">
                                    <span>📊</span>
                                    <span>Status Kuota &amp; Riwayat Pegawai</span>
                                </span>
                                <span id="badgeLimitPegawai" class="px-2.5 py-0.5 rounded-full bg-emerald-600 text-white font-bold text-[11px] shadow-2xs">✓ Kuota Tersedia</span>
                            </div>
                            <div class="grid grid-cols-3 gap-2 text-center">
                                <div class="bg-white p-1.5 rounded-lg border border-teal-200/80 shadow-2xs">
                                    <div class="text-[10px] font-semibold text-slate-500 uppercase">Riwayat Jenis</div>
                                    <div id="txtStatJenisPegawai" class="font-bold text-slate-800 text-[11px] mt-0.5">Dalam: 0x | Luar: 0x</div>
                                </div>
                                <div class="bg-white p-1.5 rounded-lg border border-teal-200/80 shadow-2xs">
                                    <div class="text-[10px] font-semibold text-slate-500 uppercase">Kuota &amp; Sisa Hari</div>
                                    <div id="txtStatUpPegawai" class="font-bold text-slate-800 text-[11px] mt-0.5">Sisa: 108 Hr (0/108 Hr)</div>
                                </div>
                                <div class="bg-white p-1.5 rounded-lg border border-teal-200/80 shadow-2xs">
                                    <div class="text-[10px] font-semibold text-slate-500 uppercase">Total Diterima</div>
                                    <div id="txtStatUangPegawai" class="font-extrabold text-emerald-700 text-[11px] mt-0.5">Rp 0</div>
                                </div>
                            </div>
                            <div id="pesanTolakLimit" class="hidden text-rose-700 font-bold text-[11px] bg-rose-100/80 px-2.5 py-1 rounded-lg border border-rose-300"></div>
                        </div>
                    </div>

                    <!-- KARTU 3: BIAYA & REKENING -->
                    <div class="bg-slate-50/90 p-4 rounded-xl border border-slate-200/90 shadow-2xs flex flex-col justify-between space-y-2.5">
                        <div class="space-y-2.5">
                            <div class="border-b border-slate-200 pb-1.5 flex items-center justify-between">
                                <span class="text-xs font-extrabold text-teal-900 tracking-wide uppercase">3. BIAYA &amp; WAKTU</span>
                                <span class="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-800">Anggaran</span>
                            </div>

                            <div class="grid grid-cols-2 gap-2.5">
                                <div>
                                    <label class="block text-xs font-semibold text-slate-700 mb-1">Tgl Berangkat * <span class="text-[10px] text-teal-700 font-normal">(Mengikuti Tgl SPD)</span></label>
                                    <input type="date" id="tgl_berangkat" required readonly tabindex="-1" onchange="hitungTotalForm(); cekLimitPegawaiForm(); cekAlertPegawaiSama(false, true);"
                                        class="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-slate-100 text-slate-600 cursor-not-allowed pointer-events-none">
                                    <span id="lbl_preview_tgl_berangkat" class="text-[11px] font-bold text-teal-700 block mt-0.5"></span>
                                </div>
                                <div>
                                    <label class="block text-xs font-semibold text-slate-700 mb-1">Tgl Kembali *</label>
                                    <input type="date" id="tgl_kembali" required onchange="hitungTotalForm(); cekLimitPegawaiForm(); cekAlertPegawaiSama(false, true);"
                                        class="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white">
                                    <span id="lbl_preview_tgl_kembali" class="text-[11px] font-bold text-teal-700 block mt-0.5"></span>
                                </div>
                            </div>

                            <div>
                                <label class="block text-xs font-semibold text-slate-700 mb-1">No. Rekening Bank BJB</label>
                                <input type="text" id="no_rekening" oninput="updateReviewLivePreview()" placeholder="0095345425100"
                                    class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white font-mono font-semibold">
                            </div>

                            <div class="grid grid-cols-2 gap-2.5">
                                <div>
                                    <label id="lblBiayaTransport" class="block text-xs font-semibold text-slate-700 mb-1">Biaya Transport / Tol</label>
                                    <input type="number" id="biaya_transport" value="0" min="0" oninput="hitungTotalForm()"
                                        class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white transition">
                                </div>
                                <div>
                                    <label class="block text-xs font-semibold text-slate-700 mb-1">Uang Harian (Per Hari)</label>
                                    <input type="number" id="biaya_harian" value="150000" min="0" oninput="hitungTotalForm()"
                                        class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white font-bold text-slate-900">
                                </div>
                            </div>

                            <div class="grid grid-cols-2 gap-2.5">
                                <div>
                                    <label id="lblBiayaBbm" class="block text-xs font-semibold text-slate-700 mb-1">Biaya BBM</label>
                                    <input type="number" id="biaya_bbm" value="0" min="0" oninput="hitungTotalForm()"
                                        class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white transition">
                                </div>
                                <div>
                                    <label class="block text-xs font-semibold text-slate-700 mb-1">Biaya Akomodasi</label>
                                    <input type="number" id="biaya_akomodasi" value="0" min="0" oninput="hitungTotalForm()"
                                        class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white">
                                </div>
                            </div>

                            <!-- Info & Peringatan Pagu Standar Transport + BBM sesuai Tujuan -->
                            <div id="alertPaguTransportBox" class="hidden p-2 rounded-lg border text-[11px] leading-snug transition-all"></div>
                        </div>

                        <div class="p-3 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-300 flex items-center justify-between shadow-2xs">
                            <div>
                                <span class="text-[11px] text-emerald-900 font-extrabold uppercase block">Anggaran Digunakan</span>
                                <span class="text-[10px] text-emerald-700">Kalkulasi Otomatis</span>
                            </div>
                            <div id="formTotalDisplay" class="text-sm sm:text-base font-extrabold text-emerald-800">Rp 0</div>
                        </div>
                    </div>
                </div>

                <!-- REVIEW HASIL INPUTAN YANG TELAH DIMASUKKAN (LIVE PREVIEW BARIS) -->
                <div class="bg-white rounded-xl border border-slate-300 shadow-2xs overflow-hidden">
                    <div class="bg-slate-50 px-4 py-2 border-b border-slate-200 flex justify-between items-center">
                        <span class="text-xs font-extrabold text-slate-800 uppercase tracking-wide">Review Hasil Inputan yang Telah Dimasukkan</span>
                        <span class="text-[11px] font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">Live Preview Dokumen</span>
                    </div>
                    <div class="overflow-x-auto">
                        <table class="w-full text-xs text-left border-collapse">
                            <thead>
                                <tr class="bg-slate-50 text-slate-700 border-b border-slate-200 font-bold">
                                    <th class="py-2 px-3 w-10 text-center">No</th>
                                    <th class="py-2 px-3 w-1/3">Data Surat &amp; Pegawai</th>
                                    <th class="py-2 px-3 w-1/3">Tujuan &amp; Agenda</th>
                                    <th class="py-2 px-3">Rincian Biaya</th>
                                    <th class="py-2 px-3 text-right">Total &amp; Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td class="py-2 px-3 text-center align-top font-bold text-slate-700">1</td>
                                    <td class="py-2 px-3 align-top leading-relaxed">
                                        <div class="font-bold text-slate-900" id="preview_nama">Nama: -</div>
                                        <div class="text-slate-500" id="preview_nip">NIP: -</div>
                                        <div class="text-slate-600" id="preview_surat">No. SPT: -</div>
                                        <div class="text-slate-600" id="preview_spd">No. SPD: -</div>
                                        <div class="font-mono font-semibold text-emerald-700" id="preview_rek">No. Rek: -</div>
                                    </td>
                                    <td class="py-2 px-3 align-top leading-relaxed">
                                        <div class="font-semibold text-slate-800" id="preview_tujuan">Tujuan: -</div>
                                        <div class="text-slate-500" id="preview_kota">Kota: -</div>
                                        <div class="text-slate-600 line-clamp-2" id="preview_perihal">Perihal: -</div>
                                        <div class="text-teal-700 font-semibold" id="preview_jadwal">Jadwal: -</div>
                                    </td>
                                    <td class="py-2 px-3 align-top leading-relaxed">
                                        <div id="preview_rincian_harian">Uang Harian: Rp 0</div>
                                        <div id="preview_rincian_trans">Transportasi: Rp 0</div>
                                        <div id="preview_rincian_bbm">BBM: Rp 0</div>
                                        <div id="preview_rincian_ako">Akomodasi: Rp 0</div>
                                    </td>
                                    <td class="py-2 px-3 align-top text-right">
                                        <div class="font-extrabold text-sm text-emerald-700" id="preview_total_biaya">Rp 0</div>
                                        <div id="preview_status_badge" class="mt-1.5 inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                                            Selesai di-input
                                        </div>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <!-- Action Buttons Footer -->
                <div class="flex items-center justify-end gap-2.5 pt-1">
                    <button type="button" onclick="closeSppdModal()"
                        class="px-5 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-100 active:scale-95 transition">Batal</button>
                    <button type="submit" id="btnSubmitSppd"
                        class="px-6 py-2 rounded-xl bg-gradient-to-r from-teal-700 to-emerald-700 hover:from-teal-800 hover:to-emerald-800 text-white text-xs sm:text-sm font-bold shadow-md shadow-teal-900/20 active:scale-95 transition flex items-center gap-1.5">
                        <span>Simpan &amp; Lanjutkan ❯</span>
                    </button>
                </div>
            </form>
        </div>
    </div>

    <!-- MODAL TAMBAH / EDIT PEGAWAI (SESUAI STRUKTUR EXCEL SHEET POTONG) -->
    <div id="modalPegawai" class="fixed inset-0 bg-slate-900/60 z-40 items-center justify-center p-3 sm:p-4 overflow-y-auto no-print hidden">
        <div class="bg-white rounded-2xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden my-4">
            <div class="px-6 py-4 bg-gradient-to-r from-teal-800 to-emerald-700 text-white flex justify-between items-center">
                <div>
                    <h3 id="modalPegawaiTitle" class="font-bold text-base">Tambah Master Pegawai</h3>
                    <p class="text-[11px] text-teal-100">Format Lengkap Master Data Pegawai sesuai Excel Sheet Potong (18 Kolom + Rekening &amp; NPWP)</p>
                </div>
                <button type="button" onclick="closePegawaiModal()" class="text-teal-100 hover:text-white text-2xl leading-none">×</button>
            </div>
            <form onsubmit="submitPegawaiForm(event)" class="p-5 sm:p-6 space-y-4 max-h-[82vh] overflow-y-auto">
                <input type="hidden" id="peg_edit_mode" value="false">
                <input type="hidden" id="peg_old_nip" value="">

                <!-- Baris 1: Identitas Pokok & Gelar (NIP, NIK, Nama, Gelar Depan, Gelar Belakang, Agama) -->
                <div class="bg-slate-50 p-3.5 rounded-xl border border-slate-200/90 space-y-3">
                    <div class="text-[11px] font-extrabold uppercase tracking-wider text-teal-800 border-b border-slate-200 pb-1">1. Identitas &amp; Gelar Pegawai</div>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                            <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">NIP *</label>
                            <input type="text" id="peg_nip" required placeholder="198508262010012007"
                                class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white font-mono">
                        </div>
                        <div>
                            <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">NIK (KTP)</label>
                            <input type="text" id="peg_nik" placeholder="3674076608850004"
                                class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white font-mono">
                        </div>
                        <div>
                            <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">Agama</label>
                            <select id="peg_agama"
                                class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white">
                                <option value="">-- Pilih Agama --</option>
                                <option value="Islam">Islam</option>
                                <option value="Kristen Protestan">Kristen Protestan</option>
                                <option value="Kristen Katolik">Kristen Katolik</option>
                                <option value="Hindu">Hindu</option>
                                <option value="Budha">Budha</option>
                                <option value="Konghucu">Konghucu</option>
                            </select>
                        </div>
                    </div>

                    <div class="grid grid-cols-1 sm:grid-cols-12 gap-3">
                        <div class="sm:col-span-3">
                            <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">Gelar Depan</label>
                            <input type="text" id="peg_gelar_depan" placeholder="dr. / drg. / Ns." oninput="syncPegawaiFullNamePreview()"
                                class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white">
                        </div>
                        <div class="sm:col-span-5">
                            <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">Nama (Tanpa Gelar / Sesuai Sheet Potong) *</label>
                            <input type="text" id="peg_nama_tanpa_gelar" required placeholder="Ucik Hendrawaty" oninput="syncPegawaiFullNamePreview()"
                                class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white font-semibold">
                        </div>
                        <div class="sm:col-span-4">
                            <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">Gelar Belakang</label>
                            <input type="text" id="peg_gelar_belakang" placeholder="S.K.M., M.M." oninput="syncPegawaiFullNamePreview()"
                                class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white">
                        </div>
                    </div>

                    <div>
                        <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">Nama Lengkap dengan Gelar (EYD) *</label>
                        <input type="text" id="peg_nama" required onblur="this.value=perbaikiGelarEYD(this.value)"
                            class="w-full px-3 py-2 rounded-lg border border-teal-300 text-xs sm:text-sm bg-teal-50/40 font-bold text-slate-900">
                    </div>
                </div>

                <!-- Baris 2: Kepegawaian (Status, Pangkat/Golongan, Golongan, TMT Pangkat, Eselon, Jabatan, TMT Jabatan, TMT KGB) -->
                <div class="bg-slate-50 p-3.5 rounded-xl border border-slate-200/90 space-y-3">
                    <div class="text-[11px] font-extrabold uppercase tracking-wider text-teal-800 border-b border-slate-200 pb-1">2. Status, Pangkat/Golongan, Eselon &amp; Jabatan</div>
                    <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <div>
                            <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">Status Pegawai</label>
                            <select id="peg_status_pegawai"
                                class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white font-semibold">
                                <option value="P N S">P N S</option>
                                <option value="P P P K">P P P K</option>
                                <option value="P P P K (Paruh Waktu)">P P P K (Paruh Waktu)</option>
                                <option value="">Lainnya / Non-ASN</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">Pangkat/Golongan (Sheet)</label>
                            <input type="text" id="peg_pangkat_golongan" placeholder="Penata Tingkat I,III/d" oninput="syncPegawaiGolonganFromPangkat()"
                                class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white">
                        </div>
                        <div>
                            <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">Kode Golongan</label>
                            <input type="text" id="peg_golongan" placeholder="III/d atau IX"
                                class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white font-semibold">
                        </div>
                        <div>
                            <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">Eselon</label>
                            <input type="text" id="peg_eselon" placeholder="Fungsional Tertentu / IV.b"
                                class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white">
                        </div>
                    </div>

                    <div class="grid grid-cols-1 sm:grid-cols-12 gap-3">
                        <div class="sm:col-span-6">
                            <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">Jabatan *</label>
                            <input type="text" id="peg_jabatan" required placeholder="Tenaga Promosi Kesehatan..."
                                class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white font-semibold">
                        </div>
                        <div class="sm:col-span-2">
                            <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">TMT Pangkat</label>
                            <input type="text" id="peg_tmt_pangkat" placeholder="2022-04-01"
                                class="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white font-mono">
                        </div>
                        <div class="sm:col-span-2">
                            <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">TMT Jabatan</label>
                            <input type="text" id="peg_tmt_jabatan" placeholder="2023-01-01"
                                class="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white font-mono">
                        </div>
                        <div class="sm:col-span-2">
                            <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">TMT KGB</label>
                            <input type="text" id="peg_tmt_kgb" placeholder="2026-01-01"
                                class="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white font-mono">
                        </div>
                    </div>
                </div>

                <!-- Baris 3: Unit Kerja Hirarki Sheet Potong & Kontak / Rekening -->
                <div class="bg-slate-50 p-3.5 rounded-xl border border-slate-200/90 space-y-3">
                    <div class="text-[11px] font-extrabold uppercase tracking-wider text-teal-800 border-b border-slate-200 pb-1">3. Unit Kerja, Sub Unit Kerja, Kontak &amp; Rekening</div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">Nama Unit Kerja</label>
                            <input type="text" id="peg_unit_kerja" placeholder="UPTD PUSKESMAS CIATER / RUMAH SAKIT UMUM"
                                class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white font-semibold">
                        </div>
                        <div>
                            <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">Nama Sub Unit Kerja</label>
                            <input type="text" id="peg_sub_unit_kerja" placeholder="SUB BAGIAN TATA USAHA / BIDANG PENUNJANG"
                                class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white">
                        </div>
                        <div>
                            <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">Nama Sub-Sub Unit Kerja</label>
                            <input type="text" id="peg_sub_sub_unit_kerja" placeholder="SEKSI PENUNJANG NON MEDIS / SUB BAGIAN KEUANGAN"
                                class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white">
                        </div>
                        <div>
                            <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">Bidang (Mapping SPPD)</label>
                            <input type="text" id="peg_bidang" placeholder="Otomatis dari Sub Unit / Unit Kerja bila dikosongkan"
                                class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white">
                        </div>
                    </div>

                    <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <div>
                            <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">No. HP</label>
                            <input type="text" id="peg_no_hp" placeholder="085245035559"
                                class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white font-mono">
                        </div>
                        <div>
                            <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">Email</label>
                            <input type="email" id="peg_email" placeholder="nama@gmail.com"
                                class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white">
                        </div>
                        <div>
                            <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">No. Rekening BJB</label>
                            <input type="text" id="peg_norek" placeholder="0009476342100"
                                class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white font-mono">
                        </div>
                        <div>
                            <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">NPWP (Opsional)</label>
                            <input type="text" id="peg_npwp" placeholder="884758228451000"
                                class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white font-mono">
                        </div>
                    </div>
                </div>

                <div class="flex justify-end space-x-2 pt-2 border-t border-slate-200">
                    <button type="button" onclick="closePegawaiModal()"
                        class="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50">Batal</button>
                    <button type="submit"
                        class="px-5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-bold shadow">💾 Simpan Pegawai</button>
                </div>
            </form>
        </div>
    </div>

    <!-- MODAL TAMBAH / EDIT WILAYAH -->
    <div id="modalWilayah" class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-40 items-center justify-center p-4 no-print hidden">
        <div class="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div class="px-6 py-4 bg-white border-b border-slate-200 text-slate-900 flex justify-between items-center">
                <div class="flex items-center gap-2">
                    <span>🗺️</span>
                    <h3 id="modalWilayahTitle" class="font-bold text-base">Tambah Master Wilayah</h3>
                </div>
                <button type="button" onclick="closeWilayahModal()" class="text-slate-400 hover:text-slate-700 text-xl leading-none">×</button>
            </div>
            <form onsubmit="submitWilayahForm(event)" class="p-6 space-y-4">
                <input type="hidden" id="wil_id" value="">
                <div>
                    <label class="block text-xs font-semibold uppercase text-slate-600 mb-1.5">Nama Wilayah / Provinsi *</label>
                    <input type="text" id="wil_nama" required maxlength="50"
                        placeholder="Contoh: Jawa Tengah, Sumatera Utara, dll."
                        class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition">
                </div>
                <div class="flex justify-end space-x-2 pt-2 border-t border-slate-100">
                    <button type="button" onclick="closeWilayahModal()"
                        class="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs sm:text-sm font-semibold transition">Batal</button>
                    <button type="submit" id="btnSubmitWilayah"
                        class="px-5 py-2 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white text-xs sm:text-sm font-bold shadow-sm transition">💾 Simpan Wilayah</button>
                </div>
            </form>
        </div>
    </div>

    <!-- MODAL TAMBAH / EDIT UANG HARIAN -->
    <div id="modalUangHarian" class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-40 items-center justify-center p-4 no-print hidden">
        <div class="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div class="px-6 py-4 bg-white border-b border-slate-200 text-slate-900 flex justify-between items-center">
                <div class="flex items-center gap-2">
                    <span>💵</span>
                    <h3 id="modalUangHarianTitle" class="font-bold text-base">Tambah Master Uang Harian</h3>
                </div>
                <button type="button" onclick="closeUangHarianModal()" class="text-slate-400 hover:text-slate-700 text-xl leading-none">×</button>
            </div>
            <form onsubmit="submitUangHarianForm(event)" class="p-6 space-y-4">
                <input type="hidden" id="uh_id" value="">

                <div>
                    <label class="block text-xs font-semibold uppercase text-slate-600 mb-1.5">Wilayah / Provinsi Tujuan *</label>
                    <select id="uh_id_wilayah" required
                        class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition">
                        <option value="">-- Pilih Wilayah --</option>
                    </select>
                </div>

                <div>
                    <label class="block text-xs font-semibold uppercase text-purple-800 mb-1">Harga Luar Wilayah 1 (Rp) *</label>
                    <p class="text-[11px] text-slate-500 mb-1.5">Untuk kegiatan <strong>Koordinasi / Konsultasi</strong></p>
                    <input type="number" id="uh_harga_luar1" required min="0" placeholder="Contoh: 360000"
                        class="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition">
                </div>

                <div>
                    <label class="block text-xs font-semibold uppercase text-amber-800 mb-1">Harga Luar Wilayah 2 (Rp) *</label>
                    <p class="text-[11px] text-slate-500 mb-1.5">Untuk kegiatan <strong>Bimbingan Teknis, Diklat, Pelatihan Dasar, Sosialisasi, Workshop, FGD (Forum Group Discussion)</strong></p>
                    <input type="number" id="uh_harga_luar2" required min="0" placeholder="Contoh: 110000"
                        class="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition">
                </div>

                <div>
                    <label class="block text-xs font-semibold uppercase text-blue-800 mb-1">Harga Dalam Wilayah (Rp) *</label>
                    <p class="text-[11px] text-slate-500 mb-1.5">Untuk <strong>SPPD Dalam Wilayah</strong></p>
                    <input type="number" id="uh_harga_dalam" required min="0" placeholder="Contoh: 100000"
                        class="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition">
                </div>

                <div class="flex justify-end space-x-2 pt-3 border-t border-slate-100">
                    <button type="button" onclick="closeUangHarianModal()"
                        class="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs sm:text-sm font-semibold transition">Batal</button>
                    <button type="submit" id="btnSubmitUangHarian"
                        class="px-5 py-2 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white text-xs sm:text-sm font-bold shadow-sm transition">💾 Simpan Uang Harian</button>
                </div>
            </form>
        </div>
    </div>

    <!-- AREA CETAK -->
    <div id="printArea" class="bg-white text-black w-full hidden"></div>

    <!-- TAILWIND CUSTOM ALERT & CONFIRM MODAL -->
    <div id="twModalDialog"
        class="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-xs hidden items-center justify-center p-4 no-print transition-opacity duration-200">
        <div id="twModalCard"
            class="bg-white rounded-3xl max-w-sm w-full shadow-2xl border border-slate-200/80 p-6 text-center transform transition-all duration-200 scale-95 opacity-0">
            <div id="twModalIconWrap"
                class="mx-auto mb-4 w-16 h-16 rounded-full flex items-center justify-center shadow-inner">
                <span id="twModalIcon" class="text-3xl"></span>
            </div>
            <h3 id="twModalTitle" class="text-lg font-extrabold text-slate-900 tracking-tight">Notifikasi</h3>
            <p id="twModalMessage" class="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line"></p>
            <div id="twModalActions" class="mt-6 flex items-center justify-center gap-2.5">
                <button type="button" id="twModalCancelBtn"
                    class="hidden flex-1 py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-bold transition active:scale-95">
                    Batal
                </button>
                <button type="button" id="twModalConfirmBtn"
                    class="flex-1 py-2.5 px-5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-teal-900/20 transition active:scale-95">
                    OK
                </button>
            </div>
        </div>
    </div>
@endsection

@push('scripts')
    <script src="{{ asset('assets/js/auth.js') }}?v={{ filemtime(public_path('assets/js/auth.js')) }}"></script>
    <script src="{{ asset('assets/js/loader-pegawai.js') }}?v={{ filemtime(public_path('assets/js/loader-pegawai.js')) }}"></script>
    <script src="{{ asset('assets/js/app.js') }}?v={{ filemtime(public_path('assets/js/app.js')) }}"></script>
@endpush
