const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 750,
    minWidth: 700,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    titleBarStyle: 'hidden',
    titleBarOverlay: {
      color: '#0d0d1a',
      symbolColor: '#a78bfa',
      height: 36,
    },
    backgroundColor: '#0d0d1a',
    icon: path.join(__dirname, 'assets', 'icon.png'),
  });

  mainWindow.loadFile('index.html');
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

ipcMain.handle('save-answers', async (event, answers) => {
  const { filePath, canceled } = await dialog.showSaveDialog(mainWindow, {
    title: 'Зберегти відповіді',
    defaultPath: path.join(app.getPath('documents'), 'survey_results.txt'),
    filters: [
      { name: 'Текстовий файл', extensions: ['txt'] },
      { name: 'JSON', extensions: ['json'] },
    ],
  });

  if (canceled || !filePath) return { success: false };

  const ext = path.extname(filePath).toLowerCase();
  let content;

  if (ext === '.json') {
    const data = {
      date: new Date().toLocaleString('uk-UA'),
      survey: 'Опитування: Ігрова індустрія',
      answers,
    };
    content = JSON.stringify(data, null, 2);
  } else {
    const lines = [
      '============================================',
      '   ОПИТУВАННЯ: ІГРОВА ІНДУСТРІЯ',
      `   Дата: ${new Date().toLocaleString('uk-UA')}`,
      '============================================',
      '',
    ];
    answers.forEach((a, i) => {
      lines.push(`Питання ${i + 1}: ${a.question}`);
      lines.push(`Відповідь:  ${a.answer || '(не вказано)'}`);
      lines.push('');
    });
    content = lines.join('\n');
  }

  fs.writeFileSync(filePath, content, 'utf-8');
  return { success: true, filePath };
});
