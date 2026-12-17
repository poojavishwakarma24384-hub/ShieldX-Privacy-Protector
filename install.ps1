
$ErrorActionPreference = "Stop"

$ProjectDir = $PSScriptRoot

Write-Host "================================"
Write-Host "       ShieldX Installer"
Write-Host "================================"

Write-Host "`n[1/3] Checking required files..."

$RequiredFiles = @(
    "manifest.json",
    "popup.html",
    "popup.js",
    "style.css"
)

foreach ($File in $RequiredFiles) {
    $Path = Join-Path $ProjectDir $File

    if (-not (Test-Path $Path -PathType Leaf)) {
        Write-Host "ERROR: Missing required file: $File" -ForegroundColor Red
        exit 1
    }
}

Write-Host "All required files found." -ForegroundColor Green

Write-Host "`n[2/3] Validating manifest..."

$ManifestPath = Join-Path $ProjectDir "manifest.json"

try {
    $Manifest = Get-Content $ManifestPath -Raw | ConvertFrom-Json

    if ($Manifest.manifest_version -ne 3) {
        throw "Expected Manifest Version 3."
    }

    if (-not $Manifest.name) {
        throw "Missing extension name."
    }

    if (-not $Manifest.version) {
        throw "Missing extension version."
    }
}
catch {
    Write-Host "Manifest validation failed: $_" -ForegroundColor Red
    exit 1
}

Write-Host "Manifest JSON is valid." -ForegroundColor Green

Write-Host "`n[3/3] Setup check completed!"

Write-Host "`nShieldX folder:"
Write-Host $ProjectDir

Write-Host "`nNEXT STEPS:"
Write-Host "1. Open Chrome."
Write-Host "2. Visit chrome://extensions"
Write-Host "3. Enable Developer mode."
Write-Host "4. Click Load unpacked."
Write-Host "5. Select the ShieldX folder."

Write-Host "`nShieldX is ready for manual browser loading!" -ForegroundColor Green
