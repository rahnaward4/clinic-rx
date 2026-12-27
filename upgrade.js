// Medicine form, smart search, A4 fit, preview, PDF, zoom, side menu
const F = [['generic','Generic name'],['brand','Brand name'],['strengths','Strength (use commas for several)'],['form','Form (Tab, Cap, Syr, Inj…)'],['cls','Category'],['route','Route (oral, IV, IM…)'],['dose','Dose each time'],['freq','Frequency'],['dur','Days'],['usage','Instruction']];
const FREQ = ['1×1','1×2','1×3','1×4','1×5','2×1','2×2','2×3','2×4','2×5','OD (once daily)','BD (twice daily)','TDS (3 times daily)','QID (4 times daily)','HS (at bedtime)','PRN (when needed)','STAT (now)','Once weekly'];
const FORMS = ['Tab','Cap','Syr','Susp','Inj','Drops','Cream','Oint','Gel','Inhaler','Spray','Supp','Sachet','Infusion'];
const opts = a => a.map(x => `<option value="${esc(x)}">`).join('');
document.body.insertAdjacentHTML('beforeend', `<datalist id="dq">${opts(FREQ)}</datalist><datalist id="df">${opts(FORMS)}</datalist><div id="sg"></div>`);
let rowsDb = [], editId = 0;

meds = async () => {
  rowsDb = await all('SELECT * FROM meds ORDER BY generic COLLATE NOCASE');
  db.meds = rowsDb.map(m => ({ id: m.id, n: m.brand ? `${m.generic} (${m.brand})` : m.generic, form: m.form || '', str: m.strengths || '', use: m.usage || '', freq: m.freq || '', dur: m.dur || '' }));
};
V.Medicines = () => {
  $('#app').innerHTML = `<div class="box"><h3>${editId ? 'Edit' : 'Add'} medicine</h3><div class="grid">${F.map(([k,l]) => `<label>${l}<input id="x_${k}" dir="auto" ${k=='freq'?'list="dq"':k=='form'?'list="df"':''}></label>`).join('')}</div>
  <button class="main" onclick="saveMed()">Save medicine</button> <button onclick="editId=0;go(page)">Clear</button>
  <p>Import a list (.txt or .csv), one medicine per line, in this order, separated by | : ${F.map(f => f[0]).join(' | ')}<br><input type="file" accept=".txt,.csv" onchange="importMeds(this)"></p>
  <input id="mq" placeholder="Search medicines" oninput="medRows()" style="width:100%"><table id="mt"></table></div>`;
  const m = rowsDb.find(m => m.id == editId);
  if (m) F.forEach(([k]) => $('#x_' + k).value = m[k] || '');
  medRows();
};
medRows = () => {
  const q = $('#mq').value.toLowerCase();
  $('#mt').innerHTML = rowsDb.filter(m => (m.generic + ' ' + (m.brand || '')).toLowerCase().includes(q)).slice(0, 100).map(m =>
    `<tr><td>${esc(m.generic)}<br><small>${esc(m.brand)}</small></td><td>${esc(m.form)}</td><td>${esc(m.strengths)}</td><td>${esc(m.freq)}</td><td><button onclick="editId=${m.id};go(page)">Edit</button> <button onclick="dropMed(${m.id})">Delete</button></td></tr>`).join('') + `<tr><td>${rowsDb.length} saved</td></tr>`;
};
const cols = F.map(f => f[0]);
const insert = (v, how = '') => run(`INSERT ${how} INTO meds(${cols}) VALUES(${cols.map(() => '?')})`, v);
async function saveMed() {
  const v = cols.map(k => $('#x_' + k).value.trim());
  if (!v[0]) return say('Write the generic name.');
  try {
    if (editId) await run(`UPDATE meds SET ${cols.map(c => c + '=?')} WHERE id=?`, [...v, editId]); else await insert(v);
  } catch { return say('Not saved. This generic and brand already exist: use Edit.'); }
  editId = 0; await meds(); go(page); say('Saved');
}
async function dropMed(id) { if (!confirm('Delete this medicine?')) return; await run('DELETE FROM meds WHERE id=?', [id]); await meds(); medRows(); }
async function importMeds(el) {
  const lines = (await el.files[0].text()).split(/\r?\n/);
  for (const l of lines) { const v = l.split('|').map(x => x.trim()); if (v[0]) await insert(cols.map((_, i) => v[i] || ''), 'OR IGNORE'); }
  await meds(); go(page); say('Saved');
}

