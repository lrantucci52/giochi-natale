// Le immagini vere di «Guarda un turno» e di «Come funziona» (js/tv/guida.js; le frasi: js/testi/guida.js).
// node guida.js [G=tabu,uno]   gioca con sei telefoni e, quando arriva il momento descritto qui sotto, fotografa la TV e il telefono giusto
// node guida.js salva          (o G=meme,carte node guida.js salva) prende le foto da out/guida e le salva leggere in guida/. Prima si guardano: sono quelle che vedranno tutti
const L = require('./lib'),
  fs = require('fs'),
  path = require('path'),
  O = path.join(__dirname, 'out/guida'),
  CASA = path.join(__dirname, '../guida');
// una frase scritta sul telefono, come se la stesse scrivendo lui
const scrive = t =>
    `const i=m.querySelector('#txt,#num');i.value=${JSON.stringify(t)};i.dispatchEvent(new Event('input',{bubbles:true}))`,
  tocca = q => `m.querySelector(${JSON.stringify(q)})?.click()`,
  tieni = `m.querySelector('.hold')?.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1,cancelable:true}))`,
  votano = n => `R.b&&chiVota(R.b).filter(i=>i in R.b.v).length>=${n}`,
  // chi tocca adesso, con le sue carte in mano
  tu = '!!schermo.tu';
