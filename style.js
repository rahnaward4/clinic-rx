// Look based on the reference video: design only, features stay the same
V.Dashboard = () => {
  const now = new Date(), today = day();
  const days = [...Array(14)].map((_, i) => day(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 13 + i, 12)));
  const n = days.map(d => db.rx.filter(r => r.date == d).length), max = Math.max(1, ...n);
  const items = db.rx.flatMap(r => r.m.filter(m => m.n));
  const tally = a => Object.entries(a.reduce((o, k) => (o[k] = (o[k] || 0) + 1, o), {}));
  const top = tally(items.map(m => m.n)).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const group = r => { const a = parseFloat(r.age); return isNaN(a) ? 'Unknown' : /[md]/i.test(r.age) || a < 18 ? 'Under 18' : a <= 30 ? '18–30' : a <= 45 ? '31–45' : a <= 60 ? '46–60' : 'Over 60'; };
  const ages = tally(db.rx.map(group));
  const bars = a => a.map(([k, v]) => `<div class="hb"><span dir="auto">${esc(k)}</span><b>${v}</b><i><u style="width:${v / Math.max(...a.map(x => x[1])) * 100}%"></u></i></div>`).join('') || '<p>No data yet.</p>';
  const stats = [['Total patients', new Set(db.rx.map(r => r.pid)).size], ['Total prescriptions', db.rx.length], ['Prescriptions today', n[13]], ['Medicines written', items.length], ['Medicines', db.meds.length]];
  $('#app').innerHTML = `<div class="dash">
  <div class="stats">${stats.map(([l, v]) => `<div class="panel">${l}<b>${v}</b></div>`).join('')}</div>
  <div class="panel"><h3>Prescriptions in last 14 days</h3><div class="vb" dir="ltr">${n.map((v, i) => `<div>${v || ''}<i style="height:${v / max * 110}px"></i>${days[i].slice(5)}</div>`).join('')}</div></div>
  <div class="half"><div class="panel"><h3>Most prescribed medicines</h3>${bars(top)}</div><div class="panel"><h3>Age groups</h3>${bars(ages)}</div></div>
  <div class="panel"><h3>Recent prescriptions</h3><table class="list"><tr><th>Rx No</th><th>Patient</th><th>Date</th><th></th></tr>${db.rx.slice(-7).reverse().map(r => `<tr><td>${r.no}</td><td dir="auto">${esc(r.name)}</td><td>${r.date}</td><td><button onclick="open_('${r.id}')">View</button></td></tr>`).join('')}</table></div></div>`;
};
Object.assign(FA, { 'Total patients': 'مجموع مریضان', 'Total prescriptions': 'مجموع نسخه‌ها', 'Medicines written': 'ادویه نوشته شده', 'Prescriptions in last 14 days': 'نسخه‌های ۱۴ روز اخیر', 'Most prescribed medicines': 'ادویه پرمصرف', 'Age groups': 'گروه‌های سنی', 'Recent prescriptions': 'نسخه‌های اخیر', View: 'دیدن' });
document.head.insertAdjacentHTML('beforeend', `<style>
@media screen{body,.big .bar{background:#f2f7fc;color:#1b2a41;font-size:16px}body{padding-left:210px}.big{padding-left:0}
nav{width:210px;padding:0 10px 10px;gap:4px;box-shadow:0 0 12px #0001;border:0}
nav::before{content:"Ⓒ  ClinicRx";margin:0 -10px 10px;border-radius:0;padding:24px 16px;background:linear-gradient(135deg,#0d47a1,#1e74d2)}
nav button{border-radius:8px}nav button.on{background:#1565c0}
.panel{background:#fff;border:1px solid #e1eaf5;border-radius:10px;padding:14px;margin-bottom:14px;box-shadow:0 2px 8px #1565c00d}
.panel h3,.box h3{color:#1b2a41}.box{border:1px solid #e1eaf5;box-shadow:0 2px 8px #1565c00d}
#app button{border-color:#1565c0;color:#1565c0}#app button.main{background:#00897b;border-color:#00897b;color:#fff}
.bar{background:#fff;margin:0 auto 10px;max-width:920px;border-radius:10px;box-shadow:0 2px 8px #0001}
body:has(#paper){background:#e4e4e6}
table th{background:#1e63b0;color:#fff;padding:8px;border:0}#paper th{background:none;color:#000;border-bottom:1px solid #000;padding:4px}}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px}.stats b{display:block;font-size:32px}
.half{display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:start}
.vb{display:flex;gap:6px;align-items:flex-end;height:160px;font-size:12px}.vb div{flex:1;text-align:center}.vb i{display:block;width:60%;margin:0 auto 4px;background:#1e63b0;border-radius:4px 4px 0 0}
.hb{display:flex;flex-wrap:wrap;justify-content:space-between;margin-bottom:8px}.hb i{flex-basis:100%;height:6px;background:#e8eef6;border-radius:4px}.hb u{display:block;height:100%;background:#1e63b0;border-radius:4px}
</style>`);
