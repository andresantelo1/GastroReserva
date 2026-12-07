param(
    [string]$PostgresBin = 'C:\Program Files\PostgreSQL\17\bin',
    [string]$JavaHome = 'C:\Users\antel\.jdks\temurin-21.0.12',
    [ValidateSet('clientes', 'reservas', 'sesion', 'offline', 'fotos', 'app')][string]$Scenario = 'clientes'
)
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$jar = Join-Path $projectRoot 'target\gastroreserva-backend1-0.0.1-SNAPSHOT.jar'
if (!(Test-Path -LiteralPath $jar)) { throw 'Primero ejecutar mvnw.cmd verify con Java 21.' }
if (Get-ChildItem (Join-Path $projectRoot 'src\main') -Recurse -File | Where-Object LastWriteTime -gt (Get-Item $jar).LastWriteTime) {
    throw 'El JAR está desactualizado: ejecutar mvnw.cmd verify antes de probar.'
}
foreach ($exe in @('initdb.exe', 'pg_ctl.exe', 'createdb.exe')) {
    if (!(Test-Path (Join-Path $PostgresBin $exe))) { throw "No se encontró $exe" }
}
if (!(Test-Path (Join-Path $JavaHome 'bin\java.exe'))) { throw 'Indique Java 21.' }
function PuertoLibre {
    $listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
    $listener.Start(); $port = $listener.LocalEndpoint.Port; $listener.Stop(); return $port
}
$guide = if ($Scenario -eq 'app') { 'app' } elseif ($Scenario -eq 'fotos') { '13' } elseif ($Scenario -eq 'offline') { '12' } elseif ($Scenario -eq 'sesion') { '11' } elseif ($Scenario -eq 'reservas') { '10' } else { '09' }
$testRoot = Join-Path ([IO.Path]::GetTempPath()) ('gastro-mobile' + $guide + '-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $testRoot | Out-Null
$dataDir = Join-Path $testRoot 'data'
$dbPort = PuertoLibre
$apiPort = PuertoLibre
while ($apiPort -eq $dbPort) { $apiPort = PuertoLibre }
$values = @{
    DB_URL = "jdbc:postgresql://127.0.0.1:$dbPort/gastro_mobile_test"; DB_USERNAME = 'gastro_test'; DB_PASSWORD = 'temporary-unused'
    JWT_SECRET = ([guid]::NewGuid().ToString('N') + [guid]::NewGuid().ToString('N'))
    ADMIN_EMAIL = 'admin-mobile@ejemplo.test'; ADMIN_PASSWORD = ([guid]::NewGuid().ToString('N') + 'aA1!')
    SERVER_PORT = "$apiPort"; SMOKE_API_URL = "http://127.0.0.1:$apiPort/api"; SMOKE_DISPOSABLE = 'YES'
    FOTOS_DIRECTORIO = (Join-Path $testRoot 'fotos')
}
$saved = @{}; $started = $false; $java = $null; $result = 1
try {
    & (Join-Path $PostgresBin 'initdb.exe') -D $dataDir -U gastro_test --auth=trust --encoding=UTF8 --no-locale
    if ($LASTEXITCODE -ne 0) { throw 'initdb falló' }
    # Aislar los handles: el servicio no debe mantener abierta la tubería del ejecutor.
    $pgStart = Start-Process -FilePath (Join-Path $PostgresBin 'pg_ctl.exe') -ArgumentList @('-D', ('"' + $dataDir + '"'), '-l', ('"' + (Join-Path $testRoot 'postgres.log') + '"'), '-o', ('"-h 127.0.0.1 -p ' + $dbPort + '"'), '-w', '-t', '30', 'start') -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $testRoot 'pg-start.log') -RedirectStandardError (Join-Path $testRoot 'pg-start-error.log')
    if (!$pgStart.WaitForExit(40000)) { throw 'pg_ctl excedió el tiempo de arranque' }
    if ($pgStart.ExitCode -ne 0) { throw 'PostgreSQL temporal no inició' }
    $started = $true
    & (Join-Path $PostgresBin 'createdb.exe') -h 127.0.0.1 -p $dbPort -U gastro_test gastro_mobile_test
    if ($LASTEXITCODE -ne 0) { throw 'No se pudo crear la base temporal' }
    foreach ($name in $values.Keys) {
        $saved[$name] = [Environment]::GetEnvironmentVariable($name, 'Process')
        [Environment]::SetEnvironmentVariable($name, $values[$name], 'Process')
    }
    $java = Start-Process -FilePath (Join-Path $JavaHome 'bin\java.exe') -ArgumentList @('-jar', ('"' + $jar + '"'), '--server.address=127.0.0.1') -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $testRoot 'spring.log') -RedirectStandardError (Join-Path $testRoot 'spring-error.log')
    $ready = $false
    for ($attempt = 0; $attempt -lt 45; $attempt++) {
        if ($java.HasExited) { throw 'Spring temporal terminó: revisar spring.log' }
        try { $ready = (Invoke-RestMethod ($values.SMOKE_API_URL + '/health') -TimeoutSec 2) -eq 'GastroReserva API funcionando' } catch { }
        if ($ready) { break }
        Start-Sleep -Seconds 1
    }
    if (!$ready) { throw 'Spring temporal no respondió a tiempo' }
    & node (Join-Path $PSScriptRoot "smoke-mobile-$Scenario.mjs")
    $result = $LASTEXITCODE
    if ($result -eq 0 -and $Scenario -in @('reservas', 'fotos')) {
        # Reiniciar sólo nuestra API temporal: comprueba que no era estado de Java en memoria.
        Stop-Process -Id $java.Id; $java.WaitForExit(10000) | Out-Null
        $java = Start-Process -FilePath (Join-Path $JavaHome 'bin\java.exe') -ArgumentList @('-jar', ('"' + $jar + '"'), '--server.address=127.0.0.1') -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $testRoot 'spring-restarted.log') -RedirectStandardError (Join-Path $testRoot 'spring-restarted-error.log')
        $ready = $false
        for ($attempt = 0; $attempt -lt 45; $attempt++) {
            if ($java.HasExited) { throw 'Spring temporal reiniciado terminó' }
            try { $ready = (Invoke-RestMethod ($values.SMOKE_API_URL + '/health') -TimeoutSec 2) -eq 'GastroReserva API funcionando' } catch { }
            if ($ready) { break }
            Start-Sleep -Seconds 1
        }
        if (!$ready) { throw 'Spring temporal no respondió tras reiniciar' }
        & node (Join-Path $PSScriptRoot "smoke-mobile-$Scenario.mjs") --persist
        $result = $LASTEXITCODE
    }
} finally {
    if ($java -and !$java.HasExited) { Stop-Process -Id $java.Id; $java.WaitForExit(10000) | Out-Null }
    if ($started) {
        & (Join-Path $PostgresBin 'pg_ctl.exe') -D $dataDir -m fast -w -t 30 stop
        if ($LASTEXITCODE -ne 0) { $result = 1; Write-Warning 'Revisar apagado de PostgreSQL temporal.' }
    }
    foreach ($name in $saved.Keys) { [Environment]::SetEnvironmentVariable($name, $saved[$name], 'Process') }
    Write-Host "Evidencia temporal: $testRoot. No se modificó la base habitual ni se usaron sus contraseñas."
}
exit $result