const ORIZZ = `!(fotoDi(R.foto).b||[]).length&&fotoDi(R.foto).w>fotoDi(R.foto).h`; // la foto è larga e senza scritte dentro
// gioco: [[quando (in TV, R è la partita), di chi è il telefono (null: solo la TV), che cosa ci fa sopra]]
const MOMENTI = {
  oca: [
    [`R.s==='tira'&&R.ped.some(x=>x.pos>12)`, tu],
    [`R.s==='casella'&&R.ped.some(x=>x.pos>12)`, tu],
  ],
  meme: [
    [`${ORIZZ}&&${votano(3)}`, `!!m.querySelector('#txt')`, scrive('Io dopo il terzo negroni')],
    [`R.s==='voto'&&${votano(3)}`, `!!m.querySelector('.o')&&!m.querySelector('.f')`],
  ],
  carte: [
    [
      `R.s==='gioca'&&R.parti.length===2`,
      `m.querySelectorAll('.carta1:not(.usata)').length>3`,
      `const c=m.querySelectorAll('.carta1:not(.usata):not(.libera)')[2];for(const t of ['pointerdown','pointerup'])c.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:1}))`,
    ],
    [`R.s==='voto'&&${votano(3)}`, `!!m.querySelector('.o')&&!m.querySelector('.f')`],
  ],
  disegna: [
    [`R.s==='disegna'&&R.w==='Casa'`, `!!m.querySelector('.foglio')`, 'casa'],
    [`R.s==='ris'&&R.win`, null],
  ],
  mai: [
    [`R.s===0`, tu],
    [votano(3), `!!m.querySelector('.o')&&!m.querySelector('[aria-pressed=true]')`],
    [`R.s===4`, null],
  ],
  probabile: [
    [votano(3), `!!m.querySelector('.o')&&!m.querySelector('[aria-pressed=true]')`],
    [`R.s===4`, null],
  ],
  completa: [
    [`R.s===2&&${votano(2)}`, `!!m.querySelector('#txt')`, scrive('le luminarie ancora appese ad agosto')],
    [`R.s===4&&${votano(3)}`, `!!m.querySelector('.o')&&!m.querySelector('[aria-pressed=true]')`],
  ],
  lati: [
    [votano(3), `!!m.querySelector('.o')&&!m.querySelector('[aria-pressed=true]')`],
    [`R.s===3&&/Maggioranza/.test(app.innerText)`, null],
  ],
  nomi: [
    [
      `R.s==='scrive'&&Object.values(R.w).filter(x=>x.w.filter(Boolean).length>2).length>3`,
      `[...m.querySelectorAll('.nmcampi input')].filter(i=>i.value).length>2`,
    ],
    [`R.s==='vota'`, `!!m.querySelector('.nmno')`],
  ],
  binari: [
    [`R.s==='mod'&&R.end`, `!!m.querySelector('.bincarta')`],
    [`R.s==='arringa'`, `!!m.querySelector('.binleva')`],
  ],
  buzzer: [
    [`R.s==='gioca'&&R.bz.st==='su'&&!R.bz.L.length`, `!!m.querySelector('.bztasto.su')`],
    [`!!Buzzer.ora(R)&&R.bz.L.length>2`, `!!m.querySelector('.bztasto.fila')`],
  ],
  trivia: [
    [`R.s==='dom'&&Object.keys(R.v).length>1`, `!/Risposta data/.test(m.innerText)`],
    [`R.s==='ris'&&R.bravi.length`, `/Giusta|Giusto|giusta/.test(m.innerText)`],
  ],
  sapientoni: [
    [`R.s==='tab'&&R.sq.some(i=>R.pt[i])`, `!!m.querySelector('.tabq button:not(:disabled)')`],
    [`R.s==='risp'`, `/detta giusta\\?/.test(m.innerText)&&!!m.querySelector('.btn')`],
  ],
  fake: [
    [`R.s==='dom'&&Object.keys(R.v||{}).length>1`, `!/Risposta data/.test(m.innerText)`],
    [`R.s==='ris'&&R.bravi.length&&fakNotizie(R)[0].v`, `/Giusta/.test(m.innerText)`],
  ],
  lingua: [
    [`R.s==='dom'&&Object.keys(R.v||{}).length>1`, `!/Risposta data/.test(m.innerText)`],
    [`R.s==='trad'`, null],
  ],
  emoji: [
    [`R.s===0`, `/La so/.test(m.innerText)`],
    [`R.s===3&&/ha detto/.test(app.innerText)`, null],
  ],
  numero: [
    [votano(2), `!!m.querySelector('#num')`],
    [`R.s===3`, null],
  ],
  impostore: [
    [`R.s===0`, `!!m.querySelector('.hold')`, tieni],
    // senza le parole inventate dai telefoni di prova
    [`R.s===1&&R.t===2&&!Object.keys(R.par).length`, tu],
    [`${votano(2)}&&!Object.keys(R.par).length`, `!!m.querySelector('.o')&&!m.querySelector('[aria-pressed=true]')`],
  ],
  lupus: [
    [`R.s==='ruoli'&&lupTel()`, `!!m.querySelector('.copre.grande')`, `m.querySelector('.copre.grande').click()`],
    [`R.s==='notte'&&lupTel()`, `!!m.querySelector('.o button')`],
    [
      `R.s==='v1'&&R.L&&lupTel()&&Object.keys(R.L.sc||{}).length+Object.keys(R.vt||R.b?.v||{}).length>0`,
      `!!m.querySelector('.o button')`,
    ],
  ],
  vero: [
    [`R.s===0`, tu],
    [votano(2), `!!m.querySelector('.o,.coppia')&&!m.querySelector('[aria-pressed=true]')`],
  ],
  conosci: [
    [votano(2), `!!m.querySelector('.o')&&!m.querySelector('[aria-pressed=true]')`],
    [`R.s===4`, null],
  ],
  bevi: [
    [`R.s===0`, tu],
    [`R.s===1`, tu],
  ],
  soldi: [
    [votano(2), `!!m.querySelector('.o')&&!m.querySelector('[aria-pressed=true]')`],
    [`R.s===3&&/maggioranza/.test(app.innerText)`, null],
  ],
  ovvia: [
    [`R.s==='sfida'&&!R.d.tur`, `!!m.querySelector('.bztasto.su')`],
    [`R.s==='gioca'&&R.d.tro.length>1&&R.d.tro.length<5&&R.d.x>0&&ovvQ(R).r.length>6`, `!!m.querySelector('.ovvl button')`],
    [`R.s==='furto'&&R.d.tro.length>1&&ovvQ(R).r.length>5`, null],
  ],
  fronte: [
    [`R.s==='gioco'`, `/Mettilo in fronte/.test(m.innerText)`],
    [`R.s==='gioco'&&R.ok.length===2&&R.tc==null`, null],
  ],
  tabu: [
    [`R.s===2&&R.usc.length>1`, `!!m.querySelector('.parola')&&!/Taboo!/.test(m.innerText)`],
    [`R.s===2&&R.usc.length>1`, `/Taboo!/.test(m.innerText)`],
  ],
  raffica: [
    [`R.s===0&&R.cat==null`, `!!m.querySelector('.catego')`],
    [`R.s===2&&R.e.filter(Boolean).length>2`, `!!m.querySelector('.segna')`],
    [`R.s===3&&rafPunti(R)>4&&(R.uso=473,render({}),1)`, null], // il robot risponde in due secondi
  ],
  rovescio: [
    [`R.s===2&&R.k>2&&R.ult?.e==='no'`, `/Di’ quella sbagliata/.test(m.innerText)`],
    [`R.s===2&&R.top>2&&R.ult?.e==='si'`, `!!m.querySelector('.segna')`],
    [`R.s===3&&R.top>3&&R.giu.length>0`, null],
  ],
  sintonia: [
    [
      `R.s===2&&R.t===1490`,
      `schermo.f==='indizio'&&/Rumore/.test(schermo.a)`,
      `const i=m.querySelector('#ind');i.value='La pioggia sui vetri';i.dispatchEvent(new Event('input',{bubbles:true}))`,
    ],
    [`R.s===3&&R.lan===1405&&/pioggia/.test(R.ind)`, `schermo.f==='muove'`],
    [`R.s===6&&R.esito.v===3&&/pioggia/.test(R.ind)`, null],
  ],
  frecce: [
    [
      `R.s==='tira'&&R.fr.length===1&&R.fr[0].p>15&&R.giro>1`,
      `schermo.v==='frecce'&&schermo.f==='tira'&&schermo.fr.length===1`,
      `const q=Tiro.passo;Tiro.passo=()=>{};const z=setInterval(Lancio.dillo,25);setTimeout(()=>(clearInterval(z),(Tiro.passo=q)),6000);Object.assign(Lancio.t,{f:1,x:4,p:0.745,visti:[]});Lancio.mostra();Lancio.scrivi()`,
    ],
    [`R.s==='turno'&&R.fr.every(d=>d.n)&&R.fr.some(d=>d.m===3)`, null],
  ],
  lettere: [
    [
      `R.s==='gioco'&&(R.w==='scala'||(R.w='scala',R.r=['carta','scusa'],R.chi=[1,2].map(i=>+S.people[i].id.slice(1)),R.scr='',R.mosse++,render({}),1))`,
      `!!schermo.io&&schermo.r.length===2`,
      `Tentativo.da=0;for(const x of 'sco')Tentativo.tasto(x)`,
    ],
    [
      `R.w==='scala'&&(R.s==='gioco'&&(R.r=['carta','scusa','scala'],R.chi=[1,2,3].map(i=>+S.people[i].id.slice(1)),R.no={},letFine(R),render({})),R.s==='fine')`,
      null,
    ],
  ],
  mimi: [
    [`R.s===2`, `!!m.querySelector('.parola')`],
    [`R.s===3`, null],
  ],
  intesa: [
    [`R.s===2`, `/Fai indovinare/i.test(m.innerText)`],
    [`R.s===2`, `/La sai/.test(m.innerText)`],
  ],
  chi: [
    [`R.s==='gioco'&&R.f==='chiede'`, `/Suggerisci|domanda/.test(m.innerText)&&!!m.querySelector('.btn.pri')`],
    [
      `R.s==='gioco'&&R.f==='abbassa'`,
      `/escludere/.test(m.innerText)`,
      `[2,5,7,9].forEach(i=>m.querySelectorAll('.faccia')[i]?.click())`,
    ],
  ],
  navale: [
    [`R.s==='navi'`, `!!m.querySelector('.porto,.mare')`],
    [
      `R.s==='gioco'&&R.f==='tira'&&Object.values(R.tiri).every(x=>x.length>5)`,
      `/Spara/.test(m.innerText)&&!!m.querySelector('.mare')`,
    ],
  ],
  schedina: [
    [`R.s==='punta'`, `m.querySelectorAll('.segnisch [aria-pressed=true]').length>1&&!!m.querySelector('.fondosch b')`],
    [`R.s==='gioca'&&R.e>1&&app.querySelector('canvas')&&Campo.u>0.9&&Campo.u<2&&schVincenti(R).length`, null],
  ],
  sicbo: [
    [
      `R.s==='punta'&&R.q===1&&${votano(3)}`,
      `!!m.querySelector('.sbposti')&&!m.querySelector('[role=status]')`,
      `[1,8,8].forEach(i=>m.querySelectorAll('.sbposti button')[i].click())`,
    ],
    [`R.s==='conta'&&!SicBo.tris(R.d)`, null],
  ],
  ruotone: [
    [
      `R.s==='punta'&&R.q===2&&${votano(3)}`,
      `!!m.querySelector('.rnposti:not(.fermi)')&&!m.querySelector('.f')`,
      `[0,0,4,5].forEach(i=>m.querySelectorAll('.rnposti button')[i].click())`,
    ],
    [
      `R.s==='volo'&&!document.querySelector('.rnsipario')&&R.q>0&&R.b&&rnBordo(R).length>2`,
      `!!m.querySelector('.rnbivio')&&!m.querySelector('[aria-pressed=true]')`,
    ],
  ],
  roulette: [
    [
      `R.s==='punta'&&R.q===1&&${votano(3)}`,
      `!!m.querySelector('.rotav.dritto')&&!!m.querySelector('.rofondo')&&!/fatta/.test(m.querySelector('.btn.pri').textContent)`,
      `[17,49,154].forEach(k=>m.querySelector('.rotav [data-v="'+k+'"]').click())`,
    ],
    [`R.s==='esce'&&R.f&&Cilindro.box.classList.contains('vicina')&&roGioca(R).some(i=>roNetto(R,i)>0)`, null],
  ],
  slot: [
    [
      `R.s==='punta'&&R.q===2&&${votano(3)}`,
      `!!m.querySelector('.simboli')&&!m.querySelector('.f')`,
      `m.querySelectorAll('.simboli button')[2].click()`,
    ],
    [`R.s==='terzo'&&R.q>0&&R.b`, `!!m.querySelector('.sceltat')&&!m.querySelector('[aria-pressed=true]')`],
  ],
  cavalli: [
    [`R.s==='punta'&&app.querySelector('canvas')`, `m.querySelectorAll('.puntate button').length>3`],
    [`R.s==='corsa'&&app.querySelector('canvas')&&/comando|testa|davanti/.test(app.innerText)`, null],
  ],
  bomba: [
    [`R.s===1&&R.mosse>2&&!!R.da`, `/Detta! Passa/.test(m.innerText)`],
    [`R.s===3&&R.botti.length>2`, null],
  ],
  russa: [
    [`R.s===1&&R.c.length>1`, tu],
    [`R.s===4&&R.botti.length>1`, null],
  ],
  cinque: [
    [`R.s===1`, tu],
    [`R.s===2`, `/Tre su tre/.test(m.innerText)`],
  ],
  stress: [
    [`R.s===1`, tu],
    [`R.s===3`, null],
  ],
  tris: [
    [`R.s==='gioco'&&R.fila.length===4`, tu],
    [`R.s==='esito'`, null],
  ],
  // si mette una posizione da guardare, con l'ultima mossa già fatta
  forza4: [
    [
      `R.s==='gioco'&&(R.finta||(R.finta=1,R.pos=Forza4.inizio(0),R.storia=[],[...'3324425'].forEach(m=>tvlMossa(R,m)),R.da=0,render({}),0))`,
      `!!schermo.o`,
      `m.querySelector('.tvlb[data-c$="6"],.tvlb:last-of-type').classList.add('su')`,
    ],
    [
      `R.finta&&(R.s='gioco',R.pos=Forza4.inizio(0),R.storia=[],[...'0112232334'].forEach(m=>tvlMossa(R,m)),tvlMossa(R,'3'),R.da=0,render({}),1)`,
      null,
    ],
  ],
  dama: [
    [
      `R.s==='gioco'&&(R.finta||(R.finta=1,R.pos='n.n.n.n....n...nn...n...............n....b...b.bb.b...b..b...b.b 0 0',R.mosse++,render({}),0))`,
      `!!schermo.o`,
      `Mossa.scegli(45)`,
    ],
    [
      `R.s==='gioco'&&R.finta&&(R.pos='....B.n........nn............n...........b.....b..b...b......... 1 0',R.storia=[],R.mosse++,render({}),1)`,
      null,
    ],
  ],
  scacchi: [
    [
      `R.s==='gioco'&&(R.finta||(R.finta=1,'e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 d2d3 g8f6'.split(' ').forEach(m=>tvlMossa(R,m)),R.da=0,render({}),0))`,
      `!!schermo.o`,
      `Mossa.scegli(45)`,
    ],
    [`R.s==='gioco'&&R.finta&&('c4f7 e8f7 f3e5 c6e5 d1h5'.split(' ').forEach(m=>tvlMossa(R,m)),R.da=0,render({}),1)`, null],
  ],
  sfide: [
    [`R.s===1`, tu],
    [votano(2), `!!m.querySelector('.o')&&!m.querySelector('[aria-pressed=true]')`],
  ],
  briscola: [
    [`R.p==='tira'&&R.tav.length===2&&R.mani[R.t].length>2`, tu],
    [`R.s==='fine'`, null],
  ],
  uno: [
    [`R.p==='tira'&&R.sc.length>6`, tu],
    [`R.p==='tira'&&R.mani[R.t].length===2`, `${tu}&&/Uno!/.test(m.innerText)`],
  ],
  bugia: [
    [`R.p==='tira'&&R.last&&R.mani[R.t].length>2`, `${tu}&&!!schermo.ca`, `ManoBug.tocca(schermo.h[0])`],
    [`R.p==='pena'&&R.re.pe==='t'`, `${tu}&&/grilletto/.test(m.innerText)`],
  ],
  bugiad: [
    [`R.p==='tira'&&R.pu`, `${tu}&&!!schermo.n`],
    [`R.p==='esito'&&R.sv.n>1`, null],
  ],
  blackjack: [
    [`R.p==='punta'`, `!!schermo.pu||/Punta/.test(m.innerText)`],
    [`R.p==='tira'`, tu],
  ],
  scopa: [
    [`R.p==='tira'&&R.tav.length>2&&R.prese.some(x=>x.length)`, tu],
    [`R.p==='conta'||R.s==='fine'`, null],
  ],
  tressette: [
    [`R.p==='tira'&&R.tav.length===2`, tu],
    [`R.s==='fine'`, null],
  ],
  scopone: [
    [`R.p==='tira'&&R.tav.length>2&&R.prese.some(x=>x.length)`, tu],
    [`R.p==='conta'||R.s==='fine'`, null],
  ],
  poker: [
    [`R.p==='tira'&&R.bo.length===3`, tu],
    [`R.p==='vince'&&R.bo.length>2`, null],
  ],
  burraco: [
    [`R.p==='tira'&&R.giu.flat().length>1`, `/Tocca a te/.test(m.innerText)`],
    [`R.s==='fine'`, null],
  ],
  tombola: [
    [`R.s==='gioco'&&R.u.length>12`, `!!m.querySelector('.cartella,.cartelle')`],
    [`R.s==='vinto'`, null],
  ],
};
const fatti = {};
// quando rispondono tutti in un lampo: Giulia aspetta, così si fotografa il suo telefono prima che risponda
const ASPETTA = {
  buzzer: `R.s==='gioca'&&!R.bz.L.length`,
  trivia: `R.s==='via'||R.s==='dom'`,
  fake: `R.s==='via'||R.s==='dom'`,
  lingua: `R.s==='via'||R.s==='dom'`,
  impostore: `R.s===2`,
  sfide: `R.s===2`,
  cavalli: `R.s==='punta'`,
  schedina: `R.s==='punta'`,
  slot: `R.s==='punta'&&R.q===2`,
  ruotone: `R.s==='punta'&&R.q===2`,
  roulette: `R.s==='punta'&&R.q===1`,
  sicbo: `R.s==='punta'&&R.q===1`,
};
const fermi = (tel, on) =>
  Promise.all(
    tel.map(f => f.evaluate(on => ((window.__stop = on), on && ((modifica = nuovo = false), disegna())), on).catch(() => {})),
  );