// first-letter suggestions under the medicine box
const sg = $('#sg'); let box = null;
function suggest(t) {
  const q = t.value.trim().toLowerCase(); box = t;
  const hit = q ? db.meds.filter(m => m.n.toLowerCase().startsWith(q)) : db.meds;
  const list = hit.length ? hit : db.meds.filter(m => m.n.toLowerCase().includes(q));
  const r = t.getBoundingClientRect();
  sg.style.cssText = `display:block;left:${r.left}px;top:${r.bottom}px`;
  sg.innerHTML = list.slice(0, 60).map(m => `<div data-pick="${esc(m.n)}">${esc(m.n)} <small>${esc(m.form)} ${esc(m.str)}</small></div>`).join('');
}
for (const ev of ['focusin', 'input']) document.addEventListener(ev, e => {
  const t = e.target; if (t.dataset.m != 'n') return;
  t.removeAttribute('list');
  if (e.isTrusted) suggest(t);
  const x = db.meds.find(m => m.n == t.value); if (!x) return;
  const row = cur.m[t.closest('tr').dataset.i];
  for (const [k, v] of [['dose', x.freq], ['dur', x.dur]]) if (v && !row[k]) { row[k] = v; t.closest('tr').querySelector(`[data-m=${k}]`).value = v; }
  touch();
});
document.addEventListener('focusin', e => { if (e.target.dataset.m == 'dose') e.target.setAttribute('list', 'dq'); if (e.target.dataset.m != 'n') sg.style.display = 'none'; });
document.addEventListener('pointerdown', e => {
  const p = e.target.closest('[data-pick]');
  if (p) { e.preventDefault(); box.value = p.dataset.pick; box.dispatchEvent(new Event('input', { bubbles: true })); sg.style.display = 'none'; }
  else if (!e.target.closest('#sg') && e.target != box) sg.style.display = 'none';
});
document.addEventListener('scroll', e => { if (e.target != sg) sg.style.display = 'none'; }, true);

// shrink text down to 9 pt to fit one page; longer prescriptions keep normal size and use page 2
const oneCheck = check;
check = () => {
  const p = $('#paper'); let f = S.fs;
  p.style.setProperty('--fs', f + 'pt');
  while (f > 9 && p.offsetHeight > 1125) p.style.setProperty('--fs', (f -= .5) + 'pt');
  if (p.offsetHeight > 1125) p.style.setProperty('--fs', S.fs + 'pt');
  oneCheck();
};

let z = 1;
const zoom = d => { z = d ? Math.min(2, Math.max(.6, z + d)) : 1; document.body.style.setProperty('--z', z); };
function big() { const on = document.body.classList.toggle('big'); z = on ? Math.min(2, (innerWidth - 40) / 794) : 1; zoom(0.0001); }
async function preview() { if (!await ipc.invoke('preview')) say('Preview failed.'); }
async function pdf() { if (await keep()) setTimeout(() => ipc.invoke('pdf', cur.no), 300); }
const prevRx = V.Prescription;
V.Prescription = () => {
  prevRx(); check();
  $('.bar').insertAdjacentHTML('beforeend', `<button onclick="preview()">Preview</button><button onclick="pdf()">Save PDF</button><button onclick="zoom(-.1)">A−</button><button onclick="zoom(.1)">A+</button><button onclick="big()">Zoom screen</button>`);
};
const prevGo = go;
go = p => { sg.style.display = 'none'; if (p != 'Prescription') { document.body.classList.remove('big'); zoom(0); } prevGo(p); };

document.head.insertAdjacentHTML('beforeend', `<style>
@media screen{body{padding-left:170px}nav{position:fixed;left:0;top:0;bottom:0;width:170px;flex-direction:column;flex-wrap:nowrap;overflow:auto;z-index:20}nav button{text-align:start;padding:10px 12px}
#paper{zoom:var(--z,1)}.big{padding-left:0}.big nav{display:none}.big .bar{position:sticky;top:0;background:#d5ddd8;z-index:5}}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px;margin-bottom:8px}.grid input{display:block;width:100%}
#sg{display:none;position:fixed;z-index:30;background:#fff;border:1px solid #2f5d62;max-height:260px;overflow:auto;min-width:280px}#sg div{padding:6px 10px;cursor:pointer}#sg div:hover{background:#e9c46a}
@page{size:A4;margin:8mm 0 0}@page :first{margin-top:0}@media print{#sg{display:none!important}}
</style>`);
