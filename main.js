const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const fs = require('fs'), path = require('path');
const Database = require('better-sqlite3');
const guard = require('./guard');
let db, win, file, quitting = false;
function open() {
  file = path.join(app.getPath('userData'), 'clinic.db');
  db = new Database(file);
  db.exec(`CREATE TABLE IF NOT EXISTS patients(code INTEGER PRIMARY KEY,name TEXT,age TEXT,sex TEXT,phone TEXT,created TEXT);
  CREATE TABLE IF NOT EXISTS rx(id INTEGER PRIMARY KEY,code INTEGER,date TEXT,data TEXT);
  CREATE INDEX IF NOT EXISTS i1 ON rx(code); CREATE INDEX IF NOT EXISTS i2 ON rx(date);
  CREATE TABLE IF NOT EXISTS meds(id INTEGER PRIMARY KEY,generic TEXT,brand TEXT DEFAULT '',cls TEXT,form TEXT,strengths TEXT,usage TEXT,UNIQUE(generic,brand));
  CREATE TABLE IF NOT EXISTS templates(name TEXT PRIMARY KEY,data TEXT);
  CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY,value TEXT);`);
  for (const c of ['route','dose','freq','dur']) if (!db.prepare('PRAGMA table_info(meds)').all().some(x => x.name === c)) db.exec(`ALTER TABLE meds ADD COLUMN ${c} TEXT DEFAULT ''`);
  const add = db.prepare("INSERT OR IGNORE INTO meds(generic,cls,form,strengths,usage) VALUES(?,?,?,?,?)");
  if (!db.prepare('SELECT 1 FROM meds LIMIT 1').get()) db.transaction(() => require('./seed').trim().split('\n').forEach(row => {
    const [cls, form, use, list] = row.split('|');
    list.split(';').forEach(d => { const [g, s] = d.split(':'); add.run(g, cls, form, s, use); });
  }))();
}
ipcMain.handle('all', (e, s, p = []) => guard.locked() ? [] : db.prepare(s).all(...p));
ipcMain.handle('run', (e, s, p = []) => { if (guard.locked()) throw new Error('Locked'); db.prepare(s).run(...p); });
ipcMain.handle('print', () => new Promise(r => win.webContents.print({ pageSize: 'A4', printBackground: true }, r)));
const makePdf = () => win.webContents.printToPDF({ pageSize: 'A4', printBackground: true, preferCSSPageSize: true });
ipcMain.handle('pdf', async (e, name) => {
  const r = await dialog.showSaveDialog(win, { defaultPath: `${name || 'prescription'}.pdf`, filters: [{ name: 'PDF', extensions: ['pdf'] }] });
  if (!r.canceled) fs.writeFileSync(r.filePath, await makePdf());
});
ipcMain.handle('preview', async () => {
  try {
    const f = path.join(app.getPath('temp'), `rx-preview-${Date.now()}.pdf`);
    fs.writeFileSync(f, await makePdf());
    const w = new BrowserWindow({ parent: win, width: 900, height: 900, webPreferences: { plugins: true } });
    w.setMenuBarVisibility(false); w.loadFile(f);
    w.on('closed', () => { try { fs.unlinkSync(f); } catch {} });
    return true;
  } catch { return false; }
});
ipcMain.handle('win', (e, a) => a === 'min' ? win.minimize() : app.quit());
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
app.whenReady().then(async () => {
  open();
  await guard.autoBackup(db).catch(() => {});
  guard.start();
  win = new BrowserWindow({ webPreferences: { nodeIntegration: true, contextIsolation: false } });
  win.setMenuBarVisibility(false); win.maximize(); win.setFullScreen(true);
  win.webContents.on('before-input-event', (e, i) => { if (i.type !== 'keyDown') return; if (i.key === 'F11') win.setFullScreen(!win.isFullScreen()); else if (i.key === 'Escape') win.setFullScreen(false); }); win.loadFile(guard.locked() ? 'license.html' : 'index.html');
  setInterval(() => { if (guard.locked() && !win.webContents.getURL().endsWith('license.html')) win.loadFile('license.html'); }, 60000);
});
app.on('window-all-closed', () => app.quit());
app.on('before-quit', e => { if (quitting) return; e.preventDefault(); quitting = true; guard.autoBackup(db).catch(() => {}).finally(() => app.quit()); });
