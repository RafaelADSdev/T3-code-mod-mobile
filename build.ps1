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
$env:T3CODE_MOBILE_VERSION = '1.3.0'
$env:T3CODE_MOBILE_UPDATES_ENABLED = '0'
$env:CI = '1'
$env:EXPO_NO_TELEMETRY = '1'
foreach ($name in 'T3CODE_CLERK_PUBLISHABLE_KEY','T3CODE_CLERK_JWT_TEMPLATE','T3CODE_RELAY_URL') {
    $entry = Get-Content (Join-Path $sourcePath '.env.example') | Where-Object { $_.StartsWith("$name=") }
    if (@($entry).Count -ne 1 -or !$entry.Substring($name.Length + 1)) { throw "Missing public setting: $name" }
    [Environment]::SetEnvironmentVariable($name, $entry.Substring($name.Length + 1), 'Process')
}
Push-Location $sourcePath
try {
    Invoke-BuildStep 'pnpm.cmd' @('install','--frozen-lockfile','--prod=false')
    $env:NODE_ENV = 'production'
    Set-Location $mobile
    Invoke-BuildStep '.\node_modules\.bin\expo.cmd' @('prebuild','--platform','android','--no-install')
    Set-Location android
    Invoke-BuildStep '.\gradlew.bat' @(':app:assembleRelease','-PreactNativeArchitectures=arm64-v8a','-Pandroid.enableBundleCompression=true','-Pexpo.useLegacyPackaging=true','-I', "$PSScriptRoot\windows.gradle",'--max-workers=2','--console=plain')
    Get-Item 'app/build/outputs/apk/release/app-release.apk'
} finally { Pop-Location }
