const { app, BrowserWindow, shell } = require('electron');
const path = require('path');

const APP_URL = process.env.AGROFY_APP_URL || 'http://localhost:8080';

function createWindow() {
  const win = new BrowserWindow({
    width: 1360,
    height: 860,
    minWidth: 380,
    minHeight: 620,
    backgroundColor: '#020617',
    title: 'Agrofy — AI Market Intelligence',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  win.loadURL(APP_URL).catch(() => {
    win.loadFile(path.join(__dirname, 'www', 'index.html'));
  });

  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
