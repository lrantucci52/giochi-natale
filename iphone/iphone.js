// Due iPhone simulati (Safari vero di iOS) e una TV, con i server dei messaggi veri: node iphone.js cartella-del-sito porta nome
const http = require('http'), fs = require('fs'), path = require('path'), { execFile } = require('child_process');
const { chromium } = require('playwright');
const [, , CART, PORTA, NOME] = process.argv;
const SERVER = process.env.SERVER || 'wss://giochidinatale.lrantucci52.workers.dev/mqtt/,wss://broker.emqx.io:8084/mqtt,wss://broker.hivemq.com:8884/mqtt';
const TIPI = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const stato = {}, da = Date.now(), ora = () => ((Date.now() - da) / 1000).toFixed(1).padStart(6);
const log = (...a) => console.log(NOME, ora(), ...a);
const AGG = `{
 const chi=new URLSearchParams(location.search).get('chi'),giri=+(sessionStorage.giri||0)+1;sessionStorage.giri=giri;
 const manda1=()=>{let o={giri,hid:document.hidden,ua:navigator.userAgent};try{o.su=su;o.quali=rete?rete.quali().map(x=>x.slice(6,16)):[];o.zitta=visto?Date.now()-visto:-1;o.rete=document.querySelector('#rete')?.textContent;o.v=schermo?.v;o.k=schermo?.k;o.ok=isSecureContext}catch(e){o.e=String(e)}
  fetch('/log?chi='+chi,{method:'POST',body:JSON.stringify(o)}).catch(()=>{})};
 setInterval(manda1,500);addEventListener('error',e=>fetch('/log?chi='+chi,{method:'POST',body:JSON.stringify({err:String(e.message)})}));
 document.addEventListener('visibilitychange',manda1);
 setInterval(()=>{const n=document.querySelector('#nome');if(n&&!n.value){n.value=chi;n.dispatchEvent(new Event('input',{bubbles:true}));n.form.requestSubmit()}document.querySelector('.edav .pri')?.click()},1500);
}`;
http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x');
  if (u.pathname === '/log') {
    let b = ''; q.on('data', d => b += d); q.on('end', () => {
      try { const o = JSON.parse(b), c = u.searchParams.get('chi'), p = stato[c] || {};
        if (o.err) log(c, 'ERRORE', o.err);
        else { const f = x => `giro ${x.giri} su=${x.su} nascosta=${x.hid} [${x.rete || ''}] ${x.v || ''} ${x.e || ''}`; if (f(o) !== f(p)) log(c, f(o), 'quali', (o.quali || []).join(), 'zitta', o.zitta); if (!p.ua) log(c, o.ua, 'sicuro', o.ok); stato[c] = { ...o, t: Date.now(), max: Math.max(p.max || 0, o.hid ? 0 : o.zitta) }; }
      } catch (e) { log('?', e.message); } r.end(); });
    return;
  }
  if (/^\/(t\.html|$)/.test(u.pathname)) log('chiede', q.url.slice(0, 40), (q.headers['user-agent'] || '').slice(0, 90));
  if (u.pathname === '/agg.js') { r.writeHead(200, { 'content-type': 'text/javascript' }); return r.end(AGG); }
  const f = path.join(CART, u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname));
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TIPI[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
  let d = fs.readFileSync(f); if (f.endsWith('t.html')) d = String(d).replace('</body>', '<script src="agg.js" defer></script></body>').replace("connect-src ", "connect-src 'self' ");
  r.end(d);
}).listen(+PORTA, '127.0.0.1');
const cmd = (c, a, ms = 90000) => new Promise((si, no) => execFile(c, a, { timeout: ms, maxBuffer: 1e8 }, (e, o, er) => (e ? no(Object.assign(e, { stderr: er })) : si(o))));
const sim = (...a) => cmd('xcrun', ['simctl', ...a]);
// la foto in piccolo dentro il registro: è l'unica cosa che si legge da fuori
const foto = async (u, n) => { try { await sim('io', u, 'screenshot', n + '.png'); await cmd('sips', ['-Z', '520', '-s', 'format', 'jpeg', '-s', 'formatOptions', '45', n + '.png', '--out', n + '.jpg']); console.log('FOTO ' + n + ' ' + fs.readFileSync(n + '.jpg').toString('base64')); } catch (e) { log('foto', e.message.slice(0, 150)); } };
const prova = async f => { for (let k = 0; k < 4; k++) try { return await f(); } catch (e) { log('riprovo', String(e.stderr || e.message).slice(0, 150)); } };
const att = ms => new Promise(r => setTimeout(r, ms));
setTimeout(() => (log('TEMPO FINITO'), process.exit(0)), 20 * 60000);
(async () => {
  const U = process.env.UDID.split(','), B = `http://127.0.0.1:${PORTA}/`;
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
  p.on('pageerror', e => log('TV ERRORE', e.message));
  p.setDefaultTimeout(180000); await p.goto(B + 'index.html?server=' + SERVER, { timeout: 180000, waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => S.net && Tel.su, null, { timeout: 180000 });
  const cod = await p.evaluate(() => S.net.codice), N = ['Ada', 'Bea'];
  await p.evaluate(() => { window.st = {}; setInterval(() => S.people.forEach(x => { const l = Tel.perso(x) + ' off=' + x.off; if (st[x.name] !== l) { st[x.name] = l; console.log('TV vede ' + x.name + ' perso=' + l); } }), 300); });
  p.on('console', m => /TV vede/.test(m.text()) && log(m.text()));
  const apri = async (u, url) => { for (let k = 0; k < 8; k++) { try { return await sim('openurl', u, url); } catch (e) { log('openurl', k, String(e.stderr || e.message).slice(0, 200)); await att(8000); } } };
  for (const [i, u] of U.entries()) { await apri(u, `${B}t.html?chi=${N[i]}&server=${SERVER}#${cod}`); await att(4000); }
  // la prima apertura di Safari appena acceso può andare persa
  for (let k = 0; k < 5; k++) { await att(25000); const manca = []; for (const [i, u] of U.entries()) if (!stato[N[i]]) { manca.push(N[i]); if (!k || k === 4) await foto(u, `${NOME}-${N[i]}-0${k}`); await apri(u, `${B}t.html?chi=${N[i]}&server=${SERVER}#${cod}`); } if (!manca.length) break; log('non ancora', manca.join()); }
  await p.waitForFunction(() => S.people.filter(x => x.tel).length === 2, null, { timeout: 240000 }).catch(e => log('NON ENTRANO', e.message));
  for (const [i, u] of U.entries()) await foto(u, `${NOME}-${N[i]}-1`);
  await p.evaluate(() => { start('lati'); ACT.voti(); render(); }).catch(e => log(e.message));
  const attivo = c => stato[c] && Date.now() - stato[c].t < 1500 && !stato[c].hid && stato[c].su > 0 && stato[c].zitta >= 0 && stato[c].zitta < 6000;
  log('=== INSIEME 60 s, fermi'); for (const c of N) (stato[c] ||= {}).max = 0; await att(60000); for (const c of N) log('silenzio più lungo', c, stato[c].max);
  const fuori = async (i, s) => {
    await prova(() => sim('launch', U[i], 'com.apple.Preferences')); log(`=== ${N[i]} esce per ${s} s`); await att(s * 1000);
    const t = Date.now(); await prova(() => sim('launch', U[i], 'com.apple.mobilesafari')); log(`=== ${N[i]} torna`); await att(700);
    for (; Date.now() - t < 60000 && !attivo(N[i]);) await att(100);
    const altro = N[1 - i]; log(`RISULTATO ${N[i]} fuori ${s} s: ${attivo(N[i]) ? 'ripreso in ' + (Date.now() - t) + ' ms' : 'MAI RIPRESO in 60 s'}, giro ${stato[N[i]].giri}; intanto ${altro} ${attivo(altro) ? 'collegato' : 'SCOLLEGATO'}`);
    await att(3000);
  };
  for (const s of (process.env.FUORI || '5,20,45,90').split(',')) for (const i of [0, 1]) await fuori(i, +s);
  for (const [i, u] of U.entries()) await foto(u, `${NOME}-${N[i]}-2`);
  await b.close(); process.exit(0);
})().catch(e => { log('CRASH', e.stack); process.exit(1); });
