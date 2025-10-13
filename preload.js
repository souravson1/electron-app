const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  sendTodo: (todo) => ipcRenderer.send('todo:add', todo),
  receiveTodo: (callback) => ipcRenderer.on('todo:add', (event, todo) => callback(todo)),
  onClearTodos: (callback) => ipcRenderer.on('todo:clear', callback)
});
