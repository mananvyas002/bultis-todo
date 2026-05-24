#!/bin/bash
set -e
echo ""
echo "╔══════════════════════════════════════╗"
echo "║     Bulti's ToDo — Installer         ║"
echo "╚══════════════════════════════════════╝"
echo ""

# Check Node
if ! command -v node &> /dev/null; then
  echo "[!] Node.js not found. Installing via nvm..."
  curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
  export NVM_DIR="$HOME/.nvm"
  source "$NVM_DIR/nvm.sh"
  nvm install --lts
fi

echo "[1/4] Installing npm dependencies..."
npm install --legacy-peer-deps

echo "[2/4] Building React app..."
npm run build

echo "[3/4] Packaging as AppImage + .deb..."
npm run dist

echo "[4/4] Installing .desktop launcher..."
APPIMAGE=$(ls dist/*.AppImage 2>/dev/null | head -1)
DEB=$(ls dist/*.deb 2>/dev/null | head -1)

if [ -n "$DEB" ]; then
  echo "  Installing .deb: $DEB"
  sudo dpkg -i "$DEB"
elif [ -n "$APPIMAGE" ]; then
  echo "  Installing AppImage: $APPIMAGE"
  mkdir -p ~/Applications
  cp "$APPIMAGE" ~/Applications/BultisToDo.AppImage
  chmod +x ~/Applications/BultisToDo.AppImage

  mkdir -p ~/.local/share/applications
  cat > ~/.local/share/applications/bultistodo.desktop << DESK
[Desktop Entry]
Version=1.0
Type=Application
Name=Bulti's ToDo
Comment=Floating always-on-top task manager
Exec=$HOME/Applications/BultisToDo.AppImage
Icon=checkbox-checked
Categories=Utility;
StartupNotify=false
Terminal=false
DESK
  update-desktop-database ~/.local/share/applications 2>/dev/null || true
fi

echo ""
echo "✓ Done! Search 'Bulti' in Activities to launch."
