#!/bin/bash
# Installs Comic Radar OS.app onto the user's Desktop
SOURCE="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )/Comic Radar OS.app"
TARGET="$HOME/Desktop/Comic Radar OS.app"

echo "Installing Comic Radar OS to: $TARGET"
rm -rf "$TARGET"
cp -R "$SOURCE" "$TARGET"
chmod +x "$TARGET/Contents/MacOS/launcher"
echo "Success! Comic Radar OS desktop app icon installed to your Desktop."
