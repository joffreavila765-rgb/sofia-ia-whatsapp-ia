while ($true) {
  Write-Host "[Supervisor] Subindo Sofia..."
  npm run dev
  Write-Host "[Supervisor] Sofia caiu, reiniciando em 5s..."
  Start-Sleep 5
}
