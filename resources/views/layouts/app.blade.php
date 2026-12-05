<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>@yield('title', 'E-SPPD — Dinas Kesehatan Kota Tangerang Selatan')</title>
    <link rel="icon" type="image/png" href="{{ asset('assets/images/brand/logo.png') }}">
    <link rel="stylesheet" href="{{ asset('assets/css/style.css') }}">
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js"></script>
    <script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
    @auth
    <script>
        (function () {
            var laravelUser = {
                id: @json(auth()->user()->id),
                name: @json(auth()->user()->name),
                email: @json(auth()->user()->email),
                picture: @json(auth()->user()->avatar ?: asset('assets/images/brand/logo.png')),
                loginTime: new Date().toISOString(),
                verifiedByServer: true,
                isDemo: false,
                lastActivity: Date.now()
            };
            window.LARAVEL_AUTH_USER = laravelUser;
            window.CSRF_TOKEN = @json(csrf_token());
            try {
                localStorage.setItem('SPPD_AUTH_USER', JSON.stringify(laravelUser));
                localStorage.setItem('SPPD_AUTH_LAST_ACTIVE', String(Date.now()));
            } catch (e) {}
        })();
    </script>
    @endauth
    @stack('styles')
</head>

<body class="@yield('body_class', 'bg-white text-slate-800 min-h-screen md:h-screen md:overflow-hidden flex flex-col md:flex-row antialiased selection:bg-teal-600 selection:text-white')">
    @if (isset($slot))
        <div class="min-h-screen w-full bg-slate-50">
            @include('layouts.navigation')

            @isset($header)
                <header class="bg-white shadow-xs border-b border-slate-200">
                    <div class="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
                        {{ $header }}
                    </div>
                </header>
            @endisset

            <main>
                {{ $slot }}
            </main>
        </div>
    @else
        @yield('content')
    @endif

    @auth
    <form id="laravelLogoutForm" method="POST" action="{{ route('logout') }}" class="hidden">
        @csrf
    </form>
    @endauth

    @stack('scripts')
</body>

</html>
