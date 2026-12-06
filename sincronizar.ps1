# Copia el codigo comun de wallpaper-engine\ a lively\ sin tocar los archivos propios de cada destino:
# project.json (Wallpaper Engine) y LivelyInfo.json / LivelyProperties.json (Lively).
# Uso, desde la raiz del repo: pwsh sincronizar.ps1
# (o: powershell -ExecutionPolicy Bypass -File .\sincronizar.ps1)
$ErrorActionPreference = 'Stop'
$origen = Join-Path $PSScriptRoot 'wallpaper-engine'
$destino = Join-Path $PSScriptRoot 'lively'
if (-not (Test-Path $origen)) { Write-Error "No existe $origen"; exit 1 }
New-Item -ItemType Directory -Force -Path $destino | Out-Null
# /MIR copia y borra lo que ya no existe en el origen; /XF deja intactos los archivos propios de cada destino.
# Codigos de robocopy menores de 8 son correctos.
robocopy $origen $destino /MIR /NJH /NJS /NDL /NP /XF project.json LivelyInfo.json LivelyProperties.json | Out-Null
if ($LASTEXITCODE -ge 8) { Write-Error "robocopy fallo ($LASTEXITCODE)"; exit 1 }
$global:LASTEXITCODE = 0
foreach ($f in 'LivelyInfo.json', 'LivelyProperties.json') {
    if (-not (Test-Path (Join-Path $destino $f))) { Write-Warning "Falta $f en lively\ (es el envoltorio de Lively)" }
}
Write-Host 'Sincronizado: lively\ lleva el mismo codigo que wallpaper-engine\ (sin project.json).'
