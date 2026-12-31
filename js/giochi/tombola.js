// Gioco: Tombola. La TV estrae e tiene il tabellone; le cartelle stanno sui telefoni e si segnano da sole, oppure sono di carta.
// Premi: js/tv/premi.js. La smorfia: js/testi/smorfia.js.
const PASSI = [2, 3, 4, 5, 15, 15]; // quanti numeri servono, premio per premio: sulla stessa riga, l'ultimo su tutta la cartella
// una cartella: 3 righe da 9 caselle, 5 numeri per riga, almeno uno per colonna (0 = vuota)
const cartella = () => {
  for (;;) {
    const quanti = Array(9).fill(1);
    for (let r = 6; r; ) {
      const c = rnd(9);
      if (quanti[c] < 3) {
        quanti[c]++;
        r--;
      }
    }
    const righe = [0, 0, 0],
      dove = quanti.map(() => []);
    let bene = true;
    // prima le colonne più piene, ognuna nelle righe che hanno più posto
    for (const c of mix([0, 1, 2, 3, 4, 5, 6, 7, 8]).sort((a, b) => quanti[b] - quanti[a])) {
      const r = mix([0, 1, 2])
        .sort((a, b) => righe[a] - righe[b])
        .slice(0, quanti[c]);
      if (r.some(x => righe[x] > 4)) bene = false;
      r.forEach(x => righe[x]++);
      dove[c] = r.sort();
    }
    if (!bene || righe.some(x => x !== 5)) continue;
    const g = Array(27).fill(0);
    dove.forEach((r, c) => {
      const da = c ? c * 10 : 1,
        a = c === 8 ? 90 : c * 10 + 9,
        n = mix(Array.from({ length: a - da + 1 }, (_, i) => da + i))
          .slice(0, r.length)
          .sort((x, y) => x - y);
      r.forEach((x, i) => (g[x * 9 + c] = n[i]));
    });
    return g;
  }
};
const cartelle = (R, id) => {
  const L = (R.c[id] ||= []);
  while (L.length < R.q) L.push(cartella());
  return L.slice(0, R.q);
};
// quanti numeri usciti ha la riga migliore (o tutta la cartella, per la tombola)
const segnati = (g, usciti, livello) => {
  const si = g.map(x => (x && usciti.has(x) ? 1 : 0));
  if (livello === 4) return si.reduce((a, x) => a + x, 0);
  return Math.max(...[0, 1, 2].map(r => si.slice(r * 9, r * 9 + 9).reduce((a, x) => a + x, 0)));
};
const haVinto = (R, id) => {
  const u = new Set(R.u);
  return cartelle(R, id).some((g, k) => tomBuone(R, id, g, k, u).length > 0);
};
// dove ha vinto: le righe, oppure la cartella intera ('*') per tombola e tombolino. Una riga già premiata non conta più, se si è
// scelto così (S.tomR); la cartella che ha fatto tombola non fa anche il tombolino. R.gia = { id: ['cartella.riga'] }
const tomBuone = (R, id, g, k, u) => {
  const gia = R.gia?.[id] || [],
    si = x => g.slice(x * 9, x * 9 + 9).filter(n => n && u.has(n)).length;
  if (R.liv >= 4) return !gia.includes(k + '.*') && segnati(g, u, 4) >= 15 ? [k + '.*'] : [];
  return [0, 1, 2].filter(x => si(x) >= PASSI[R.liv] && !(S.tomR && gia.includes(`${k}.${x}`))).map(x => `${k}.${x}`);
};
// dalla quaterna in poi: i numeri che farebbero vincere una persona al prossimo colpo
const tomMancano = (R, id) => {
  if (!R.q || R.liv < 2 || R.s !== 'gioco') return [];
  const u = new Set(R.u),
    si = new Set();
  cartelle(R, id).forEach((g, k) => {
    for (const n of g) if (n && !u.has(n) && tomBuone(R, id, g, k, new Set(u).add(n)).length) si.add(n);
  });
  return [...si].sort((a, b) => a - b);
};
const tomIl = n => ([1, 8, 11].includes(n) || (n > 79 && n < 90) ? 'l’' : 'il ') + n;
const tomTiManca = L =>
  !L.length
    ? ''
    : L.length > 4
      ? 'Ti manca un numero solo!'
      : L.length > 1
        ? `Ti basta uno tra ${L.slice(0, -1).join(', ')} e ${L.at(-1)}`
        : `Ti manca solo ${tomIl(L[0])}!`;
