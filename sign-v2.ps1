[CmdletBinding()]
param(
    [Parameter(Mandatory)][string]$InputApk,
    [Parameter(Mandatory)][string]$OutputApk,
    [Parameter(Mandatory)][string]$KeyStore,
    [Parameter(Mandatory)][string]$KeyAlias,
    [ValidatePattern('^[a-fA-F0-9]{64}$')]
    [string]$CertificateSha256 = 'e318f001e642b58a724409d9ba5cad3ab4f503e4fbdc03fbb498d0ad1ed5ef68'
)

$ErrorActionPreference = 'Stop'
$source = (Resolve-Path -LiteralPath $InputApk).Path
$key = (Resolve-Path -LiteralPath $KeyStore).Path
$target = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($OutputApk)
if (Test-Path -LiteralPath $target) { throw 'Choose a new output file.' }
if ([IO.Path]::GetExtension($target) -ne '.apk') { throw 'Expected an .apk output.' }

$signer = Join-Path $env:ANDROID_HOME 'build-tools/35.0.0/apksigner.bat'
$tools = Join-Path $env:ANDROID_HOME 'build-tools/37.0.0'
$staging = Join-Path (Split-Path $target) ("rafa-" + [Guid]::NewGuid().ToString('N') + ".apk")

# Let apksigner prompt locally unless the caller supplies a password via the environment.
$passArgs = @()
if ($env:RAFA_STORE_PASS) { $passArgs = @('--ks-pass', 'env:RAFA_STORE_PASS') }
try {
    & $signer sign --ks $key --ks-key-alias $KeyAlias @passArgs --v1-signing-enabled true --v2-signing-enabled true --v3-signing-enabled false --v4-signing-enabled false --out $staging $source
    if ($LASTEXITCODE) { throw 'APK signing failed.' }

    # Starting verification at API 23 also exercises the JAR signature. The app still requires API 24.
    $report = & "$tools/apksigner.bat" verify --min-sdk-version 23 --verbose --print-certs $staging
    if ($LASTEXITCODE) { throw 'APK verification failed.' }
    foreach ($pattern in @('^Verified using v1 scheme .*: true$', '^Verified using v2 scheme .*: true$', '^Verified using v3 scheme .*: false$', '^Number of signers: 1$', "certificate SHA-256 digest: $CertificateSha256$")) {
        if (!($report -match $pattern)) { throw "Unexpected signing configuration: $pattern" }
    }
    & "$tools/zipalign.exe" -c -P 16 4 $staging
    if ($LASTEXITCODE) { throw 'APK alignment failed.' }
    [IO.File]::Move($staging, $target)
    Get-FileHash -Algorithm SHA256 -LiteralPath $target
} finally {
    if (Test-Path -LiteralPath $staging) { Remove-Item -LiteralPath $staging }
}
