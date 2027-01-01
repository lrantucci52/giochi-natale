const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
// PORTA=8223 usa un altro server delle prove (quello con la rete cattiva: vedi server.js), che ha due server dei messaggi
const PORTA = +process.env.PORTA || 8123,
  Q = process.env.SERVER
    ? `?server=${process.env.SERVER}`
    : `?server=ws://localhost:${PORTA + 1}` + (process.env.PORTA ? `,ws://localhost:${PORTA + 2}` : ''),
  B = `http://localhost:${PORTA}/`;
// CATTIVI=1: nomi e risposte pieni di codice, come farebbe un amico che ci prova. Se la pagina lo esegue o lo mostra male è un errore
const CATTIVI = !!process.env.CATTIVI,
  VELENO = `<q>&amp;"'`;
const err = [];
const note = (w, e) => {
  err.push(w + ': ' + e);
  console.log('!!', w, String(e).slice(0, 2000));
};
const spia = (p, w) => {
  p.on('pageerror', e => note(w, e.stack || e));
  p.on(
    'console',
    m =>
      m.type() === 'error' &&
      !/favicon|navigator.vibrate/.test(m.text() + m.location().url) &&
      note(w + ' console', m.text() + ' ' + m.location().url),
  );
};
const BOT = `window.__veleno=${JSON.stringify(CATTIVI ? VELENO : '')};
setInterval(()=>{ if(window.__stop||self.velata)return; const m=document.querySelector('#m'); if(!m)return; const r=n=>Math.floor(Math.random()*n);
 if(m.classList.contains('ovvt')){const c=[...m.querySelectorAll('button.viva:not([disabled])')];if(c.length&&r(3)===0)c[r(c.length)].click();return}
 if(m.classList.contains('binm')){const f=m.querySelector('.prfoglio'),c=[...m.querySelectorAll('.bincarta')],q=[...m.querySelectorAll('button.prriga')],l=[...m.querySelectorAll('.binleva button')];if(f){const g=f.querySelector('.btn.pri'),z=[...f.querySelectorAll('.bintr button')],n=f.querySelector('#binN');if(n&&!n.value)n.value=window.__veleno+'fidati di me';if(g.disabled)z[r(z.length)].click();else if(r(2))g.click();return}
  if(l.length){if(r(12)===0)l[r(l.length)].click();return}if(q.length&&r(8)===0)return q[r(q.length)].click();if(c.length&&r(schermo.capo?12:schermo.my?30:3)===0)c[r(c.length)].click();return}
 if(m.classList.contains('buz')){const g=m.querySelector('.bztasto'),b=[...m.querySelectorAll('.btn:not([disabled])')];if(b.length&&r(3)===0)b[r(b.length)].click();else if(!g.disabled&&r(6)===0)for(const x of ['down','up'])g.dispatchEvent(new PointerEvent('pointer'+x,{bubbles:true,cancelable:true,pointerId:1}));return}
 if(m.querySelector('.catego')){const c=[...m.querySelectorAll('.catego button')];if(r(3)===0)c[r(c.length)].click();return}
 if(m.querySelector('.segna')){const c=[...m.querySelectorAll('.segna .btn')],d=[...m.querySelectorAll('.segna2 .btn')];if(!c[0].disabled&&r(3)===0)(d.length&&r(8)===0?d[r(d.length)]:c[r(5)?0:1]).click();return}
 if(m.querySelector('.tagli')){const g=m.querySelector('.tastim .btn.pri'),c=[...m.querySelectorAll('.tagli button:not([disabled])')];if(!g.disabled&&(r(3)||!c.length))g.click();else c[r(Math.min(3,c.length))]?.click();return}
 if(m.classList.contains('mburraco')){const T=[...m.querySelectorAll('.tastim .btn:not(:disabled)')],V=[...m.querySelectorAll('button.vabene')],H=schermo.h,
   tocca=c=>Mano.carte.get(c)?.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
  if(V.length&&r(4))return V[r(V.length)].click();
  if(T.length&&r(5))return T[r(T.length)].click();
  if(!schermo.pe)return;
  if(Mano.molte.size)return [...Mano.molte].forEach(tocca);
  for(let i=0;i<60;i++){const L=[...H].sort(()=>Math.random()-.5).slice(0,3);if(L.length>2&&!Bur.cala(schermo.giu,L,H,schermo.d).no)return L.forEach(tocca)}
  return tocca(H[r(H.length)])}
 if(m.classList.contains('mbugpena')){const b=[...m.querySelectorAll('.btn:not([disabled])')];if(b.length&&r(3)===0)b[r(b.length)].click();return}
 if(m.classList.contains('mbugdadi')){const g=m.querySelector('.bugdi'),t=[...m.querySelectorAll('.tastim .btn')];if(t.length&&(!g||r(5)===0))return t[r(t.length)].click();if(g&&!g.disabled&&r(2))return g.click();if(g){const c=[...m.querySelectorAll('.bugpiu:not(:disabled),.bugfacce button')];c[r(c.length)]?.click()}return}
 if(m.classList.contains('mia')){const g=m.querySelector('.giocam.pri'),t=[...m.querySelectorAll('.tastim .btn:not(.giocam)')];if(t.length&&(!g||!m.querySelector('.cartam:not(.no)')||r(25)===0))t[r(t.length)].click();else if(g&&!g.disabled)g.click();else if(g){const c=[...m.querySelectorAll('.cartam:not(.no)')],x=c[r(c.length)];x?.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))}else if(r(3)===0)[...m.querySelectorAll('.btn:not(.sm2)')][0]?.click();return}
 if(m.querySelector('.mano')){const i=m.querySelector('#lib');if(i){i.value=window.__nomi?'la suocera di Marco':window.__veleno+'la mia carta '+r(99);i.form.requestSubmit();return} const g=m.querySelector('.btn.pri');if(g&&!g.disabled&&!/Cambia/.test(g.textContent)){g.click();return} if(/Giocata|Cambia/.test(g?.textContent||''))return; const c=[...m.querySelectorAll('.carta1:not(.usata)')],x=c[r(c.length)]; if(x?.classList.contains('libera'))x.click();else if(x)for(const t of ['pointerdown','pointerup'])x.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:1})); return}
 if(m.querySelector('.nmcampi')){const g=m.querySelector('.btn.pri');if(g&&!g.disabled){if(r(6)===0)g.click();return} const l=m.querySelector('.nmtop b').textContent,c=[...m.querySelectorAll('input')].filter(i=>!i.disabled&&!i.value);if(c.length&&r(3)===0){const i=c[r(c.length)];i.value=window.__nomi?.[i.getAttribute('aria-label')||i.closest('label')?.innerText.trim().split('\\n')[0]]||(r(20)?l:'x')+window.__veleno+['ara','esto','ino','ombra','uffo','astro nascente'][r(6)]+(r(3)?'':' '+r(50));i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))} return}
 if(m.querySelector('.nmno')){if(r(5))return;const i=m.querySelector('#idea');if(i&&!window.__nomi){if(!window.__idea){window.__idea=1;i.value=window.__veleno+'Cosa di casa mia '+r(99);i.form.requestSubmit()}return} const c=[...m.querySelectorAll('.nmno button')],g=m.querySelector('.btn.pri');if(c.length&&r(3)===0)c[r(c.length)].click();else g?.click();return}
 if(m.classList.contains('tvltel')){const M=Mossa,L=M.mosse(),b=[...m.querySelectorAll('.tvltasti .btn:not(:disabled)')];if(schermo.pp){if(r(3)===0)b[r(2)].click();return}
  if(b.length&&r(150)===0)return b[r(b.length)].click();if(!L.length||r(2))return;if(M.prom)return m.querySelectorAll('.tvlprom button')[r(4)].click();
  if(schermo.tg==='forza4')return M.manda(L[r(L.length)]);const al=Tavoliere.arrivi(L,M.presa);return M.scegli(al.length?al[r(al.length)]:L[r(L.length)].p[0])}
 const fq=document.querySelector('#fronte');if(fq){if(r(6)===0){fq.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,clientX:150,clientY:300}));const b=[...fq.querySelectorAll('button')];b[r(b.length)]?.click()}return}
 if(m.classList.contains('fropag')){if(r(window.__guida?60:8))return;const i=m.querySelector('#froN');if(i&&r(3)){i.value=window.__veleno+['Zio Pino','Il gatto di Marco','Nonna Pina'][r(3)];i.form.requestSubmit();return}const c=[...m.querySelectorAll('button:not(:disabled)')];c[r(c.length)]?.click();return}
 if(m.classList.contains('lettel')){const s=schermo,ok=w=>w.length===s.n&&!Lettere.manca(w,s.r)&&!s.r.some(x=>x[0]===w);if(s.w){if(r(6)===0)m.querySelector('.btn')?.click();return}
  if(!s.io||!Tentativo.puo()||r(3))return;let w=s.no?.[2];if(!w||!ok(w)){const V={4:['mare','luna','pane','vino','rosa'],5:['carta','treno','fuoco','libro','penna'],6:['strada','camino','matita'],7:['formica','balcone'],8:['montagna','ospedale']}[s.n].filter(ok);w=V[r(V.length)];
   for(let k=0;!w&&k<5000;k++){const x=Array.from({length:s.n},(_,i)=>s.r.find(y=>y[1][i]==='v')?.[0][i]||(r(2)&&s.r.length?s.r[r(s.r.length)][0][r(s.n)]:'aeioulnrstcmp'[r(13)])).join('');if(ok(x))w=x}}
  if(!w)return;for(let i=0;i<s.n;i++)m.querySelector('.lettast .largo:not(.manda1)').click();for(const x of w)m.querySelector('.lettast button[aria-label^="'+x+'"]').click();m.querySelector('.manda1').disabled=false;m.querySelector('.manda1').click();return}
 if(m.classList.contains('fretel')){if(!Lancio.puo()||window.__tiro)return;const n=+schermo.n,z=/mancano/.test(schermo.t),c=z&&Bersaglio.chiudi(n,3-schermo.fr.length,1)?.[0]||(z&&n<60?{n:Math.max(1,n%2?1:Math.min(20,n/2)),m:n%2?1:2}:null),u=/restano (\\d+|centro)/.exec(schermo.s||''),[x,y]=c?Bersaglio.mira(c.n,c.m):u?Bersaglio.mira(+u[1]||25,+u[1]?3:2):Bersaglio.mira(20,r(4)?3:1);const e=(r(9)-4)*(c?1.5:4),e2=(r(9)-4)*(c?1.5:4);window.__tiro=1;let f=-1,w;
  const va=()=>{if(!Lancio.puo())return void(window.__tiro=0);const t=Lancio.t,v=t.f?Tiro.y(t.p):Tiro.x(t.p),g=t.f?y+e2:x+e;if(f===t.f&&(w-g)*(v-g)<=0)Lancio.tocca(performance.now()+9);f=t.f;w=v;requestAnimationFrame(va)};va();return}
 if(m.classList.contains('sintel')){const f=schermo.f,q=m.querySelector('.manop'),pu=m.querySelector('.btn.pri');if(f==='coppia'){const c=[...m.querySelectorAll('.coppie button')];if(r(3)===0)c[r(2)].click()}else if(f==='indizio'){if(r(4))return;if(r(3)){const i=m.querySelector('#ind');i.value=window.__veleno+['Ascensore','La pizza fredda','Il pandoro','Mio cugino'][r(4)];i.dispatchEvent(new Event('input',{bubbles:true}));i.form.requestSubmit()}else m.querySelector('.btn')?.click()}else if(f==='muove'){if(schermo.si&&r(25))return;if(r(3)===0&&q){const b=q.getBoundingClientRect(),ev=(t,x,y)=>q.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:7,clientX:x,clientY:y}));const x=b.left+b.width*(.2+Math.random()*.6),y=b.top+b.height*.3;q.setPointerCapture=()=>{};ev('pointerdown',x,y);for(let i=1;i<6;i++)ev('pointermove',x+(Math.random()-.5)*60*i,y);ev('pointerup',x+30,y)}else if(r(8)===0)(m.querySelector('.btn'))?.click()}else if(f==='lato'){if(!schermo.my||r(15)===0)m.querySelectorAll('.manlati .btn')[r(2)].click()}else if(pu&&r(3)===0)pu.click();return}
 const cv=[...m.querySelectorAll('.puntate button')];if(cv.length){if(!m.querySelector('.f')||r(20)===0)cv[r(cv.length)].click();return}
 const sl=[...m.querySelectorAll('.simboli button,.puntat button:not(:disabled)')];if(sl.length){const g=m.querySelector('.btn.pri');if(!g.disabled&&r(3)===0)g.click();else if(!m.querySelector('.f')||r(25)===0)sl[r(sl.length)].click();return}
 const rp=[...m.querySelectorAll('.rnposti:not(.fermi) button:not(:disabled),.sbposti button:not(:disabled)')];if(m.querySelector('.rnposti:not(.fermi),.sbposti')){const sp=m.querySelectorAll('.sbpagine button');if(sp.length&&r(4)===0)return sp[r(sp.length)].click();const g=m.querySelector('.btn.pri');if(!g.disabled&&(r(3)===0||!rp.length))g.click();else if(rp.length&&(!m.querySelector(m.querySelector('.sbposti')?'.f[role=status]':'.f')||r(25)===0))rp[r(rp.length)].click();return}
 if(m.querySelector('.rofondo')){const g=m.querySelector('.btn.pri'),c=[...m.querySelectorAll('.rotav button,.ropezzi button:not(:disabled),.rocerchio:not(:disabled)')];if(!g.disabled&&r(3)===0)g.click();else if(r(12)===0||!c.length)m.querySelectorAll('.rotesta .seg button')[c.length?r(2):0].click();else if(c.length&&(!/fatta/.test(g.textContent)||r(25)===0))c[r(c.length)].click();return}
 const rg=m.querySelector('.rngira,.rnlascia,.sbbicch,.rogira');if(rg){rg.click();return}
 const rs=[...m.querySelectorAll('.rnscelta button,.rnbivio')];if(rs.length){if(!m.querySelector('[aria-pressed=true]'))rs[r(rs.length)].click();return}
 const lv=m.querySelector('.pomot');if(lv){lv.click();return}
 const in2=[...m.querySelectorAll('.sceltat')];if(in2.length){if(!m.querySelector('[aria-pressed=true]'))in2[r(in2.length)].click();return}
 const sc=[...m.querySelectorAll('.segnisch button')];if(sc.length){const g=m.querySelector('.fondosch .btn');if(!g.disabled&&r(3)===0)g.click();else if(!m.querySelector('.fondosch .f')||r(25)===0)sc[r(sc.length)].click();return}
 if(m.querySelector('.provini')){const g=m.querySelector('.btn.sotto');if(g&&!g.disabled)g.click();else{const c=[...m.querySelectorAll('.provini button')];c[r(c.length)]?.click()}return}
 if(m.querySelector('.facce')){const g=m.querySelector('.btn.sotto');if(g&&!g.disabled&&r(4)===0){g.click();return} const c=[...m.querySelectorAll('.faccia:not([disabled])')];if(c.length&&(!m.querySelector('.scelta')))c[r(c.length)].click();else g?.click();return} if(m.querySelector('.faccione'))return;
 // la carta di Lupus: si gira con un tocco, si usa se c'è da scegliere, si ricopre
 const cg=document.querySelector('#cartona');if(cg){window.__segreto=cg.innerText;const a=[...cg.querySelectorAll('.atti > button:not(.btn)')];if(a.length&&r(2))a[r(a.length)].click();const k=cg.querySelector('.atti .btn')||cg.querySelector('.rigira');k.click();return}
 const cp=m.querySelector('.copre');if(cp){const ok=m.querySelector('.btn.pri');if(cp.classList.contains('grande')){if(ok&&!ok.disabled)ok.click();else if(!window.__girata||window.__girata!==m.innerText||ok){window.__girata=m.innerText;cp.click()}return} if(r(m.querySelector('.o button')?6:3)===0){cp.click();return}}
 const fr=m.querySelector('#fra');if(fr){if(r(3))return;const w=r(4);if(!w){fr.value=window.__veleno+'cantato in macchina '+r(99);fr.dispatchEvent(new Event('input',{bubbles:true}));fr.form.requestSubmit()}else{const c=[...m.querySelectorAll('.btn')].filter(b=>!b.disabled);c[r(c.length)]?.click()}return}
 const h=[...m.querySelectorAll('.hold:not(.spiega)')], hv=[...m.querySelectorAll('button')].find(b=>b.textContent==='Ho visto');
 const pe=(b,t)=>b.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:1,cancelable:true}));
 if(document.querySelector('#nome')&&!window.__inviato){ if(Math.random()<.3){window.__inviato=1;const i=document.querySelector('#nome');i.value=window.__nome;i.form.requestSubmit();setTimeout(()=>window.__inviato=0,4000)} return;}
 if(hv){ if(hv.disabled){pe(h[0],'pointerdown');window.__segreto=m.querySelector('.seg2').innerText;pe(h[0],'pointerup')} else hv.click(); return;}
 if(Math.random()<.5)return;
 const at=[...m.querySelectorAll('.coppia button')];if(at.length){at[Math.random()<.4?1:0].click();return} if(m.querySelector('.edav')){const c=[...m.querySelectorAll('.edav button:not(.pri)')];(Math.random()<.4?m.querySelector('.edav .pri'):c[r(c.length)]).click();return} if(m.querySelector('.sqd')){const q=[...m.querySelectorAll('.sqd,.btn')].filter(b=>b.textContent!=='Cambia nome');q[r(q.length)].click();return}
 const t=document.querySelector('#txt'); if(t&&window.__guida&&!window.__frase)return;if(t&&!m.querySelector('.f')){t.value=window.__frase||window.__veleno+'Risposta di prova numero '+r(999);t.dispatchEvent(new Event('input',{bubbles:true}));t.form.requestSubmit();return;}
 const n=document.querySelector('#num'); if(n&&!m.querySelector('.f')){n.value=window.__numero||r(400);n.form.requestSubmit();return;}
 const v=document.querySelector('#voto'); if(v){v.value=1+r(100);v.dispatchEvent(new Event('input'));m.querySelector('.btn.pri').click();return;}
 if(typeof schermo!=='undefined'&&schermo?.v==='guida'){const b=[...m.querySelectorAll('.btn.pri:not(.hold)')].find(b=>!b.disabled),g=[...m.querySelectorAll('.o.g button')];if(b&&(!g.length||m.querySelector('[aria-pressed=true]'))&&Math.random()<.7)b.click();else if(g.length)g[r(g.length)].click();else m.querySelector('.btn:not(.hold)')?.click();return}
 if(m.querySelector('.porto')){const b=[...m.querySelectorAll('.coppia button')];if(!b[1].disabled)b[r(3)?1:0].click();return} const tr=[...m.querySelectorAll('.tris button')].filter(b=>!b.disabled);if(tr.length){tr[r(tr.length)].click();return}
 const mare=[...m.querySelectorAll('.mare button.o-')],riga=[...m.querySelectorAll('.tabq button')].filter(b=>!b.disabled); if(m.querySelector('.btn.grande')&&Math.random()<.4){m.querySelector('.btn.grande').click();return} if(riga.length){riga[r(riga.length)].click();return} if(mare.length){const ok=[...m.querySelectorAll('.btn.pri')].find(b=>!b.disabled);if(ok&&Math.random()<.6)ok.click();else mare[r(mare.length)].click();return}
 const o=[...m.querySelectorAll('.o:not(.ruolo):not(.f) button')].filter(b=>!b.disabled); if(o.length&&m.querySelector('h1')&&!m.querySelector('#nome')&&!m.querySelector('form')){ if(m.querySelectorAll('.o button[aria-pressed=true]').length>=(schermo.m||1)&&!m.querySelector('.btn.pri:not(.hold)'))return; if(m.querySelector('.btn.pri:not(.hold)')&&Math.random()<.5){m.querySelector('.btn.pri:not(.hold)').click();return;} o[r(o.length)].click(); return;}
 if(m.querySelector('.parola')&&window.__agisci!==0){const b=[...m.querySelectorAll('.btn')].filter(b=>!b.disabled);if(b.length&&Math.random()<.4)b[r(b.length)].click()}
 // chi deve dare il via dal suo telefono (Binario morto: chi guida il treno)
 else if(typeof schermo!=='undefined'&&schermo?.v==='attesa'){const b=m.querySelector('.btn.pri:not(.hold):not(:disabled)');if(b&&r(5)===0)b.click()}
},250)`;
// chi si passa il telefono: ogni tanto si tocca un’altra linguetta e si dice chi si è
const PASSA = `;if(self===top)setInterval(()=>{const L=[...document.querySelectorAll('#profcopri:not([hidden]) .profsono .btn')],T=[...document.querySelectorAll('#proftab button')],t=document.querySelector('#proftab .tocca');
if(Math.random()<.4)return;if(L.length)L[Math.random()<.8?0:Math.floor(Math.random()*L.length)].click();else if(t)t.click();else if(Math.random()<.1)T[Math.floor(Math.random()*T.length)]?.click()},500);`;
const NOMI = [
  'Marco',
  'Giulia',
  'Luca',
  'Francesca',
  'Alessandro',
  'Chiara',
  'Matteo',
  'Sara',
  'Davide',
  'Martina',
  'Federico',
  'Elena',
  'Simone',
  'Valentina',
  'Andrea',
  'Alice',
  'Lorenzo',
  'Beatrice',
  'Gabriele',
  'Ilaria',
  'Riccardo',
  'Camilla',
  'Tommaso',
  'Ludovica',
  'Massimiliano B.',
  'Noemi',
  'Pietro',
  'Aurora',
  'Edoardo',
  'Sofia',
].map(x => (CATTIVI ? `<q>${x.slice(0, 10)}"'&` : x));
// le foto di Imgflip non si scaricano a ogni prova: al loro posto quelle in FOTO=cartella, se no un disegno della stessa forma
// (solo se servono: con le foto finte il browser non tiene in memoria nessuna immagine, e 30 telefoni le richiedono tutte a ogni pagina)
const finte = async c => {
  if (process.env.SPAZI) await c.addInitScript(require('./spazi').FINTO);
  return memeFinti(c);
};
const memeFinti = c =>
  (!process.env.G || /meme/.test(process.env.G)) &&
  c.route('https://i.imgflip.com/**', r => {
    const f = process.env.FOTO && require('path').join(process.env.FOTO, new URL(r.request().url()).pathname.slice(1));
    if (f && require('fs').existsSync(f)) return r.fulfill({ path: f });
    if (process.env.FOTO1) return r.fulfill({ path: process.env.FOTO1 }); // una sola per tutte, nostra: la guida
    return r.fulfill({
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600" fill="#58a"/><circle cx="400" cy="300" r="180" fill="#fc5"/></svg>',
    });
  });
