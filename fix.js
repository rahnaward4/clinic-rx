// Tick lists, form list, patient row widths, window buttons, large screens
const FM = ['Tab','Cap','Syp','Susp','Inj','Drops','Cream','Oint','Gel','Lotion','Inhaler','Spray','Supp','Sachet','Infusion'];
const VIT = ['BP','HR','Temp','SpO2','BW'];
const D = {
 BP: '90/60|100/70|110/70|120/80|130/80|130/85|140/90|150/90|160/100|180/110',
 HR: '60|70|72|80|88|90|100|110|120|130', Temp: '36.5 °C|37 °C|37.5 °C|38 °C|38.5 °C|39 °C|40 °C',
 SpO2: '99%|98%|97%|96%|95%|94%|92%|90%|88%|85%', BW: '5 kg|10 kg|15 kg|20 kg|30 kg|40 kg|50 kg|60 kg|70 kg|80 kg|90 kg|100 kg',
 'Chief Complaints': 'Fever|Cough|Headache|Abdominal pain|Weakness|Nausea|Vomiting|Diarrhea|Constipation|Chest pain|Shortness of breath|Sore throat|Back pain|Joint pain|Dizziness|Heartburn|Burning urination|Rash|Loss of appetite|Palpitations|تب|سرفه|سردردی|درد شکم|کمزوری|دلبدی|استفراغ|اسهال|قبضیت|درد سینه|نفس تنگی|گلودردی|کمردردی|درد مفاصل|سرگیچی|سوزش معده|سوزش ادرار|خارش|بی‌اشتهایی|تپش قلب',
 Advice: 'پرهیز تکلیف معده|پرهیز تکلیف فشار بلند|پرهیز تکلیف شکر|پرهیز گرده|پرهیز تکلیف جگر یا چربی خون|استراحت|مایعات زیاد|Stomach diet|High blood pressure diet|Diabetes diet|Kidney diet|Liver / blood fat diet|Rest|Drink plenty of fluids'
};
const fill = () => { for (const k in D) if (!db.lists[k]?.trim()) db.lists[k] = D[k].replaceAll('|', '\n'); };
const pk = document.createElement('div'); pk.id = 'pk'; document.body.append(pk);
let field = '';
const values = () => (cur.f[field] || '').split('\n').filter(Boolean);
function picker() {
  fill();
  const all = (db.lists[field] || '').split('\n').filter(Boolean), one = VIT.includes(field);
  const mine = all.filter(x => one || field == 'Advice' || /[\u0600-\u06FF]/.test(x) == (S.lang == 'fa'));
  pk.innerHTML = `<b>${esc(field)}</b> <button onclick="pk.style.display='none'">✓ OK</button>
  ${(mine.length ? mine : all).map(x => `<label><input type="${one ? 'radio' : 'checkbox'}" name="p" value="${esc(x)}" ${values().includes(x) ? 'checked' : ''} onchange="tick(this)"> ${esc(x)}</label>`).join('')}
  <input id="pn" dir="auto" placeholder="New item"><button onclick="newItem()">Add and save</button>`;
  pk.style.display = 'block';
}
function setField(a) { cur.f[field] = a.join('\n'); const el = $(`[data-k="${CSS.escape('f.' + field)}"]`); if (el) el.textContent = cur.f[field]; touch(); check(); }
function tick(c) { setField(VIT.includes(field) ? [c.value] : c.checked ? [...values(), c.value] : values().filter(x => x != c.value)); }
function newItem() { const v = $('#pn').value.trim(); if (!v) return; db.lists[field] = (db.lists[field] || '') + '\n' + v; save(); tick({ value: v, checked: true }); picker(); }
document.addEventListener('focusin', e => {
  const k = e.target.dataset.k;
  if (k?.startsWith('f.') && page == 'Prescription') { field = k.slice(2); picker(); } else if (!pk.contains(e.target)) pk.style.display = 'none';
});

