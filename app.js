const APP_TITLE = 'مصروف البيت';
const APP_ICON = '🏠';
const AR = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const pad = n => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) };
const mnow = () => today().slice(0, 7);
const fmt = n => Math.round(n || 0).toLocaleString('en-US');
const ml = k => AR[+k.slice(5) - 1] + ' ' + k.slice(0, 4);
const sum = a => a.reduce((t, x) => t + (+x.amt || 0), 0);
const num = v => { v = String(v == null ? '' : v).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٫,،]/g, '.'); const m = v.match(/\d+(\.\d+)?/); return m ? +m[0] : 0 };
const SEED = {
  set: { title: APP_TITLE, sub: 'ميزانية البيت الشهرية' },
  cats: [
    { id: 'rent', n: 'إيجار', i: '🏠', c: '#1565d8', b: 0 },
    { id: 'gas', n: 'غاز', i: '🔥', c: '#f59e0b', b: 0 },
    { id: 'elec', n: 'كهرباء', i: '💡', c: '#eab308', b: 0 },
    { id: 'maint', n: 'صيانة', i: '🔧', c: '#6b7794', b: 0 },
    { id: 'food', n: 'أكل', i: '🍽️', c: '#1e9e5a', b: 0 },
    { id: 'drink', n: 'مشروبات', i: '☕', c: '#8b5a2b', b: 0 },
    { id: 'out', n: 'خروجات', i: '🎉', c: '#d946ef', b: 0 },
    { id: 'other', n: 'أخرى', i: '🧾', c: '#64748b', b: 0 }
  ],
  sal: {}, tx: [], del: [], ts: 0
};
const KW = {
  rent: ['ايجار', 'إيجار', 'الايجار', 'الإيجار'],
  gas: ['غاز', 'انبوبة', 'أنبوبة', 'بوتجاز', 'بوتاجاز'],
  elec: ['كهرباء', 'الكهرباء', 'نور', 'عداد', 'فاتورة النور'],
  maint: ['صيانة', 'سباك', 'كهربائي', 'تصليح', 'اصلاح', 'إصلاح', 'نجار', 'دهان'],
  food: ['خضار', 'فاكهة', 'فواكه', 'لحمة', 'لحم', 'فراخ', 'عيش', 'خبز', 'سوبر', 'بقالة', 'اكل', 'أكل', 'غدا', 'غداء', 'عشا', 'عشاء', 'فطار', 'رز', 'جبنة', 'لبن', 'بيض', 'سمك', 'زيت', 'سكر', 'مكرونة', 'عطارة', 'جزار', 'هايبر'],
  drink: ['قهوة', 'شاي', 'عصير', 'مياه', 'ماء', 'بيبسي', 'كولا', 'نسكافيه', 'مشروب', 'مشروبات', 'ينسون'],
  out: ['مطعم', 'كافيه', 'سينما', 'خروجة', 'خروجات', 'رحلة', 'مول', 'كافيه', 'كشري', 'بيتزا', 'برجر', 'ملاهي', 'فسحة']
};
let S, tab = 'dash', mo = mnow(), q = '', qcat = '', qdraft = '';
const cat = id => (S.cats.find(c => c.id === id) || { id: 'other', n: 'أخرى', i: '🧾', c: '#64748b', b: 0 });
const guess = t => { for (const id in KW) { if (!S.cats.find(c => c.id === id)) continue; if (KW[id].some(w => t.indexOf(w) >= 0)) return id } return '' };
const txM = k => S.tx.filter(t => t.m === k);
const salary = k => { if (S.sal[k] != null) return +S.sal[k] || 0; const ks = Object.keys(S.sal).filter(x => x < k).sort(); return ks.length ? (+S.sal[ks[ks.length - 1]] || 0) : 0 };
const months = () => { const a = new Set(S.tx.map(t => t.m).concat(Object.keys(S.sal), [mnow()])); return [...a].sort() };
const dim = k => new Date(+k.slice(0, 4), +k.slice(5), 0).getDate();
function touch() { S.ts = Date.now() }
function mergeDoc(r) {
  if (!r || !r.tx) return;
  const del = new Set([...(S.del || []), ...(r.del || [])]);
  const m = new Map();
  [...(r.tx || []), ...S.tx].forEach(t => { const o = m.get(t.id); if (!o || (t.u || 0) >= (o.u || 0)) m.set(t.id, t) });
  const base = (r.ts || 0) > (S.ts || 0) ? r : S;
  S.cats = base.cats || S.cats; S.sal = base.sal || S.sal; S.ts = base.ts || 0;
  S.set = { ...(base.set || {}), theme: S.set && S.set.theme };
  S.del = [...del].slice(-500);
  S.tx = [...m.values()].filter(t => !del.has(t.id));
}
function dk() { return S.set.theme ? S.set.theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches }
function themeApply() { const r = document.documentElement; S.set.theme ? r.setAttribute('data-theme', S.set.theme) : r.removeAttribute('data-theme'); $('#tb').textContent = dk() ? '☀️' : '🌙' }
function tgl() { S.set.theme = dk() ? 'light' : 'dark'; save(); head() }
function head() { themeApply(); $('#h1').textContent = APP_ICON + ' ' + (S.set.title || APP_TITLE); $('#h2').textContent = tab === 'dash' ? 'اعرف فلوسك بتروح فين' : ml(mo) }
function nav() {
  const t = [['dash', '🏠', 'الرئيسية'], ['add', '➕', 'إضافة'], ['list', '🧾', 'المصروفات'], ['bud', '🎯', 'الميزانية'], ['set', '⚙️', 'الإعدادات']];
  $('#nav').innerHTML = t.map(x => `<button class="${tab === x[0] ? 'on' : ''}" onclick="go('${x[0]}')"><i>${x[1]}</i>${x[2]}</button>`).join('');
}
function go(t) { tab = t; q = ''; qcat = ''; render(); $('#main').scrollTop = 0 }
function render() { head(); nav(); $('#main').innerHTML = { dash: vDash, add: vAdd, list: vList, bud: vBud, set: vSet }[tab](); }
function mSel() {
  const ms = months().reverse();
  return `<select onchange="mo=this.value;render()" style="margin-bottom:12px;font-weight:700">${ms.map(k => `<option value="${k}" ${k === mo ? 'selected' : ''}>${ml(k)}</option>`).join('')}</select>`;
}
function stats(k) {
  const tx = txM(k), spent = sum(tx), sal = salary(k), by = {};
  tx.forEach(t => by[t.cat] = (by[t.cat] || 0) + (+t.amt || 0));
  return { tx, spent, sal, left: sal - spent, by };
}
function vDash() {
  const s = stats(mo), cur = mo === mnow();
  let tip = '';
  if (s.sal > 0) {
    if (cur) { const dl = dim(mo) - new Date().getDate() + 1; tip = s.left > 0 ? `المتاح يوميًا لباقي الشهر: <b>${fmt(s.left / dl)} ج</b>` : 'خلص الراتب قبل آخر الشهر' }
    else tip = s.left >= 0 ? 'وفرت الشهر ده' : 'الصرف زاد عن الراتب';
  }
  const pct = s.sal > 0 ? Math.min(100, s.spent * 100 / s.sal) : 0;
  const hero = s.sal > 0 ? `<div class="hero"><small>المتبقي من الراتب</small><div class="big ${s.left < 0 ? 'neg' : ''}">${fmt(s.left)} ج</div><div class="pb"><i style="width:${pct}%"></i></div><div class="hs"><div>الراتب<b>${fmt(s.sal)}</b></div><div>المصروف<b>${fmt(s.spent)}</b></div></div>${tip ? `<div style="margin-top:10px;font-size:14px;opacity:.95">${tip}</div>` : ''}</div>`
    : `<div class="hero"><small>المصروف هذا الشهر</small><div class="big">${fmt(s.spent)} ج</div><div style="font-size:14px;opacity:.95">ضيف راتب الشهر عشان يبان المتبقي</div><button class="btn" style="margin-top:12px;background:#fff;color:var(--bl)" onclick="go('bud')">🎯 اكتب الراتب والميزانية</button></div>`;
  const rows = S.cats.map(c => {
    const sp = s.by[c.id] || 0, b = +c.b || 0, p = b > 0 ? sp * 100 / b : 0;
    const col = b > 0 ? (p > 100 ? 'var(--rd)' : p > 80 ? 'var(--or)' : c.c) : c.c;
    const st = b > 0 ? (sp > b ? `<span class="bad">تجاوزت ${fmt(sp - b)} ج</span>` : `<span class="ok">متبقي ${fmt(b - sp)} ج</span>`) : '<span class="sub">بدون ميزانية</span>';
    return `<div class="card cat" onclick="qcat='${c.id}';tab='list';render()"><div class="ci" style="background:${c.c}22">${c.i}</div><div class="cm"><div class="t"><span>${esc(c.n)}</span><span>${fmt(sp)}${b > 0 ? ' / ' + fmt(b) : ''} ج</span></div><div class="bar"><i style="width:${b > 0 ? Math.min(100, p) : (s.spent ? sp * 100 / s.spent : 0)}%;background:${col}"></i></div><div class="sub">${st}</div></div></div>`;
  }).join('');
  return `${mSel()}${hero}<div class="day" style="margin-top:4px">📂 حسب البند</div>${rows}`;
}
function guessBox() {
  return `<div class="card"><h3>✍️ سجّل بسرعة</h3><div class="row"><input id="qt" placeholder="مثال: خضار 75" value="${esc(qdraft)}" oninput="qdraft=this.value" onkeydown="if(event.key==='Enter')quick()"><button class="btn g" style="flex:none" onclick="quick()">سجّل</button></div><div class="sub" style="margin-top:6px">اكتب الحاجة والمبلغ والبند هيتحدد لوحده.</div></div>`;
}
function quick() {
  const t = (qdraft || '').trim(), a = num(t);
  if (!a) { toast('اكتب المبلغ'); return }
  const note = t.replace(/[\d٠-٩]+([.,٫][\d٠-٩]+)?/g, '').replace(/\s+/g, ' ').trim(), c = guess(t);
  if (c) { addTx(c, a, note, today()); qdraft = ''; render(); toast('تم: ' + cat(c).n + ' ' + fmt(a) + ' ج'); return }
  pending = { amt: a, note: note };
  sheet(`<h3>اختار البند</h3><div class="sub">${esc(note || 'مصروف')} — ${fmt(a)} ج</div><div class="chips">${S.cats.map(c => `<button class="chip" onclick="pickCat('${c.id}')">${c.i} ${esc(c.n)}</button>`).join('')}</div>`);
}
let pending = null;
function pickCat(id) { addTx(id, pending.amt, pending.note, today()); pending = null; qdraft = ''; closeSheet(); render(); toast('تم التسجيل') }
function addTx(c, a, note, d) { const t = { id: uid(), date: d, m: d.slice(0, 7), cat: c, amt: +a, note: note || '', u: Date.now() }; S.tx.push(t); if (t.m !== mo && d.slice(0, 7) === mnow()) mo = mnow(); save(); return t }
let fcat = '';
function vAdd() {
  if (!fcat) fcat = S.cats[0].id;
  return `${guessBox()}<div class="card"><h3>➕ إضافة مصروف</h3><label>المبلغ (ج)</label><input id="fa" type="number" inputmode="decimal" placeholder="0"><label>البند</label><div class="chips">${S.cats.map(c => `<button class="chip ${c.id === fcat ? 'on' : ''}" onclick="fcat='${c.id}';render()">${c.i} ${esc(c.n)}</button>`).join('')}</div><label>ملاحظة</label><input id="fn" placeholder="اختياري"><label>التاريخ</label><input id="fd" type="date" value="${today()}"><button class="btn g" style="width:100%;margin-top:14px" onclick="formAdd()">حفظ</button></div>`;
}
function formAdd() {
  const a = num($('#fa').value), d = $('#fd').value || today();
  if (!a) { toast('اكتب المبلغ'); return }
  addTx(fcat, a, $('#fn').value.trim(), d); toast('تم الحفظ'); tab = 'dash'; render();
}
function vList() {
  const ks = months().reverse(), s = S.tx.filter(t => t.m === mo && (!qcat || t.cat === qcat) && (!q || (t.note || '').indexOf(q) >= 0 || cat(t.cat).n.indexOf(q) >= 0)).sort((a, b) => (b.date + (b.u || 0)).localeCompare(a.date + (a.u || 0)));
  const days = {}; s.forEach(t => (days[t.date] = days[t.date] || []).push(t));
  const body = Object.keys(days).sort().reverse().map(d => `<div class="day">${+d.slice(8)} ${AR[+d.slice(5, 7) - 1]} — ${fmt(sum(days[d]))} ج</div>` + days[d].map(t => { const c = cat(t.cat); return `<div class="card tx"><div class="ci" style="background:${c.c}22">${c.i}</div><div class="cm"><div class="t">${esc(t.note || c.n)}</div><div class="sub">${esc(c.n)}</div></div><b>${fmt(t.amt)} ج</b><button class="btn l sm" onclick="editTx('${t.id}')">✏️</button><button class="btn r sm" onclick="delTx('${t.id}')">🗑</button></div>` }).join('')).join('');
  return `<div class="row" style="margin-bottom:10px"><select onchange="mo=this.value;render()">${ks.map(k => `<option value="${k}" ${k === mo ? 'selected' : ''}>${ml(k)}</option>`).join('')}</select><select onchange="qcat=this.value;render()"><option value="">كل البنود</option>${S.cats.map(c => `<option value="${c.id}" ${c.id === qcat ? 'selected' : ''}>${c.i} ${esc(c.n)}</option>`).join('')}</select></div><div class="card" style="padding:12px;text-align:center">إجمالي ${qcat ? esc(cat(qcat).n) : 'الشهر'}: <b>${fmt(sum(s))} ج</b></div>${body || '<div class="card sub" style="text-align:center">مفيش مصروفات هنا</div>'}`;
}
function delTx(id) { if (!confirm('تحذف المصروف ده؟')) return; S.tx = S.tx.filter(t => t.id !== id); S.del = (S.del || []).concat(id); save(); render(); toast('تم الحذف') }
function editTx(id) {
  const t = S.tx.find(x => x.id === id); if (!t) return; ecat = t.cat;
  sheet(`<h3>✏️ تعديل</h3><label>المبلغ</label><input id="ea" type="number" inputmode="decimal" value="${t.amt}"><label>البند</label><div class="chips" id="ech">${S.cats.map(c => `<button class="chip ${c.id === ecat ? 'on' : ''}" onclick="ecat='${c.id}';[...document.querySelectorAll('#ech .chip')].forEach(b=>b.classList.remove('on'));this.classList.add('on')">${c.i} ${esc(c.n)}</button>`).join('')}</div><label>ملاحظة</label><input id="en" value="${esc(t.note)}"><label>التاريخ</label><input id="ed" type="date" value="${t.date}"><div class="row" style="margin-top:14px"><button class="btn g" onclick="saveEdit('${id}')">حفظ</button><button class="btn l" onclick="closeSheet()">إلغاء</button></div>`);
}
let ecat = '';
function saveEdit(id) { const t = S.tx.find(x => x.id === id), a = num($('#ea').value); if (!t || !a) { toast('اكتب المبلغ'); return } t.amt = a; t.cat = ecat; t.note = $('#en').value.trim(); t.date = $('#ed').value || t.date; t.m = t.date.slice(0, 7); t.u = Date.now(); save(); closeSheet(); render(); toast('تم التعديل') }
function vBud() {
  const s = stats(mo), tb = S.cats.reduce((t, c) => t + (+c.b || 0), 0), free = s.sal - tb;
  const rows = S.cats.map(c => `<div class="bi"><div class="ci" style="background:${c.c}22">${c.i}</div><input type="text" value="${esc(c.n)}" style="flex:1;width:auto;min-width:0;text-align:right;font-weight:700" onchange="renameCat('${c.id}',this.value)"><input type="number" inputmode="decimal" placeholder="0" value="${c.b || ''}" onchange="setB('${c.id}',this.value)"></div>`).join('');
  return `${mSel()}<div class="card"><h3>💰 راتب ${ml(mo)}</h3><input id="sal" type="number" inputmode="decimal" placeholder="اكتب الراتب" value="${S.sal[mo] != null ? S.sal[mo] : (s.sal || '')}" onchange="setSal(this.value)"><div class="sub" style="margin-top:6px">لو مغيّرتهوش الشهر الجاي، بيتكرر نفس الراتب.</div></div><div class="card"><h3>🎯 ميزانية كل بند (شهريًا)</h3>${rows}<div class="sub" style="margin-top:4px">المجموع: <b>${fmt(tb)} ج</b>${s.sal > 0 ? (free >= 0 ? ` — غير موزّع <b class="ok">${fmt(free)} ج</b>` : ` — أكتر من الراتب بـ <b class="bad">${fmt(-free)} ج</b>`) : ''}</div><button class="btn l" style="width:100%;margin-top:12px" onclick="addCat()">➕ بند جديد</button></div>`;
}
function setSal(v) { S.sal[mo] = num(v); touch(); save(); render() }
function renameCat(id, v) { const n = (v || '').trim(), c = S.cats.find(x => x.id === id); if (!c) return; if (!n) { toast('اكتب اسم البند'); render(); return } c.n = n; touch(); save(); render(); toast('تم تغيير الاسم') }
function setB(id, v) { cat(id).b = num(v); const c = S.cats.find(x => x.id === id); if (c) c.b = num(v); touch(); save(); render() }
function addCat() {
  const n = (prompt('اسم البند الجديد') || '').trim(); if (!n) return;
  const cols = ['#0ea5e9', '#ef4444', '#14b8a6', '#a855f7', '#f97316'];
  S.cats.splice(S.cats.length - 1, 0, { id: 'c' + uid(), n: n, i: '📌', c: cols[S.cats.length % cols.length], b: 0 }); touch(); save(); render();
}