// sulla TV si dice quanti sono, mai chi
const tomQuasi = R => {
  const n = conTel(here()).filter(p => tomMancano(R, p.id).length).length;
  return !n
    ? ''
    : n === here().length
      ? 'A tutti manca un numero!'
      : n > 1
        ? `A ${n} di voi manca un numero`
        : 'A uno di voi manca un numero';
};
const tomNomi = () => (S.tomB ? [...TOMBOLA, 'Tombolino'] : TOMBOLA);
const tomVoce = n => {
  if (!S.voce || !S.sound || !self.speechSynthesis) return;
  try {
    speechSynthesis.cancel();
    const v = new SpeechSynthesisUtterance(`${n}. ${SMORFIA[n]}`);
    v.lang = 'it-IT';
    v.rate = 0.95;
    speechSynthesis.speak(v);
  } catch {}
};
const tomOgni = R => (S.tomT && R.s === 'gioco' ? clock(S.tomT) : basta(R));
// chi ha già vinto il premio in palio, guardando le cartelle sui telefoni
const tomControlla = R => {
  R.auto = R.q
    ? conTel(here())
        .filter(p => haVinto(R, p.id))
        .map(p => p.id)
    : [];
  R.sel = [...R.auto];
  // finiti i numeri si chiede comunque chi ha vinto, premio per premio
  R.s = R.sel.length || !R.sacco.length ? 'vinto' : 'gioco';
  if (R.s === 'vinto') basta(R);
  if (R.sel.length) jingle();
};
const tomEstrai = R => {
  if (!R.sacco.length) return;
  const n = R.sacco.pop();
  R.u.push(n);
  beep(620, 0.12);
  tomVoce(n);
  tomControlla(R);
  if (R.s === 'gioco') tomOgni(R);
};
const tomPremio = (R, i) => (premi('tombola').on ? premiDividi('tombola').v[i] || 0 : 0);
const tomTabellone = R => {
  const u = new Set(R.u),
    ora = R.u.at(-1);
  return `<div class="tabellone" role="img" aria-label="Numeri usciti: ${R.u.length} su 90">${Array.from({ length: 90 }, (_, i) => `<span class="${i + 1 === ora ? 'ora' : u.has(i + 1) ? 'si' : ''}">${i + 1}</span>`).join('')}</div>`;
};
const tomScala = R =>
  `<div class="tappe">${tomNomi()
    .map((t, i) => {
      const w = R.w[i];
      return `<div class="${i === R.liv && R.s !== 'fine' ? 'ora' : w ? 'si' : ''}"><b>${t}${tomPremio(R, i) ? `<span>${euro(tomPremio(R, i))}</span>` : ''}</b><small>${w ? NN(w) : i === R.liv ? 'Si gioca per questo' : '&nbsp;'}</small></div>`;
    })
    .join('')}</div>`;

