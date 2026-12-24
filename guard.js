// Electron side of licensing and automatic backup
const { app, ipcMain, clipboard } = require('electron');
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { execFileSync } = require('child_process');
const makeLicense = require('./license');
const sh = (cmd, args) => { try { return execFileSync(cmd, args, { encoding: 'utf8', windowsHide: true }); } catch { return ''; } };
const reg = (...a) => sh('reg', a);
function computerId() {
  const guid = (reg('query', 'HKLM\\SOFTWARE\\Microsoft\\Cryptography', '/v', 'MachineGuid', '/reg:64').match(/REG_SZ\s+(\S+)/) || [])[1];
  const board = sh('powershell', ['-NoProfile', '-Command', '(Get-CimInstance Win32_ComputerSystemProduct).UUID']).trim();
  // hardware ID survives a Windows reinstall; MachineGuid only if the board has none
  const hw = /^[0-9A-F-]{36}$/i.test(board) && !/^[0F-]+$/i.test(board) ? board.toUpperCase() : guid;
  if (!hw) throw new Error('Cannot read computer ID');
  return crypto.createHash('sha256').update(hw).digest('hex').slice(0, 20).toUpperCase().match(/.{5}/g).join('-');
}
const fileStore = f => ({ read: () => { try { return fs.readFileSync(f, 'utf8'); } catch { return null; } }, write: d => { try { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, d); } catch {} } });
const regStore = { read: () => (reg('query', 'HKCU\\Software\\ClinicRxState', '/v', 's').match(/REG_SZ\s+(\S+)/) || [])[1] || null, write: d => reg('add', 'HKCU\\Software\\ClinicRxState', '/v', 's', '/d', d, '/f') };
const OTHER = 'D:\\ClinicRx-Backups'; // second drive, survives formatting C:
let lic;
exports.start = () => {
  let pub = ''; try { pub = fs.readFileSync(path.join(__dirname, 'publickey.txt'), 'utf8'); } catch {}
  const id = computerId();
  lic = makeLicense(id, pub, [fileStore(path.join(app.getPath('userData'), 'lic.dat')), fileStore(path.join(process.env.ProgramData || app.getPath('appData'), 'ClinicRxState', id + '.dat')), regStore, fileStore(path.join(OTHER, id + '.lic'))]);
  ipcMain.handle('license', () => lic.status());
  ipcMain.handle('activate', (e, k) => lic.activate(k));
  ipcMain.handle('copy', (e, t) => clipboard.writeText(t));
};
exports.locked = () => lic.status().locked;
exports.autoBackup = async db => {
  if (!db.prepare('SELECT 1 FROM patients LIMIT 1').get()) return; // never overwrite a backup with an empty database
  const name = 'auto-' + new Date().toLocaleDateString('en-CA') + '.db';
  for (const dir of [path.join(app.getPath('documents'), 'ClinicRx-Backups'), OTHER]) {
    try {
      fs.mkdirSync(dir, { recursive: true });
      await db.backup(path.join(dir, name));
      fs.readdirSync(dir).filter(f => /^auto-.*\.db$/.test(f)).sort().slice(0, -30).forEach(f => fs.unlinkSync(path.join(dir, f)));
    } catch {} // no D: drive
  }
};
