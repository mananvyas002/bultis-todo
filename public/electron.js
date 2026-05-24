const { app, BrowserWindow, ipcMain, screen } = require('electron')
const path = require('path')
const fs = require('fs')
const url = require('url')

const DATA_FILE = path.join(app.getPath('userData'), 'tasks.json')
const isDev = process.env.NODE_ENV === 'development'

let win

function createWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize

  win = new BrowserWindow({
    width: 320,
    height: 580,
    x: width - 340,
    y: 50,
    frame: false,
    transparent: true,
    resizable: true,
    alwaysOnTop: true,
    skipTaskbar: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  if (isDev) {
    win.loadURL('http://localhost:3000')
  } else {
    win.loadURL(url.format({
      pathname: path.join(__dirname, 'index.html'),
      protocol: 'file:',
      slashes: true,
    }))
  }
}

app.whenReady().then(createWindow)
app.on('window-all-closed', () => app.quit())

ipcMain.on('minimize',       () => win.minimize())
ipcMain.on('close',          () => app.quit())
ipcMain.on('set-opacity',    (_, v) => win.setOpacity(v))
ipcMain.on('set-always-top', (_, v) => win.setAlwaysOnTop(v))

ipcMain.handle('load-tasks', () => {
  try { return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')) }
  catch { return [] }
})

ipcMain.on('save-tasks', (_, tasks) => {
  try { fs.writeFileSync(DATA_FILE, JSON.stringify(tasks, null, 2)) }
  catch (e) { console.error('Save error:', e) }
})

ipcMain.on('drag-start', (_, { mouseX, mouseY }) => {
  const [winX, winY] = win.getPosition()
  const onMove = (__, { mouseX: mx, mouseY: my }) => {
    win.setPosition(Math.round(winX + mx - mouseX), Math.round(winY + my - mouseY))
  }
  ipcMain.on('drag-move', onMove)
  ipcMain.once('drag-end', () => ipcMain.removeListener('drag-move', onMove))
})
