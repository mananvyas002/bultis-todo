<<<<<<< HEAD
# Bulti's ToDo 📝

A beautiful floating always-on-top task manager built with React + Electron.

![Version](https://img.shields.io/badge/version-1.0.0-7c3aed)
![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-blue)
![License](https://img.shields.io/badge/license-MIT-green)

---

## Features

- 📌 Always-on-top floating window
- 🎨 Opacity slider for the entire window
- ✅ Priority levels — `!!` urgent · `~` normal · `?` someday
- 🔍 Filter tabs — All / Active / Done
- 📊 Live progress bar
- 💾 Tasks saved automatically
- 🪟 Frameless window with drag-to-move

---

## Prerequisites

Install these before anything else:

| Tool | Download |
|------|----------|
| **Node.js** (v18 or higher) | https://nodejs.org |
| **npm** (comes with Node) | included with Node.js |
| **Git** (optional) | https://git-scm.com |

---

## Installation

### Clone or Download

# Download ZIP from GitHub, extract it, then
cd bultis-todo

### Install Dependencies

npm install --legacy-peer-deps

---

## Build & Package

### 🐧 Linux

npm run dist

This produces two files in `dist/`:
- `bultis-todo_1.0.0_amd64.deb` — for Debian/Ubuntu
- `BultisToDo-1.0.0.AppImage` — for any Linux distro

**Install the .deb (Ubuntu/Debian):**
sudo dpkg -i dist/bultis-todo_1.0.0_amd64.deb
Then search **"BultisToDo"** in Activities, or run `bultistodo` in terminal.

**Use the AppImage (any distro):**
chmod +x dist/BultisToDo-1.0.0.AppImage
./dist/BultisToDo-1.0.0.AppImage

**Uninstall:**
sudo dpkg -r bultis-todo

---

### 🍎 macOS

npm run dist -- --mac

This produces in `dist/`:
- `BultisToDo-1.0.0.dmg` — installer
- `BultisToDo-1.0.0-mac.zip` — portable

**Install:**
1. Open `dist/BultisToDo-1.0.0.dmg`
2. Drag **BultisToDo** into your `/Applications` folder
3. Launch from Spotlight (`⌘ Space` → type "BultisToDo")

> **First launch on macOS:** If you see _"App can't be opened because it's from an unidentified developer"_:
> - Right-click the app → **Open** → **Open** again in the dialog
> - Or run: `xattr -cr /Applications/BultisToDo.app`

**Uninstall:**
rm -rf /Applications/BultisToDo.app

---

### 🪟 Windows

npm run dist -- --win

This produces in `dist/`:
- `BultisToDo Setup 1.0.0.exe` — installer
- `BultisToDo 1.0.0.exe` — portable

**Install:**
1. Run `BultisToDo Setup 1.0.0.exe`
2. Follow the installer steps
3. Launch from the Start Menu or Desktop shortcut

> **Windows SmartScreen warning:** Click **"More info"** → **"Run anyway"** — this appears because the app isn't code-signed.

**Uninstall:**
- Settings → Apps → search "BultisToDo" → Uninstall

---

## Development Mode

Run the app without packaging (live reload):

# Terminal 1 — start React dev server
npm start

# Terminal 2 — launch Electron pointing at dev server
NODE_ENV=development npx electron .

---

## Update package.json for Cross-Platform Builds

Make sure your `package.json` build section includes all targets:

"build": {
  "appId": "com.bultis.todo",
  "productName": "BultisToDo",
  "author": {
    "name": "Bulti",
    "email": "bulti@todo.app"
  },
  "files": ["build/**/*", "node_modules/**/*"],
  "linux": {
    "target": ["AppImage", "deb"],
    "category": "Utility"
  },
  "mac": {
    "target": ["dmg", "zip"],
    "category": "public.app-category.productivity"
  },
  "win": {
    "target": ["nsis", "portable"]
  }
}

---

## Project Structure

bultis-todo/
├── public/
│   ├── index.html       # HTML entry point
│   ├── electron.js      # Electron main process
│   ├── preload.js       # Secure IPC bridge
│   └── icon.png         # App icon (256x256)
├── src/
│   ├── index.js         # React entry point
│   ├── index.css        # Global styles
│   └── App.jsx          # Main React component
├── package.json
└── README.md

---

## Task Priority Shortcuts

When typing a task, use prefixes:

| Prefix | Priority | Color |
|--------|----------|-------|
| `!! Fix the bug` | 🔴 Urgent | Red |
| `Write docs` | 🟡 Normal | Yellow |
| `? Clean desktop` | 🟢 Someday | Green |

---

## Data Storage

Tasks are saved automatically to:

| Platform | Location |
|----------|----------|
| Linux | `~/.config/BultisToDo/tasks.json` |
| macOS | `~/Library/Application Support/BultisToDo/tasks.json` |
| Windows | `%APPDATA%\BultisToDo\tasks.json` |
=======
# bultis-todo
>>>>>>> 15653d9c3807b9733a1a3e1246709cf65b72c589
