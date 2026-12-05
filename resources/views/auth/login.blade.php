@php
    $isLocalEnv = \App\Http\Controllers\Auth\DevLoginController::isLocalEnvironment(request());
@endphp
<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Login — E-SPPD Dinas Kesehatan Kota Tangerang Selatan</title>
    <link rel="icon" type="image/png" href="{{ asset('assets/images/brand/logo.png') }}">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        body {
            font-family: 'Inter', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
            background-color: #f8fafc;
            background-image: radial-gradient(at 0% 0%, rgba(20, 184, 166, 0.08) 0px, transparent 50%),
                              radial-gradient(at 100% 100%, rgba(16, 185, 129, 0.08) 0px, transparent 50%);
        }
    </style>
</head>

<body class="min-h-screen flex items-center justify-center p-4 text-slate-800 antialiased">

    <main id="authLoginOverlay" class="w-full max-w-md">
        <div class="relative bg-white rounded-3xl shadow-xl shadow-slate-200/80 border border-slate-200/90 p-7 sm:p-8 overflow-hidden">
            <!-- Dekorasi Aksen Halus Tema Putih Elegan -->
            <div class="absolute -top-20 -right-20 w-44 h-44 bg-teal-50 rounded-full blur-2xl pointer-events-none"></div>
            <div class="absolute -bottom-20 -left-20 w-44 h-44 bg-emerald-50 rounded-full blur-2xl pointer-events-none"></div>

            <!-- Brand Logo & Header -->
            <div class="relative flex flex-col items-center text-center">
                <div class="w-20 h-20 rounded-2xl bg-white p-2.5 shadow-md shadow-slate-200/70 border border-slate-100 flex items-center justify-center mb-3.5">
                    <img src="{{ asset('assets/images/brand/logo.png') }}" alt="Logo E-SPPD Dinas Kesehatan" class="w-full h-full object-contain">
                </div>
                <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-teal-50 text-teal-800 border border-teal-200/70 mb-2">
                    <span>🔒</span>
                    <span>Sistem Informasi Terproteksi • Laravel PHP 8.3</span>
                </div>
                <h1 class="text-2xl font-black text-slate-900 tracking-tight">E-SPPD Dinkes</h1>
                <p class="text-xs font-semibold text-teal-700 mt-0.5">Dinas Kesehatan Kota Tangerang Selatan</p>
                <p class="text-xs text-slate-500 mt-1.5 max-w-xs leading-relaxed">
                    Silakan masuk menggunakan akun resmi Anda untuk mengakses pengelolaan Surat Perintah Perjalanan Dinas.
                </p>
            </div>

            <!-- Pesan Status / Error Validasi -->
            @if (session('status'))
                <div class="mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium">
                    {{ session('status') }}
                </div>
            @endif

            @if ($errors->any())
                <div id="authErrorMessage" class="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                    <ul class="list-disc list-inside space-y-0.5">
                        @foreach ($errors->all() as $error)
                            <li>{{ $error }}</li>
                        @endforeach
                    </ul>
                </div>
            @endif

            <!-- Form Login Laravel Breeze (Email & Password) -->
            <form method="POST" action="{{ route('login') }}" class="relative mt-6 space-y-4">
                @csrf

                <div>
                    <label for="email" class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Email Resmi</label>
                    <input id="email" type="email" name="email" value="{{ old('email', 'herdiansyah.sukmana14@gmail.com') }}" required autofocus autocomplete="username"
                        placeholder="nama@email.com"
                        class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition">
                </div>

                <div>
                    <div class="flex items-center justify-between mb-1.5">
                        <label for="password" class="block text-xs font-bold uppercase tracking-wider text-slate-600">Kata Sandi</label>
                        @if (Route::has('password.request'))
                            <a href="{{ route('password.request') }}" class="text-[11px] font-semibold text-teal-700 hover:text-teal-800">
                                Lupa sandi?
                            </a>
                        @endif
                    </div>
                    <input id="password" type="password" name="password" required autocomplete="current-password"
                        placeholder="••••••••"
                        class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition">
                </div>

                <div class="flex items-center justify-between text-xs">
                    <label for="remember_me" class="inline-flex items-center gap-2 cursor-pointer text-slate-600 font-medium">
                        <input id="remember_me" type="checkbox" name="remember" class="rounded border-slate-300 text-teal-600 focus:ring-teal-500">
                        <span>Ingat sesi saya</span>
                    </label>
                    <span class="text-[11px] text-slate-400">Auto-logout 15 mnt idle</span>
                </div>

                <button type="submit"
                    class="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm shadow-md shadow-slate-900/10 transition active:scale-[0.99] flex items-center justify-center gap-2">
                    <span>Masuk ke Dashboard</span>
                    <span>❯</span>
                </button>
            </form>

            <!-- Tombol Mode Testing Lokal (Dev) — Hanya Muncul di Lingkungan Localhost / 127.0.0.1 -->
            @if ($isLocalEnv)
                <div id="localDevLoginWrap" class="relative mt-5 pt-5 border-t border-slate-100 flex flex-col items-center gap-2.5">
                    <form method="POST" action="{{ route('dev.login') }}" class="w-full">
                        @csrf
                        <button type="submit" id="btnLocalDevLogin"
                            class="w-full py-2.5 px-4 rounded-full bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white text-xs font-bold shadow-md shadow-teal-600/20 transition transform hover:-translate-y-0.5 active:scale-98 flex items-center justify-center gap-2">
                            <span>⚡</span>
                            <span>Masuk Mode Testing Lokal (Dev)</span>
                        </button>
                    </form>

                    <div class="w-full text-[11px] text-teal-800 bg-teal-50/80 border border-dashed border-teal-300 px-3 py-2 rounded-xl text-center leading-relaxed">
                        ✅ <strong>Otomatis Terdeteksi (Tanpa Ubah Kode Bolak-Balik):</strong><br>
                        Di <strong>localhost (127.0.0.1)</strong> Anda bisa langsung klik tombol di atas untuk masuk otomatis sebagai user tes (<em>Herdiansyah Sukmana</em>) tanpa bentrok sesi.
                    </div>
                </div>
            @endif

            <!-- Footer Login Portal -->
            <div class="relative mt-6 pt-4 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
                <svg class="w-3.5 h-3.5 text-teal-600 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15h-2v-6h2v6zm0-8h-2V7h2v2z" />
                </svg>
                <span>Laravel Breeze Authentication • MySQL Local (127.0.0.1:3306)</span>
            </div>
        </div>
    </main>

</body>

</html>
