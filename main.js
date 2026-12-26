const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const guard = require('./guard');

let db, win, file, quitting = false;

function open() {
  file = path.join(app.getPath('userData'), 'clinic.db');
  try {
    db = new Database(file);
    db.pragma('journal_mode = WAL');
    db.pragma('synchronous = NORMAL');
    db.exec(`
      CREATE TABLE IF NOT EXISTS patients (
        code INTEGER PRIMARY KEY,
        name TEXT,
        age TEXT,
        sex TEXT,
        phone TEXT,
        created TEXT
      );
      CREATE TABLE IF NOT EXISTS rx (
        id INTEGER PRIMARY KEY,
        code INTEGER,
        date TEXT,
        data TEXT
      );
      CREATE INDEX IF NOT EXISTS i1 ON rx(code);
      CREATE INDEX IF NOT EXISTS i2 ON rx(date);
      CREATE TABLE IF NOT EXISTS meds (
        id INTEGER PRIMARY KEY,
        generic TEXT,
        brand TEXT DEFAULT '',
        cls TEXT,
        form TEXT,
        strengths TEXT,
        usage TEXT,
        UNIQUE(generic, brand)
      );
      CREATE TABLE IF NOT EXISTS templates (
        name TEXT PRIMARY KEY,
        data TEXT
      );
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT
      );
    `);

    // Seed medicines only if table is empty
    const add = db.prepare(
      'INSERT OR IGNORE INTO meds(generic, cls, form, strengths, usage) VALUES(?, ?, ?, ?, ?)'
    );
    if (!db.prepare('SELECT 1 FROM meds LIMIT 1').get()) {
      const seed = require('./seed').trim().split('\n');
      db.transaction(() => {
        for (const row of seed) {
          const parts = row.split('|');
          if (parts.length < 4) continue;
          const [cls, form, use, list] = parts;
          list.split(';').forEach((d) => {
            const [g, s] = d.split(':');
            if (g) add.run(g.trim(), cls || '', form || '', (s || '').trim(), use || '');
          });
        }
      })();
    }
  } catch (err) {
    console.error('Database open failed:', err);
    dialog.showErrorBox('ClinicRx Database Error', String(err.message || err));
  }
}

// Safe query helpers
ipcMain.handle('all', (e, s, p = []) => {
  try {
    if (guard.locked()) return [];
    return db.prepare(s).all(...p);
  } catch (err) {
    console.error('SQL all error:', err, s);
    return [];
  }
});

ipcMain.handle('run', (e, s, p = []) => {
  try {
    if (guard.locked()) throw new Error('Locked');
    db.prepare(s).run(...p);
    return true;
  } catch (err) {
    console.error('SQL run error:', err, s);
    throw err;
  }
});

// Print with A4 or A5
ipcMain.handle('print', (e, size = 'A4') => {
  return new Promise((resolve) => {
    const pageSize = size === 'A5' ? 'A5' : 'A4';
    win.webContents.print(
      { pageSize, printBackground: true, silent: false },
      (success, reason) => resolve({ success, reason })
    );
  });
});

ipcMain.handle('save-pdf', async () => {
  try {
    const result = await dialog.showSaveDialog(win, {
      defaultPath: `ClinicRx-${Date.now()}.pdf`,
      filters: [{ name: 'PDF document', extensions: ['pdf'] }],
    });
    if (result.canceled || !result.filePath) return { success: false, canceled: true };
    const data = await win.webContents.printToPDF({
      pageSize: 'A4', printBackground: true, margins: { top: 0, bottom: 0, left: 0, right: 0 },
      preferCSSPageSize: true,
    });
    fs.writeFileSync(result.filePath, data);
    return { success: true, filePath: result.filePath };
  } catch (err) {
    console.error('PDF save failed:', err);
    return { success: false, reason: err.message };
  }
});

ipcMain.handle('backup', async () => {
  try {
    const r = await dialog.showSaveDialog(win, {
      defaultPath: `clinic-backup-${Date.now()}.db`,
      filters: [{ name: 'ClinicRx Database', extensions: ['db'] }],
    });
    if (r.canceled) return false;
    await db.backup(r.filePath);
    return true;
  } catch (err) {
    console.error('Backup failed:', err);
    return false;
  }
});

ipcMain.handle('restore', async () => {
  try {
    const r = await dialog.showOpenDialog(win, {
      properties: ['openFile'],
      filters: [{ name: 'ClinicRx Database', extensions: ['db'] }],
    });
    if (r.canceled) return;
    const ok = await dialog.showMessageBox(win, {
      type: 'warning',
      message: 'Replace current data with this backup?',
      buttons: ['Cancel', 'Restore'],
      defaultId: 0,
      cancelId: 0,
    });
    if (ok.response !== 1) return;
    db.close();
    fs.copyFileSync(r.filePaths[0], file);
    app.relaunch();
    app.exit(0);
  } catch (err) {
    console.error('Restore failed:', err);
  }
});

app.whenReady().then(async () => {
  open();
  try {
    await guard.autoBackup(db);
  } catch (_) {}
  guard.start();

  win = new BrowserWindow({
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      spellcheck: false,
    },
    show: false,
    backgroundColor: '#e8f0ee',
  });

  win.setMenuBarVisibility(false);
  win.maximize();
  win.setFullScreen(true);

  win.webContents.on('before-input-event', (e, i) => {
    if (i.type !== 'keyDown') return;
    if (i.key === 'F11') {
      win.setFullScreen(!win.isFullScreen());
    } else if (i.key === 'Escape' && win.isFullScreen()) {
      win.setFullScreen(false);
    }
  });

  // Prevent white flash
  win.once('ready-to-show', () => win.show());

  const startPage = guard.locked() ? 'license.html' : 'index.html';
  win.loadFile(startPage);

  // Re-check license every minute
  setInterval(() => {
    if (guard.locked() && !win.webContents.getURL().endsWith('license.html')) {
      win.loadFile('license.html');
    }
  }, 60000);
});

app.on('window-all-closed', () => app.quit());

app.on('before-quit', (e) => {
  if (quitting) return;
  e.preventDefault();
  quitting = true;
  guard
    .autoBackup(db)
    .catch(() => {})
    .finally(() => app.quit());
});

// Catch uncaught errors so the app does not crash silently
process.on('uncaughtException', (err) => {
  console.error('Uncaught:', err);
});
process.on('unhandledRejection', (err) => {
  console.error('Unhandled rejection:', err);
});
