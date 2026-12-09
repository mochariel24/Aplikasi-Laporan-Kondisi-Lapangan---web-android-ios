$ErrorActionPreference = 'Stop'

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$nodeDirectory = Join-Path $projectRoot '.tools\node-v24.22.3-win-x64'
$nodeExecutable = Join-Path $nodeDirectory 'node.exe'
$npmExecutable = Join-Path $nodeDirectory 'npm.cmd'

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
    & $nodeExecutable --version
    & $npmExecutable install
    if ($LASTEXITCODE -ne 0) { throw "npm install gagal (kode $LASTEXITCODE)." }
    & $npxExecutable expo install --check
    if ($LASTEXITCODE -ne 0) { throw "Pemeriksaan dependensi Expo gagal (kode $LASTEXITCODE)." }
}
finally {
    Pop-Location
}
