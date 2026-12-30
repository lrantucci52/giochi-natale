// Gioco: Riconosci la fake news. Un titolo di giornale: è successo davvero o no? Le notizie: js/testi/fake.js.
// R.L le notizie di ogni giro ([una], oppure [falsa, vera, vera] con S.fak.m 3), R.q quale giro, R.o l'ordine delle risposte (0 è la giusta),
// R.v chi ha risposto che cosa, R.voce chi in questo giro rispondeva a voce (lo si segna dopo, anche se intanto ha collegato il telefono),
// R.pt i punti, R.serie quante di fila ne ha prese ognuno, R.presi i punti dell'ultimo giro.
// Con tre notizie per volta non c'è tempo: si svela quando hanno risposto tutti, oppure con «Mostra la risposta».
// Quanto è difficile una notizia non si dice mai: tra le facili quasi tutte sono vere, e si capirebbe.
// Le notizie già uscite si ricordano a parte: «Ricomincia da zero» non le dimentica, così tornano solo quando sono finite tutte le altre.
const FAK_DOVE = 'giochi-natale-fake';
let fakUscite = null; // le impronte dei titoli già usciti, l'ultimo in fondo
const fakImpronta = i => {
  let h = 5381;
  for (const c of TESTI.fake[i].t) h = ((h * 33) ^ c.codePointAt()) >>> 0;
  return h.toString(36);
};
const fakLeggi = () => {
  if (fakUscite) return fakUscite;
  try {
    fakUscite = JSON.parse(localStorage.getItem(FAK_DOVE));
  } catch {}
  return (fakUscite = Array.isArray(fakUscite) ? fakUscite : []);
};
// una notizia è uscita solo quando la si vede sulla TV, non quando si prepara la partita
const fakSegnaUscite = L => {
  const nuove = L.map(fakImpronta);
  fakUscite = [...fakLeggi().filter(h => !nuove.includes(h)), ...nuove];
  try {
    localStorage.setItem(FAK_DOVE, JSON.stringify(fakUscite));
  } catch {}
};
// n notizie vere (v 1) o false (v 0): prima le mai uscite, vicine alla difficoltà scelta, poi quelle uscite da più tempo
const fakPesca = (v, n) => {
  const T = TESTI.fake,
    viste = new Map(fakLeggi().map((h, k) => [h, k])),
    peso = new Map(
      numeri(T)
        .filter(i => T[i].v === v)
        .map(i => {
          const k = viste.get(fakImpronta(i));
          return [i, k == null ? Math.abs(T[i].f - S.diff) + Math.random() * 1.3 : 100 + k];
        }),
    );
  return mix([...peso.keys()].sort((a, b) => peso.get(a) - peso.get(b)).slice(0, n));
};
const fakTre = R => R.L[R.q].length > 1;
const fakNotizie = R => R.L[R.q].map(i => TESTI.fake[i]);
const fakPrepara = () => {
  const n = S.fak.n;
  if (S.fak.m === 3) {
    const vere = fakPesca(1, n * 2);
    return fakPesca(0, n).map((f, k) => [f, vere[k * 2], vere[k * 2 + 1]]);
  }
  // le false sono tra quattro e sei su dieci: quante, non si può sapere
  const [min, max] = [Math.ceil(n * 0.35), Math.floor(n * 0.65)],
    false_ = min + rnd(max - min + 1);
  return mix([...fakPesca(0, false_), ...fakPesca(1, n - false_)]).map(i => [i]);
};
const fakAvanti = R => {
  R.q++;
  if (R.q >= R.L.length) return premia(R);
  Object.assign(R, {
    // «Vera» sta sempre a sinistra e «Fake» a destra; i tre titoli invece si mescolano
    o: fakTre(R) ? mix([0, 1, 2]) : fakNotizie(R)[0].v ? [0, 1] : [1, 0],
    v: {},
    sel: [],
    voce: [],
    presi: {},
    art: 0,
    s: 'dom',
  });
  fakSegnaUscite(R.L[R.q]);
  const sec = fakTre(R) ? 0 : S.fak.t, // 0 = senza tempo
    q = R.q;
  clock(sec);
  if (S.prova)
    here()
      .filter(p => p.f)
      .forEach(p =>
        setTimeout(
          () => {
            if (S.R === R && R.q === q && R.s === 'dom')
              fakRisponde(R, p.id, Math.random() < 0.55 ? R.o.indexOf(0) : rnd(R.o.length));
          },
          2000 + Math.random() * ((sec || 12) - 4) * 1000,
        ),
      );
};
// chi deve ancora rispondere dal telefono: chi lo ha scollegato non si aspetta
const fakMancano = R => triVotano().filter(p => !(p.id in R.v) && (p.f || !Tel.perso(p)));
// hanno risposto tutti: si svela subito, a meno che qualcuno risponda a voce
const fakTutti = R => {
  const q = R.q;
  if (R.s === 'dom' && Object.keys(R.v).length && !fakMancano(R).length && !senzaTel().length)
    traPoco(
      R,
      500,
      () => R.s === 'dom' && R.q === q,
      () => fakSvela(R),
    );
};
const fakRisponde = (R, id, k) => {
  if (R.s !== 'dom' || id in R.v || !(k in R.o)) return;
  R.v[id] = k;
  beep(420 + (Object.keys(R.v).length / Math.max(1, triVotano().length)) * 480, 0.08, 'sine', 0.2);
  fakTutti(R);
  aggiorna();
};
// 1 punto se è giusta, 2 dalla terza giusta di fila
const fakPunti = (R, id, giusta) => {
  R.serie[id] = giusta ? (R.serie[id] || 0) + 1 : 0;
  if (giusta) segnaP(R, id, (R.presi[id] = R.serie[id] > 2 ? 2 : 1));
};
const fakSvela = R => {
  basta(R);
  R.giu = R.o.indexOf(0);
  R.s = 'ris';
  R.voce = aVoce(R).map(p => p.id); // chi risponde a voce si segna dopo, sulla TV
  here().forEach(p => {
    segnaP(R, p.id, 0);
    if (!R.voce.includes(p.id)) fakPunti(R, p.id, R.v[p.id] === R.giu);
  });
  R.bravi = Object.keys(R.v).filter(i => P(i) && R.v[i] === R.giu);
  R.bravi.length ? good() : buzz();
};
const fakVoce = R => (R.voce || []).filter(P).map(P);
// chi ha risposto a voce, una volta sola: con «Avanti» e con «Finiamo qui»
const fakSegna = R => {
  if (R.s === 'ris') fakVoce(R).forEach(p => fakPunti(R, p.id, R.sel.includes(p.id)));
  R.sel = [];
};
const fakQr = u => {
  const q = qrcode(0, 'L');
  q.addData(u);
  q.make();
  return `<div class="qr" role="img" aria-label="QR code dell’articolo">${q.createSvgTag({ cellSize: 4, margin: 0, scalable: true })}</div>`;
};
// che cosa c'è dietro la notizia: il fatto vero, la bufala che girò davvero, oppure che è inventata da noi
const fakSpiega = d => (d.x ? d.x : 'L’abbiamo inventata noi.');
// l'articolo è un di più: sulla TV si legge solo di chi è, il link è sui telefoni e il QR code si apre da «⋯»
const fakFonte = (d, qr) =>
  d.u && qr
    ? `<div class="articolo">${fakQr(d.u)}<span><small>${d.v ? 'Leggi l’articolo' : 'Leggi la smentita'}</small><b>${esc(d.da)}</b></span></div>`
    : '';
