/* Il buzzer con Safari vero di iOS: node buzz.js tv|solo io:UDID|cr  (cr: senza iPhone, per provare la prova)
   tv: la TV è un Chromium, l'iPhone e altri due telefoni giocano. solo: senza TV, la partita sta nell'iPhone.
   Tutto gira sullo stesso Mac: l'orologio vero è uno solo, e si può dire chi ha toccato prima davvero. */
const [, , RUOLO, CHI] = process.argv;
process.argv[2] = 'http://127.0.0.1:8301/'; process.argv[3] = '';
const { Pw, T, log, att, fino, cmd, foto, leggi, insieme, rotti } = require('./cinque');
const PW = require(process.env.PLAYWRIGHT || 'playwright');
const io = require('./ios'), B = process.argv[2], Q = 'server=' + process.env.SERVER, IO = CHI.startsWith('io');
const F = [IO ? new io.Io(0, CHI) : new Pw(0, 'cr'), new Pw(1, 'cr'), new Pw(2, 'cr')], [A, B1, C] = F;
const S = JSON.stringify, insisti = async (f, k = 6) => { for (; ; ) try { return await f(); } catch (e) { if (!--k) throw e; await att(1000); } };
let tv;
// senza TV la partita può passare a un altro telefono mentre l'iPhone dorme
const J = s => (RUOLO === 'tv' ? tv.evaluate(s) : insisti(async () => { for (const f of F) if (await f.js('!!Casa.f').catch(() => 0)) return f.js(`Casa.f.contentWindow.eval(${S(s)})`); throw Error('nessuno tiene la partita'); }));
const PRONTO = `schermo?.v==='buzzer'&&schermo.st==='su'&&Buz.mio?.k!==schermo.k&&Buz.L.length>2`;
const pronti = async () => { for (const f of F) if (!(await fino(() => f.js(PRONTO), 25000, 150))) return log(f.nome, 'non è pronto', await f.js('S1=JSON.stringify([schermo?.v,schermo?.st,Buz.L.length,dito,rimandato])').catch(e => e.message)), 0; return 1; };
// l'ora della TV secondo il telefono, meno quella vera: stesso Mac, quindi deve essere zero
const OROL = `Buz.off()+performance.now()-Date.now()`;
const PREMI = q => `new Promise(r=>{const giro=()=>{if(${q}-Date.now()>20)return setTimeout(giro,${q}-Date.now()-15);while(Date.now()<${q});const e=document.querySelector('.bztasto'),o={bubbles:true,cancelable:true,pointerId:1,pointerType:'touch'},a=Date.now(),v=new PointerEvent('pointerdown',o),b=Date.now();e.dispatchEvent(v);e.dispatchEvent(new PointerEvent('pointerup',o));r([a,b,Date.now()])};giro()})`;
const CODA = `JSON.stringify([S.R.bz.st,S.R.bz.L.map(x=>[P(x.id).name,x.o])])`;
const ordine = async n => { let z; await fino(async () => (z = JSON.parse(await J(CODA)))[0] === 'chi' && z[1].length >= n, 8000, 150); return z[1]; };
const gara = async L => { // { posto del telefono: ritardo }
  if (!(await pronti())) return T('il pulsante arriva a tutti', 0);
  const t0 = Date.now() + 1800, V = await Promise.all(Object.entries(L).map(async ([i, d]) => [F[i].nome, await F[i].js(PREMI(t0 + d))])), z = await ordine(V.length), v = n => V.find(x => x[0] === n)[1];
  // quanto l'ora scritta dalla TV esce dall'intervallo in cui il tocco è nato davvero
  const fuori = ([n, o]) => Math.round(Math.max(v(n)[0] - o, o - v(n)[1], 0)), sbaglio = z.length === V.length ? Math.max(...z.map(fuori)) : 999;
  const giusto = z.every((x, i) => !i || v(z[i - 1][0])[0] <= v(x[0])[1] + 30);
  // regola del gioco: chi non riesce a dirlo entro 0,9 s non fa aspettare gli altri (Buzzer.ATTESA). Le ore devono essere giuste lo stesso
  const tardi = V.some(x => x[1][2] - x[1][1] > 850); if (tardi && !giusto) log('un telefono è rimasto bloccato più dell’attesa: l’ordine non si guarda');
  T('l’ordine è quello vero', (giusto || tardi) && sbaglio < 30, z.map(x => `${x[0]} +${Math.round(x[1] - z[0][1])} (nato in ${v(x[0])[1] - v(x[0])[0]} ms, sentito in ${v(x[0])[2] - v(x[0])[1]}, sbaglia di ${fuori(x)})`).join(', '));
  return sbaglio;
};
const altra = () => J('ACT.buzG(1),ACT.buzN(),render(),1');
/* il dito vero: idb tocca lo schermo dell'iPhone */
const SPIA = `(()=>{window.tt=[];window.zz=1;visualViewport.addEventListener('resize',()=>zz=Math.max(zz,visualViewport.scale));for(const x of['pointerdown','pointerup','pointercancel','touchend','click'])addEventListener(x,e=>tt.push({x,n:Date.now(),rit:Math.round(performance.now()-e.timeStamp),cx:Math.round(e.clientX||0),cy:Math.round(e.clientY||0),vero:e.isTrusted}),true);return 1})()`;
let su = 62; // dove comincia la pagina, sotto l'ora
let py, coda = Promise.resolve();
const riga = () => new Promise((si, no) => { const t = setTimeout(() => no(Error('il dito non risponde')), 40000); py.righe.push(x => { clearTimeout(t); /^errore/.test(x) ? no(Error(x)) : si(x); }); });
// L: [x, y, quanto dura, pausa prima del prossimo], in secondi
const dito = L => {
  if (!IO) return (async () => { for (const [x, y, , p] of L) { await A.p.touchscreen.tap(x, y); await att((p || 0) * 1000); } })();
  return (coda = coda.catch(() => 0).then(async () => {
    if (!py) {
      const x = require('child_process').spawn(process.env.PYIDB, [__dirname + '/dito.py', A.u], { stdio: ['pipe', 'pipe', 'inherit'] }); let r = '';
      py = Object.assign(x, { righe: [] }); x.on('error', e => log('dito.py', e.message)); x.stdout.on('data', d => { r += d; const Z = r.split('\n'); r = Z.pop(); for (const z of Z) if (/^(pronto|ok|errore)/.test(z)) py.righe.shift()?.(z); });
      await riga().catch(e => { py.kill(); py = null; throw e; });
    }
    const a = riga(); py.stdin.write(S(L.map(([x, y, d, p]) => [Math.round(x), Math.round(y + su), d || 0, p || 0])) + '\n'); return a;
  }));
};
let RITMO = 0.02; // pausa chiesta a idb, che ci mette del suo: conta quella vera, scritta nei risultati
const premi = (x, y, dura = 0) => dito([[x, y, dura]]), svelti = (x, y, n = 5) => dito(Array.from({ length: n }, () => [x, y, 0, IO ? RITMO : 0.13]));
const dove = sel => A.js(`(()=>{const r=document.querySelector(${S(sel)}).getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]})()`);
const TT = () => A.js('JSON.stringify(tt)').then(JSON.parse);
(async () => {
  if (RUOLO === 'tv') { const b = await PW.chromium.launch(); tv = await b.newPage({ viewport: { width: 1366, height: 768 } }); tv.on('pageerror', e => T('errore sulla TV: ' + e.message, 0)); }
  for (const f of F) await f.nasce();
  let link;
  if (RUOLO === 'tv') { await tv.goto(B + 'index.html?' + Q); link = B + 't.html?' + Q + '#' + (await fino(() => tv.evaluate('S.net?.codice'))); await A.apri(link); await A.entra(); }
  else { await A.apri(B + 'index.html?' + Q); await A.tocca('Solo con i telefoni'); await A.entra(); link = await fino(async () => { await A.js(`document.querySelector('.qrtel')?.scrollIntoView({block:'center'})`); await att(700); return leggi(await foto(A, '0-codice', false)); }, 90000, 1500); }
  log('link', link); for (const f of [B1, C]) { await f.apri(link); await f.entra(); }
  if (RUOLO === 'solo') T('entrano tutti', await insieme(F)); else T('entrano tutti', await fino(() => J('S.people.length===3')));
  await att(2500);
  const via = async (g, f = '') => J(`${f};apri(${S(g)}),partenza(${S(g)}),render(),1`);
  // due tocchi veloci: la pagina resta della sua misura? Prima com'è adesso, poi senza la regola sulla pagina intera
  if (process.env.ZOOM) {
    // tre volte due tocchi ravvicinati: quattro di fila ingrandiscono e rimpiccioliscono, e non si vede niente
    const batti = async (nome, sel) => { const [x, y] = await dove(sel); await A.js('tt=[],zz=1'); let i = 0;
      for (; i < 6; i++) { RITMO = [0.02, 0.06, 0][i % 3]; await svelti(x, y, 2).catch(e => log('idb', e.message.slice(0, 200))); await att(1600); if ((await A.js('zz')) > 1) break; }
      const z = await A.js('zz'), Z = await TT(), L = Z.filter(e => e.x === 'pointerdown'); log(z === 1 ? ' ok ' : '!! INGRANDITA', nome, z, 'tocchi a', S(L.map(e => e.n - e.rit - L[0].n + L[0].rit)), 'ritardo', S(L.map(e => e.rit)), 'click', Z.filter(e => e.x === 'click').length); return z === 1; };
    for (const regola of ['senza', 'con']) {
      log('REGOLA', regola); const metti = async () => { await A.js(SPIA); await A.js(`zz=1,visualViewport.addEventListener('resize',()=>zz=Math.max(zz,visualViewport.scale)),1`); };
      const daCapo = async () => { await A.apri(B + 'ciao?chi=' + A.nome + '&senza=' + (regola === 'senza' ? 1 : '')); await A.apri(link); await fino(() => A.js('schermo?.me?1:0'), 30000); await att(1500); await metti(); }; await daCapo();
      for (const [g, n, sel] of [['buzzer', 'pulsante già premuto', '.bztasto'], ['buzzer', 'scritta', '.bzt'], ['lettere', 'griglia', '.letgri'], ['lettere', 'titolo', 'h1']]) { await via(g, 'S.buz.p=0'); await att(2500);
        if (n === 'pulsante già premuto') { await premi(...(await dove('.bztasto'))); await att(1500); }
        const ok = await insisti(() => batti(g + ': ' + n, sel), 3); // il simulatore a volte non risponde
        if (regola === 'con') T('due tocchi veloci non ingrandiscono, ' + g + ': ' + n, ok);
        if (!ok) await daCapo(); }
    }
    await foto(A, '9-zoom'); await J('ACT.go("home"),render(),1'); if (process.env.ZOOM === 'solo') { log(rotti() ? 'non va' : 'tutto a posto'); process.exit(rotti() ? 1 : 0); }
  }
  await via('buzzer', 'S.buz.p=0'); T('il pulsante arriva a tutti', await pronti()); await foto(A, '1-pulsante');
  for (const f of F) { const x = await f.js(OROL); T(`l’orologio di ${f.nome} è giusto`, Math.abs(x) < 25, `sbaglia di ${x.toFixed(1)} ms`); }
  log('GARE'); const G = [{ 0: 0, 1: 50, 2: 110 }, { 1: 0, 0: 50, 2: 100 }, { 2: 0, 1: 45, 0: 90 }, { 0: 0, 2: 40 }, { 1: 0, 0: 40 }, { 1: 0, 2: 60, 0: 400 }];
  for (const [i, g] of G.entries()) { await gara(g); if (i === 1) await foto(A, '2-secondo'); await altra(); }
  log('DITO VERO'); await A.js(SPIA); await pronti();
  let [x, y] = await dove('.bztasto'), vero = 0;
  await insisti(() => premi(x, y), 3).then(() => (vero = 1), e => log('idb', e.message.replace(/\s+/g, ' ').slice(0, 300)));
  if (vero) {
    // appena acceso idb può perdere il primo tocco
    for (let k = 0; k < 3 && !(await fino(async () => (await TT()).length, 12000)); k++) { log('il tocco non si è sentito, lo rifaccio'); await premi(x, y).catch(e => log('idb', e.message.slice(0, 200))); }
    await att(1500); let L = await TT(); log('eventi', S(L)); const d = L.find(e => e.x === 'pointerdown');
    if (!T('il tocco del dito arriva alla pagina', d?.vero, S(d))) throw Error('il dito non tocca la pagina');
    if (IO) { su += Math.round(y) - d.cy; log('la pagina comincia a', su); }
    let z = await ordine(1); T('il dito vero preme il pulsante', z[0]?.[0] === A.nome, S(z));
    T('l’ora è quella del tocco', z[0] && Math.abs(z[0][1] - (d.n - d.rit)) < 30, `sbaglia di ${z[0] && Math.round(z[0][1] - (d.n - d.rit))} ms; la pagina lo sa ${d.rit} ms dopo il tocco`);
    T('dice «Tocca a te»', await fino(() => A.js(`/Tocca a/.test(m.innerText)||null`), 5000)); await foto(A, '3-dito');
    // contro un altro telefono, più volte
    let persi = 0; for (let i = 0; i < 5; i++) {
      await altra(); await pronti(); await A.js('tt=[],1'); const p = premi(x, y), q = B1.js(PREMI(Date.now() + 250 + i * 450)); await p; const [tb] = await q; await fino(async () => (await TT()).length, 5000);
      const e = (await TT()).find(e => e.x === 'pointerdown'); if (!e) { log('il tocco di idb non è arrivato a Safari: rifaccio'); if (++persi > 3) throw Error('troppi tocchi persi'); i--; continue; } const ta = e.n - e.rit; z = await ordine(2); const primo = ta < tb ? A.nome : B1.nome, dt = Math.abs(ta - tb);
      T('dito contro telefono: vince chi ha toccato prima', z.length === 2 && (dt < 30 || z[0][0] === primo) && Math.abs(z[1][1] - z[0][1] - dt) < 50, `vero: ${primo} di ${Math.round(dt)} ms; TV: ${z.map(q => q[0])} di ${z[1] && Math.round(z[1][1] - z[0][1])}; la pagina di Ada lo sa dopo ${e.rit}`);
    }
    // battuto più volte in fretta: un tocco solo, la pagina non si ingrandisce
    await altra(); await pronti(); await A.js('tt=[],1'); await svelti(x, y); await att(1500); await svelti(x, y, 2); await att(1500);
    L = await TT(); z = await ordine(1); T('battuto più volte: un tocco solo e la pagina resta com’è', z.length === 1 && (await A.js('zz')) === 1, S(L.filter(e => e.x === 'pointerdown').map(e => e.n - L[0].n)));
    if (IO) { // tenuto giù
      await altra(); await pronti(); await A.js('tt=[],1'); const p = premi(x, y, 3); await fino(async () => (await TT()).length, 5000, 100); await att(1300);
      L = await TT(); T('tenuto giù: la pagina cambia lo stesso', !L.some(e => e.x === 'pointerup') && (await A.js('schermo.st')) === 'io' && (await A.js('/Tocca a/.test(m.innerText)')), S(L.map(e => e.x))); await foto(A, '4-tenuto'); await p; }
    await J('ACT.buzX(),ACT.go("home"),render(),1');
    // Trivia: le risposte appaiono sotto il dito e non devono essere scelte
    for (const lungo of IO ? [0, 1] : [0]) {
      await via('trivia', `Object.assign(S.tri,{m:'buzzer',e:1,n:10,t:20,d:2})`); await J('basta(S.R),triAvanti(S.R),render(),1'); await pronti(); [x, y] = await dove('.bztasto'); await A.js('tt=[],1');
      await premi(x, y, lungo ? 1.6 : 0); await att(1200);
      const r = JSON.parse(await J(`JSON.stringify([S.R.s,Object.keys(S.R.v).length,S.R.bz.st])`)); T(`Trivia, dito ${lungo ? 'tenuto giù' : 'veloce'}: appaiono le risposte e nessuna è scelta da sola`, r.join() === 'dom,0,chi' && (await A.js(`m.querySelectorAll('.q4 button').length`)) === 4, S(r)); await foto(A, '5-trivia' + lungo);
      if (!lungo) { [x, y] = await dove('.q4 button'); await premi(x, y); T('poi un tocco vero sceglie la risposta', await fino(() => J(`Object.keys(S.R.v).length>0||S.R.s==='ris'||S.R.bz.L[0].x`), 6000)); }
      await J('ACT.go("home"),render(),1');
    }
  } else T('NON ESEGUITO: il dito vero (idb non tocca)', 1);
  if (IO) {
    log('UN’ALTRA APP DAVANTI, 40 secondi'); await via('buzzer', 'S.buz.p=0'); await pronti(); await A.spegni(); await att(40000); await A.accendi();
    T('torna col pulsante', await fino(() => A.js(PRONTO), 60000)); log('appena tornato l’orologio sbaglia di', await A.js(OROL));
    await att(4000); { const o = await A.js(OROL); T('quattro secondi dopo l’orologio è giusto', Math.abs(o) < 30, `sbaglia di ${o.toFixed(1)} ms`); } for (const g of [{ 0: 0, 1: 45 }, { 1: 0, 0: 45, 2: 90 }]) { await gara(g); await altra(); } await foto(A, '6-tornato');
  }
  T('nessun errore nella pagina', !io.errori.length, io.errori.join(' | ')); log(rotti() ? `${rotti()} cose non vanno` : 'tutto a posto'); process.exit(rotti() ? 1 : 0);
})().catch(async e => { T('la prova si è fermata: ' + e.message, 0); for (const f of F) { log(f.nome, (await f.testo().catch(e => e.message)).replace(/\s*\n\s*/g, ' / ').slice(0, 300)); await Promise.race([foto(f, 'fine'), att(15000)]); } process.exit(1); });
