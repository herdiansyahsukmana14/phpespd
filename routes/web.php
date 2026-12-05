<?php

use App\Http\Controllers\Auth\DevLoginController;
use App\Http\Controllers\ProfileController;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return Auth::check()
        ? redirect()->route('dashboard')
        : redirect()->route('login');
});

Route::get('/dashboard', function () {
    return view('dashboard');
})->middleware(['auth'])->name('dashboard');

// Kompatibilitas URL lama index.html & login.html agar tidak bolak-balik
Route::get('/index.html', function () {
    return redirect()->route('dashboard');
});
Route::get('/login.html', function () {
    return redirect()->route('login');
});

// Shortcut Login Mode Testing Lokal (Dev) - khusus Localhost / Dev Mode
Route::match(['get', 'post'], '/dev-login', [DevLoginController::class, 'login'])->name('dev.login');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
