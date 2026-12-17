
#!/usr/bin/env bash

set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "================================"
echo "       ShieldX Installer"
echo "================================"

echo ""
echo "[1/3] Checking required files..."

REQUIRED_FILES=(
  "manifest.json"
  "popup.html"
  "popup.js"
  "style.css"
)

for file in "${REQUIRED_FILES[@]}"; do
  if [[ ! -f "$PROJECT_DIR/$file" ]]; then
    echo "ERROR: Missing required file: $file"
    exit 1
  fi
done

echo "All required files found."

echo ""
echo "[2/3] Validating manifest..."

if ! command -v python3 >/dev/null 2>&1; then
  echo "ERROR: Python 3 is required to validate manifest.json."
  exit 1
fi

python3 - "$PROJECT_DIR/manifest.json" <<'PY'
import json
import sys

try:
    with open(sys.argv[1], encoding="utf-8") as f:
        manifest = json.load(f)

    if manifest.get("manifest_version") != 3:
        raise ValueError("Expected Manifest Version 3")

    if not manifest.get("name"):
        raise ValueError("Missing extension name")

    if not manifest.get("version"):
        raise ValueError("Missing extension version")

except Exception as error:
    print(f"Manifest validation failed: {error}")
    sys.exit(1)

print("Manifest JSON is valid.")
PY

echo ""
echo "[3/3] Setup check completed!"

echo ""
echo "ShieldX folder:"
echo "$PROJECT_DIR"

echo ""
echo "NEXT STEPS:"
echo "1. Open Chrome."
echo "2. Visit chrome://extensions"
echo "3. Enable Developer mode."
echo "4. Click Load unpacked."
echo "5. Select the ShieldX folder."

echo ""
echo "ShieldX is ready for manual browser loading!"
