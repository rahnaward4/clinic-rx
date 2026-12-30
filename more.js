// Editable titles, brand/generic buttons, 1/2 rows, ready templates, pages, medicine names
const GEN = 'Paracetamol,Ibuprofen,Diclofenac,Naproxen,Celecoxib,Meloxicam,Etoricoxib,Tramadol,Aspirin,Mefenamic acid,Ketorolac,Aceclofenac,Morphine,Amoxicillin,Amoxicillin + Clavulanic acid,Ampicillin,Cloxacillin,Flucloxacillin,Penicillin V,Benzathine benzylpenicillin,Piperacillin + Tazobactam,Cefalexin,Cefadroxil,Cefazolin,Cefaclor,Cefuroxime,Cefixime,Cefpodoxime,Ceftriaxone,Cefotaxime,Ceftazidime,Cefepime,Meropenem,Imipenem + Cilastatin,Azithromycin,Clarithromycin,Erythromycin,Clindamycin,Doxycycline,Tetracycline,Ciprofloxacin,Levofloxacin,Moxifloxacin,Ofloxacin,Norfloxacin,Gentamicin,Amikacin,Vancomycin,Linezolid,Nitrofurantoin,Fosfomycin,Co-trimoxazole,Metronidazole,Tinidazole,Secnidazole,Ornidazole,Rifampicin,Isoniazid,Pyrazinamide,Ethambutol,Fluconazole,Itraconazole,Terbinafine,Clotrimazole,Miconazole,Ketoconazole,Nystatin,Griseofulvin,Acyclovir,Valacyclovir,Oseltamivir,Tenofovir,Entecavir,Sofosbuvir,Daclatasvir,Velpatasvir + Sofosbuvir,Albendazole,Mebendazole,Ivermectin,Praziquantel,Nitazoxanide,Chloroquine,Hydroxychloroquine,Artemether + Lumefantrine,Primaquine,Omeprazole,Esomeprazole,Pantoprazole,Lansoprazole,Rabeprazole,Dexlansoprazole,Famotidine,Sucralfate,Bismuth subsalicylate,Domperidone,Metoclopramide,Ondansetron,Itopride,Mosapride,Hyoscine butylbromide,Drotaverine,Mebeverine,Trimebutine,Simethicone,Lactulose,Bisacodyl,Polyethylene glycol,Loperamide,Oral rehydration salts,Zinc sulfate,Mesalazine,Ursodeoxycholic acid,Amlodipine,Nifedipine,Losartan,Valsartan,Telmisartan,Candesartan,Irbesartan,Enalapril,Captopril,Lisinopril,Ramipril,Perindopril,Atenolol,Bisoprolol,Metoprolol,Carvedilol,Propranolol,Nebivolol,Hydrochlorothiazide,Indapamide,Furosemide,Torsemide,Spironolactone,Methyldopa,Hydralazine,Isosorbide dinitrate,Isosorbide mononitrate,Glyceryl trinitrate,Digoxin,Amiodarone,Clopidogrel,Warfarin,Rivaroxaban,Apixaban,Dabigatran,Enoxaparin,Heparin,Atorvastatin,Rosuvastatin,Simvastatin,Fenofibrate,Ezetimibe,Metformin,Gliclazide,Glimepiride,Glibenclamide,Sitagliptin,Vildagliptin,Linagliptin,Empagliflozin,Dapagliflozin,Pioglitazone,Insulin regular,Insulin NPH,Insulin glargine,Levothyroxine,Carbimazole,Propylthiouracil,Prednisolone,Dexamethasone,Hydrocortisone,Methylprednisolone,Betamethasone,Salbutamol,Ipratropium,Tiotropium,Budesonide,Beclometasone,Fluticasone,Formoterol,Salmeterol,Montelukast,Theophylline,Aminophylline,Acetylcysteine,Ambroxol,Bromhexine,Guaifenesin,Dextromethorphan,Cetirizine,Levocetirizine,Loratadine,Desloratadine,Fexofenadine,Chlorpheniramine,Promethazine,Hydroxyzine,Xylometazoline,Amitriptyline,Sertraline,Fluoxetine,Escitalopram,Paroxetine,Duloxetine,Venlafaxine,Mirtazapine,Olanzapine,Risperidone,Quetiapine,Haloperidol,Alprazolam,Clonazepam,Diazepam,Lorazepam,Zolpidem,Carbamazepine,Sodium valproate,Phenytoin,Phenobarbital,Levetiracetam,Lamotrigine,Topiramate,Gabapentin,Pregabalin,Levodopa + Carbidopa,Betahistine,Cinnarizine,Flunarizine,Sumatriptan,Piracetam,Baclofen,Tizanidine,Thiocolchicoside,Orphenadrine,Allopurinol,Febuxostat,Colchicine,Methotrexate,Sulfasalazine,Glucosamine,Calcium carbonate,Cholecalciferol,Alendronate,Ferrous sulfate,Folic acid,Vitamin B complex,Cyanocobalamin,Mecobalamin,Pyridoxine,Thiamine,Ascorbic acid,Multivitamin,Potassium chloride,Magnesium,Tamsulosin,Finasteride,Sildenafil,Tadalafil,Oxybutynin,Tranexamic acid,Vitamin K,Oxytocin,Misoprostol,Progesterone,Medroxyprogesterone,Norethisterone,Dydrogesterone,Clomifene,Letrozole,Permethrin,Benzyl benzoate,Fusidic acid,Mupirocin,Silver sulfadiazine,Calamine,Tretinoin,Adapalene,Benzoyl peroxide,Isotretinoin,Timolol,Latanoprost,Tobramycin,Carboxymethylcellulose,Lidocaine'.split(',');
const low = s => s.toLowerCase().trim();
const om = meds;
meds = async () => {
  await om();
  if (!S.added2) {
    const have = new Set(rowsDb.map(m => low(m.generic)));
    for (const g of GEN) if (!have.has(low(g))) await run('INSERT OR IGNORE INTO meds(generic) VALUES(?)', [g]);
    S.added2 = 1; save(); await om();
  }
  for (const m of db.meds) { const r = rowsDb.find(r => r.id == m.id); m.g = r.generic; m.b = r.brand; }
};
const D2 = { RR: '14/min|16/min|18/min|20/min|22/min|24/min|28/min|30/min|40/min', RBS: '70 mg/dL|90 mg/dL|110 mg/dL|140 mg/dL|180 mg/dL|200 mg/dL|250 mg/dL|300 mg/dL|400 mg/dL',
 'Past History': 'Diabetes|Hypertension|Heart disease|Asthma|Kidney disease|Liver disease|TB|Peptic ulcer|Surgery|Pregnancy|شکر|فشار بلند|مرض قلبی|آسما|مرض گرده|مرض جگر',
 Investigations: 'CBC|ESR|CRP|RBS|FBS|HbA1c|Urine R/E|Stool R/E|H. pylori test|LFT|RFT|Lipid profile|TSH|HBsAg|Anti-HCV|ECG|Echo|Ultrasound|Chest X-ray|CT scan|MRI',
 Diagnosis: 'URTI|Pneumonia|Gastritis|H. pylori infection|Gastroenteritis|UTI|Hypertension|Diabetes mellitus|Asthma|COPD|Typhoid fever|Anemia|Migraine|Arthritis|Back pain|Allergy' };
