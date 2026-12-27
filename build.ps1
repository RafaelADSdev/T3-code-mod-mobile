param([Parameter(Mandatory=$true)][string]$Source)
$ErrorActionPreference = 'Stop'
function Invoke-BuildStep {
    param([string]$Exe, [string[]]$Arguments)
    & $Exe @Arguments
    if ($LASTEXITCODE -ne 0) { throw "Failed: $Exe $Arguments" }
}
$sourcePath = (Resolve-Path -LiteralPath $Source).Path
$mobile = Join-Path $sourcePath 'apps/mobile'
if (!(Test-Path (Join-Path $mobile 'assets/rafa/icon.png'))) { throw 'Run prepare.mjs first.' }
if (Test-Path (Join-Path $mobile 'android')) { throw 'Use a fresh source directory for a new prebuild.' }
$env:RAFA_CXX_DIR = Join-Path ([IO.Path]::GetPathRoot($sourcePath)) ("rc-" + [guid]::NewGuid().ToString('N').Substring(0,6))
$env:APP_VARIANT = 'preview'
$env:T3CODE_MOBILE_VERSION = '1.0.0'
$env:T3CODE_MOBILE_UPDATES_ENABLED = '0'
$env:CI = '1'
$env:EXPO_NO_TELEMETRY = '1'
Push-Location $sourcePath
try {
    Invoke-BuildStep 'pnpm.cmd' @('install','--frozen-lockfile','--prod=false')
    $env:NODE_ENV = 'production'
    Set-Location $mobile
    Invoke-BuildStep '.\node_modules\.bin\expo.cmd' @('prebuild','--platform','android','--no-install')
    Set-Location android
    Invoke-BuildStep '.\gradlew.bat' @(':app:assembleRelease','-PreactNativeArchitectures=arm64-v8a','-Pandroid.enableBundleCompression=true','-Pexpo.useLegacyPackaging=true','-I', "$PSScriptRoot\windows.gradle",'--max-workers=4','--console=plain')
    Get-Item 'app/build/outputs/apk/release/app-release.apk'
} finally { Pop-Location }
