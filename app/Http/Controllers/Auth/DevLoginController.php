<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

class DevLoginController extends Controller
{
    public static function isLocalEnvironment(Request $request): bool
    {
        if (app()->environment(['local', 'testing']) || config('app.debug') || env('DEV_MODE', false)) {
            return true;
        }

        $host = strtolower((string) $request->getHost());

        return in_array($host, ['localhost', '127.0.0.1', '::1'], true)
            || str_starts_with($host, '192.168.')
            || str_starts_with($host, '10.')
            || str_ends_with($host, '.local')
            || str_ends_with($host, '.test');
    }

    public function login(Request $request): RedirectResponse|JsonResponse
    {
        if (! self::isLocalEnvironment($request)) {
            abort(403, 'Mode Testing Lokal (Dev) hanya diizinkan pada lingkungan localhost.');
        }

        $user = User::firstOrCreate(
            ['email' => 'herdiansyah.sukmana14@gmail.com'],
            [
                'name' => 'Herdiansyah Sukmana',
                'google_id' => 'local-dev-herdiansyah',
                'avatar' => '/assets/images/brand/logo.png',
                'password' => Hash::make('password123'),
                'email_verified_at' => now(),
            ]
        );

        Auth::login($user, true);
        if ($request->hasSession()) {
            $request->session()->regenerate();
        }

        if ($request->expectsJson()) {
            return response()->json([
                'status' => 'success',
                'message' => 'Berhasil masuk melalui Mode Testing Lokal (Dev).',
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'picture' => $user->avatar ?: '/assets/images/brand/logo.png',
                    'verifiedByServer' => true,
                    'isDemo' => false,
                ],
                'redirect' => route('dashboard'),
            ]);
        }

        return redirect()->intended(route('dashboard'));
    }
}

