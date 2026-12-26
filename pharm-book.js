/* ClinicRx Pharmacology Book
 * This module organizes the existing local medicine catalogue.
 * Clinical monograph facts are intentionally not fabricated: each unverified field
 * is marked for pharmacist/clinician verification against an authoritative source.
 */
(() => {
  const escBook = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const norm = s => String(s || '').toLowerCase();
  const groups = [
    {name:'Antibiotics', terms:['penicillin','cephalosporin','antibiotic','fluoroquinolone','macrolide','antibacterial','sulfonamide','tetracycline','carbapenem','glycopeptide']},
    {name:'Antivirals', terms:['antiviral']},
    {name:'Antifungals', terms:['antifungal']},
    {name:'Antiparasitics', terms:['antiparasitic','anthelmintic']},
    {name:'Gastrointestinal medicines', terms:['proton pump','acid and gut','liquid and sachet','gastro']},
    {name:'Pain and fever medicines', terms:['pain and fever','analgesic','nsaid']},
    {name:'Cardiovascular medicines', terms:['arb','ace inhibitor','heart and pressure','diuretic','blood and lipid','cardio']},
    {name:'Diabetes medicines', terms:['diabetes','antidiabetic']},
    {name:'Hormones and corticosteroids', terms:['thyroid','hormone','corticosteroid']},
    {name:'Respiratory and allergy medicines', terms:['respiratory','allergy','inhaler']},
    {name:'Neurology and mental health', terms:['neuro','mind','neurology']},
    {name:'Bone, joint and vitamins', terms:['bone','joint','vitamin']},
  ];
  const detailFields = [
    ['International nonproprietary name (INN)', 'Catalogue name only; confirm against an official INN source.'],
    ['Brand names and market availability', 'Not verified for a specific country or market.'],
    ['Pharmacological group', 'Use the catalogue category as a starting point; verify classification.'],
    ['Therapeutic class', 'Requires authoritative source verification.'],
    ['Drug subclass and related medicines', 'Requires authoritative source verification.'],
    ['Dosage forms and strengths', 'Catalogue entry only; verify exact formulation and local product label.'],
    ['Mechanism / mode of action', 'Not populated: verify against an authoritative pharmacology reference.'],
    ['Approved indications', 'Not populated: check the current regulator-approved product information.'],
    ['Off-label uses', 'Not populated. Requires evidence review and clear off-label labeling.'],
    ['Contraindications', 'Not populated: consult current official product information.'],
    ['Warnings and precautions', 'Not populated: consult current official product information.'],
    ['Common adverse effects', 'Not populated: consult current official product information.'],
    ['Serious adverse effects', 'Not populated: consult current official product information.'],
    ['Drug interactions', 'Not populated: use a validated interaction resource and review clinically.'],
    ['Food, alcohol and supplement interactions', 'Not populated: verify for the exact product.'],
    ['Adult dosing information', 'Not populated. Do not use this page to select a patient-specific dose.'],
    ['Pediatric dosing information', 'Not populated. Requires age/weight-specific authoritative guidance.'],
    ['Renal impairment considerations', 'Not populated: verify product-specific guidance.'],
    ['Hepatic impairment considerations', 'Not populated: verify product-specific guidance.'],
    ['Pregnancy and breastfeeding', 'Not populated: verify current product labeling and specialist guidance.'],
    ['Monitoring requirements', 'Not populated: verify current clinical guidance.'],
    ['Pharmacokinetics (ADME)', 'Not populated: verify absorption, distribution, metabolism and excretion.'],
    ['Overdose and toxicity', 'Not populated: consult local poison-centre / emergency guidance.'],
    ['Patient counseling points', 'Not populated: confirm with product information and local guidance.'],
    ['Storage and handling', 'Not populated: varies by formulation and manufacturer.'],
    ['Regulatory status and label date', 'Not verified. Record country, regulator, label revision and review date.'],
    ['References and last reviewed', 'No medicine-specific source has yet been attached to this record.'],
  ];
  const sources = [
    ['WHO Model List of Essential Medicines', 'https://www.who.int/groups/expert-committee-on-selection-and-use-of-essential-medicines/essential-medicines-lists'],
    ['WHO ATC/DDD Index', 'https://www.whocc.no/atc_ddd_index/'],
    ['US FDA Drugs@FDA', 'https://www.accessdata.fda.gov/scripts/cder/daf/'],
    ['DailyMed – official US labeling', 'https://dailymed.nlm.nih.gov/dailymed/'],
    ['European Medicines Agency', 'https://www.ema.europa.eu/en/medicines'],
  ];
  let selectedCategory = '';
  let selectedMedicine = null;
  let searchTerm = '';

  function categoryFor(cls, medicineName='') {
    const c = norm(cls), n = norm(medicineName);
    if (c.includes('antifungal') && c.includes('antiviral')) {
      if (/fluconazole|itraconazole|terbinafine/.test(n)) return 'Antifungals';
      if (/aciclovir|acyclovir|valaciclovir|valacyclovir|oseltamivir|tenofovir|entecavir/.test(n)) return 'Antivirals';
    }
    for (const g of groups) if (g.terms.some(t => c.includes(t))) return g.name;
    return cls ? 'Other / unclassified' : 'Unclassified';
  }
  function allMeds() {
    return (db.meds || []).map((m, i) => ({...m, _idx:i, _category:categoryFor(m.cls || m.group || '', m.n || m.generic || '')}));
  }
  function categories() {
    const meds = allMeds(), map = new Map();
    meds.forEach(m => {
      const key = m._category;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(m);
    });
    return [...map.entries()].sort((a,b) => {
      const ai = groups.findIndex(g=>g.name===a[0]), bi=groups.findIndex(g=>g.name===b[0]);
      return (ai<0?999:ai)-(bi<0?999:bi) || a[0].localeCompare(b[0]);
    });
  }
  function bookShell(content, crumb='Pharmacology Book') {
    $('#app').innerHTML = `<section class="pharma-wrap">
      <div class="pharma-hero"><div><div class="pharma-eyebrow">CLINICAL REFERENCE LIBRARY</div>
      <h1>Pharmacology Book</h1><p>Browse the local medicine catalogue by therapeutic group. Verify clinical details against current official sources.</p></div>
      <div class="pharma-mark">Rx</div></div>
      <div class="pharma-crumb"><button onclick="go('Pharmacology Book')">Library</button><span>›</span><span>${escBook(crumb)}</span></div>
      ${content}
      <div class="pharma-disclaimer"><b>Clinical safety notice</b><br>This library is a reference interface, not a prescribing recommendation. Unverified information is explicitly marked. Confirm the exact medicine, formulation, country-specific label and current clinical guidance before clinical use.</div>
    </section>`;
  }
  function renderBook() {
    selectedCategory = ''; selectedMedicine = null; searchTerm = '';
    const cats = categories();
    const total = allMeds().length;
    const cards = cats.map(([name, meds]) => `<button class="pharma-category" onclick="pharmaOpenCategory('${escBook(name).replace(/'/g,'&#39;')}')">
      <span class="pharma-cat-icon">✚</span><span class="pharma-cat-copy"><b>${escBook(name)}</b><small>${meds.length} catalogue ${meds.length===1?'entry':'entries'}</small></span><span class="pharma-arrow">›</span></button>`).join('');
    bookShell(`<div class="pharma-stats"><div><b>${total}</b><span>Catalogue entries</span></div><div><b>${cats.length}</b><span>Therapeutic groups</span></div><div><b>Offline</b><span>Local catalogue</span></div></div>
      <div class="pharma-search"><span>⌕</span><input id="pharmaSearch" placeholder="Search generic name, brand, form or category…" oninput="pharmaSearch(this.value)"></div>
      <div class="pharma-section-head"><div><h2>Browse by section</h2><p>Select a section to view its medicine list.</p></div></div>
      <div class="pharma-grid" id="pharmaCategories">${cards || '<p>No medicine entries are available yet. Add medicines in the Medicines section.</p>'}</div>
      <div class="pharma-results" id="pharmaSearchResults"></div>
      <div class="pharma-sources"><h3>Authoritative reference portals</h3>${sources.map(s=>`<a href="${s[1]}" target="_blank" rel="noopener">${escBook(s[0])} ↗</a>`).join('')}</div>`);
  }
  function renderCategory(name) {
    selectedCategory = name;
    const meds = allMeds().filter(m=>m._category===name);
    const rows = meds.map(m=>`<button class="pharma-med-row" onclick="pharmaOpenMedicine(${m._idx})"><span><b>${escBook(m.n)}</b><small>${escBook([m.form,m.str,m.use].filter(Boolean).join(' · ') || 'Formulation details not recorded')}</small></span><span>View details ›</span></button>`).join('');
    bookShell(`<div class="pharma-section-head"><div><h2>${escBook(name)}</h2><p>${meds.length} entries in this local catalogue.</p></div></div>
      <div class="pharma-search"><span>⌕</span><input placeholder="Filter this section…" oninput="pharmaFilterSection(this.value)"></div>
      <div class="pharma-list" id="pharmaMedicineList">${rows || '<p>No entries in this section.</p>'}</div>`, name);
  }
  function renderMedicine(m) {
    selectedMedicine = m;
    const known = [
      ['Catalogue name', m.n || 'Not recorded'],
      ['Catalogue category', m._category || 'Not classified'],
      ['Dosage form', m.form || 'Not recorded'],
      ['Strengths recorded in catalogue', m.str || 'Not recorded'],
      ['Catalogue usage note', m.use || 'No usage note recorded'],
    ];
    const knownHtml = known.map(([k,v])=>`<div class="pharma-known"><small>${escBook(k)}</small><b>${escBook(v)}</b></div>`).join('');
    const fields = detailFields.map(([k,v],i)=>`<details class="pharma-detail" ${i===0?'open':''}><summary>${escBook(k)}<span>Needs source verification</span></summary><p>${escBook(v)}</p></details>`).join('');
    bookShell(`<div class="pharma-medicine-title"><div><span class="pharma-tag">${escBook(m._category)}</span><h2>${escBook(m.n)}</h2><p>Medicine monograph · Local catalogue record</p></div><button onclick="go('PharmaCategory')">← Back to list</button></div>
      <div class="pharma-known-grid">${knownHtml}</div>
      <div class="pharma-source-warning"><b>Source status: not clinically verified</b><p>This project archive does not contain medicine-specific official labels or reviewed monographs. The fields below are a structured reference template, not verified clinical advice. Do not infer doses or safety information from missing fields.</p></div>
      <h3 class="pharma-subheading">Medicine information</h3><div class="pharma-details">${fields}</div>
      <div class="pharma-sources"><h3>Sources to check</h3>${sources.map(s=>`<a href="${s[1]}" target="_blank" rel="noopener">${escBook(s[0])} ↗</a>`).join('')}</div>`, m.n);
  }
  window.pharmaOpenCategory = name => { selectedCategory=name; go('PharmaCategory'); };
  window.pharmaOpenMedicine = idx => { const m=allMeds().find(x=>x._idx===idx); if(m){ selectedMedicine=m; go('Medicine Monograph'); } };
  window.pharmaSearch = q => {
    const box=$('#pharmaSearchResults'); if(!box)return;
    const term=norm(q).trim();
    if(!term){box.innerHTML='';$('#pharmaCategories').style.display='grid';return;}
    $('#pharmaCategories').style.display='none';
    const found=allMeds().filter(m=>[m.n,m.form,m.str,m.use,m._category,m.cls].some(x=>norm(x).includes(term))).slice(0,80);
    box.innerHTML=`<h2>Search results <small>(${found.length})</small></h2>`+found.map(m=>`<button class="pharma-med-row" onclick="pharmaOpenMedicine(${m._idx})"><span><b>${escBook(m.n)}</b><small>${escBook(m._category)} · ${escBook([m.form,m.str].filter(Boolean).join(' · '))}</small></span><span>Details ›</span></button>`).join('') || '<p>No matching medicine found.</p>';
  };
  window.pharmaFilterSection = q => {
    const term=norm(q); document.querySelectorAll('#pharmaMedicineList .pharma-med-row').forEach(el=>el.style.display=el.textContent.toLowerCase().includes(term)?'flex':'none');
  };
  const originalGo = go;
  PAGES.push('Pharmacology Book');
  V['Pharmacology Book'] = renderBook;
  V.PharmaCategory = () => renderCategory(selectedCategory || 'Other / unclassified');
  V['Medicine Monograph'] = () => {
    const m=selectedMedicine || allMeds()[0];
    if(m) renderMedicine(m); else renderBook();
  };
  window.go = function(p) {
    if(p==='PharmaCategory' && !selectedCategory) selectedCategory='Other / unclassified';
    if(p==='Medicine Monograph' && !selectedMedicine) { originalGo('Pharmacology Book'); renderBook(); return; }
    originalGo(p);
  };
  // Original go closes over its own function binding; replace its page renderer via V and
  // keep category/monograph navigation in the existing application navigation.
  const oldGo = window.go;
  window.go = function(p) {
    if(p==='PharmaCategory' || p==='Medicine Monograph' || p==='Pharmacology Book') {
      page=p; $('#nav').innerHTML=PAGES.map(x=>`<button class="${x===p?'on':''}" onclick="go('${x.replace(/'/g,"\\'")}')">${x}</button>`).join('')+`<button onclick="toggleLang()">${S.lang==='fa'?'English':'دری'}</button>`;
      $('#nav').dir=$('#app').dir=S.lang==='fa'?'rtl':'ltr'; $('#app').lang=S.lang;
      if(p==='PharmaCategory') V.PharmaCategory();
      else if(p==='Medicine Monograph') V['Medicine Monograph']();
      else V['Pharmacology Book']();
      return;
    }
    oldGo(p);
  };
  // Expose the selected medicine's category navigation without altering prescription logic.
  const oldRenderMedicine = renderMedicine;
  window.pharmaBackToCategory = () => go('PharmaCategory');
})();
