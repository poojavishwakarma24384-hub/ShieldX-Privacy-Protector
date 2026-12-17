
$ErrorActionPreference = "Stop"

Write-Host "================================"
Write-Host "       ShieldX Installer"
Write-Host "================================"

$ProjectDir = $PSScriptRoot

Write-Host "`nChecking ShieldX files..."

$RequiredFiles = @(
    "manifest.json",
    "popup.html",
    "popup.js",
    "style.css"
)

foreach ($File in $RequiredFiles) {
    $Path = Join-Path $ProjectDir $File

    if (-not (Test-Path $Path)) {
        Write-Host "ERROR: Missing $File" -ForegroundColor Red
        exit 1
    }
}

Write-Host "`nAll required files found!" -ForegroundColor Green
Write-Host "ShieldX is ready!"

Write-Host "`nNext steps:"
Write-Host "1. Open Chrome"
Write-Host "2. Visit chrome://extensions"
Write-Host "3. Enable Developer mode"
Write-Host "4. Select Load unpacked"
Write-Host "5. Choose this ShieldX folder"

Write-Host "`nInstallation preparation completed!" -ForegroundColor Green
