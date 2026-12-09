param(
    [switch]$Tunnel,
    [switch]$Check
)

$ErrorActionPreference = 'Stop'

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$nodeDirectory = Join-Path $projectRoot '.tools\node-v24.22.3-win-x64'
$nodeExecutable = Join-Path $nodeDirectory 'node.exe'
$npmExecutable = Join-Path $nodeDirectory 'npm.cmd'
$npxExecutable = Join-Path $nodeDirectory 'npx.cmd'

if (Test-Path -LiteralPath $nodeExecutable) {
    $env:PATH = "$nodeDirectory;$env:PATH"
}
else {
    $systemNode = Get-Command node.exe -ErrorAction SilentlyContinue
    $systemNpm = Get-Command npm.cmd -ErrorAction SilentlyContinue
    $systemNpx = Get-Command npx.cmd -ErrorAction SilentlyContinue
    if (!$systemNode -or !$systemNpm -or !$systemNpx) {
        throw 'Node.js tidak ditemukan. Pasang Node.js 22.13 atau lebih baru, lalu jalankan kembali.'
    }
    $nodeExecutable = $systemNode.Source
    $npmExecutable = $systemNpm.Source
    $npxExecutable = $systemNpx.Source
}

Push-Location $projectRoot
try {
    if (!(Test-Path -LiteralPath (Join-Path $projectRoot 'node_modules\expo'))) {
        Write-Host 'Dependensi belum tersedia. Memasang paket proyek...'
        & $npmExecutable install
        if ($LASTEXITCODE -ne 0) { throw "npm install gagal (kode $LASTEXITCODE)." }
    }

    if ($Check) {
        & $npxExecutable expo install --check
        if ($LASTEXITCODE -ne 0) { throw "Pemeriksaan dependensi Expo gagal (kode $LASTEXITCODE)." }
        & $npmExecutable run typecheck
        if ($LASTEXITCODE -ne 0) { throw "Pemeriksaan TypeScript gagal (kode $LASTEXITCODE)." }
        & $npxExecutable expo-doctor
        if ($LASTEXITCODE -ne 0) { throw "Expo Doctor menemukan masalah (kode $LASTEXITCODE)." }
        return
    }

    if ($Tunnel) {
        & $npxExecutable expo start --tunnel
    }
    else {
        & $npxExecutable expo start
    }
    if ($LASTEXITCODE -ne 0) { throw "Expo gagal dijalankan (kode $LASTEXITCODE)." }
}
finally {
    Pop-Location
}