const fakPerche = d =>
  `<p class="perche">${esc(fakSpiega(d))}${d.u ? `<small class="fakfonte">${d.v ? 'Fonte' : 'Smentita'}: ${esc(d.da)}</small>` : ''}</p>`;
const fakTimbro = d => `<b class="timbro ${d.v ? 'vera' : 'falsa'}">${d.v ? 'Vera' : d.u ? 'Bufala famosa' : 'Fake'}</b>`;
G.fake = {
  n: 'Riconosci la fake news',
  min: 2,
  sub: 'Successo davvero o no?',
  cerca: 'notizie giornale bufala vera falsa inventata titolo articolo lercio',
  ic: 'newspaper',
  c: '#b3392f',
  get tv() {
    return S.fak.m === 3 ? 'Tre notizie: due sono vere, una è falsa. Trova quella falsa.' : 'È successo davvero? Vera o fake.';
  },
  telefoni: 1,
  squadre: 2,
  stessa: { ris: 'dom' },
  get how() {
    const tre = S.fak.m === 3;
    return [
      tre
        ? 'Sulla TV ci sono tre notizie: due sono vere, una è falsa. Ognuno tocca quella falsa sul telefono: non si può cambiare.'
        : 'Sulla TV appare un titolo di giornale. Ognuno tocca «Vera» o «Fake» sul telefono: non si può cambiare.',
      tre
        ? 'Non c’è tempo. Chi non ha il telefono dice la lettera a voce, tutti insieme: dopo si segna sulla TV chi ha indovinato.'
        : 'Chi non ha il telefono risponde con il pollice: su se è vera, giù se è fake. Dopo si segna sulla TV chi ha indovinato.',
      'Poi si scopre che cos’è successo. Chi vuole leggere l’articolo ha il link sul telefono.',
      'Ogni risposta giusta vale 1 punto. Dalla terza di fila ne vale 2.',
      'Alla fine 3 punti in classifica al primo, 2 al secondo, 1 al terzo.',
    ];
  },
  opz: () => {
    const tre = S.fak.m === 3;
    return [
      [
        'Come giocate',
        tre ? 'Tre notizie, una sola è falsa: trovatela. Senza tempo' : 'Una notizia per volta: è vera o fake?',
        seg(
          'fakM',
          [
            [1, 'Vera o fake'],
            [3, 'Trova la falsa'],
          ],
          S.fak.m,
        ),
      ],
      [
        'Quanti giri',
        tre ? 'Ogni giro tre notizie nuove' : 'Ogni giro una notizia nuova',
        seg(
          'fakN',
          [5, 10, 15].map(n => [n, n]),
          S.fak.n,
        ),
      ],
      ...(tre
        ? []
        : [
            [
              'Tempo per rispondere',
              '',
              seg(
                'fakT',
                [10, 20, 30].map(n => [n, n + ' s']),
                S.fak.t,
              ),
            ],
          ]),
    ];
  },
  init: R => {
    Object.assign(R, { L: fakPrepara(), q: -1, pt: {}, v: {}, serie: {}, presi: {}, s: 'via' });
    clock(3);
  },
  view: R => {
    if (R.s === 'via') return `${big('Pronti?')}${count()}`;
    if (R.s === 'fine') return garaFine(R);
    const L = fakNotizie(R),
      tre = fakTre(R),
      ris = R.s === 'ris',
      tot = triVotano().length,
      n = Object.keys(R.v).length,
      manca = fakMancano(R),
      conta = k => Object.values(R.v).filter(v => v === k).length,
      testa = `<p class="mid mu">${R.q + 1} di ${R.L.length}${tre ? (ris ? '' : '. Una sola è falsa: quale?') : ris && n ? `. Vera ${conta(0)}, Fake ${conta(1)}` : ''}</p>`,
      corpo = tre
        ? `<div class="titoli ${ris ? 'ris' : ''}">${R.o
            .map(
              (x, k) =>
                `<div class="${ris && !x ? 'giusta' : ''}"><p class="testat"><b>${'ABC'[k]}</b>${ris ? fakTimbro(L[x]) : ''}${ris && tot ? `<i>${conta(k) || ''}</i>` : ''}</p><p class="titolo">${esc(L[x].t)}</p>${ris ? `<div class="verita">${fakPerche(L[x])}${fakFonte(L[x], R.art)}</div>` : ''}</div>`,
            )
            .join('')}</div>`
        : `<div class="notizia ${ris ? 'ris' : ''}"><p class="titolo">${esc(L[0].t)}</p>${ris ? `<div class="verita">${fakTimbro(L[0])}${fakPerche(L[0])}${fakFonte(L[0], R.art)}</div>` : ''}</div>${
            ris
              ? ''
              : `<div class="quattro verafalsa">${[
                  ['check', 'Vera', '#1f7a35'],
                  ['x', 'Fake', '#c42b30'],
                ]
                  .map(([i, t, c]) => `<div style="--h:${c}">${ico(i)}<span>${t}</span></div>`)
                  .join('')}</div>`
          }`;
    return `${testa}${corpo}${
      ris
        ? `${R.bravi.length > 8 && fakVoce(R).length ? mid(`In <b>${R.bravi.length}</b> l’hanno indovinata dal telefono`) : R.bravi.length ? `<div class="row many">${R.bravi.map(i => tag(i, R.presi[i] > 1 ? '<small>+2</small>' : '')).join('')}</div>` : tot ? mid(n ? (fakVoce(R).length ? 'Dai telefoni ci sono cascati tutti' : 'Ci sono cascati tutti') : 'Non ha risposto nessuno') : ''}${
            fakVoce(R).length ? `${mid('Chi l’ha indovinata a voce?', 'mu')}${pick(fakVoce(R))}` : ''
          }<div class="row avanti">${btn('fakA', R.q + 1 < R.L.length ? 'Avanti' : 'Chi ha vinto?', 'pri')}${altro(
            L.some(d => d.u)
              ? btn(
                  'fakQ',
                  R.art ? 'Nascondi il QR code' : L.length > 1 ? 'QR code degli articoli' : 'QR code dell’articolo',
                  'sm',
                )
              : '',
            btn('fakX', 'Finiamo qui', 'sm'),
          )}</div>`
        : `${tre ? '' : time('breve')}${row(
            `<span class="mid mu">${tot ? (n ? (tre && manca.length && manca.length < 4 ? `${manca.length > 1 ? 'Mancano' : 'Manca'} <b>${NN(manca.map(p => p.id))}</b>` : `${n} ${n === 1 ? 'ha' : 'hanno'} risposto su ${tot}`) : 'Rispondete dal telefono') : tre ? 'Al tre, tutti dicono la lettera di quella falsa' : 'Al tre, pollice su se è vera, giù se è fake'}</span>`,
            btn('fakS', 'Mostra la risposta', manca.length ? 'sm' : 'pri'),
          )}`
    }`;
  },
  tel: (R, id) => {
    if (R.s === 'via')
      return {
        v: 'attesa',
        t: 'Pronti?',
        s: S.fak.m === 3 ? 'Le tre notizie arrivano anche qui.' : 'Il titolo arriva anche qui.',
      };
    if (R.s === 'fine') return { v: 'attesa', t: miaPosizione(R, id), s: 'Partita finita.' };
    const L = fakNotizie(R),
      tre = fakTre(R),
      ordine = tre ? R.o.map(x => L[x]) : L;
    return {
      v: 'quiz',
      k: `fa${R.id}.${R.q}`,
      t: tre ? 'Una sola è falsa: quale?' : L[0].t,
      o: tre ? ordine.map(d => d.t) : ['Vera', 'Fake'],
      ...(tre ? {} : { vf: 1 }),
      my: R.v[id] ?? null,
      lib: 1,
      ...(R.s === 'dom'
        ? {}
        : {
            giu: R.giu,
            es: !(id in R.v)
              ? 'Non hai risposto'
              : R.v[id] === R.giu
                ? `Giusta! +${R.presi[id]}, sei a ${R.pt[id]}`
                : 'Sbagliata',
            ...detteAVoce(R, id, R.sel.includes(id)),
            sp: fakSpiega(L[0]),
            link: ordine.flatMap((d, k) =>
              d.u ? [[(d.v ? 'Leggi l’articolo' : 'Leggi la smentita') + (tre ? ' ' + 'ABC'[k] : ''), d.u, d.da]] : [],
            ),
          }),
    };
  },
  voto: (R, id, k, v) => {
    if (k === `fa${R.id}.${R.q}`) fakRisponde(R, id, v);
  },
  // quello che deve ancora uscire e non va bene per una serata Soft
  pulisci: R => {
    R.L = R.L.filter((g, q) => q <= R.q || g.every(i => adatta(TESTI.fake[i])));
  },
  uscito: R => fakTutti(R), // se mancava solo chi è andato via, si svela
  end: R => {
    if (R.s === 'dom') fakSvela(R);
    else fakAvanti(R);
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  fakN: v => {
    S.fak.n = +v;
  },
  fakM: v => {
    S.fak.m = +v;
  },
  fakT: v => {
    S.fak.t = +v;
  },
  fakS: () => fakSvela(S.R),
  fakQ: () => {
    S.R.art = S.R.art ? 0 : 1;
  },
  fakX: () => {
    fakSegna(S.R);
    premia(S.R);
  },
  fakA: () => {
    fakSegna(S.R);
    fakAvanti(S.R);
  },
});
