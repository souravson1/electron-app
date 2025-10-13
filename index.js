const electron = require('electron');
const path = require('path');

const { app, BrowserWindow, Menu, ipcMain } = electron;

let mainWindow;
let addWindow;

app.on('ready', ()=>{
    mainWindow = new BrowserWindow({
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,  // 👈 keeps renderer safe
            nodeIntegration: false,
        }
    });
    mainWindow.loadURL(`file://${ __dirname }/main.html`);
    mainWindow.on('closed', () => app.quit());

    const mainMenu = Menu.buildFromTemplate(menuTemplate);
    Menu.setApplicationMenu(mainMenu);
});

function addTodoWindow(){
    addWindow = new BrowserWindow({
            width: 300,
            height: 200,
            title: 'Add New Todo',
            webPreferences: {
                preload: path.join(__dirname, 'preload.js'), // ✅ preload file path
                contextIsolation: true,                      // ✅ for security
                nodeIntegration: false                       // ✅ keep this false
            }
    });
    addWindow.loadURL(`file://${ __dirname }/add.html`);
    addWindow.on('closed', () => addWindow = null);
}

ipcMain.on('todo:add', (event, todo) => {
    mainWindow.webContents.send('todo:add', todo)
    addWindow.close();
});

const menuTemplate = [
    {
        label: 'File',
        submenu: [
            {
                label: 'New Todo',
                click(){
                    addTodoWindow();
                }
            },
            {
                label: 'Clear Todo',
                click(){
                    mainWindow.webContents.send('todo:clear');
                }
            },
            {
                label: 'Quit',
                accelerator: (()=>{
                    if(process.platform === 'darwin'){
                        return 'Command+Q';
                    } else {
                        return 'Ctrl+Q';
                    }
                })(),
                click(){
                    app.quit();
                }
            }
        ]
    }
];

if(process.platform === 'darwin'){
    menuTemplate.unshift({
        label: app.name,
        submenu: [{ role: 'about' }]
    });
}

if (process.env.NODE_ENV != 'production') {
    menuTemplate.push({
        label: 'View',
        submenu: [
            { role: 'reload' },
            {
                label: 'Toggle Developer Tools',
                accelerator: process.platform === 'darwin' ? 'Command+Alt+I' : 'Ctrl+Shift+I',
                click(item, focusedWindow){
                    focusedWindow.toggleDevTools();
                }
            }
        ]
    });
}