G.tombola = {
  n: 'Tombola',
  min: 2,
  prep: 1,
  sub: 'Telefoni o cartelle vere',
  cerca: 'numeri cartelle ambo terno cinquina premi soldi natale',
  ic: 'ticket',
  c: '#d6373d',
  tv: 'La TV estrae i numeri. Sul telefono le cartelle si segnano da sole.',
  how: [
    'Ognuno ha le sue cartelle sul telefono: i numeri usciti si segnano da soli. Con le cartelle di carta li segnate voi.',
    'Si vince in ordine: ambo, terno, quaterna e cinquina sulla stessa riga, poi tombola con tutta la cartella.',
    'I telefoni si accorgono da soli di chi vince. Con la carta, chi vince lo dice a voce e lo segnate sulla TV.',
    'Se vincono in più persone con lo stesso numero, il premio si divide.',
  ],
  init: R => {
    R.s = 'set';
    R.q = anyTel() ? 1 : 0;
    R.c = {};
    R.u = [];
    R.w = {};
    R.liv = 0;
    R.sacco = mix(Array.from({ length: 90 }, (_, i) => i + 1));
  },
  view: R => {
    if (R.s === 'set')
      return `<div class="due pari"><div class="blocco"><h3>Cartelle su ogni telefono</h3>${seg(
        'tomQ',
        [
          [1, 'Una'],
          [2, 'Due'],
          [3, 'Tre'],
          [0, 'Solo di carta'],
        ],
        R.q,
      )}<p class="mu">${
        R.q
          ? anyTel()
            ? 'Chi non ha il telefono può giocare con le cartelle di carta.'
            : 'Nessuno ha ancora collegato il telefono: usate la carta, oppure inquadrate il codice in «Persone».'
          : 'La TV fa solo da tabellone.'
      }</p><h3>Premi</h3>${seg(
        'tomP',
        [
          [0, 'Senza soldi'],
          [1, 'Con i soldi'],
        ],
        premi('tombola').on ? 1 : 0,
      )}${
        R.altre
          ? `<h3>Chi vince un premio</h3>${seg(
              'tomR',
              [
                [0, 'Può vincere anche il prossimo'],
                [1, 'Non con la stessa riga'],
              ],
              S.tomR,
            )}<label class="row">Tombolino, a chi fa tombola per secondo <button class="sw" role="switch" aria-checked="${!!S.tomB}" data-a="tomB" data-v="" aria-label="Tombolino"></button></label><h3>Estrazione</h3>${tomTempi()}<label class="row">Voce che legge i numeri <button class="sw" role="switch" aria-checked="${!!S.voce}" data-a="tomV" data-v="" aria-label="Voce che legge i numeri"></button></label>`
          : `<div class="row">${apriScelte('Altre scelte')}</div>`
      }</div>${premi('tombola').on ? `<div class="blocco">${premiView('tombola')}</div>` : ''}</div>${btn('tomVia', 'Avvia partita', 'pri')}`;
    if (R.s === 'fine')
      return `${big('Tombola!')}${R.w[4]?.length ? `<div class="row many">${R.w[4].map(i => tag(i)).join('')}</div>` : mid('Numeri finiti', 'mu')}<div class="lista daleggere">${tomNomi()
        .map(
          (t, i) =>
            `<div><b style="min-width:6rem">${t}</b><span class="g">${R.w[i]?.length ? NN(R.w[i]) : 'Nessuno'}</span>${tomPremio(R, i) && R.w[i]?.length ? `<b>${euro(cent(tomPremio(R, i) / R.w[i].length))}${R.w[i].length > 1 ? ' a testa' : ''}</b>` : ''}</div>`,
        )
        .join('')}</div>${again('Altra partita')}`;
    const ora = R.u.at(-1);
    if (R.s === 'vinto') {
      // con le cartelle sui telefoni il sito sa già chi ha vinto: si chiede solo di chi il telefono non ce l'ha
      const L = R.auto.length ? here().filter(p => !tel(p.id)) : here(),
        n = R.sel.length;
      return `<div class="tombola"><div class="lato"><div class="numero">${ora ?? '–'}</div></div><div class="centro">${n && n < 5 ? `<div class="facce vince">${R.sel.map(av).join('')}</div>` : ''}${big(n ? `${tomNomi()[R.liv]}!` : `Chi ha fatto ${tomNomi()[R.liv].toLowerCase()}?`)}${
        n
          ? mid(
              `<b>${NN(R.sel)}</b>${tomPremio(R, R.liv) ? `: ${euro(cent(tomPremio(R, R.liv) / n))}${n > 1 ? ' a testa' : ''}` : ''}`,
            )
          : ''
      }${L.length ? mid(R.auto.length ? 'Qualcun altro con la cartella di carta? Toccate il nome.' : 'Controllate la cartella, poi toccate il nome.', 'mu') + pick(L) : ''}${row(n ? btn('tomOk', tomNomi()[R.liv + 1] ? `Avanti, si gioca per ${['', 'il terno', 'la quaterna', 'la cinquina', 'la tombola', 'il tombolino'][R.liv + 1]}` : 'Fine della partita', 'pri') : '', R.auto.length ? '' : R.sacco.length ? btn('tomNo', 'Nessuno, si continua') : btn('tomFine', 'Nessuno, fine'))}</div></div>${tomScala(R)}`;
    }
    return `<div class="tombola"><div class="lato"><div class="numero" aria-live="polite">${ora ?? '–'}</div><p class="mid">${ora ? SMORFIA[ora] : 'Pronti con le cartelle?'}</p><p class="mu">${R.u.length > 1 ? 'Prima: ' + R.u.slice(-5, -1).reverse().join(', ') : '&nbsp;'}</p>${R.q && R.liv > 1 ? `<p class="quasi">${tomQuasi(R) || '&nbsp;'}</p>` : ''}${btn('tomE', ora ? 'Altro numero' : 'Estrai il primo numero', 'pri')}${tomTempi()}</div>${tomTabellone(R)}</div>${tomScala(R)}${!R.q || here().some(p => !tel(p.id)) ? btn('tomC', `${tomNomi()[R.liv]} con la cartella di carta`, 'sm') : ''}`;
  },
  tel: (R, id) => {
    if (!R.q || R.s === 'set')
      return { v: 'attesa', t: 'Tombola', s: R.q ? 'Tra poco le cartelle appaiono qui.' : 'Si gioca con le cartelle di carta.' };
    return {
      v: 'cartelle',
      k: 'tom' + R.id,
      c: cartelle(R, id),
      u: R.u,
      t: R.s === 'fine' ? 'Partita finita' : `Si gioca per: ${tomNomi()[R.liv].toLowerCase()}`,
      w: tomNomi().filter((_, i) => R.w[i]?.includes(id)),
      ora: R.s === 'vinto' && R.sel.includes(id) ? tomNomi()[R.liv] : '',
      m: tomTiManca(tomMancano(R, id)),
    };
  },
  tavola: R => {
    if (R.s === 'vinto')
      return R.sel.length
        ? [
            ['h', `${tomNomi()[R.liv]} per ${names(R.sel)}`],
            ...(tomPremio(R, R.liv)
              ? [['p', euro(cent(tomPremio(R, R.liv) / R.sel.length)) + (R.sel.length > 1 ? ' a testa' : '')]]
              : []),
          ]
        : [['h', `Chi ha fatto ${tomNomi()[R.liv].toLowerCase()}?`]];
    if (R.s !== 'gioco') return null;
    const n = R.u.at(-1);
    return n
      ? [['p', SMORFIA[n]], ...(R.u.length > 1 ? [['m', `Prima: ${R.u.slice(-5, -1).reverse().join(', ')}`]] : [])]
      : [['p', 'Pronti con le cartelle?']];
  },
  uscito: () => {},
  end: R => tomEstrai(R),
};
const tomTempi = () =>
  seg(
    'tomT',
    [
      [0, 'A mano'],
      [6, 'Ogni 6 s'],
      [10, 'Ogni 10 s'],
    ],
    S.tomT || 0,
  );

