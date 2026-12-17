
#!/usr/bin/env bash

set -e

echo "================================"
echo "       ShieldX Installer"
echo "================================"

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo ""
echo "Checking ShieldX files..."

REQUIRED_FILES=("manifest.json" "popup.html" "popup.js" "style.css")

for file in "${REQUIRED_FILES[@]}"; do
    if [ ! -f "$PROJECT_DIR/$file" ]; then
        echo "ERROR: Missing $file"
        exit 1
    fi
done

echo ""
echo "All required files found!"
echo "ShieldX is ready."

echo ""
echo "Next step:"
echo "1. Open Chrome"
echo "2. Visit chrome://extensions"
echo "3. Enable Developer mode"
echo "4. Select Load unpacked"
echo "5. Choose this ShieldX folder"

echo ""
echo "Installation preparation completed!"
