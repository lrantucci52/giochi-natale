/* I cinque passi scritti a Rantu, fatti da telefoni simulati: node cinque.js INDIRIZZO telefono,telefono,…
   Telefoni: cr (Chromium come un Pixel), wk (WebKit come un iPhone), an (Android emulato, Chrome vero), io:UDID (iPhone simulato, Safari vero).
   Il primo comanda. SERVER= per usare altri server dei messaggi. */
const fs = require('fs'), { execFile } = require('child_process');
const PW = require(process.env.PLAYWRIGHT || 'playwright'), jsQR = require('jsqr'), { PNG } = require('pngjs');
const [, , BASE, TIPI = 'cr,wk,cr,wk'] = process.argv, Q = process.env.SERVER ? 'server=' + process.env.SERVER : '';
const NOMI = ['Ada', 'Bruno', 'Carla', 'Dino', 'Elsa', 'Fabio'], OUT = process.env.OUT || '/tmp/vera/';
fs.mkdirSync(OUT, { recursive: true });
const da = Date.now(), log = (...a) => console.log(((Date.now() - da) / 1000).toFixed(1).padStart(6), ...a), att = ms => new Promise(r => setTimeout(r, ms));
let rotti = 0; const T = (n, v, x = '') => { v || rotti++; log(v ? ' ok ' : '!! FALLITO', n, x); return v; };
const cmd = (c, a, o = {}) => new Promise((si, no) => execFile(c, a, { timeout: 90000, maxBuffer: 1e8, ...o }, (e, so, se) => (e ? no(Object.assign(e, { message: e.message + String(se).slice(0, 200) })) : si(so))));
const fino = async (f, ms = 60000, ogni = 400) => { for (const t = Date.now(); Date.now() - t < ms; await att(ogni)) { const x = await Promise.resolve().then(f).catch(() => 0); if (x) return x; } return 0; };
// dove sta il tasto con quella scritta, se si vede e niente lo copre
const DOVE = `(t,sel)=>{const L=[...document.querySelectorAll(sel||'button,a,.k,.btn')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&!e.disabled&&(t===''||e.innerText.replace(/\\s+/g,' ').trim().toLowerCase().includes(t.toLowerCase()))}).sort((a,b)=>a.innerText.length-b.innerText.length);const e=L[0];if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,s=document.elementFromPoint(x,y);return{x,y,coperto:!(s&&(e.contains(s)||s.contains(e))),su:s&&s.className}}`;
// un telefono lento può non rispondere al primo colpo
const insisti = async (f, k = 5) => { for (; ; ) try { return await f(); } catch (e) { if (!--k) throw e; await att(1500); } };
class Tel {
  constructor(i, tipo) { this.nome = NOMI[i]; this.tipo = tipo; this.i = i; }
  async tocca(t, sel, ms = 20000) {
    const r = await fino(async () => { const d = await this.js(`(${DOVE})(${JSON.stringify(t)},${JSON.stringify(sel || '')})`); if (!d) return 0; await att(250); const e = await this.js(`(${DOVE})(${JSON.stringify(t)},${JSON.stringify(sel || '')})`); return e && !e.coperto && e; }, ms);
    if (!r) throw Error(`${this.nome} non trova «${t || sel}»: ` + (await this.testo().catch(() => '?')).slice(0, 400));
    await this.dito(r, t, sel); await att(500);
  }
  testo() { return this.js('document.body.innerText'); }
  async entra() {
    if (!(await fino(() => this.js(`!!document.querySelector('#nome')||null`), 60000))) throw Error(this.nome + ' non arriva al nome: ' + (await this.testo().catch(() => '?')).slice(0, 300));
    await insisti(() => this.js(`(()=>{const n=document.querySelector('#nome');n.focus();n.value=${JSON.stringify(this.nome)};n.dispatchEvent(new Event('input',{bubbles:true}))})()`));
    // quanto dura il tocco lo decide un computer carico: se passa il mezzo secondo per il browser è una pressione lunga, non un tocco. Si vede qui
    await insisti(() => this.js(`(()=>{window.ev=[];for(const x of['pointerdown','pointerup','pointercancel','contextmenu','click','submit'])addEventListener(x,e=>ev.push(x+'@'+Math.round(performance.now())),true);new MutationObserver(()=>ev.push('ridisegna@'+Math.round(performance.now()))).observe(document.querySelector('#m'),{childList:true})})()`));
    for (let k = 0; ; k++) {
      // su un iPhone lento il nome può essere arrivato mentre si aspettava
      try { await this.tocca('', 'form .btn', k ? 8000 : 20000); } catch (e) { if (await this.js(`!document.querySelector('#nome')||null`)) break; throw e; }
      if (k > 2 || (await fino(() => this.js(`!document.querySelector('#nome')||!!schermo?.me||null`), 15000))) break;
      log(this.nome, 'il tocco non è arrivato, lo ripete:', await this.js(`ev.join(' ')`).catch(() => '?'));
    }
    await this.tocca('', '.edav .pri', 90000);
  }
  async avviso() { // «Open the page» di githack, solo la prima volta
    await fino(() => this.js('document.readyState==="complete"'), 60000);
    if (await this.js(`!!document.querySelector('.url-action-button')`)) { await this.tocca('Open the page'); log(this.nome, 'avviso di githack passato'); await att(1500); }
  }
}
class Pw extends Tel {
  async nasce() {
    const wk = this.tipo === 'wk', b = await PW[wk ? 'webkit' : 'chromium'].launch();
    this.b = b; this.c = await b.newContext(PW.devices[wk ? 'iPhone 15' : 'Pixel 7']); await this.pagina();
  }
  async pagina() { this.p = await this.c.newPage(); spia(this.p, this.nome); }
  async apri(u) { if (this.p.isClosed()) await this.pagina(); await this.p.goto(u, { timeout: 60000 }); await this.avviso(); }
  js(s) { return this.p.evaluate(s); }
  dito(r) { return this.p.touchscreen.tap(r.x, r.y); }
  async foto(n) { await this.p.screenshot({ path: n }); }
  // schermo spento: tutto si ferma di colpo. In WebKit qui non si può, lo fanno i simulatori
  async spegni() { if (this.tipo === 'wk') return 0; this.cdp ||= await this.c.newCDPSession(this.p); await this.cdp.send('Debugger.enable'); await this.cdp.send('Debugger.pause'); return 1; }
  async accendi() { await this.cdp.send('Debugger.resume'); }
  async chiudi() { await this.p.close(); }
}
const spia = (p, n) => { p.on('pageerror', e => T(n + ' errore: ' + e.message, 0)); const v = {}; p.on('console', m => { if (m.type() !== 'error') return; const t = m.text().slice(0, 170); if (/WebSocket|favicon|460/.test(t + m.location().url)) { v.ws ||= log(n, 'collegamento:', t) || 1; return; } p.title().catch(() => '?').then(q => (/Notice/.test(q) ? log(n, 'pagina di githack:', t, m.location().url) : T(n + ' console: ' + t, 0, m.location().url + ' in ' + q))); }); };
const adb = (...a) => cmd('adb', a);
class An extends Tel {
  async nasce() {
    this.d = (await PW._android.devices())[0]; this.d.setDefaultTimeout(120000);
    log('Android', this.d.model(), (await adb('shell', 'getprop', 'ro.build.version.release')).trim(), (await adb('shell', 'dumpsys package com.android.chrome | grep -m1 versionName')).trim());
    await adb('shell', 'pm', 'grant', 'com.android.chrome', 'android.permission.POST_NOTIFICATIONS').catch(e => log(e.message.slice(0, 150)));
    await this.riapri();
  }
  async apri(u) { await this.p.goto(u, { timeout: 120000 }); await this.avviso(); }
  js(s) { return this.p.evaluate(s); }
  dito(r) { return this.p.touchscreen.tap(r.x, r.y); }
  async foto(n) { fs.writeFileSync(n, await cmd('adb', ['exec-out', 'screencap', '-p'], { encoding: 'buffer' })); }
  async spegni() { await adb('shell', 'input', 'keyevent', 'KEYCODE_SLEEP'); await att(1500); log('schermo', (await adb('shell', 'dumpsys power | grep -m1 mWakefulness=')).trim()); return 1; }
  async accendi() { await adb('shell', 'input', 'keyevent', 'KEYCODE_WAKEUP'); await adb('shell', 'wm', 'dismiss-keyguard'); }
  async chiudi() { await adb('shell', 'am', 'force-stop', 'com.android.chrome'); this.chiuso = 1; }
  async riapri() { this.c = await this.d.launchBrowser({ hasTouch: true, viewport: null }); this.p = this.c.pages()[0] || (await this.c.newPage()); spia(this.p, this.nome); }
}
const foto = async (t, n, dentro = true) => { const f = `${OUT}${n}-${t.nome}.png`; try { await t.foto(f); if (dentro && process.env.CI) { const g = f.replace('.png', '.jpg'); await cmd(...(process.platform === 'darwin' ? ['sips', ['-Z', '640', '-s', 'format', 'jpeg', '-s', 'formatOptions', '50', f, '--out', g]] : ['convert', [f, '-resize', 'x640', '-quality', '50', g]])); console.log(`FOTO ${n}-${t.nome} ` + fs.readFileSync(g).toString('base64')); } } catch (e) { log('foto', e.message.slice(0, 200)); } return f; };
const leggi = f => { const p = PNG.sync.read(fs.readFileSync(f)); return jsQR(new Uint8ClampedArray(p.data), p.width, p.height)?.data; };
module.exports = { Tel, Pw, leggi, vivi: F => vivi(F), insieme: (F, ms) => insieme(F, ms), rotti: () => rotti, T, log, att, fino, cmd, foto, NOMI };
const STATO = `(()=>{try{return{k:schermo&&schermo.k,v:schermo&&schermo.v,e:Vice.e,zitta:Date.now()-visto,su,tiene:!!Casa.f}}catch(e){return{err:String(e)}}})()`;
const vivi = async F => (await Promise.all(F.map(f => f.js(STATO).catch(e => ({ err: e.message.slice(0, 80) }))))).map(s => ({ ...s, ok: s.su > 0 && s.zitta < 7000 }));
const insieme = (F, ms = 90000) => fino(async () => { const L = await vivi(F); return L.every(s => s.ok) && new Set(L.map(s => s.e)).size === 1 && L.filter(s => s.tiene).length === 1 && L; }, ms);
require.main === module && (async () => {
  const io = /io:/.test(TIPI) && require('./ios');
  const F = TIPI.split(',').map((t, i) => (t === 'an' ? new An(i, t) : t.startsWith('io') ? new io.Io(i, t) : new Pw(i, t)));
  const [A, ...R] = (global.F = F);
  for (const f of F) await f.nasce();
  // 1
  log('PASSO 1: il link, «Solo con i telefoni», il nome');
  await A.apri(BASE + 'index.html' + (Q && '?' + Q)); await foto(A, '1-link');
  T('la prima pagina ha le sue figure', await insisti(() => A.js(`(async()=>{const u=[...document.querySelectorAll('*')].map(e=>getComputedStyle(e).backgroundImage.match(/url\\("([^"]+webp[^"]*)"/)?.[1]).filter(Boolean);const r=await Promise.all([...new Set(u)].slice(0,4).map(s=>new Promise(f=>{const i=new Image;i.onload=()=>f(i.naturalWidth>9);i.onerror=()=>f(false);i.src=s})));return r.length>0&&r.every(Boolean)})()`)));
  await A.tocca('Solo con i telefoni'); await A.entra();
  // 2
  log('PASSO 2: gli altri inquadrano il codice');
  const link = await fino(async () => { await A.js(`document.querySelector('.qrtel')?.scrollIntoView({block:'center'})`); await att(700); return leggi(await foto(A, '2-codice', false)); }, 90000, 1500);
  await foto(A, '2-codice');
  if (!T('il codice si legge da una foto dello schermo e resta sulla prova', link && link.startsWith(BASE + 't.html?solo'), link)) throw Error('senza codice non si va avanti');
  for (const f of R) { await f.apri(link); await f.entra(); }
  T('entrano tutti', await insieme(F), JSON.stringify(await vivi(F)));
  await att(2500);
  // 3
  log('PASSO 3: L’impostore, ognuno la sua parola');
  if (!(await A.js(`(${DOVE})('L’impostore','.giochi .k')`))) await A.tocca('Bluff');
  await A.tocca('L’impostore', '.giochi .k'); await att(1500); await foto(A, '3-scelta');
  if (process.env.GUARDA) for (const f of F) log(f.nome, '\n' + (await f.testo()));
  await A.tocca('Avvia partita');
  await att(3500);
  // il dito resta giù: si legge la parola, poi si alza
  const PREMI = v => `(()=>{Element.prototype.setPointerCapture=()=>{};const b=document.querySelector('.btn.pri.hold');if(!b)return'';const r=b.getBoundingClientRect(),o={bubbles:true,cancelable:true,pointerId:7,isPrimary:true,clientX:r.x+9,clientY:r.y+9,pointerType:'touch'};b.dispatchEvent(new PointerEvent('${v}',o));return document.querySelector('.seg2').innerText})()`;
  const parola = async f => { const p = await fino(async () => (await f.js(PREMI('pointerdown'))) || 0, 15000); await foto(f, '3-parola'); await f.js(PREMI('pointerup')); const dopo = await f.js(`document.querySelector('.seg2')?.innerText`); return [p, dopo]; };
  const W = [];
  for (const f of F) W.push(await parola(f));
  log('parole', JSON.stringify(W));
  const imp = W.filter(w => /Sei l’impostore/.test(w[0])), altre = W.filter(w => !/Sei l’impostore/.test(w[0])).map(w => w[0].split('\n')[1]);
  T('una parola uguale per tutti tranne uno', altre.length >= 2 && new Set(altre).size === 1 && imp.length <= 1 && altre.length + imp.length === F.length, JSON.stringify(W.map(w => w[0])));
  T('alzato il dito non si legge più', W.every(w => /Nascosto/i.test(w[1] || '')));
  const p0 = altre[0], testi = await Promise.all(F.map(f => f.testo()));
  T('la parola non è scritta in nessuna pagina', !testi.some(t => t.toLowerCase().includes(p0.toLowerCase())));
  for (const f of F) await f.tocca('Ho visto');
  await att(3000); for (const f of F) log(f.nome, '|', (await f.testo()).replace(/\s*\n\s*/g, ' / ').slice(0, 260));
  await foto(A, '3-gioco');
  // 4
  const spento = async (f, sec) => {
    const prima = (await f.js(STATO)).k; await foto(f, '4-prima');
    if (!(await f.spegni())) return log(f.nome, 'non sa spegnere lo schermo: salto');
    log(f.nome, `ha lo schermo spento per ${sec} s`); await att(sec * 1000); await f.accendi(); const t = Date.now();
    const L = await insieme(F); T(`${f.nome}: riacceso, è di nuovo nella partita`, L, L ? `in ${((Date.now() - t) / 1000).toFixed(1)} s` : JSON.stringify(await vivi(F)));
    await att(1000); await foto(f, '4-dopo'); log('pagina', prima, '→', (await f.js(STATO)).k, '|', (await f.testo()).replace(/\s*\n\s*/g, ' / ').slice(0, 200));
  };
  log('PASSO 4: schermo spento per un minuto'); const S4 = +process.env.SPENTO || 60;
  await spento(R[0], S4); if (R[1].tipo === 'an' || R[1].tipo === 'cr') await spento(R[1], S4);
  log('PASSO 4 bis: si spegne lo schermo di chi comanda'); await spento(A, S4);
  // 5
  log('PASSO 5: chi comanda chiude la pagina'); await att(6000);
  const chi = async L => (await Promise.all(L.map(f => f.testo().catch(() => '')))).map((t, i) => /\bComandi\b/.test(t) && L[i].nome).filter(Boolean).join();
  log('comanda', await chi(F), '; tiene la partita', (await vivi(F)).map((x, i) => x.tiene && F[i].nome).filter(Boolean).join()); const t5 = Date.now(); await A.chiudi();
  const L5 = await insieme(R); T('gli altri continuano da soli', L5, L5 ? `dopo ${((Date.now() - t5) / 1000).toFixed(1)} s` : JSON.stringify(await vivi(R)));
  const c5 = await fino(() => chi(R), 60000); T('comanda uno di loro', c5, `${c5} dopo ${((Date.now() - t5) / 1000).toFixed(1)} s`);
  for (const f of R) { await foto(f, '5-senza'); log(f.nome, '|', (await f.testo()).replace(/\s*\n\s*/g, ' / ').slice(0, 260)); }
  log('chi comandava riapre il link'); const t6 = Date.now(); if (A.riapri) await A.riapri(); await A.apri(BASE + 'index.html' + (Q && '?' + Q)); await att(3000); await foto(A, '5-riapre');
  await A.tocca('Torna alla serata'); await A.tocca('Continua la serata');
  const L6 = await insieme(F); T('rientra al suo posto', L6 && (await A.testo()).includes(A.nome), L6 ? `in ${((Date.now() - t6) / 1000).toFixed(1)} s con i tocchi` : JSON.stringify(await vivi(F)));
  T('e torna a comandare', await fino(async () => (await chi(F)) === A.nome, 40000), await chi(F));
  await att(1500); await foto(A, '5-rientrato'); if (W[0]) { const w = await parola(A); T('con la sua parola di prima', w[0] === W[0][0], w[0]?.split('\n').slice(0, 2).join(' ')); }
  log(rotti ? `${rotti} cose non vanno` : 'tutto a posto'); process.exit(rotti ? 1 : 0);
})().catch(async e => { T('la prova si è fermata: ' + e.message, 0); for (const f of global.F || []) log(f.nome, 'dentro:', await f.js(`JSON.stringify({host:!!host,prenota,dito,premuto,rimandato,su,zitta:Date.now()-visto,seq,sospesi:sospesi.length,me:schermo?.me?.n,v:schermo?.v})`).catch(e => e.message.slice(0, 200))); for (const f of global.F || []) await Promise.race([foto(f, 'fine'), att(15000)]); process.exit(1); });
setTimeout(() => { log('TEMPO FINITO'); process.exit(1); }, (+process.env.MINUTI || 12) * 60000);