Object.assign(D, D2); Object.assign(FA, { RR: 'RR' });
if (!S.more) { for (const k in D2) if (!S.fields.includes(k)) S.fields.push(k); S.more = 1; }

S.ttl ??= {}; S.sg ??= true; S.sc ??= true;
const fmt = v => { const x = db.meds.find(m => m.n == v); return !x || !x.b ? v : S.sg && S.sc ? v : S.sc ? x.b : x.g; };
let titles = [];
function dress() {
  titles = [];
  $$('#paper .pt label, #paper .pt > *, #paper h3, #paper .f > b, #paper th, #paper .sign').forEach(el => {
    const t = [...el.childNodes].find(n => n.nodeType == 3 && n.textContent.trim()); if (!t) return;
    const k = t.textContent.trim(); if (!titles.includes(k)) titles.push(k);
    if (S.ttl[k]) t.textContent = S.ttl[k] + ' ';
  });
  $('#paper').classList.toggle('one', !!S.oneRow);
  $$('#paper input[data-m=n]').forEach(i => i.value = fmt(i.value));
}
const full = t => cur.m[t.closest('tr').dataset.i]?.n || '';
document.addEventListener('focusin', e => { if (e.target.dataset.m == 'n') e.target.value = full(e.target); }, true);
document.addEventListener('focusout', e => { if (e.target.dataset.m == 'n') e.target.value = fmt(full(e.target)); });