// una casa con il sole, disegnata sul foglio come farebbe un dito
const casa = async f => {
  const r = await f.locator('.foglio').boundingBox(),
    P = (x, y) => [r.x + (r.width * x) / 100, r.y + (r.height * y) / 100],
    giro = (x, y, d) =>
      Array.from({ length: 25 }, (_, i) => [x + d * Math.cos((i / 24) * 6.3), y + d * Math.sin((i / 24) * 6.3)]);
  for (const linea of [
    [[25, 85], [25, 48], [70, 48], [70, 85], [25, 85]], // prettier-ignore
    [[18, 50], [47, 22], [78, 50]], // prettier-ignore
    [[41, 85], [41, 64], [54, 64], [54, 85]], // prettier-ignore
    [[60, 38], [60, 22], [67, 22], [67, 43]], // prettier-ignore
    giro(86, 14, 7),
  ]) {
    await f.mouse.move(...P(...linea[0]));
    await f.mouse.down();
    for (const x of linea.slice(1)) await f.mouse.move(...P(...x), { steps: 6 });
    await f.mouse.up();
  }
  await L.att(1200);
};
// da gioca.js, a ogni passo: se è il momento di una foto la fa
const scatta = async ({ p, tel }) => {
  await frasi(p, tel);
  const g = await p.evaluate(() => S.view === 'game' && !shotOn && S.R.g);
  if (!g) return;
  // il Razzo esce 4 volte su 48: fatta la prima foto, la ruota si ferma sempre lì
  if (g === 'ruotone' && fatti.ruotone1) {
    ASPETTA.ruotone = `R.s==='volo'`;
    await p.evaluate(() => S.R.s === 'gira' && (S.R.f = Ruotone.SPICCHI.indexOf(7)));
  }
  if (ASPETTA[g]) {
    const piano = await p.evaluate(`(()=>{const R=S.R;return !!(${ASPETTA[g]})})()`);
    await tel[1].evaluate(x => (window.__stop = x), piano && !finito(g) ? 1 : 0);
  }
  for (const [i, [quando, chi, fa]] of MOMENTI[g].entries()) {
    const nome = `${g}${i + 1}`;
    if (fatti[nome]) continue;
    if (i && !fatti[`${g}${i}`]) break; // in ordine: le immagini raccontano lo stesso turno
    // mentre si aspetta la seconda foto si va avanti; le foto di uno stesso momento si fanno insieme
    if (!(await p.evaluate(`(()=>{try{const R=S.R;return !!(${quando})}catch{return false}})()`))) continue;
    await fermi(tel, 1);
    await L.att(1300);
    let f = null;
    // per ultimo chi comanda, che ha un tasto in più; se la pagina giusta non c'è ancora si aspetta un po'
    for (let volta = 0; chi && !f && volta < 4; volta++) {
      if (volta) await L.att(700);
      for (const x of [...tel].sort((a, b) => !!a.capo - !!b.capo))
        if (
          !f &&
          (await x
            .evaluate(`(()=>{const m=document.querySelector('#m');try{return !!(${chi})}catch{return false}})()`)
            .catch(() => false))
        )
          f = x;
    }
    const ancora = await p.evaluate(`(()=>{try{const R=S.R;return !!(${quando})}catch{return false}})()`);
    if (ancora && (f || !chi)) {
      if (f && fa === 'casa') await casa(f);
      else if (f && fa) await f.evaluate(`(()=>{const m=document.querySelector('#m');${fa}})()`);
      await L.att(700);
      await p.evaluate(() => (document.querySelector('#msg').textContent = ''));
      await p.screenshot({ path: `${O}/${nome}.png` });
      if (f) await f.screenshot({ path: `${O}/${nome}t.png` });
      fatti[nome] = 1;
      console.log('  foto', nome);
      if (fa === 'casa') {
        // qualcuno l'ha indovinata: così la foto dopo ha un vincitore
        await f.click('text=Hanno indovinato');
        await L.att(500);
        await f.evaluate(() => document.querySelector('#m .o button')?.click());
      }
      if (fa === tieni)
        await f.evaluate(() => document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 1 })));
    }
    await fermi(tel, 0);
  }
};
// le risposte finte non bastano, qui si vedono: ognuno ha le sue parole
const BATTUTE = [
    'Io alle 7 del mattino',
    'Quando la zia chiede «e il fidanzato?»',
    'Il gruppo di famiglia su WhatsApp',
    'Quando dicono «arrivo» e sono in doccia',
    'Io che dico «solo una fetta»',
    'Il lunedì mattina',
  ],
  NONNA = [
    'un’app per incontri sul tablet',
    'il mio tatuaggio',
    'il ragù pronto in dispensa',
    'il cuoco che cercavo da anni: un altro',
    'la mia pagella delle medie',
  ],
  PAROLE = {
    'Nome di persona': ['Marta', 'Marco', 'Matteo', 'Marco', 'Miriam', 'Monica'],
    Città: ['Milano', 'Matera', 'Modena', 'Milano', 'Messina', 'Madrid'],
    Cosa: ['Martello', 'Mestolo', 'Matita', 'Mestolo', 'Moka', 'Mappa'],
    Animale: ['Mucca', 'Merlo', 'Marmotta', 'Mucca', 'Mosca', 'Maiale'],
    'Personaggio famoso': ['Mina', 'Mozart', 'Maradona', 'Madonna', 'Mina', 'Mbappé'],
    'Motivo per lasciare qualcuno': [
      'Mangia a letto',
      'Mente sempre',
      'Mi ruba le patatine',
      'Mastica forte',
      'Mai puntuale',
      'Mamma sua',
    ],
  };
