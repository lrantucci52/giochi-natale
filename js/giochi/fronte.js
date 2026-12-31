// Gioco: Chi sono io?. Ognuno ha un personaggio che vedono tutti tranne lui: sta sul suo telefono, che si mette in fronte con lo schermo verso
// gli altri. Domande e risposte sono a voce: il sito assegna i personaggi, li cambia e tiene il conto di chi ha indovinato.
// Sulla TV un personaggio appare solo dopo che è stato indovinato. Gli altri lo leggono anche dal proprio telefono, e da lì lo cambiano:
// così gioca pure chi il telefono non ce l'ha. Il telefono in fronte (quando scoprire e quando coprire): js/telefono/fronte.js.
// R.ps chi gioca, R.ch[id] il suo personaggio: il numero in TESTI.chi, oppure il nome scritto da voi. R.ver[id] quante volte è cambiato,
// R.ok chi l'ha indovinato, in ordine. R.primo chi comincia, R.tc la persona toccata sulla TV. R.s: 'gioco', 'fine'.
const FRO_CHI = { t: () => true, r: x => x.r, f: x => !x.r };
const froNoto = i => !FRO_MENO.has(TESTI.chi[i].t);
// n personaggi mai usciti stasera, finché ce ne sono. Un po' veri e un po' inventati, di mestieri diversi. noti: 1 solo i famosissimi
const froPesca = (R, n, noti = S.fro.d) => {
  const usati = (S.used.fronte ||= []),
    miei = Object.values(R.ch).filter(i => typeof i === 'number'),
    L = numeri(TESTI.chi).filter(
      i => FRO_CHI[S.fro.c](TESTI.chi[i]) && (!noti || froNoto(i)) && !miei.includes(i) && !R.visti.includes(i),
    ),
    r = chiMisto([], n, (q, f, gia) => {
      const va = L.filter(i => f(TESTI.chi[i]) && !gia.includes(i));
      return [...mix(va.filter(i => !usati.includes(i))), ...mix(va.filter(i => usati.includes(i)))].slice(0, q);
    });
  S.used.fronte = [...usati.filter(i => !r.includes(i)), ...r].slice(-300);
  return r;
};
const froChi = (R, id) => {
  const c = R.ch[id];
  return typeof c === 'number' ? TESTI.chi[c] : { t: c };
};
const froFaccia = (R, id) => {
  const x = froChi(R, id);
  return `<span class="av foto ritratto">${Ritratto.svg(x.z || `|||||${[...x.t][0].toUpperCase()}`, x.c ?? -1)}</span>`;
};
const froDai = (R, id, c) => {
  if (R.ch[id] != null) R.visti.push(R.ch[id]);
  // chi lo cambia non conosceva quello di prima: il nuovo è sempre tra i più famosi
  R.ch[id] = c ?? froPesca(R, 1, R.ch[id] == null ? S.fro.d : 1)[0] ?? froPesca(R, 1)[0] ?? 'Harry Potter';
  R.ver[id] = (R.ver[id] || 0) + 1;
};
const froCerca = R => R.ps.filter(i => !R.ok.includes(i)); // chi non l'ha ancora indovinato
const froPosto = (R, id) => R.ok.indexOf(id) + 1;
const froFine = R => {
  R.s = 'fine';
  R.tc = null;
  award(R.ok.slice(0, 3).map((i, k) => [i, 3 - k]));
  if (R.ok.length) vittoria();
};
const froOk = (R, id) => {
  R.ok.push(id);
  R.tc = null;
  good();
  if (!froCerca(R).length) froFine(R);
};
const froCambia = (R, id, c) => {
  froDai(R, id, c);
  R.tc = null;
  beep(620, 0.12);
  say(`${name(id)} ha un personaggio nuovo`);
};
const froEntra = (R, id) => {
  R.ps.push(id);
  froDai(R, id);
};
// dal telefono: { a: che cosa, v: di chi, n: quale personaggio, w: il nome scritto }. Se intanto è già cambiato non si cambia due volte
const froDa = (id, m) => {
  const R = S.R,
    v = m.v;
  if (R.s !== 'gioco') return;
  if (m.a === 'entro') return void (!R.ps.includes(id) && froEntra(R, id));
  if (!froCerca(R).includes(v) || m.n !== R.ver[v]) return;
  if (m.a === 'ok') return froOk(R, v);
  if (m.a === 'cambia') return froCambia(R, v);
  // il proprio non se lo può scrivere nessuno
  const w = m.a === 'scrivi' && v !== id && String(m.w).replace(/\s+/g, ' ').trim().slice(0, 30);
  if (w) froCambia(R, v, w);
};
// i nomi lunghi più piccoli, così le parole non si spezzano
const froGrande = t => (/\S{11}/.test(t) ? ' class="frolungo frostretto"' : t.length > 17 ? ' class="frolungo"' : '');
const froScheda = (R, id) => {
  const k = froPosto(R, id),
    fine = R.s === 'fine',
    su = k || fine,
    x = su && froChi(R, id);
  return `<button class="froch ${k ? 'si' : ''} ${R.tc === id ? 'su' : ''}" ${fine ? 'disabled' : ''} data-a="froT" data-v="${id}" aria-pressed="${R.tc === id}"><span class="froav">${su ? froFaccia(R, id) : av(id)}</span><span class="fron"><b${froGrande(su ? x.t : name(id))}>${su ? esc(x.t) : N(id)}</b><small>${
    su
      ? k
        ? `<strong>${k}°</strong> ${N(id)}`
        : `Era ${N(id)}`
      : R.primo === id && !R.ok.length
        ? '<strong>Comincia</strong>'
        : tel(id)
          ? 'Chi sarà?'
          : 'Senza telefono'
  }</small></span></button>`;
};
G.fronte = {
  n: 'Chi sono io?',
  sub: 'Il telefono in fronte',
  cerca: 'indovina chi sei personaggio fronte testa post it bigliettino domande sì no hedbanz headbands',
  ic: 'smartphone',
  c: '#b8430a',
  tv: 'Hai un personaggio in fronte e lo vedono tutti tranne te: scopri chi sei.',
  min: 2,
  parola: 1,
  telefoni: 1,
  how: [
    'Ognuno ha un personaggio e si mette il telefono in fronte, con lo schermo verso gli altri. Il nome appare solo quando è girato.',
    'A turno fai una domanda da sì o no: «Sono un uomo?», «Sono italiano?». Se è sì ne fai un’altra, se è no tocca a chi viene dopo.',
    'Se qualcuno non conosce il suo personaggio, gli altri lo cambiano dal loro telefono, senza dirgli chi era.',
    'Per togliere il telefono dalla fronte tocca lo schermo: il nome si copre subito.',
    '3 punti al primo che indovina, 2 al secondo, 1 al terzo.',
  ],
  opz: () => [
    [
      'Chi può uscire',
      {
        t: 'Persone vere e personaggi inventati',
        r: 'Cantanti, attori, sportivi, politici',
        f: 'Film, serie, cartoni, videogiochi',
      }[S.fro.c],
      seg(
        'froC',
        [
          ['t', 'Di tutto'],
          ['r', 'Persone vere'],
          ['f', 'Inventati'],
        ],
        S.fro.c,
      ),
    ],
    [
      'Quanto sono famosi',
      S.fro.d ? 'Quelli che conoscono tutti' : 'Anche quelli che qualcuno non conosce',
      seg(
        'froD',
        [
          [1, 'Famosissimi'],
          [0, 'Tutti'],
        ],
        S.fro.d,
      ),
    ],
  ],
  init: R => {
    const ps = here().map(p => p.id);
    Object.assign(R, { s: 'gioco', ch: {}, ver: {}, ok: [], visti: [], tc: null });
    froPesca(R, ps.length).forEach((c, k) => {
      R.ch[ps[k]] = c;
      R.ver[ps[k]] = 1;
    });
    R.ps = ps;
    for (const i of ps) if (R.ch[i] == null) froDai(R, i);
    R.primo = fair('fronte', here());
  },
  tavola: R =>
    R.s === 'fine'
      ? [
          ['p', R.ok.length ? `\u0002${name(R.ok[0])}\u0003 ha indovinato per primo` : 'Ecco chi eravate'],
          ['righe', [...R.ok, ...froCerca(R)].map(i => [Tavola.faccia(i), froChi(R, i).t])],
        ]
      : null,
  view: R => {
    const n = R.ps.length,
      cerca = froCerca(R),
      fuori = R.s === 'gioco' ? here().filter(p => !R.ps.includes(p.id)) : [],
      tutti = n + fuori.length,
      L = R.s === 'fine' ? [...R.ok, ...cerca] : R.ps,
      griglia = `<div class="frogri n${tutti < 5 ? 2 : tutti < 10 ? 3 : tutti < 17 ? 4 : tutti < 26 ? 5 : 6}">${L.map(i => froScheda(R, i)).join('')}${fuori
        .map(
          p =>
            `<button class="froch" data-a="froE" data-v="${p.id}"><span class="froav">${av(p.id)}</span><span class="fron"><b>${N(p.id)}</b><small>Dagli un personaggio</small></span></button>`,
        )
        .join('')}</div>`;
    if (R.s === 'fine')
      return `${big(R.ok.length ? `${N(R.ok[0])} ha indovinato per primo` : 'Ecco chi eravate', 'l')}${griglia}${again('Altri personaggi')}`;
    const t = R.tc,
      sotto = !t
        ? `${mid(tutti > 8 ? 'Siete in tanti: fate più cerchi da 4 o 5. Qualcuno ha indovinato? Toccate il suo nome.' : 'Qualcuno ha indovinato, o non conosce il suo personaggio? Toccate il suo nome.', 'mu')}${btn('froF', cerca.length < 2 ? 'Scopri l’ultimo' : 'Basta così, scopriteli tutti', cerca.length < 2 ? 'pri' : '')}`
        : R.ok.includes(t)
          ? `${row(btn('froN', 'Non aveva indovinato', 'pri', t), btn('froT', 'Annulla', '', t))}`
          : `${row(btn('froO', 'Ha indovinato', 'pri', t), btn('froR', 'Non lo conosce, cambia', '', t), btn('froT', 'Annulla', '', t))}`;
    const titolo = !t
      ? R.ok.length
        ? cerca.length === 1
          ? 'Ne manca uno'
          : `Ne mancano ${cerca.length}`
        : `Telefono in fronte. Comincia ${N(R.primo)}`
      : R.ok.includes(t)
        ? `${N(t)} non aveva indovinato? Si cambia personaggio`
        : `${N(t)}: che cosa è successo?`;
    return `${big(titolo, 'l')}${griglia}<div class="frosotto">${sotto}</div>`;
  },
  tel: (R, id) => {
    if (R.s !== 'gioco') return null;
    const x = i => {
        const c = froChi(R, i);
        return [i, name(i), R.ver[i], c.t, typeof R.ch[i] === 'number' ? R.ch[i] : -1, froPosto(R, i), tel(i) ? 1 : 0, P(i)?.av];
      },
      dentro = R.ps.includes(id);
    return {
      v: 'fronte',
      k: `fro${R.id}`,
      lib: 1, // chi è scollegato non ferma gli altri
      calmo: 1,
      io: dentro ? x(id) : null,
      cat: dentro && typeof R.ch[id] === 'number' ? CAMPI[froChi(R, id).c] : undefined,
      p: [...froCerca(R), ...R.ok].filter(i => i !== id).map(x),
    };
  },
  mio: (R, id) => {
    if (R.s !== 'fine' || !R.ps.includes(id)) return null;
    const k = froPosto(R, id);
    return [`Eri ${froChi(R, id).t}`, k ? `Hai indovinato per ${k}°.` : 'Questa volta non l’hai scoperto.'];
  },
  uscito: (R, via) => {
    if (R.s !== 'gioco') return;
    R.ps = R.ps.filter(i => !via(i));
    R.ok = R.ok.filter(i => !via(i));
    if (via(R.tc)) R.tc = null;
    if (via(R.primo)) R.primo = froCerca(R)[0];
    if (!froCerca(R).length || R.ps.length < 2) froFine(R);
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  froC: v => {
    S.fro.c = v;
  },
  froD: v => {
    S.fro.d = +v;
  },
  froT: v => {
    S.R.tc = S.R.tc === v ? null : v;
  },
  froE: v => {
    if (!S.R.ps.includes(v)) froEntra(S.R, v);
  },
  froO: v => {
    if (froCerca(S.R).includes(v)) froOk(S.R, v);
  },
  froR: v => {
    if (froCerca(S.R).includes(v)) froCambia(S.R, v);
  },
  // toccato quello sbagliato: il suo nome si è visto sulla TV, quindi si cambia
  froN: v => {
    const R = S.R;
    if (!R.ok.includes(v)) return;
    R.ok = R.ok.filter(i => i !== v);
    froCambia(R, v);
  },
  froF: () => {
    if (S.R.s === 'gioco') froFine(S.R);
  },
});
