const crypto = require('crypto'), fs = require('fs');
const TRIAL = 72 * 3600e3;
const REVOKED = []; // Computer IDs to block in the next version
const SALT = 'clinicrx-state-v1';
const mac = s => crypto.createHmac('sha256', SALT).update(s).digest('hex');
const pack = o => { const j = JSON.stringify(o); return Buffer.from(JSON.stringify([j, mac(j)])).toString('base64'); };
const unpack = t => { try { const [j, m] = JSON.parse(Buffer.from(t, 'base64').toString()); return m === mac(j) ? JSON.parse(j) : { bad: true }; } catch { return { bad: true }; } };
// stores: [{read(): string|null, write(string)}]
module.exports = (id, publicKey, stores, now = Date.now) => {
  const verify = key => {
    if (REVOKED.includes(id)) return false;
    try {
      const pub = crypto.createPublicKey({ key: Buffer.from(publicKey.trim(), 'base64'), format: 'der', type: 'spki' });
      return crypto.verify('sha256', Buffer.from('ClinicRx|' + id), { key: pub, dsaEncoding: 'ieee-p1363' }, Buffer.from(key.replace(/\s/g, ''), 'base64url'));
    } catch { return false; }
  };
  const load = () => stores.map(s => s.read()).filter(Boolean).map(unpack);
  const status = () => {
    const all = load(), good = all.filter(x => !x.bad && x.id === id), t = now();
    const key = (good.find(x => x.key) || {}).key || '';
    let start = Math.min(t, ...good.map(x => x.start));
    const last = Math.max(t, ...good.map(x => x.last));
    if (all.length && !good.length) start = 0; // edited or copied from another computer
    const data = pack({ id, start, last, key });
    stores.forEach(s => s.write(data));
    const licensed = !!key && verify(key);
    const clock = t < last - 10 * 60e3;
    const left = clock ? 0 : Math.max(0, start + TRIAL - last);
    return { id, licensed, left, clock, locked: !licensed && left <= 0 };
  };
  const activate = key => {
    if (!verify(key)) return false;
    status();
    const good = load().filter(x => !x.bad)[0];
    const data = pack({ ...good, key });
    stores.forEach(s => s.write(data));
    return true;
  };
  return { status, activate };
};
