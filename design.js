// Blue and white theme with a card dashboard
V.Dashboard = () => {
  const now = new Date(), today = day();
  const days = [...Array(11)].map((_, i) => day(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 10 + i, 12)));
  const n = days.map(d => db.rx.filter(r => r.date == d).length), max = Math.max(1, ...n);
  const todays = db.rx.filter(r => r.date == today);
  const cards = [['Patients today', new Set(todays.map(r => r.pid)).size, '👤'], ['Prescriptions today', todays.length, '📄'], ['Total records', db.rx.length, '👥'], ['Medicines', db.meds.length, '💊']];
  const pts = n.map((v, i) => [30 + i * 54, 170 - v / max * 140]);
  $('#app').innerHTML = `<div class="dash"><h2>Clinic Dashboard</h2>
  <div class="cards">${cards.map(([l, v, i]) => `<div class="card"><div><b>${v}</b>${l}</div><span>${i}</span></div>`).join('')}</div>
  <div class="two"><div class="card"><div style="width:100%"><h3>Visit trends (prescriptions per day)</h3>
  <svg viewBox="0 0 600 200" width="100%" dir="ltr"><polyline fill="none" stroke="#1d4ed8" stroke-width="3" points="${pts.join(' ')}"/>${pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="4" fill="#1d4ed8"/><text x="${x}" y="${y - 9}" font-size="11" text-anchor="middle">${n[i]}</text><text x="${x}" y="192" font-size="11" text-anchor="middle">${days[i].slice(5)}</text>`).join('')}</svg></div></div>
  <div><button class="main wide" onclick="go('Manager')">History &amp; Search</button><div class="card recent"><div style="width:100%"><h3>Recent activity</h3>
  ${db.rx.slice(-5).reverse().map(r => `<p onclick="open_('${r.id}')"><b dir="auto">${esc(r.name)}</b><small>${r.date}</small><br><em>${esc(r.imp)}</em></p>`).join('') || '<p>No prescriptions yet.</p>'}</div></div></div></div></div>`;
};
const icons = { Prescription: '📝', Manager: '🗂️', Dashboard: '📊', Medicines: '💊', Lists: '📋', Design: '🎨', Settings: '⚙️', About: 'ℹ️' };
document.head.insertAdjacentHTML('beforeend', `<style>
${Object.entries(icons).map(([p, i]) => `nav button[onclick="go('${p}')"]::before{content:"${i}  "}`).join('')}
@media screen{body,.big .bar{background:#eaf1fb;color:#10213f}
nav{background:#fff;border-right:1px solid #cddaf0}nav button{border:0;color:#10213f;background:transparent;border-radius:10px}
nav::before{content:"ClinicRx";background:#163a8a;color:#fff;font-size:20px;font-weight:700;padding:16px 12px;border-radius:10px}
nav button.on{background:#163a8a;color:#fff}
#app button{border-color:#163a8a;color:#163a8a;border-radius:8px}#app button.main{background:#163a8a;border-color:#163a8a;color:#fff}
#paper,.box{background:#fff}.box{border-radius:14px}#sg{border-color:#163a8a}#sg div:hover{background:#dbe7fb}}
.dash{max-width:1100px;margin:0 auto;padding:16px}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;margin-bottom:12px}
.card{display:flex;justify-content:space-between;align-items:center;background:#fff;border:1px solid #cddaf0;border-radius:14px;padding:16px}
.card b{display:block;font-size:30px}.card span{font-size:30px;background:#eaf1fb;border-radius:12px;padding:8px}
.two{display:grid;grid-template-columns:2fr 1fr;gap:12px;align-items:start}.wide{width:100%;padding:14px!important;margin-bottom:12px}
.recent p{cursor:pointer;border-bottom:1px solid #e3ebf8;padding-bottom:6px}.recent small{float:right}.recent b{display:inline;font-size:16px}.dash h3{color:#163a8a}
</style>`);
