// iPhone simulati: Safari vero di iOS. Un pezzetto di codice aggiunto alla pagina esegue i comandi della prova (per questo, qui, il sito è servito dal Mac e senza CSP)
const http = require('http'), fs = require('fs'), path = require('path');
const { Tel, cmd, log, att, fino } = require('./cinque');
const SITO = path.join(__dirname, '..'), PORTA = 8301, B = `http://127.0.0.1:${PORTA}/`;
const TIPI = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', json: 'application/json', svg: 'image/svg+xml', woff2: 'font/woff2', webp: 'image/webp', txt: 'text/plain', mp4: 'video/mp4' };
const AGG = `(()=>{const chi=localStorage.getItem('prova-chi');if(!chi||top!==self)return;
 const m=(u,o)=>fetch(u,{method:'POST',body:JSON.stringify(o)}).then(r=>r.text());
 addEventListener('error',e=>m('/err?chi='+chi,{e:String(e.message)}).catch(()=>{}));addEventListener('unhandledrejection',e=>m('/err?chi='+chi,{e:'promessa: '+String(e.reason)}).catch(()=>{}));
 let da=0;const giro=async()=>{if(!document.hidden)try{const t=await m('/cmd?chi='+chi,{});if(t){const c=JSON.parse(t);let r;try{r={id:c.id,v:await(0,eval)(c.js)}}catch(e){r={id:c.id,e:String(e)}}await m('/ris?chi='+chi,r)}}catch{}setTimeout(giro,250)};giro()})()`;
const coda = {}, attese = {}, visti = {}, errori = [];
let n = 0;
http.createServer((q, r) => {
  const u = new URL(q.url, B), chi = u.searchParams.get('chi');
  if (q.method === 'POST') {
    let b = ''; q.on('data', d => (b += d));
    q.on('end', () => {
      visti[chi] = Date.now(); let ris = '';
      if (u.pathname === '/cmd') { const c = (coda[chi] ||= []).shift(); if (c) ris = JSON.stringify(c); }
      else if (u.pathname === '/ris') { const o = JSON.parse(b), a = attese[o.id]; delete attese[o.id]; a && (o.e ? a[1](Error(o.e)) : a[0](o.v)); }
      else { errori.push(chi + ' ' + b); log('!! ERRORE nella pagina', chi, b.slice(0, 300)); }
      r.end(ris);
    });
    return;
  }
  if (u.pathname === '/ciao') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(`<title>${chi}</title><script>localStorage.setItem('prova-chi','${chi}');localStorage.setItem('prova-senza','${u.searchParams.get('senza') || ''}')</script><script src="/agg.js"></script>`); }
  if (u.pathname === '/agg.js') { r.writeHead(200, { 'content-type': 'text/javascript' }); return r.end(AGG); }
  const f = path.join(SITO, u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname));
  if (!f.startsWith(SITO) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  let d = fs.readFileSync(f); if (f.endsWith('.html')) d = String(d).replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, '').replace('<head>', `<head><script>if(localStorage.getItem('prova-senza'))delete window.ongesturestart,Object.getPrototypeOf(window)&&(()=>{for(let o=window;o;o=Object.getPrototypeOf(o))delete o.ongesturestart})()</script>`).replace('</body>', '<script src="/agg.js" defer></script></body>');
  r.writeHead(200, { 'content-type': TIPI[path.extname(f).slice(1)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(d);
}).listen(PORTA, '127.0.0.1');
const sim = (...a) => cmd('xcrun', ['simctl', ...a]), prova = async (f, k = 14) => { for (; ; ) try { return await f(); } catch (e) { if (!--k) throw e; log('riprovo', e.message.replace(/\s+/g, ' ').slice(0, 200)); await att(9000); } };
class Io extends Tel {
  constructor(i, t) { super(i, t); this.u = t.slice(3); }
  js(s, ms = 20000) { const id = ++n; return new Promise((si, no) => { attese[id] = [si, no]; (coda[this.nome] ||= []).push({ id, js: s }); setTimeout(() => { if (!attese[id]) return; delete attese[id]; coda[this.nome] = coda[this.nome].filter(c => c.id !== id); no(Error('nessuna risposta da ' + this.nome)); }, ms); }); }
  async nasce() {
    // la prima apertura di Safari appena acceso può andare persa
    for (let k = 0; k < 8 && !visti[this.nome]; k++) { await prova(() => sim('openurl', this.u, `${B}ciao?chi=${this.nome}`)); await fino(() => visti[this.nome], 30000); }
    log('iPhone', this.nome, await this.js('navigator.userAgent'));
  }
  async apri(u) { await prova(() => sim('openurl', this.u, u)); if (!(await fino(() => this.js(`location.href.split('#')[0]===${JSON.stringify(u.split('#')[0])}&&document.readyState==='complete'`, 4000), 90000))) throw Error(this.nome + ' non apre ' + u); }
  dito(r) { return this.js(`(()=>{const e=document.elementFromPoint(${r.x},${r.y});(e.closest('button,a')||e).click()})()`).catch(e => log(this.nome, 'tocco:', e.message)); }
  async foto(f) { await sim('io', this.u, 'screenshot', f); }
  async spegni() {
    this.come = 0;
    await cmd('idb', ['ui', 'button', '--udid', this.u, 'LOCK']).then(() => (this.come = 'tasto laterale (idb)'), e => log('idb', e.message.replace(/\s+/g, ' ').slice(0, 200)));
    if (this.come) { await att(2500); const p = Date.now(); await att(1500); if (visti[this.nome] > p) { log(this.nome, 'la pagina gira ancora: provo a mettere davanti un’altra app'); this.come = 0; } }
    if (!this.come) { await prova(() => sim('launch', this.u, 'com.apple.Preferences')); this.come = 'un’altra app davanti'; }
    log(this.nome, 'spento con:', this.come); await require('./cinque').foto(this, '4-spento'); return 1;
  }
  async accendi() {
    if (/idb/.test(this.come)) { await cmd('idb', ['ui', 'button', '--udid', this.u, 'LOCK']).catch(() => {}); await att(1200); await cmd('idb', ['ui', 'swipe', '--udid', this.u, '200', '840', '200', '200', '--duration', '0.3']).catch(e => log('idb', e.message.slice(0, 200))); await att(1500); }
    if (!(Date.now() - visti[this.nome] < 1200)) await prova(() => sim('launch', this.u, 'com.apple.mobilesafari'));
  }
  chiudi() { return sim('terminate', this.u, 'com.apple.mobilesafari'); }
}
module.exports = { Io, errori };
// 1798718482
// l
// f
// g
// h
// i
