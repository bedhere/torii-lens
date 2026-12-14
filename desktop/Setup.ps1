#Requires -Version 7.0
[CmdletBinding()]
param([string]$Package)
$ErrorActionPreference = 'Stop'
if (!$IsWindows -or ![Environment]::Is64BitProcess -or [System.Runtime.InteropServices.RuntimeInformation]::ProcessArchitecture -ne 'X64') {
    throw 'Use a Windows x64 PowerShell 7 process.'
}
$folder = Join-Path $PSScriptRoot '.sdk'
[void][IO.Directory]::CreateDirectory($folder)
$version = '1.0.4370.26'
$checksum = '1C0DACAC84B70109B3FD42F90C53A0BA942ABC3A87590D7A4E0CCD86E4A06CF4'
$files = @(
    'lib_manual/netcoreapp3.0/Microsoft.Web.WebView2.Core.dll'
    'lib_manual/netcoreapp3.0/Microsoft.Web.WebView2.WinForms.dll'
    'runtimes/win-x64/native/WebView2Loader.dll'
    'LICENSE.txt'
    'NOTICE.txt'
)
$missing = $files | Where-Object { !(Test-Path -LiteralPath (Join-Path $folder ([IO.Path]::GetFileName($_)))) }
if($missing -or $Package){
    if(!$Package){
        $url = "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$version/microsoft.web.webview2.$version.nupkg"
        $Package = Join-Path $folder "WebView2.$version.nupkg"
        if(!(Test-Path -LiteralPath $Package) -or (Get-FileHash -LiteralPath $Package).Hash -ne $checksum){
            & curl.exe --fail --location --silent --show-error --retry 2 --max-time 240 --output $Package $url
            if($LASTEXITCODE -ne 0){throw 'WebView2 SDK download failed.'}
        }
    }
    if((Get-FileHash -LiteralPath $Package).Hash -ne $checksum){ throw 'Unexpected WebView2 SDK checksum.' }
    $zip = [IO.Compression.ZipFile]::OpenRead((Resolve-Path -LiteralPath $Package).Path)
    try {
        foreach($file in $files){
            $target = Join-Path $folder ([IO.Path]::GetFileName($file))
            [IO.Compression.ZipFileExtensions]::ExtractToFile($zip.GetEntry($file),$target,$true)
        }
    } finally { $zip.Dispose() }
}
$pwsh = Join-Path $PSHOME 'pwsh.exe'
& $pwsh -NoProfile -STA -File (Join-Path $PSScriptRoot 'Atelier.ps1') -CompileOnly
if($LASTEXITCODE -ne 0){ throw 'WebView2 host compilation failed.' }
$compiler = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
$bootstrap = Join-Path $folder 'LocalLauncher.cs'
$out = Join-Path $PSScriptRoot 'ToriiLens.exe'
$src = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'Launcher.cs'))
[IO.File]::WriteAllText($bootstrap,$src.Replace('__PWSH_PATH__',$pwsh),[Text.UTF8Encoding]::new($true))
& $compiler /nologo /target:winexe /platform:x64 /reference:System.Windows.Forms.dll "/out:$out" $bootstrap
if($LASTEXITCODE -ne 0){throw 'Launcher compilation failed.'}
Write-Output "Ready  $out"