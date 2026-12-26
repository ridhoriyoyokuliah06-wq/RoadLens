<#
.SYNOPSIS
  Menjalankan server inferensi lokal (mock atau FastAPI ml-api) beserta Cloudflare Tunnel HTTPS publik.

.EXAMPLE
  # Uji cepat alur LIVE dengan server mock (tanpa GPU / tanpa file .pt):
  powershell -ExecutionPolicy Bypass -File scripts\start-tunnel.ps1 -Mode mock

  # Setelah punya E0_best.pt & E3_best.pt serta dependensi Python terpasang:
  powershell -ExecutionPolicy Bypass -File scripts\start-tunnel.ps1 -Mode real
#>
param(
  [ValidateSet("mock", "real")]
  [string]$Mode = "mock"
)

$cf = (Get-Command cloudflared -ErrorAction SilentlyContinue).Source
if (-not $cf) {
  $cand = @(
    "C:\Program Files (x86)\cloudflared\cloudflared.exe",
    "C:\Program Files\cloudflared\cloudflared.exe"
  )
  $cf = $cand | Where-Object { Test-Path $_ } | Select-Object -First 1
}
if (-not $cf) {
  Write-Error "cloudflared belum terpasang. Jalankan: winget install --id Cloudflare.cloudflared"
  exit 1
}

if ($Mode -eq "mock") {
  $port = 8787
  Write-Host "Menyalakan server mock lokal di http://127.0.0.1:$port/segment ..." -ForegroundColor Cyan
  $srv = Start-Process node -ArgumentList "scripts/mock-inference.mjs" -PassThru -NoNewWindow
} else {
  $port = 8000
  Write-Host "Menyalakan FastAPI ml-api/server.py di http://127.0.0.1:$port/segment ..." -ForegroundColor Cyan
  $srv = Start-Process python -ArgumentList "-m", "uvicorn", "server:app", "--host", "127.0.0.1", "--port", "$port" -WorkingDirectory "ml-api" -PassThru -NoNewWindow
}

Start-Sleep -Seconds 2
Write-Host ""
Write-Host "Membuka Cloudflare Tunnel ke http://127.0.0.1:$port ..." -ForegroundColor Green
Write-Host "Salin URL https://....trycloudflare.com yang muncul lalu tempel ke Vercel -> MODEL_ENDPOINT = https://....trycloudflare.com/segment" -ForegroundColor Yellow
Write-Host "Tekan Ctrl+C untuk menghentikan tunnel dan server." -ForegroundColor Gray
Write-Host ""

try {
  & $cf tunnel --url "http://127.0.0.1:$port"
} finally {
  if ($srv -and -not $srv.HasExited) {
    Stop-Process -Id $srv.Id -Force -ErrorAction SilentlyContinue
  }
}
