# Taka Shop Development Launcher (Laravel Rust + Vite Plus)
# Otomatis menyetel PATH Cargo & WinLibs 64-bit agar terhindar dari konflik MinGW 32-bit.

$winlibs = Get-ChildItem "$env:LOCALAPPDATA\Microsoft\WinGet\Packages\BrechtSanders.WinLibs*" `
    -Recurse -Directory -Filter "bin" -ErrorAction SilentlyContinue |
    Where-Object { Test-Path (Join-Path $_.FullName "gcc.exe") } |
    Select-Object -First 1 -ExpandProperty FullName

$cleanPath = ($env:PATH -split ';' | Where-Object { $_ -notmatch '^C:\\MinGW\\bin\\?$' }) -join ';'
$env:PATH = "$env:USERPROFILE\.cargo\bin;$winlibs;$cleanPath"

if ($args.Count -gt 0) {
    & cargo run -- @args
} else {
    Write-Host "Menjalankan Taka Shop (Server + Queue + Vite) di http://localhost:8000 ..." -ForegroundColor Cyan
    npm run dev
}
