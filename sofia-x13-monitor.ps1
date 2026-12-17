$Project = "C:\Users\Positivo\SOFIA-GITHUB-CANDIDATA\sofia-ia-whatsapp"
$OutLog = Join-Path $Project "logs\sofia-autostart.log"
$ErrLog = Join-Path $Project "logs\sofia-autostart-error.log"

Set-Location $Project

while ($true) {
    $listener = Get-NetTCPConnection -LocalPort 5000 -State Listen -ErrorAction SilentlyContinue

    if (!$listener) {
        "$(Get-Date -Format s) - Servidor ausente. Iniciando..." |
            Out-File $OutLog -Append -Encoding utf8

        Start-Process -FilePath "cmd.exe" `
            -ArgumentList "/c npm.cmd run dev" `
            -WorkingDirectory $Project `
            -WindowStyle Hidden `
            -RedirectStandardOutput $OutLog `
            -RedirectStandardError $ErrLog

        $ready = $false

        for ($i = 0; $i -lt 60; $i++) {
            Start-Sleep -Seconds 2
            $listener = Get-NetTCPConnection -LocalPort 5000 -State Listen -ErrorAction SilentlyContinue
            if ($listener) {
                $ready = $true
                break
            }
        }

        if (!$ready) {
            "$(Get-Date -Format s) - Servidor não abriu a porta 5000." |
                Out-File $ErrLog -Append -Encoding utf8
            Start-Sleep -Seconds 30
        }
    }

    Start-Sleep -Seconds 15
}