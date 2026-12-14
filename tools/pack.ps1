# Build from any working directory. Only files explicitly listed below can enter the archive.
[CmdletBinding()]
param(
    [ValidatePattern('^[^\\/:*?"<>|]+\.zip$')]
    [string]$OutputName = 'torii-lens-source.zip'
)
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$root = Split-Path -Parent $PSScriptRoot
$target = Join-Path $root $OutputName
$entries = @(
    '.gitignore'
    '.gitattributes'
    'README.md'
    'REFERENCES.md'
    'package.json'
    'package-lock.json'
    'index.html'
    'gallery.html'
    'overview.jpg'
    'preview.webp'
    'desktop/README.md'
    'src/album.css'
    'src/album.html'
    'src/album.js'
    'src/captions.css'
    'src/captions.js'
    'src/clay.js'
    'src/clouds.webp'
    'src/craft.js'
    'src/cyber.js'
    'src/ferry.js'
    'src/gate.glsl'
    'src/gate.js'
    'src/glass.js'
    'src/landscape.glsl'
    'src/lanterns.js'
    'src/lenses.js'
    'src/main.js'
    'src/minimal.js'
    'src/nature.js'
    'src/paper.js'
    'src/particles.js'
    'src/pixel.js'
    'src/play.css'
    'src/play.html'
    'src/print.js'
    'src/scene.js'
    'src/sky.glsl'
    'src/sky.js'
    'src/styles.js'
    'src/world.js'
    'tools/art.mjs'
    'tools/build.mjs'
    'tools/check.mjs'
    'tools/gallery.mjs'
    'tools/gallerycheck.mjs'
    'tools/overview.mjs'
    'tools/pack.ps1'
    'tools/preview.mjs'
    'tools/serve.mjs'
    'desktop/Atelier.cs'
    'desktop/Atelier.ps1'
    'desktop/Launcher.cs'
    'desktop/Setup.ps1'
    foreach ($style in @('base','ink','snow','manga','bauhaus','cyber','minimal','clay','pixel','glass','paper','demo')) {
        "plates/${style}0.webp"
        "plates/${style}1.webp"
    }
)

# Fail before replacing an earlier working package. Do not follow symlinks or junctions.
foreach ($directory in @('plates','desktop','src','tools')) {
    $folder = Get-Item -LiteralPath (Join-Path $root $directory) -Force
    if (!$folder.PSIsContainer -or ($folder.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
        throw "Unexpected source directory: $directory"
    }
}
if (Test-Path -LiteralPath $target) {
    $previous = Get-Item -LiteralPath $target -Force
    if ($previous.PSIsContainer -or ($previous.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
        throw "Invalid ZIP destination: $target"
    }
}
$sources = [Collections.Generic.Dictionary[string,object]]::new([StringComparer]::Ordinal)
foreach ($name in $entries) {
    $file = Get-Item -LiteralPath (Join-Path $root $name) -Force
    if ($file.PSIsContainer -or ($file.Attributes -band [IO.FileAttributes]::ReparsePoint) -or $file.Length -eq 0) {
        throw "Missing, linked or empty source: $name"
    }
    $sources.Add($name, [pscustomobject]@{
        File = $file.FullName
        Size = $file.Length
        Hash = (Get-FileHash -Algorithm SHA256 -LiteralPath $file.FullName).Hash
    })
}

$staging = Join-Path $root ('.torii-' + [Guid]::NewGuid().ToString('N') + '.tmp')
try {
    $zip = [IO.Compression.ZipFile]::Open($staging, [IO.Compression.ZipArchiveMode]::Create)
    try {
        foreach ($name in $entries) {
            [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
                $zip, $sources[$name].File, $name, [IO.Compression.CompressionLevel]::Optimal)
        }
    } finally { $zip.Dispose() }

    $zip = [IO.Compression.ZipFile]::OpenRead($staging)
    try {
        if ($zip.Entries.Count -ne $sources.Count) { throw 'Archive entry count mismatch.' }
        $seen = [Collections.Generic.HashSet[string]]::new([StringComparer]::Ordinal)
        foreach ($entry in $zip.Entries) {
            $name = $entry.FullName
            if (!$sources.ContainsKey($name) -or !$seen.Add($name)) { throw "Unexpected or repeated entry: $name" }
            if ($entry.Length -ne $sources[$name].Size) { throw "Length mismatch: $name" }
            $stream = $entry.Open()
            try { $digest = (Get-FileHash -InputStream $stream -Algorithm SHA256).Hash }
            finally { $stream.Dispose() }
            if ($digest -ne $sources[$name].Hash) { throw "SHA-256 mismatch: $name" }
        }
    } finally { $zip.Dispose() }

    if ([IO.File]::Exists($target)) { [IO.File]::Replace($staging, $target, [NullString]::Value) }
    else { [IO.File]::Move($staging, $target) }
} finally {
    if ([IO.File]::Exists($staging)) { [IO.File]::Delete($staging) }
}

[pscustomobject]@{
    Archive = $target
    VerifiedFiles = $entries.Count
    Plates = ($entries -like 'plates/*').Count
    Bytes = (Get-Item -LiteralPath $target).Length
    SHA256 = (Get-FileHash -LiteralPath $target -Algorithm SHA256).Hash
}