const ov = document.createElement('div'); ov.id = 'ov'; document.body.append(ov);
const shut = () => ov.style.display = 'none';
function show(title, html) { ov.innerHTML = `<div class="panel"><h3>${title}</h3><button onclick="shut()">✕</button>${html}</div>`; ov.style.display = 'block'; }
let ready = [];
async function templates() {
  ready = await all('SELECT name,data FROM templates ORDER BY name');
  show('Ready Templates', `<input placeholder="Search" oninput="$$('.tc').forEach(c=>c.hidden=!c.textContent.toLowerCase().includes(this.value.toLowerCase()))"><div class="tgrid">${ready.map((t, i) => `<div class="tc" onclick="use(${i})"><b dir="auto">${esc(t.name)}</b>${(JSON.parse(t.data).m || []).filter(m => m.n).map(m => `<div>${esc([m.n, m.str, m.dose].filter(Boolean).join(' · '))}</div>`).join('')}</div>`).join('') || '<p>No templates yet. Write the medicines, type a template name, then Save template.</p>'}</div>`);
}
function use(i) {
  const d = JSON.parse(ready[i].data);
  cur.m = [...cur.m.filter(m => m.n), ...(d.m || [])]; if (!cur.m.length) cur.m = [{}];
  cur.notes ||= d.notes || ''; touch(); shut(); go('Prescription');
}
function pages() {
  const p = $('#paper'), n = Math.max(1, Math.ceil((p.offsetHeight - 5) / 1122));
  show('Pages (approximate)', '<div class="tgrid" id="pg"></div>');
  for (let i = 0; i < n; i++) {
    const b = document.createElement('div'), c = p.cloneNode(true); b.className = 'thumb'; c.id = '';
    c.className = 'copy'; c.style.marginTop = -i * 1122 + 'px';
    b.append(c); b.onclick = () => { shut(); scrollTo(0, p.offsetTop + i * 1122); }; $('#pg').append(b);
  }
}
const rx5 = V.Prescription; V.Prescription = () => {
  rx5(); dress();
  $('.bar').insertAdjacentHTML('beforeend', `<div class="row"><button class="main" onclick="templates()">Ready Templates</button>
  <button onclick="S.sg=!S.sg;if(!S.sg)S.sc=true;save();go(page)">Generic ${S.sg ? 'On' : 'Off'}</button><button onclick="S.sc=!S.sc;if(!S.sc)S.sg=true;save();go(page)">Company ${S.sc ? 'On' : 'Off'}</button>
  <button onclick="S.oneRow=!S.oneRow;save();go(page)">${S.oneRow ? '1 row' : '2 rows'}</button><button onclick="pages()">Pages</button></div>`);
};
const de5 = V.Design; V.Design = () => {
  de5(); dress();
  $('.bar').insertAdjacentHTML('beforeend', `<div class="row">Edit titles:</div>${titles.map((k, i) => `<label>${esc(k)} <input size="10" dir="auto" value="${esc(S.ttl[k])}" onchange="S.ttl[titles[${i}]]=this.value.trim();redraw()"></label>`).join('')}`);
};
const go5 = go; go = p => { shut(); go5(p); };
Object.assign(FA, { 'Ready Templates': 'نسخه‌های آماده', 'Generic On': 'جنریک روشن', 'Generic Off': 'جنریک خاموش', 'Company On': 'کمپنی روشن', 'Company Off': 'کمپنی خاموش', '1 row': 'یک سطر', '2 rows': 'دو سطر', Pages: 'صفحه‌ها', 'Edit titles:': 'تغییر عنوان‌ها:' });
document.head.insertAdjacentHTML('beforeend', `<style>
#paper.one .med td:has([data-m=ins]){display:flex;gap:6px}
#ov{display:none;position:fixed;inset:0;background:#0d2a5599;z-index:45;overflow:auto;padding:40px}
.tgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px;margin-top:10px}.tc{border:2px solid #1565c0;border-radius:10px;padding:10px;cursor:pointer;background:#f2f7fc}
.thumb{width:210px;height:297px;overflow:hidden;border:2px solid #1565c0;cursor:pointer;background:#fff}.thumb .copy{width:210mm;zoom:.265;pointer-events:none}
@media print{#ov{display:none!important}}
</style>`);
