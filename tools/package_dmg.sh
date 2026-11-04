#!/bin/bash
set -e

DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )/.." && pwd )"
cd "$DIR"

VERSION="2.0.0"
APP_NAME="Comic Radar OS"
APP_PATH="$DIR/dist/$APP_NAME.app"
DMG_NAME="ComicRadarOS-$VERSION.dmg"
DMG_PATH="$DIR/dist/$DMG_NAME"
TEMP_DMG_DIR="$DIR/build/dmg_temp"

if [ ! -d "$APP_PATH" ]; then
    echo "Error: $APP_PATH does not exist. Run PyInstaller build first."
    exit 1
fi

echo "=========================================================="
echo " Packaging $APP_NAME into Single-File Installer ($DMG_NAME)"
echo "=========================================================="

rm -rf "$TEMP_DMG_DIR" "$DMG_PATH"
mkdir -p "$TEMP_DMG_DIR"

# 1. Copy .app bundle into staging directory
cp -R "$APP_PATH" "$TEMP_DMG_DIR/"

# 2. Add symlink to /Applications for Drag-and-Drop
ln -s /Applications "$TEMP_DMG_DIR/Applications"

# 3. Create compressed DMG using hdiutil
hdiutil create -volname "$APP_NAME" \
               -srcfolder "$TEMP_DMG_DIR" \
               -ov -format UDZO \
               "$DMG_PATH"

# 4. Clean up temporary directory
rm -rf "$TEMP_DMG_DIR"

echo "=========================================================="
echo " SUCCESS: Single-File Installer Created at:"
echo " $DMG_PATH"
echo " Size: $(du -sh "$DMG_PATH" | cut -f1)"
echo " SHA256: $(shasum -a 256 "$DMG_PATH" | cut -d ' ' -f 1)"
echo "=========================================================="
