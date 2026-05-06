const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  saveAnswers: (answers) => ipcRenderer.invoke('save-answers', answers),
});