let xmo = null;
function exportImg(k) {
  k = k || xmo || mo; const s = stats(k), W = 800, P = 36, tx = s.tx.slice().sort((a, b) => a.date.localeCompare(b.date));
  const cats = S.cats.filter(c => (s.by[c.id] || 0) > 0 || (+c.b || 0) > 0);
  const H = 330 + cats.length * 78 + (tx.length ? 90 + tx.length * 46 : 0) + 70;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  const F = 'system-ui,-apple-system,"Segoe UI",Tahoma,Arial,sans-serif';
  const T = (t, px, y, o) => { o = o || {}; x.font = (o.w || 400) + ' ' + px + 'px ' + F; x.fillStyle = o.c || '#14213d'; x.direction = 'rtl'; x.textAlign = o.a || 'right'; x.fillText(String(t), o.x == null ? W - P : o.x, y) };
  const rr = (X, Y, w, h, r, f) => { x.beginPath(); x.roundRect ? x.roundRect(X, Y, w, h, r) : x.rect(X, Y, w, h); x.fillStyle = f; x.fill() };
  x.fillStyle = '#f2f5fb'; x.fillRect(0, 0, W, H);
  const g = x.createLinearGradient(0, 0, W, 260); g.addColorStop(0, '#0a3d91'); g.addColorStop(1, '#1565d8'); x.fillStyle = g; x.fillRect(0, 0, W, 250);
  T('🏠 مصروف البيت', 34, 64, { c: '#fff', w: 800 }); T('تقرير ' + ml(k), 24, 104, { c: '#dbe6ff' });
  T('المتبقي من الراتب', 22, 154, { c: '#dbe6ff' }); T(fmt(s.left) + ' ج', 56, 214, { c: s.left < 0 ? '#ffb4b4' : '#fff', w: 800 });
  T('الراتب: ' + fmt(s.sal), 24, 160, { c: '#fff', x: P + 200, a: 'left' }); T('المصروف: ' + fmt(s.spent), 24, 204, { c: '#fff', x: P + 200, a: 'left' });
  T('📂 حسب البند', 26, 300, { w: 800 });
  let y = 320;
  cats.forEach(c => {
    const sp = s.by[c.id] || 0, b = +c.b || 0, p = b > 0 ? sp * 100 / b : (s.spent ? sp * 100 / s.spent : 0);
    rr(P, y, W - 2 * P, 68, 14, '#fff'); T(c.i + ' ' + c.n, 24, y + 30, { w: 700, x: W - P - 16 });
    T(fmt(sp) + (b > 0 ? ' / ' + fmt(b) : '') + ' ج', 22, y + 30, { x: P + 16, a: 'left', w: 700 });
    rr(P + 16, y + 44, W - 2 * P - 32, 10, 5, '#e6ecf7'); rr(P + 16 + (W - 2 * P - 32) * (1 - Math.min(100, p) / 100), y + 44, (W - 2 * P - 32) * Math.min(100, p) / 100, 10, 5, b > 0 && sp > b ? '#d92d2d' : c.c);
    y += 78;
  });
  if (tx.length) {
    y += 20; T('🧾 المصروفات', 26, y, { w: 800 }); y += 20;
    tx.forEach(t => { rr(P, y, W - 2 * P, 38, 10, '#fff'); T(cat(t.cat).i + ' ' + (t.note || cat(t.cat).n), 20, y + 26, { x: W - P - 14 }); T(fmt(t.amt) + ' ج', 20, y + 26, { x: P + 14, a: 'left', w: 700 }); T(t.date.slice(5), 16, y + 26, { x: P + 140, a: 'left', c: '#6b7794' }); y += 46 });
  }
  const a = document.createElement('a'); a.download = 'masroof-' + k + '.png';
  cv.toBlob(b => { a.href = URL.createObjectURL(b); document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 500); toast('تم تحميل الصورة') });
}
function csv() {
  const rows = [['التاريخ', 'البند', 'البيان', 'المبلغ']].concat(S.tx.slice().sort((a, b) => a.date.localeCompare(b.date)).map(t => [t.date, cat(t.cat).n, t.note || '', t.amt]));
  const b = new Blob(['\ufeff' + rows.map(r => r.map(x => '"' + String(x).replace(/"/g, '""') + '"').join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'masroof-elbeit.csv'; document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 500);
}
function vSet() {
  return `<div class="card"><b>🌗 المظهر</b><button class="btn l" style="width:100%;margin-top:10px" onclick="tgl()">تبديل فاتح / داكن</button></div><div class="card"><b>🖼️ تصدير صورة للشهر</b><select onchange="xmo=this.value" style="margin:10px 0;font-weight:700">${months().reverse().map(k => `<option value="${k}" ${k === (xmo || mo) ? 'selected' : ''}>${ml(k)}</option>`).join('')}</select><button class="btn l" style="width:100%" onclick="exportImg()">تحميل صورة التقرير</button></div><div class="card"><b>📤 تصدير</b><p class="sub" style="margin:6px 0 10px">كل المصروفات في ملف يفتح في Excel.</p><button class="btn l" style="width:100%" onclick="csv()">تحميل Excel (CSV)</button></div>${cloudCard()}`;
}
function sheet(h) { closeSheet(); const d = document.createElement('div'); d.className = 'md'; d.id = 'sh'; d.onclick = e => { if (e.target === d) closeSheet() }; d.innerHTML = `<div class="card">${h}</div>`; document.body.appendChild(d) }
function closeSheet() { const d = $('#sh'); if (d) d.remove() }

/* ================= Instinct cloud layer (auth + sync) ================= */
const CFG = window.APP_CONFIG || {};
const SB_URL = String(CFG.supabaseUrl || '').replace(/\/+$/, '');
const SB_KEY = CFG.supabaseAnonKey || '';
const APP_ID = CFG.app || 'app';
const CLOUD = !!(SB_URL && SB_KEY);
const LS_DOC = 'doc_' + APP_ID, LS_AUTH = 'auth_' + APP_ID, LS_SNAP = 'snap_' + APP_ID;
let AUTH = null, REMOTE_TS = 0, SYNC_MSG = '', PUSH_T = null, PUSHING = false, DIRTY = false, NEEDS_ACCESS = false, MODE = 'in';

const jget = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d } catch (e) { return d } };
const jset = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)) } catch (e) { } };