// VP=820x1180 lo schermo principale è un tablet (o un telefono) invece della TV
const VP = process.env.VP?.split('x').map(Number);
// TP=320x568 un telefono piccolo, LUCE=1 il tema chiaro ovunque
const TP = process.env.TP?.split('x').map(Number),
  LUCE = process.env.LUCE;
const vecchia = c =>
  c.addInitScript(() => {
    for (const x of ['at', 'findLast', 'findLastIndex']) delete Array.prototype[x];
    delete String.prototype.at;
    delete Element.prototype.replaceChildren;
    for (const T of [Element, Document, DocumentFragment])
      for (const x of ['matches', 'closest', 'querySelector', 'querySelectorAll']) {
        const f = T.prototype[x];
        if (f)
          T.prototype[x] = function (s) {
            if (/:has\(/.test(s)) throw new DOMException(`'${s}' is not a valid selector`, 'SyntaxError');
            return f.call(this, s);
          };
      }
    const s = CSS.supports.bind(CSS);
    CSS.supports = (...a) => !/:has/.test(a[0]) && s(...a);
  });
const tv = async (b, o = {}) => {
  const c = await b.newContext({
    viewport: o.vp || (VP ? { width: VP[0], height: VP[1] } : { width: 1920, height: 1080 }),
    hasTouch: !!VP,
    userAgent: o.ua,
    reducedMotion: o.calm ? 'reduce' : 'no-preference',
  });
  await finte(c);
  // a schermo intero il browser delle prove non cambia più misura: lo accende solo intero.js
  if (!o.intero)
    await c.addInitScript(() => (Element.prototype.requestFullscreen = () => Promise.reject(Error('nelle prove no'))));
  // VECCHIA=1: il browser di una TV del 2021, senza :has() e senza le funzioni più nuove
  if (process.env.VECCHIA)
    await vecchia(c);
  // PIATTO=1: un computer senza grafica 3D, si gioca sul tabellone piatto (ed è molto più svelto nelle prove)
  if (process.env.PIATTO)
    await c.addInitScript(() => {
      const f = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (t, ...a) {
        return /webgl/.test(t) ? null : f.call(this, t, ...a);
      };
    });
  // a schermo intero la finestra non cambia misura e le prove sulle altre grandezze si rompono: lo prova intero.js
  if (!o.intero) await c.addInitScript(() => (Element.prototype.requestFullscreen = () => Promise.reject(Error('prova'))));
  const p = await c.newPage();
  spia(p, 'TV');
  if (o.clock !== false) await p.clock.install();
  await p.goto(B + 'index.html' + (o.rete === false ? '?server=ws://localhost:9' : Q));
  await p.waitForTimeout(700);
  return p;
};
const phone = async (b, cod, nome, o = {}) => {
  const c = await b.newContext({
    viewport: o.vp || (TP ? { width: TP[0], height: TP[1] } : { width: 390, height: 760 }),
    deviceScaleFactor: 1,
    hasTouch: true,
    isMobile: true,
    colorScheme: o.light || LUCE ? 'light' : 'dark',
  });
  await finte(c);
  const p = await c.newPage();
  spia(p, 'TEL ' + nome);
  if (process.env.SCURO) await p.addInitScript(() => localStorage.setItem('giochi-natale-tema', 'dark'));
  p.setDefaultTimeout(9000);
  p.nome = nome;
  // due: un'altra persona gioca dallo stesso telefono (js/telefono/profili.js). Se lo passano quando la linguetta dice che tocca all'altro
  if (o.due)
    await p.addInitScript(
      ([cod, nome, due]) => {
        const k = `giochi-natale-tel-${cod}-chi`;
        // il nome si chiede quando serve: nel riquadro questo codice parte quando l'indirizzo non c'è ancora
        const chi = () => (new URLSearchParams(location.search).get('p') === '1' ? due : nome);
        Object.defineProperty(window, '__nome', { get: chi, set() {}, configurable: true });
        if (self !== top)
          return setInterval(() => {
            const x = typeof schermo === 'undefined' ? null : schermo;
            if (!x?.me || !self.velata || x.v === 'attesa' || Profili.tocca(x)) return;
            top.__spenti[
              [
                x.g?.[2],
                x.v,
                x.my === undefined ? 'niente' : x.my === null ? 'null' : 'risposto',
                (x.b || []).map(b => b[2]).join('/'),
              ]
            ] = 1;
          }, 300);
        try {
          if (!localStorage.getItem(k)) localStorage.setItem(k, '[{"p":""},{"p":"1"}]');
        } catch {}
        window.__spenti = {}; // schermate con qualcosa da toccare e la linguetta spenta: gioca.js le scrive alla fine
        setInterval(() => {
          const sono = [...document.querySelectorAll('#profcopri:not([hidden]) .profsono .btn')],
            t = document.querySelector('#proftab .tocca'),
            nuovo = [...document.querySelectorAll('#proftab button')].find(x => x.textContent.includes('Nuovo nome'));
          if (sono.length) sono[0].click();
          else if (t) t.click();
          else if (nuovo && Math.random() < 0.3) nuovo.click();
          else if (Math.random() < 0.05) document.querySelector('#proftab [aria-pressed=false]')?.click();
        }, 700);
      },
      [cod, nome, o.due],
    );
  // o.nomi: più persone su questo telefono (js/telefono/profili.js). Ognuna ha la sua pagina e il suo programma che gioca
  // (si legge ogni volta: un riquadro appena nato non sa ancora di chi è)
  const chi = o.nomi
    ? `Object.defineProperty(window,'__nome',{get:()=>${JSON.stringify(o.nomi)}[+new URLSearchParams(location.search).get('p')]});`
    : `window.__nome=${JSON.stringify(nome)};`;
  await p.addInitScript(chi + (o.bot === false ? '' : BOT) + (o.nomi ? PASSA : ''));
  await p.goto(B + 't.html' + Q + '#' + cod);
  return p;
};
// il codice scritto dagli amici deve restare testo: niente elementi creati, niente segni al posto delle lettere
const pulita = p =>
  p.evaluate(() => {
    const t = document.body.innerText;
    return [document.querySelector('q') && 'codice eseguito', /&#\d+;|&lt;|&quot;/.test(t) && 'segni al posto del testo'].filter(
      Boolean,
    );
  });
// preme un pulsante dov'è adesso: sulla TV, o sul telefono di chi ha il turno (con gli stessi controlli del telefono vero)
// (la TV a volte ridisegna un attimo dopo: si riprova per qualche secondo)
const premi = async (p, a, v) => {
  for (let n = 0; n < 40; n++) {
    const fatto = await p.evaluate(
      ([a, v]) => {
        const e = [...document.querySelectorAll('#app [data-a],#nav [data-a],#top [data-a]')].find(
          x => x.dataset.a === a && (v == null || x.dataset.v === v),
        );
        if (e) return (e.click(), true);
        for (const t in S.phones) {
          const s = Tel.schermo(t),
            b = tastiDi(s).find(x => x[0] === a && (v == null || String(x[1]) === v));
          // il pulsante del buzzer: come se quel telefono avesse premuto adesso, e gli altri avessero già risposto
          if (Buzzer.aperto(S.R) && G[S.R.g].buz.tv?.(S.R) === a && s.v === 'buzzer' && Buzzer.chi(S.R, t)?.[0] === v)
            return (Buzzer.arriva(t, { k: s.k, o: Date.now() }), Buzzer.chiama(S.R), render({}), true);
          if (b) return (Tel.fai(t, S.phones[t], { t: 'act', k: s.k, a, v: b[1] }), render({}), true);
        }
      },
      [a, v == null ? null : String(v)],
    );
    if (fatto) return;
    await new Promise(r => setTimeout(r, 100));
  }
  throw Error(`il pulsante ${a} ${v ?? ''} non c’è né sulla TV né sui telefoni`);
};
module.exports = {
  vecchia,
  premi,
  chromium,
  CATTIVI,
  pulita,
  Q,
  B,
  err,
  note,
  spia,
  BOT,
  NOMI,
  tv,
  phone,
  att: ms => new Promise(r => setTimeout(r, ms)),
};