// form list: fill automatically only when the medicine has a single form
document.addEventListener('input', e => {
  const t = e.target; if (t.dataset.m != 'n') return;
  const x = db.meds.find(m => m.n == t.value); if (!x) return;
  const tr = t.closest('tr'), m = cur.m[tr.dataset.i];
  m.form = /^dexlansoprazole/i.test(x.n) ? 'Cap' : x.form.includes('/') ? '' : x.form;
  const s = tr.querySelector('[data-m=form]'); setForm(s, m.form, x.form); touch();
});
function setForm(s, v, known = '') {
  const a = [...new Set([...known.split('/'), ...FM, v].filter(Boolean))];
  s.innerHTML = '<option value=""></option>' + a.map(f => `<option>${esc(f)}</option>`).join(''); s.value = v || '';
}
// keep the medicine suggestions inside the page, so they stay under the box at any zoom
document.addEventListener('focusin', place); document.addEventListener('input', place);
function place(e) {
  const t = e.target; if (t.dataset.m != 'n') return;
  t.parentElement.style.position = 'relative'; t.parentElement.append(sg);
  sg.style.cssText = `display:${sg.innerHTML ? 'block' : 'none'};position:absolute;left:0;top:${t.offsetTop + t.offsetHeight}px`;
}

S.pw ??= { name: 5, age: 1.5, sex: 1.5, add: 3, date: 3.5 };
function extras() {
  $('[data-p=allergy]')?.closest('label').remove();
  for (const k in S.pw) { const l = $(`[data-p=${k}]`)?.closest('label'); if (l) l.style.cssText = `flex:${S.pw[k]} 1 0;min-width:0`; }
  $$('#paper input[data-m=form]').forEach(i => { const s = document.createElement('select'); s.dataset.m = 'form'; setForm(s, i.value); i.replaceWith(s); });
  check();
}
const chk = check;
check = () => { chk(); const a = cur.allergy; cur.allergy = ''; chk(); cur.allergy = a; };
const rx4 = V.Prescription; V.Prescription = () => { rx4(); extras(); };
const de4 = V.Design; V.Design = () => {
  de4(); extras();
  $('.bar').insertAdjacentHTML('beforeend', `<div class="row">Space in patient line: ${Object.keys(S.pw).map(k => `<label>${k} <input type="range" min="1" max="10" step="0.5" value="${S.pw[k]}" onchange="S.pw.${k}=+this.value;redraw()"></label>`).join('')}</div>`);
};
const go4 = go; go = p => { pk.style.display = 'none'; fill(); go4(p); };
document.body.insertAdjacentHTML('beforeend', `<div id="wb"><button title="Minimize" onclick="ipc.invoke('win','min')">—</button><button title="Close" onclick="ipc.invoke('win','close')">✕</button></div>`);
Object.assign(FA, { Design: 'طراحی', 'Clinic Dashboard': 'داشبورد کلینیک', 'Patients today': 'مریضان امروز', 'Prescriptions today': 'نسخه‌های امروز', 'Total records': 'مجموع ریکاردها', 'Recent activity': 'فعالیت اخیر', 'History & Search': 'تاریخچه و جستجو', Preview: 'پیش‌نمایش', 'Save PDF': 'ذخیره PDF', 'Zoom screen': 'بزرگ‌نمایی', 'New item': 'مورد جدید', 'Add and save': 'افزودن و ذخیره' });
document.head.insertAdjacentHTML('beforeend', `<style>
.pt{flex-wrap:nowrap}.pt label:has([data-p=date]){min-width:36mm}#paper .med select{appearance:none;padding:0;font-size:.9em}.pt label{white-space:nowrap}#paper select.no[data-add]{display:none}
#wb{position:fixed;top:4px;right:6px;z-index:50;display:flex;gap:4px}#wb button{font-size:18px;padding:2px 14px}#wb button:last-child{background:#c0182b;color:#fff;border-color:#c0182b}
#pk{display:none;position:fixed;right:10px;top:50px;bottom:10px;width:290px;overflow:auto;background:#fff;border:2px solid #163a8a;border-radius:12px;padding:12px;z-index:40}#pk label{display:block;padding:5px;font-size:16px}#pk input[type=checkbox],#pk input[type=radio]{width:18px;height:18px}
@media screen{body{font-size:17px}#app{padding-top:40px}.box,.dash{max-width:none;margin:8px 16px}.card{min-height:130px}.card b{font-size:44px}
.cards .card:nth-child(1){background:#dbeafe}.cards .card:nth-child(2){background:#dcfce7}.cards .card:nth-child(3){background:#ffedd5}.cards .card:nth-child(4){background:#f3e8ff}
#paper{background-image:repeating-linear-gradient(to bottom,transparent 0 296mm,#c0182b 296mm 297mm)}}
@media print{#pk,#wb{display:none!important}}
</style>`);
