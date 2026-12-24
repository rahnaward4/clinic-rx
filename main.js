const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const fs = require('fs'), path = require('path');
const Database = require('better-sqlite3');
let db, win, file;
function open() {
  file = path.join(app.getPath('userData'), 'clinic.db');
  db = new Database(file);
  db.exec(`CREATE TABLE IF NOT EXISTS patients(code INTEGER PRIMARY KEY,name TEXT,age TEXT,sex TEXT,phone TEXT,created TEXT);
  CREATE TABLE IF NOT EXISTS rx(id INTEGER PRIMARY KEY,code INTEGER,date TEXT,data TEXT);
  CREATE INDEX IF NOT EXISTS i1 ON rx(code); CREATE INDEX IF NOT EXISTS i2 ON rx(date);
  CREATE TABLE IF NOT EXISTS meds(id INTEGER PRIMARY KEY,generic TEXT,brand TEXT DEFAULT '',cls TEXT,form TEXT,strengths TEXT,usage TEXT,UNIQUE(generic,brand));
  CREATE TABLE IF NOT EXISTS templates(name TEXT PRIMARY KEY,data TEXT);
  CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY,value TEXT);`);
  const add = db.prepare("INSERT OR IGNORE INTO meds(generic,cls,form,strengths,usage) VALUES(?,?,?,?,?)");
  db.transaction(() => require('./seed').trim().split('\n').forEach(row => {
    const [cls, form, use, list] = row.split('|');
    list.split(';').forEach(d => { const [g, s] = d.split(':'); add.run(g, cls, form, s, use); });
  }))();
}
ipcMain.handle('all', (e, s, p = []) => db.prepare(s).all(...p));
ipcMain.handle('run', (e, s, p = []) => { db.prepare(s).run(...p); });
ipcMain.handle('print', () => new Promise(r => win.webContents.print({ pageSize: 'A4', printBackground: true }, r)));
ipcMain.handle('backup', async () => {
  const r = await dialog.showSaveDialog(win, { defaultPath: `clinic-backup-${Date.now()}.db` });
  if (r.canceled) return false;
  await db.backup(r.filePath); return true;
});
ipcMain.handle('restore', async () => {
  const r = await dialog.showOpenDialog(win, { properties: ['openFile'] });
  if (r.canceled) return;
  const ok = await dialog.showMessageBox(win, { message: 'Replace current data with this backup?', buttons: ['Cancel', 'Restore'] });
  if (ok.response !== 1) return;
  db.close(); fs.copyFileSync(r.filePaths[0], file); app.relaunch(); app.exit(0);
});
app.whenReady().then(() => {
  open();
  win = new BrowserWindow({ webPreferences: { nodeIntegration: true, contextIsolation: false } });
  win.setMenuBarVisibility(false); win.maximize(); win.loadFile('index.html');
});
app.on('window-all-closed', () => app.quit());