const frasi = async (p, tel) => {
  const x = await p.evaluate(K => {
    const R = S.R;
    if (S.view !== 'game') return null;
    if (R.g === 'nomi' && R.s === 'scrive') R.let !== 'M' && ((R.let = 'M'), render({}));
    if (R.g === 'completa' && R.s < 2 && R.i) ((R.i = 0), render({}));
    if (R.g === 'disegna' && R.s === 'disegna' && R.w !== 'Casa') ((R.w = 'Casa'), render({}));
    if (R.g === 'nomi' && R.s === 'lettera') R.cat = K;
    if (R.g === 'lupus' && R.s === 'chi') (ACT.lupM('tel'), render({}));
    // Sintonia: la pioggia sui vetri tra «Rumore fastidioso» e «Rumore rilassante», e una squadra che quasi ci prende
    if (R.g === 'sintonia' && [2, 3, 4, 5].includes(R.s)) {
      const i = TESTI.sintonia.findIndex(x => x.a === 'Rumore fastidioso'),
        n = R.s > 2 && (R.lan < 1360 || R.lan > 1450) && Lancetta.presa('x') === false;
      if (R.i !== i || R.t !== 1490 || n || (R.s > 2 && R.ind !== 'La pioggia sui vetri')) {
        Object.assign(R, { i, t: 1490 });
        if (R.s === 2) R.cambi++; // il telefono ridisegna il bersaglio
        if (R.s > 2) R.ind = 'La pioggia sui vetri';
        if (n) R.lan = Lancetta.vista = 1405;
        render({});
      }
    }
    const c = R.g === 'numero' && tx(R)?.c;
    return { g: R.g, c };
  }, Object.keys(PAROLE));
  if (!x) return;
  await Promise.all(
    tel.map((f, i) =>
      f
        .evaluate(o => Object.assign(window, o), {
          __frase: x.g === 'meme' ? BATTUTE[i % 6] : x.g === 'completa' ? NONNA[i % 5] : x.g === 'chi' ? 'Zio Pino' : null,
          __numero: x.c ? Math.round(x.c * [0.97, 1.02, 0.9, 1.05, 1.01, 0.94][i % 6]) : null,
          __nomi: Object.fromEntries(Object.entries(PAROLE).map(([k, v]) => [k, v[i % 6]])),
        })
        .catch(() => {}),
    ),
  );
};
// prima dei giochi: come si entra e la pagina dei giochi. Il codice si sfoca, così nessuno inquadra quello di una foto
const inizio = async ({ b, p, tel, cod }) => {
  for (const f of tel) {
    f.capo = await f.evaluate(() => ((window.__guida = 1), /admin/.test(document.querySelector('#m').innerText)));
    await f.addStyleTag({ content: '.presi{display:none!important}' });
  }
  const nuovo = await L.phone(b, cod, 'Anna', { bot: false });
  await nuovo.waitForSelector('#nome');
  await nuovo.fill('#nome', 'Anna');
  await p.addStyleTag({ content: '.qr svg,.qr canvas,.qr img{filter:blur(5px)}.codice{filter:blur(6px)}' });
  await p.evaluate(() => {
    S.view = 'entra';
    render({});
  });
  await L.att(700);
  await p.evaluate(() => (document.querySelector('#msg').textContent = ''));
  await p.screenshot({ path: O + '/come1.png' });
  await nuovo.screenshot({ path: O + '/come1t.png' });
  await nuovo.context().close();
  await p.evaluate(() => {
    ACT.sera('s');
    ACT.go('home');
    render({});
  });
  await fermi(tel, 1);
  await L.att(1500);
  await p.evaluate(() => (document.querySelector('#msg').textContent = ''));
  await p.screenshot({ path: O + '/come2.png' });
  await (tel.find(f => f.capo) || tel[0]).screenshot({ path: O + '/come2t.png' });
  await fermi(tel, 0);
};
// i meme veri non si copiano: nella guida c'è un gatto nostro (Fluent Emoji, licenza MIT) sul suo divano
const gatto = async () => {
  const FONTE = 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/',
    dati = async (a, b) =>
      'data:image/png;base64,' + Buffer.from(await (await fetch(FONTE + a + '/3D/' + b)).arrayBuffer()).toString('base64'),
    [c, d] = [
      await dati('Cat%20with%20wry%20smile', 'cat_with_wry_smile_3d.png'),
      await dati('Couch%20and%20lamp', 'couch_and_lamp_3d.png'),
    ],
    f = path.join(__dirname, 'out/gatto.svg');
  fs.writeFileSync(
    f,
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600" fill="#e9c9a0"/><rect y="470" width="800" height="130" fill="#b98556"/><image href="${d}" x="-20" y="60" width="520" height="520"/><image href="${c}" x="235" y="290" width="290" height="290"/></svg>`,
  );
  return f;
};
const finito = g => MOMENTI[g].every((_, i) => fatti[`${g}${i + 1}`]);
module.exports = { scatta, inizio, finito, MOMENTI };
const salva = async () => {
  const b = await L.chromium.launch(),
    p = await b.newPage();
  fs.mkdirSync(CASA, { recursive: true });
  let peso = 0,
    n = 0;
  const solo = process.env.G?.split(',');
  for (const f of fs
    .readdirSync(O)
    .filter(x => /^[a-z]+4?\dt?\.png$/.test(x) && (!solo || solo.includes(x.replace(/\dt?\.png$/, ''))))) {
    const url = await p.evaluate(
        async ([src, w, q]) => {
          const i = new Image();
          i.src = src;
          await i.decode();
          const c = document.createElement('canvas');
          c.width = w;
          c.height = Math.round((i.height * w) / i.width);
          const x = c.getContext('2d');
          x.imageSmoothingQuality = 'high';
          x.drawImage(i, 0, 0, c.width, c.height);
          return c.toDataURL('image/webp', q);
        },
        [
          'data:image/png;base64,' + fs.readFileSync(`${O}/${f}`).toString('base64'),
          ...(/t\.png$/.test(f) ? [330, 0.78] : [1200, 0.74]),
        ],
      ),
      dati = Buffer.from(url.split(',')[1], 'base64');
    fs.writeFileSync(`${CASA}/${f.replace('.png', '.webp')}`, dati);
    peso += dati.length;
    n++;
  }
  console.log(`guida: ${n} immagini, ${Math.round(peso / 1024)} KB`);
  await b.close();
};
const gioca = async () => {
  fs.mkdirSync(O, { recursive: true });
  const e = {
    FOTO1: await gatto(),
    TEL: 6,
    GIRI: 4,
    G: Object.keys(MOMENTI).join(),
    ...process.env,
    GUIDA: 1,
    OUT: __dirname + '/out/guida-prove',
  };
  require('child_process')
    .spawn('node', [__dirname + '/gioca.js'], { env: e, stdio: 'inherit' })
    .on('close', c => process.exit(c));
};
if (require.main === module) (process.argv[2] === 'salva' ? salva : gioca)();
