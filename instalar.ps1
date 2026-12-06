<#
.SYNOPSIS
  Instala el tema "cheatsheets" en Wallpaper Engine (version de Steam).
.DESCRIPTION
  Localiza Steam y la biblioteca que tiene Wallpaper Engine, y copia el tema a
  <biblioteca>\steamapps\common\wallpaper_engine\projects\myprojects\cheatsheets\.
  No necesita administrador y no toca nada fuera de esa carpeta (salvo una carpeta
  temporal en %TEMP% que borra al acabar).
.PARAMETER Zip
  Zip del tema para Wallpaper Engine. Sin el, usa la carpeta del tema junto al script (project.json, temas\cheatsheets o wallpaper-engine) o el zip de la misma carpeta.
.PARAMETER SteamPath
  Carpeta de Steam. Sin ella, se lee del registro (HKCU:\Software\Valve\Steam).
#>
param(
    [string]$Zip,
    [string]$SteamPath
)
$ErrorActionPreference = 'Stop'

function Salir-ConError([string]$mensaje) {
    Write-Host $mensaje -ForegroundColor Red
    exit 1
}

# --- 1. Origen del tema ---
$aqui = $PSScriptRoot
if (-not $aqui) { $aqui = Split-Path -Parent $MyInvocation.MyCommand.Path }
$temporal = $null
$origen = $null

if ($Zip) {
    if (-not (Test-Path -LiteralPath $Zip)) { Salir-ConError "No encuentro el zip: $Zip" }
} elseif (Test-Path (Join-Path $aqui 'project.json')) {
    $origen = $aqui
} elseif (Test-Path (Join-Path $aqui 'temas\cheatsheets\project.json')) {
    $origen = Join-Path $aqui 'temas\cheatsheets'
} elseif (Test-Path (Join-Path $aqui 'wallpaper-engine\project.json')) {
    $origen = Join-Path $aqui 'wallpaper-engine'
} elseif (Test-Path (Join-Path $aqui 'cheatsheets\project.json')) {
    $origen = Join-Path $aqui 'cheatsheets'   # nombre antiguo del repo publico
} else {
    $candidato = Get-ChildItem -Path $aqui -Filter 'cheatsheets-wallpaper-engine-v*.zip' -File -ErrorAction SilentlyContinue |
        Sort-Object Name | Select-Object -Last 1
    if (-not $candidato) {   # nombre antiguo del zip
        $candidato = Get-ChildItem -Path $aqui -Filter 'cheatsheets-v*.zip' -File -ErrorAction SilentlyContinue |
            Sort-Object Name | Select-Object -Last 1
    }
    if (-not $candidato) { Salir-ConError "No encuentro el tema. Pon junto al script el zip cheatsheets-wallpaper-engine-vX.zip o usa -Zip RUTA." }
    $Zip = $candidato.FullName
}

if ($Zip) {
    $temporal = Join-Path ([System.IO.Path]::GetTempPath()) ('cheatsheets-' + [guid]::NewGuid().ToString('N'))
    New-Item -ItemType Directory -Path $temporal | Out-Null
    Expand-Archive -LiteralPath $Zip -DestinationPath $temporal -Force
    $origen = $temporal
}
if (-not (Test-Path (Join-Path $origen 'project.json')) -or -not (Test-Path (Join-Path $origen 'index.html'))) {
    if ($temporal) { Remove-Item $temporal -Recurse -Force -ErrorAction SilentlyContinue }
    Salir-ConError "El tema no es valido: faltan project.json o index.html en $origen"
}

# --- 2. Localizar Wallpaper Engine ---
if (-not $SteamPath) {
    try { $SteamPath = (Get-ItemProperty -Path 'HKCU:\Software\Valve\Steam' -Name SteamPath -ErrorAction Stop).SteamPath } catch { $SteamPath = $null }
}
if (-not $SteamPath -or -not (Test-Path -LiteralPath $SteamPath)) {
    if ($temporal) { Remove-Item $temporal -Recurse -Force -ErrorAction SilentlyContinue }
    Salir-ConError "No encuentro Steam. Si lo tienes en una ruta rara, usa: .\instalar.ps1 -SteamPath 'D:\Steam'"
}
$SteamPath = $SteamPath.Replace('/', '\')

$bibliotecas = New-Object System.Collections.Generic.List[string]
$bibliotecas.Add($SteamPath)
$vdf = Join-Path $SteamPath 'steamapps\libraryfolders.vdf'
if (Test-Path -LiteralPath $vdf) {
    $texto = Get-Content -LiteralPath $vdf -Raw
    foreach ($m in [regex]::Matches($texto, '"path"\s+"([^"]+)"')) {
        $ruta = $m.Groups[1].Value.Replace('\\', '\').Replace('/', '\')
        if (-not $bibliotecas.Contains($ruta)) { $bibliotecas.Add($ruta) }
    }
}

$we = $null
foreach ($b in $bibliotecas) {
    $c = Join-Path $b 'steamapps\common\wallpaper_engine'
    if (Test-Path -LiteralPath $c) { $we = $c; break }
}
if (-not $we) {
    if ($temporal) { Remove-Item $temporal -Recurse -Force -ErrorAction SilentlyContinue }
    Salir-ConError "No encuentro Wallpaper Engine en las bibliotecas de Steam. Este instalador es para la version de Steam."
}

# --- 3. Copiar ---
$destino = Join-Path $we 'projects\myprojects\cheatsheets'
if (Test-Path -LiteralPath $destino) {
    # Windows PowerShell 5.1 sigue las uniones y enlaces al borrar con -Recurse: si algo de la carpeta
    # instalada apunta a otro sitio, se negaria a seguir en vez de borrar lo que hay al otro lado.
    function Buscar-Enlace([string]$dir) {
        foreach ($e in Get-ChildItem -LiteralPath $dir -Force) {
            if ($e.Attributes -band [System.IO.FileAttributes]::ReparsePoint) { return $e.FullName }
            if ($e.PSIsContainer) { $r = Buscar-Enlace $e.FullName; if ($r) { return $r } }
        }
        return $null
    }
    $enlace = $null
    if ((Get-Item -LiteralPath $destino -Force).Attributes -band [System.IO.FileAttributes]::ReparsePoint) { $enlace = $destino }
    else { $enlace = Buscar-Enlace $destino }
    if ($enlace) {
        if ($temporal) { Remove-Item $temporal -Recurse -Force -ErrorAction SilentlyContinue }
        Salir-ConError "No sustituyo $destino porque $enlace es una union o enlace simbolico y borrarlo podria afectar a otra carpeta. Borra la carpeta cheatsheets a mano y vuelve a ejecutar el instalador."
    }
    Write-Host "Ya habia una instalacion en $destino. La sustituyo." -ForegroundColor Yellow
    Remove-Item -LiteralPath $destino -Recurse -Force
}
New-Item -ItemType Directory -Force -Path $destino | Out-Null
# Solo lo que es del tema: si el script esta en una carpeta con mas cosas (Descargas), no se copian.
foreach ($nombre in @('project.json', 'index.html', 'preview.jpg', 'preview.gif', 'LICENSE', 'css', 'js', 'datos')) {
    $ruta = Join-Path $origen $nombre
    if (Test-Path -LiteralPath $ruta) { Copy-Item -LiteralPath $ruta -Destination $destino -Recurse -Force }
}
if ($temporal) { Remove-Item $temporal -Recurse -Force -ErrorAction SilentlyContinue }

Write-Host "Instalado en $destino" -ForegroundColor Green
Write-Host "Para usarlo: abre Wallpaper Engine -> Instalados -> Cheat sheets."
exit 0