async function api(path, opt) {
  opt = opt || {};
  if (AUTH && AUTH.exp && AUTH.exp < Date.now() && String(path).indexOf('/auth/') !== 0) { try { await authRefresh() } catch (e) { } }
  const h = { apikey: SB_KEY, 'Content-Type': 'application/json', ...(opt.headers || {}) };
  if (AUTH && AUTH.access_token) h.Authorization = 'Bearer ' + AUTH.access_token;
  return fetch(SB_URL + path, { ...opt, headers: h });
}
function setAuth(j, email) {
  AUTH = { access_token: j.access_token, refresh_token: j.refresh_token, email: (j.user && j.user.email) || email || '', exp: Date.now() + (((j.expires_in || 3600) - 90) * 1000) };
  jset(LS_AUTH, AUTH);
}
async function authRefresh() {
  if (!AUTH || !AUTH.refresh_token) return false;
  try {
    const r = await api('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: AUTH.refresh_token }) });
    if (!r.ok) return false;
    setAuth(await r.json(), AUTH.email); return true;
  } catch (e) { return 'net' }
}
async function authReady() {
  AUTH = jget(LS_AUTH, null);
  if (!AUTH) return false;
  if (!AUTH.exp || AUTH.exp < Date.now()) { const rr = await authRefresh(); if (rr !== 'net' && !rr) { AUTH = null; jset(LS_AUTH, null); return false } }
  return true;
}
async function signIn(email, pw) {
  const r = await api('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email: email, password: pw }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error_description || j.msg || j.message || 'بيانات الدخول غير صحيحة');
  setAuth(j, email);
}
async function signUp(email, pw) {
  const r = await api('/auth/v1/signup', { method: 'POST', body: JSON.stringify({ email: email, password: pw }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.msg || j.error_description || j.message || 'تعذر إنشاء الحساب');
  if (j.access_token) setAuth(j, email);
  return j;
}
function signOut() { AUTH = null; jset(LS_AUTH, null); try { sessionStorage.removeItem('in') } catch (e) { } location.reload() }
async function checkAccess() {
  if (!CLOUD || !AUTH) return true;
  const cached = jget('acc_' + APP_ID, '') === AUTH.email;
  try {
    const r = await api('/rest/v1/app_access?select=role&app=eq.' + encodeURIComponent(APP_ID) + '&email=eq.' + encodeURIComponent(AUTH.email));
    if (!r.ok) { NEEDS_ACCESS = !(cached && r.status !== 403 && r.status !== 404); return !NEEDS_ACCESS }
    const a = await r.json();
    NEEDS_ACCESS = !(a && a.length);
    if (!NEEDS_ACCESS) jset('acc_' + APP_ID, AUTH.email);
  } catch (e) { NEEDS_ACCESS = !cached; return !NEEDS_ACCESS }
  return !NEEDS_ACCESS;
}
async function pullDoc() {
  if (!CLOUD || !AUTH) return null;
  try {
    const r = await api('/rest/v1/app_doc?app=eq.' + encodeURIComponent(APP_ID) + '&select=doc,updated_at');
    if (!r.ok) return null;
    const a = await r.json();
    if (a && a.length) { REMOTE_TS = Date.parse(a[0].updated_at) || Date.now(); return a[0].doc }
    REMOTE_TS = 0; return null;
  } catch (e) { return null }
}
async function pushDoc(retry) {
  if (!CLOUD || !AUTH) return;
  if (PUSHING) { DIRTY = true; return }
  PUSHING = true; DIRTY = false;
  try {
    try { const rd = await pullDoc(); if (rd) mergeDoc(rd) } catch (e) { }
    persist();
    const r = await api('/rest/v1/app_doc?on_conflict=app', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify([{ app: APP_ID, doc: S, updated_at: new Date().toISOString() }]) });
    if (r.ok) { SYNC_MSG = 'ok'; REMOTE_TS = Date.now(); snapshotDaily(); setTimeout(syncBadge, 4200) }
    else { DIRTY = true; SYNC_MSG = (r.status === 401 || r.status === 403) ? 'auth' : 'err' }
  } catch (e) { DIRTY = true; SYNC_MSG = 'off' }
  PUSHING = false;
  syncBadge();
  if (DIRTY && retry) setTimeout(() => pushDoc(true), SYNC_MSG === 'off' ? 30000 : 3000);
}
async function snapshotDaily() {
  const last = jget(LS_SNAP, 0);
  if (Date.now() - last < 20 * 3600e3) return;
  jset(LS_SNAP, Date.now());
  try { await api('/rest/v1/app_snapshot', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify([{ app: APP_ID, doc: S }]) }) } catch (e) { }
}
function syncBadge() {
  let b = document.getElementById('syncb');
  const txt = !CLOUD ? '📴 نسخة محلية — البيانات على هذا الجهاز فقط' : (DIRTY || PUSHING ? '⏳ جاري الحفظ في السحابة…' : SYNC_MSG === 'ok' && Date.now() - REMOTE_TS < 4000 ? '✅ اتحفظ في السحابة' : SYNC_MSG === 'err' || SYNC_MSG === 'auth' ? '⚠️ تعذر الحفظ في السحابة — تحقق من الاتصال' : (SYNC_MSG === 'off' ? '📴 بلا اتصال — سيتم الحفظ لاحقًا' : ''));
  if (!txt) { if (b) b.remove(); return }
  if (!b) { b = document.createElement('div'); b.id = 'syncb'; document.body.appendChild(b) }
  b.textContent = txt;
  b.style.cssText = 'position:fixed;bottom:calc(78px + env(safe-area-inset-bottom));inset-inline-start:12px;font-size:12px;background:#000a;color:#fff;padding:6px 10px;border-radius:20px;z-index:7;max-width:80%;line-height:1.4';
}
function toast(m) {
  let t = document.getElementById('tst');
  if (!t) { t = document.createElement('div'); t.id = 'tst'; document.body.appendChild(t) }
  t.textContent = m;
  t.style.cssText = 'position:fixed;bottom:calc(130px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);background:#14213de8;color:#fff;padding:10px 16px;border-radius:14px;z-index:20;font-size:15px;font-weight:700;transition:.3s';
  clearTimeout(window.__tt); window.__tt = setTimeout(() => { t.remove() }, 2200);
}
function noAccess() {
  $('#ov').innerHTML = `<div class="lg"><div class="card"><div style="font-size:52px">🔒</div><h2 style="color:var(--bl2)">الحساب غير مصرّح</h2><p style="color:var(--mut)">الحساب ${esc((AUTH && AUTH.email) || '')} مسجّل لكن ليس له صلاحية على هذا النظام.</p><button class="btn l" style="width:100%" onclick="signOut()">تسجيل الخروج</button></div></div>`;
}
async function refreshFromCloud() {
  if (!CLOUD || !AUTH || DIRTY || PUSHING) return;
  const d = await pullDoc();
  if (d) { const before = JSON.stringify(S); mergeDoc(d); if (JSON.stringify(S) !== before) { persist(); try { render() } catch (e) { } } }
}



const IDB = { db: null };
function openDB() { return new Promise(res => { setTimeout(res, 1500); try { const q = indexedDB.open('home_' + APP_ID, 1); q.onupgradeneeded = () => q.result.createObjectStore('kv'); q.onsuccess = () => { IDB.db = q.result; res() }; q.onerror = () => res(); q.onblocked = () => res() } catch (e) { res() } }) }
const idbGet = k => new Promise(res => { if (!IDB.db) return res(null); try { const r = IDB.db.transaction('kv').objectStore('kv').get(k); r.onsuccess = () => res(r.result || null); r.onerror = () => res(null) } catch (e) { res(null) } });
const idbPut = (k, v) => new Promise(res => { if (!IDB.db) return res(false); try { const t = IDB.db.transaction('kv', 'readwrite'); t.objectStore('kv').put(JSON.parse(JSON.stringify(v)), k); t.oncomplete = () => res(true); t.onerror = () => res(false); t.onabort = () => res(false) } catch (e) { res(false) } });
const stamp = d => d && d.tx ? Math.max(d.ts || 0, ...d.tx.map(t => +t.u || 0)) : -1;
function persist() { try { localStorage.setItem(LS_DOC, JSON.stringify(S)) } catch (e) { } idbPut('doc', S) }
async function loadLocal() {
  const li = await idbGet('doc'), lo = jget(LS_DOC, null);
  let local = null;
  if (li && li.tx && lo && lo.tx) local = stamp(lo) > stamp(li) ? lo : li; else local = (li && li.tx) ? li : ((lo && lo.tx) ? lo : null);
  S = local || JSON.parse(JSON.stringify(SEED));
  if (!S.set) S.set = {}; if (!S.sal) S.sal = {}; if (!S.del) S.del = []; if (!S.cats) S.cats = JSON.parse(JSON.stringify(SEED.cats));
  persist();
}
async function syncCloud() {
  if (!CLOUD || !AUTH) return;
  const ok = await checkAccess();
  if (ok) { const d = await pullDoc(); if (d && d.tx) { const before = JSON.stringify(S); mergeDoc(d); persist(); if (JSON.stringify(S) !== before) { try { render() } catch (e) { } } const rid = new Set((d.tx || []).map(t => t.id)); if (DIRTY || S.tx.some(t => !rid.has(t.id))) pushDoc(true) } else if (REMOTE_TS === 0 || DIRTY) setTimeout(() => pushDoc(true), 1500) }
}
async function load() { await loadLocal(); await syncCloud() }
function save() {
  persist();
  if (!CLOUD || !AUTH) return;
  DIRTY = true; syncBadge(); clearTimeout(PUSH_T); PUSH_T = setTimeout(() => pushDoc(true), 700);
}

function lg() {
  const up = MODE === 'up';
  $('#ov').innerHTML = `<div class="lg"><div class="card"><div style="font-size:56px">${APP_ICON}</div>
  <h2 style="color:var(--bl2)">${esc(APP_TITLE)}</h2>
  <p style="color:var(--mut);margin:0 0 12px;font-size:15px">${up ? 'أنشئ حسابك، ثم فعّله من لوحة الإدارة' : 'اعرف فلوسك بتروح فين'}</p>
  <input id="u" type="email" inputmode="email" placeholder="البريد الإلكتروني" autocomplete="username">
  <input id="p" type="password" placeholder="كلمة المرور" autocomplete="current-password">
  <div id="er" style="color:var(--rd);margin-bottom:8px;min-height:20px;font-size:14px"></div>
  <button class="btn" style="width:100%" onclick="login()">${up ? 'إنشاء الحساب' : 'دخول'}</button>
  <div style="margin-top:12px;font-size:15px"><a href="#" onclick="forgot();return false" style="color:var(--mut)">نسيت كلمة المرور</a></div>
  </div></div>`;
}
function mode(m) { MODE = m; lg() }
async function login() {
  const em = ($('#u').value || '').trim().toLowerCase(), pw = $('#p').value || '', er = $('#er');
  if (!em || !pw) { er.textContent = 'اكتب البريد وكلمة المرور'; return }
  er.style.color = 'var(--mut)'; er.textContent = 'جارٍ…';
  try {
    if (MODE === 'up') {
      const j = await signUp(em, pw);
      if (!j.access_token) { er.style.color = 'var(--gr)'; er.textContent = 'تم إنشاء الحساب. راجع بريدك لتأكيده ثم سجّل الدخول.'; MODE = 'in'; return }
    } else { await signIn(em, pw) }
    $('#ov').innerHTML = '';
    await load();
    if (NEEDS_ACCESS) { noAccess(); return }
    render(); syncBadge();
  } catch (e) { er.style.color = 'var(--rd)'; er.textContent = e.message || 'تعذر الدخول' }
}
async function forgot() {
  const em = ($('#u').value || '').trim().toLowerCase(), er = $('#er');
  if (!em) { er.textContent = 'اكتب بريدك أولًا'; return }
  try { await api('/auth/v1/recover', { method: 'POST', body: JSON.stringify({ email: em }) }); er.style.color = 'var(--gr)'; er.textContent = 'لو البريد مسجّل هتوصلك رسالة لتغيير كلمة المرور.' } catch (e) { er.textContent = 'تعذر الإرسال' }
}
function cloudCard() {
  return `<div class="card"><b>☁️ البيانات والحساب</b><p style="color:var(--mut);font-size:15px;margin:6px 0 10px;line-height:1.6">${CLOUD
    ? 'البيانات محفوظة في قاعدة بيانات على الإنترنت، وتفتحها من أي جهاز بعد تسجيل الدخول.' + (AUTH ? '<br>الحساب: ' + esc(AUTH.email) : '')
    : 'نسخة محلية: البيانات على هذا الجهاز فقط. مشتركة بعد ربط قاعدة البيانات.'}</p>${CLOUD && AUTH ? '<button class="btn l" style="width:100%" onclick="signOut()">تسجيل الخروج</button>' : ''}</div>`+`<div class="card"><b>💾 نسخة احتياطية</b><p style="color:var(--mut);font-size:15px;margin:6px 0 10px;line-height:1.6">احفظ نسخة في ملف عشان لو غيّرت الموبايل أو مسحت التطبيق.</p><button class="btn" style="width:100%" onclick="backupOut()">⬇️ حفظ نسخة احتياطية (ملف)</button><label class="btn l" style="width:100%;margin-top:10px;display:block;text-align:center;box-sizing:border-box">⬆️ استرجاع من ملف<input type="file" accept=".json,application/json" style="display:none" onchange="backupIn(this)"></label></div>`;
}
function backupOut() {
  const d = { app: 'home', v: 1, exported_at: new Date().toISOString(), doc: S };
  const b = new Blob([JSON.stringify(d)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'masroof-elbeit-backup-' + today() + '.json';
  document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 500); toast('تم حفظ النسخة (' + S.tx.length + ' مصروف)');
}
function backupIn(inp) {
  const f = inp.files && inp.files[0]; if (!f) return;
  const rd = new FileReader();
  rd.onload = () => {
    try {
      const j = JSON.parse(rd.result), d = j.doc || j;
      if (!d || !Array.isArray(d.tx)) throw 0;
      if (!confirm('هتتضاف المصروفات اللي في الملف (' + d.tx.length + ') على بياناتك الحالية. تكمل؟')) return;
      d.ts = Math.max(d.ts || 0, 1); mergeDoc(d); persist(); render(); toast('تم الاسترجاع');
    } catch (e) { toast('الملف غير صالح') }
    inp.value = '';
  };
  rd.readAsText(f);
}

(async () => {
  await openDB();
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist() } catch (e) { }
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => { });
  if (CLOUD) {
    AUTH = jget(LS_AUTH, null);
    if (!AUTH) { lg(); return }
  }
  await loadLocal();
  render();
  syncBadge();
  window.addEventListener('online', () => { SYNC_MSG = ''; syncBadge(); if (CLOUD && AUTH) { syncCloud().then(() => pushDoc(true)) } });
  window.addEventListener('offline', () => { SYNC_MSG = 'off'; syncBadge() });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { refreshFromCloud(); if (CLOUD && AUTH) syncCloud() } else { persist(); if (DIRTY && CLOUD && AUTH) { clearTimeout(PUSH_T); pushDoc(true) } } });
  window.addEventListener('pagehide', () => { persist(); if (DIRTY && CLOUD && AUTH) { clearTimeout(PUSH_T); pushDoc(false) } });
  setInterval(() => { if (DIRTY && navigator.onLine && CLOUD && AUTH) pushDoc(true) }, 60000);
  if (CLOUD && AUTH) {
    (async () => {
      const ok = await authReady();
      if (!ok) { AUTH = null; document.getElementById('ov').innerHTML = ''; lg(); return }
      await syncCloud();
      if (NEEDS_ACCESS) { noAccess(); return }
      syncBadge();
    })();
  }
})();