/* azioni dei pulsanti */
Object.assign(ACT, {
  tomQ: v => {
    S.R.q = +v;
  },
  tomT: v => {
    S.tomT = +v;
    if (S.R.u.length || !S.tomT) tomOgni(S.R);
  },
  tomR: v => {
    S.tomR = +v;
  },
  tomB: () => (S.tomB = S.tomB ? 0 : 1),
  tomV: () => (S.voce = !S.voce),
  tomP: v => (premi('tombola').on = !!+v),
  tomVia: () => (S.R.s = 'gioco'),
  tomE: () => tomEstrai(S.R),
  tomC: () => {
    const R = S.R;
    basta(R);
    R.sel = [];
    R.auto = [];
    R.s = 'vinto';
  },
  tomNo: () => {
    const R = S.R;
    R.sel = [];
    R.s = 'gioco';
    tomOgni(R);
  },
  tomOk: () => {
    const R = S.R;
    R.w[R.liv] = [...R.sel];
    give(R.sel, R.liv === 4 ? 3 : 1);
    if (R.q) {
      const u = new Set(R.u);
      for (const id of R.sel.filter(tel))
        ((R.gia ||= {})[id] ||= []).push(...cartelle(R, id).flatMap((g, k) => tomBuone(R, id, g, k, u)));
    }
    R.sel = [];
    if (!tomNomi()[R.liv + 1]) {
      R.s = 'fine';
      return vittoria();
    }
    R.liv++;
    R.auto = [];
    R.s = 'gioco';
    if (!R.sacco.length) tomControlla(R);
    tomOgni(R);
  },
  tomFine: () => (S.R.s = 'fine'),
});
