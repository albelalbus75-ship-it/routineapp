$ErrorActionPreference = "Stop"

$RepoRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$AndroidDir = $PSScriptRoot

if (-not $env:JAVA_HOME) {
    $DefaultJdk = Join-Path $env:USERPROFILE ".jdks\jbr-21.0.11"
    if (Test-Path $DefaultJdk) {
        $env:JAVA_HOME = $DefaultJdk
    }
}

Write-Host "==> 1. Building web bundle into android-app/app/src/main/assets/www ..."
Push-Location (Join-Path $AndroidDir "web-shell")
try {
    if (-not (Test-Path "node_modules")) {
        & npm install --no-package-lock
        if ($LASTEXITCODE -ne 0) { throw "npm install failed." }
    }
    & npx vite build --config (Join-Path $AndroidDir "web-shell\vite.android.config.ts")
    if ($LASTEXITCODE -ne 0) { throw "Vite build failed." }
} finally {
    Pop-Location
}

Write-Host "==> 2. Building Android Debug APK ..."
Push-Location $AndroidDir
try {
    & .\gradlew.bat assembleDebug
    if ($LASTEXITCODE -ne 0) { throw "Gradle assembleDebug failed." }
} finally {
    Pop-Location
}

$ApkPath = Join-Path $AndroidDir "app\build\outputs\apk\debug\app-debug.apk"
Write-Host "==> APK ready at: $ApkPath"
