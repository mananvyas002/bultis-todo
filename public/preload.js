const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electron', {
  minimize:     ()  => ipcRenderer.send('minimize'),
  close:        ()  => ipcRenderer.send('close'),
  setOpacity:   (v) => ipcRenderer.send('set-opacity', v),
  setAlwaysTop: (v) => ipcRenderer.send('set-always-top', v),
  loadTasks:    ()  => ipcRenderer.invoke('load-tasks'),
  saveTasks:    (t) => ipcRenderer.send('save-tasks', t),
  dragStart:    (p) => ipcRenderer.send('drag-start', p),
  dragMove:     (p) => ipcRenderer.send('drag-move', p),
  dragEnd:      ()  => ipcRenderer.send('drag-end'),
})
