param(
    [string] $OutputDirectory,
    [string] $WebViewSdkDirectory
)
$ErrorActionPreference = 'Stop'
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
if (-not $OutputDirectory) { $OutputDirectory = Join-Path $repo '.cache/windows-game' }
$outputPath = [IO.Path]::GetFullPath($OutputDirectory)
$stage = Join-Path $outputPath 'stage'
[void][IO.Directory]::CreateDirectory($stage)

# Use the original, unmodified x64 Microsoft SDK redistributables. Accept a
# NuGet package directory or this development machine's installed copies.
if (-not $WebViewSdkDirectory) {
    $WebViewSdkDirectory = Join-Path $env:USERPROFILE '.nuget/packages/microsoft.web.webview2/1.0.3967.48'
    if (-not (Test-Path -LiteralPath $WebViewSdkDirectory)) {
        $WebViewSdkDirectory = Join-Path $env:ProgramFiles 'Dell/DTP/DiagnosticsSubAgent'
    }
}
$core = Join-Path $WebViewSdkDirectory 'lib/net462/Microsoft.Web.WebView2.Core.dll'
if (-not (Test-Path -LiteralPath $core)) { $core = Join-Path $WebViewSdkDirectory 'Microsoft.Web.WebView2.Core.dll' }
$loader = Join-Path $WebViewSdkDirectory 'runtimes/win-x64/native/WebView2Loader.dll'
function Copy-Pinned([string] $Source, [string] $Expected, [string] $Destination) {
    if ((Get-FileHash -LiteralPath $Source -Algorithm SHA256).Hash -ne $Expected) {
        throw "The WebView2 SDK file differs from the verified Microsoft binary: $Source"
    }
    Copy-Item -LiteralPath $Source -Destination $Destination -Force
}
Copy-Pinned $core 'FCC07F6B8DDB7C90915DBEAA2D959880BC52266DD49D7FAB082F9DA698F2BF0C' (Join-Path $stage 'Microsoft.Web.WebView2.Core.dll')
Copy-Pinned $loader 'BB5FDA5F2D3AAE5E0977AB28D8A8A00ACFD63D73748AAAC32DAF4FC6645B6677' (Join-Path $stage 'WebView2Loader.dll')

$nodePin = (Get-Content -LiteralPath (Join-Path $repo '.node-version') -Raw).Trim()
if ((& node -p process.versions.node) -ne $nodePin) { throw "Use the project's pinned Node $nodePin." }
$embedded = Join-Path $outputPath 'game.html'
& node (Join-Path $PSScriptRoot 'build-game.mjs') $embedded
if ($LASTEXITCODE -ne 0) { throw 'The desktop game build failed.' }

$compiler = Join-Path $env:ProgramFiles 'dotnet/sdk/10.0.401/Roslyn/bincore/csc.dll'
$framework = Join-Path $env:WINDIR 'Microsoft.NET/Framework64/v4.0.30319'
$exe = Join-Path $stage 'InfinityGalaxy.exe'
$csc = @(
    $compiler, '/nologo', '/noconfig', '/nostdlib+', '/target:winexe', '/platform:x64', '/optimize+', '/deterministic+',
    '/langversion:5', '/utf8output', "/pathmap:$repo=/src",
    "/win32manifest:$(Join-Path $PSScriptRoot 'app.manifest')", "/win32icon:$(Join-Path $PSScriptRoot 'InfinityGalaxy.ico')",
    "/resource:$embedded,MathAdventure.Game", "/out:$exe", "/reference:$core"
)
foreach ($lib in 'mscorlib', 'System', 'System.Core', 'System.Drawing', 'System.Windows.Forms') {
    $csc += "/reference:$(Join-Path $framework ($lib + '.dll'))"
}
$csc += (Join-Path $PSScriptRoot 'InfinityGalaxy.cs')
& dotnet @csc
if ($LASTEXITCODE -ne 0) { throw 'The native Windows host build failed.' }

Copy-Item -LiteralPath (Join-Path $repo 'LICENSE') -Destination (Join-Path $stage 'LICENSE.txt') -Force
Copy-Item -LiteralPath (Join-Path $repo 'public/THIRD_PARTY_NOTICES.txt') -Destination $stage -Force
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'WEBVIEW2-LICENSE.txt') -Destination $stage -Force
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'PLAY.txt') -Destination $stage -Force
$files = 'InfinityGalaxy.exe', 'Microsoft.Web.WebView2.Core.dll', 'WebView2Loader.dll', 'PLAY.txt', 'LICENSE.txt', 'THIRD_PARTY_NOTICES.txt', 'WEBVIEW2-LICENSE.txt'
Add-Type -AssemblyName System.IO.Compression
$archivePath = Join-Path $outputPath 'Math-Adventure-Windows.zip'
# A dated build and the same files at a different location produce the same archive.
$stream = [IO.File]::Open($archivePath, [IO.FileMode]::Create)
try {
    $archive = [IO.Compression.ZipArchive]::new($stream, [IO.Compression.ZipArchiveMode]::Create, $true)
    try {
        foreach ($name in $files) {
            $item = $archive.CreateEntry($name, [IO.Compression.CompressionLevel]::Optimal)
            $item.LastWriteTime = [DateTimeOffset]::new(2000,1,1,0,0,0,[TimeSpan]::Zero)
            $dest = $item.Open()
            $source = [IO.File]::OpenRead((Join-Path $stage $name))
            try { $source.CopyTo($dest) } finally { $source.Dispose(); $dest.Dispose() }
        }
    } finally { $archive.Dispose() }
} finally { $stream.Dispose() }
Write-Output ("Windows package: " + $archivePath)
Write-Output ("SHA-256: " + (Get-FileHash -LiteralPath $archivePath).Hash)
