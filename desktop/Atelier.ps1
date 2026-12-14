[CmdletBinding()]
param([switch]$SmokeTest,[switch]$CompileOnly)
$ErrorActionPreference='Stop'
if ($PSVersionTable.PSVersion.Major -lt 7 -or ![Environment]::Is64BitProcess -or [Threading.Thread]::CurrentThread.GetApartmentState() -ne 'STA') {
    throw 'Use 64-bit PowerShell 7 on Windows with -STA.'
}
$binaryDir = Join-Path $PSScriptRoot '.sdk'
$expected = @{
    'Microsoft.Web.WebView2.Core.dll' = '43319ABB99F77A74CC7E05C987E8E3DC9029BFD95BB2BBB9EEF61C4976998313'
    'Microsoft.Web.WebView2.WinForms.dll' = '8419329E63A8F20C3EBD7ACB45895779D252C06C47A325EB5D21A00C78441FB5'
    'WebView2Loader.dll' = '37996D81F0F3A13E93549F74F722FCE25D70B00E93E4A470C34B75D7231BFD1D'
}
foreach($file in $expected.Keys){
    if ((Get-FileHash -LiteralPath (Join-Path $binaryDir $file)).Hash -ne $expected[$file]) { throw "SDK checksum mismatch: $file" }
}
Add-Type -AssemblyName System.Windows.Forms
[void][Runtime.InteropServices.NativeLibrary]::Load((Join-Path $binaryDir 'WebView2Loader.dll'))
$refs = @((Get-ChildItem -Path (Join-Path $PSHOME 'ref/*.dll')).FullName)
foreach($dll in @('System.Windows.Forms','System.Windows.Forms.Primitives','System.Drawing.Common','System.Private.Windows.Core','System.Private.Windows.GdiPlus')){
    $ref = Join-Path $PSHOME "$dll.dll"
    if(Test-Path -LiteralPath $ref){ $refs += $ref }
}
foreach($dll in @('Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll')){
    $ref = Join-Path $binaryDir $dll
    [void][Reflection.Assembly]::LoadFrom($ref)
    $refs += $ref
}
Add-Type -Path (Join-Path $PSScriptRoot 'Atelier.cs') -ReferencedAssemblies $refs -CompilerOptions "/nowarn:1701,1702"
if(!$CompileOnly){[Atelier]::Run($PSScriptRoot, [bool]$SmokeTest)}