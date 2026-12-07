param([switch]$ExportAndroid)
$ErrorActionPreference = 'Stop'
$mobileRoot = Split-Path -Parent $PSScriptRoot
Push-Location $mobileRoot
try {
    Write-Host '1. Dependencias instaladas'
    & npm.cmd ls --depth=0
    if ($LASTEXITCODE -ne 0) { throw 'Dependencias incompletas: ejecutar npm ci' }
    Write-Host '2. TypeScript'
    & npm.cmd run typecheck
    if ($LASTEXITCODE -ne 0) { throw 'TypeScript no aprobó' }
    Write-Host '3. Componentes, API, sesión y SQLite (Jest)'
    & npm.cmd test -- --watch=false --testTimeout=15000
    if ($LASTEXITCODE -ne 0) { throw 'Jest no aprobó' }
    Write-Host '4. Dominio y configuración (Vitest)'
    & npm.cmd run test:domain
    if ($LASTEXITCODE -ne 0) { throw 'Vitest no aprobó' }
    Write-Host '5. Compatibilidad de Expo'
    & npm.cmd run doctor
    if ($LASTEXITCODE -ne 0) { throw 'Expo Doctor no aprobó: revisar red y diagnóstico' }
    & npx.cmd --no-install expo install --check
    if ($LASTEXITCODE -ne 0) { throw 'Versiones incompatibles con Expo' }
    Write-Host '6. Configuración pública (no se imprimen valores del entorno)'
    & npx.cmd --no-install expo config --type public --json | Out-Null
    if ($LASTEXITCODE -ne 0) { throw 'Configuración Expo inválida' }
    if ($ExportAndroid) {
        & npm.cmd run export:android
        if ($LASTEXITCODE -ne 0) { throw 'Exportación Android fallida' }
    }
    Write-Host 'Preflight correcto. No genera APK, no inicia sesión ni publica. Probar Android y backend; leer ENTREGA_FINAL.md.'
} finally { Pop-Location }
