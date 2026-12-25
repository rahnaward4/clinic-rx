// Prescription designer: move, resize, hide and add items on the A4 page
const MM = 96 / 25.4;
S.layouts ??= { 'Standard A4': { items: {}, texts: [] } };
if (!S.layouts[S.layout]) S.layout = Object.keys(S.layouts)[0];
let sel = '', drag = null;
const L = () => S.layouts[S.layout];
const conf = k => L().items[k] ??= { x: 0, y: 0 };
const label = k => k.startsWith('t:') ? 'Text: ' + (L().texts.find(t => 't:' + t.id == k)?.t || '') : k.replace('f:', '');

function apply() {
  const p = $('#paper');
  p.style.position = 'relative';
  const mark = (el, k) => el && (el.dataset.d = k);
  mark(p.firstElementChild, 'Header');
  mark(p.lastElementChild, 'Footer');
  mark($('.pt'), 'Patient row');
  mark($('#paper > .f'), 'Impression');
  mark($('.left > h3'), 'Left title');
  $$('.left > .f').forEach((el, i) => mark(el, 'f:' + S.fields[i]));
  mark($('.right > h3'), 'Medicine title');
  mark($('.med'), 'Medicine table');
  mark($('[data-k=notes]'), 'Clinical notes');
  mark($('.sign'), 'Signature');
  for (const t of L().texts) {
    const d = document.createElement('div');
    d.textContent = t.t; d.dir = 'auto'; d.dataset.d = 't:' + t.id;
    d.style.cssText = 'position:absolute;left:10mm;top:40mm;white-space:pre';
    p.append(d);
  }
  $$('[data-d]').forEach(style);
}
function style(el) {
  const c = L().items[el.dataset.d] || {};
  if (!el.dataset.d.startsWith('t:')) el.style.position = 'relative';
  el.style.translate = `${(c.x || 0) * MM}px ${(c.y || 0) * MM}px`;
  el.style.fontSize = c.fs ? c.fs + 'pt' : '';
  el.style.zIndex = c.z || 1;
  if (c.hide) el.style.display = 'none';
}
const baseRx = V.Prescription;
V.Prescription = () => { baseRx(); apply(); };

V.Design = () => {
  baseRx(); apply();
  $('#paper').classList.add('design');
  const keys = [...new Set([...$$('[data-d]').map(e => e.dataset.d)])];
  const c = sel ? conf(sel) : null;
  const t = L().texts.find(t => 't:' + t.id == sel);
  $('.bar').innerHTML = `
  <select onchange="S.layout=this.value;sel='';redraw()">${Object.keys(S.layouts).map(n => `<option ${n == S.layout ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>
  <input id="ln" placeholder="Template name">
  <button onclick="tpl('new')">New</button><button onclick="tpl('copy')">Duplicate</button><button onclick="tpl('rename')">Rename</button><button onclick="tpl('del')">Delete</button>
  <button onclick="L().items={};redraw()">Reset all positions</button>
  <div class="row"><select onchange="sel=this.value;go('Design')"><option value="">Choose an item (or click it)</option>${keys.map(k => `<option value="${esc(k)}" ${k == sel ? 'selected' : ''}>${esc(label(k))}${L().items[k]?.hide ? ' (hidden)' : ''}</option>`).join('')}</select>
  ${c ? `<label>Text size <input type="number" min="6" max="40" value="${c.fs || S.fs}" onchange="conf(sel).fs=+this.value;redraw()"></label>
  <button onclick="conf(sel).hide=!conf(sel).hide;redraw()">${c.hide ? 'Show' : 'Remove'}</button>
  <button onclick="conf(sel).z=(conf(sel).z||1)+1;redraw()">Bring to front</button>
  <button onclick="delete L().items[sel];redraw()">Reset position</button>` : ''}</div>
  <div class="row"><input id="nt" dir="auto" placeholder="Website, specialty, phone…" value="${esc(t?.t)}">
  <button onclick="addText()">Add new text</button>${t ? `<button onclick="editText()">Change text</button><button onclick="dropText()">Delete text</button>` : ''}
  <label>Header height (mm) <input type="number" min="10" max="80" value="${S.headH}" onchange="S.headH=Math.min(80,Math.max(10,+this.value));redraw()"></label></div>
  <div class="row">Drag items with the mouse. Arrow keys move the chosen item by 1 mm.</div>`;
  $(`[data-d="${CSS.escape(sel)}"]`)?.classList.add('sel');
};
function redraw() { save(); go('Design'); }
function tpl(a) {
  const n = $('#ln').value.trim();
  if (a == 'del') {
    if (Object.keys(S.layouts).length < 2) return say('Keep at least one template.');
    if (!confirm('Delete template')) return;
    delete S.layouts[S.layout]; S.layout = Object.keys(S.layouts)[0];
  } else {
    if (!n || S.layouts[n]) return say('Write a new template name.');
    S.layouts[n] = a == 'new' ? { items: {}, texts: [] } : structuredClone(L());
    if (a == 'rename') delete S.layouts[S.layout];
    S.layout = n;
  }
  sel = ''; redraw();
}
function addText() {
  const v = $('#nt').value.trim(); if (!v) return say('Write the text first.');
  const id = String(Date.now()); L().texts.push({ id, t: v }); sel = 't:' + id; redraw();
}
function editText() { L().texts.find(t => 't:' + t.id == sel).t = $('#nt').value; redraw(); }
function dropText() { L().texts = L().texts.filter(t => 't:' + t.id != sel); delete L().items[sel]; sel = ''; redraw(); }

document.addEventListener('pointerdown', e => {
  const el = e.target.closest('.design [data-d]'); if (!el) return;
  e.preventDefault(); sel = el.dataset.d;
  const c = conf(sel);
  drag = { el, c, sx: e.clientX, sy: e.clientY, x: c.x, y: c.y };
});
document.addEventListener('pointermove', e => {
  if (!drag) return;
  drag.c.x = Math.round((drag.x + (e.clientX - drag.sx) / MM) * 2) / 2;
  drag.c.y = Math.round((drag.y + (e.clientY - drag.sy) / MM) * 2) / 2;
  style(drag.el);
});
document.addEventListener('pointerup', () => { if (drag) { drag = null; redraw(); } });
document.addEventListener('keydown', e => {
  const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (page != 'Design' || !sel || !m || e.target.matches('input,select')) return;
  e.preventDefault(); const c = conf(sel); c.x += m[0]; c.y += m[1]; redraw();
});
PAGES.splice(PAGES.indexOf('Settings'), 0, 'Design');

// soft colours on screen only; printing stays black on white
document.head.insertAdjacentHTML('beforeend', `<style>
.row{flex-basis:100%;display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center}
.design [data-d]{cursor:move;outline:1px dashed #7a9;user-select:none}.design [data-d] *{pointer-events:none}.design .sel{outline:2px solid #e9b949}
@media screen{body{background:#e8f0ee;font-size:15px}nav{background:#1e5a63}#paper,.box{background:#fbfaf5}#paper input,#paper select{background:transparent}button.on,button.main{background:#e9c46a;border-color:#e9c46a}}
</style>`);
