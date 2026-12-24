// Premi: un solo strumento per tutti i giochi. Quanti premi, quanto si raccoglie (a persona o in tutto), e chi prende quanto.
// S.premi.gioco vale per qualsiasi gioco, S.premi.tombola ha i cinque premi della tombola. È solo un conto, nessun pagamento.
const TOMBOLA = ['Ambo', 'Terno', 'Quaterna', 'Cinquina', 'Tombola'];
const premi = k =>
  ((S.premi ||= {})[k] ||= {
    on: k === 'gioco',
    modo: 'p',
    quota: k === 'tombola' ? 1 : 5,
    pers: null,
    tot: 20,
    n: 3,
    mano: {},
    nomi: {},
  });
const euro = n => `${n.toLocaleString('it-IT', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })} €`;
const cent = n => Math.round(n * 100) / 100,
  numero = (v, max = 100000) => cent(Math.min(max, Math.max(0, parseFloat(String(v).replace(',', '.')) || 0)));
const premiTot = p => (p.modo === 'p' ? cent(p.quota * (p.pers ?? presenti().length)) : p.tot);
// divide il totale: i premi scritti a mano restano fermi, il resto va agli altri in proporzione e l'avanzo al più grande
const premiDividi = k => {
  const p = premi(k),
    T0 = premiTot(p),
    peso =
      k === 'tombola'
        ? [10, 15, 20, 25, 30]
        : { 1: [1], 2: [70, 30], 3: [50, 30, 20] }[p.n] || Array.from({ length: p.n }, (_, i) => p.n - i),
    n = peso.length,
    liberi = peso.map((_, i) => i).filter(i => p.mano[i] == null),
    fermi = cent(Object.keys(p.mano).reduce((a, i) => a + (+i < n ? p.mano[i] : 0), 0)),
    resto = Math.max(0, cent(T0 - fermi)),
    somma = liberi.reduce((a, i) => a + peso[i], 0),
    passo = resto >= 10 * n ? 1 : resto >= 2 * n ? 0.5 : 0.1,
    v = peso
      .map((w, i) => (p.mano[i] != null ? p.mano[i] : Math.floor(cent((resto * w) / somma / passo) + 1e-9) * passo))
      .map(cent);
  if (liberi.length) {
    const g = k === 'tombola' ? liberi.at(-1) : liberi[0];
    v[g] = cent(v[g] + resto - liberi.reduce((a, i) => a + v[i], 0));
  }
  return { tot: T0, v, avanzo: cent(T0 - v.reduce((a, x) => a + x, 0)) };
};
const premioNome = (k, i) => premi(k).nomi[i] || (k === 'tombola' ? TOMBOLA[i] : `${i + 1}° premio`);
const piuMeno = (a, v, t, giu, su) =>
  `<button class="tondo" data-a="${a}" data-v="${v}|-1" aria-label="${giu}">${ico('minus')}</button><b class="mid">${t}</b><button class="tondo" data-a="${a}" data-v="${v}|1" aria-label="${su}">${ico('plus')}</button>`;
const premiView = k => {
  const p = premi(k),
    { tot, v, avanzo } = premiDividi(k),
    campo = (c, x, l) =>
      `<input type="text" inputmode="decimal" class="cifra" id="pr${k}${c}" data-premio="${k}|${c}" value="${String(x).replace('.', ',')}" maxlength="8" autocomplete="off" aria-label="${l}">`;
  return `<div class="premi"><div class="row">${seg(
    'premiM',
    [
      [k + '|p', 'Cifra a persona'],
      [k + '|t', 'Totale'],
    ],
    `${k}|${p.modo}`,
  )}</div><div class="row">${
    p.modo === 'p'
      ? `${campo('quota', p.quota, 'Euro a persona')}<span>€ per</span>${piuMeno('premiP', k, p.pers ?? presenti().length, 'Una persona in meno', 'Una persona in più')}<span>persone</span>`
      : `${campo('tot', p.tot, 'Euro in tutto')}<span>€ raccolti</span>`
  }</div><p class="big l">${euro(tot)}</p>${
    k === 'tombola'
      ? ''
      : `<div class="row"><span class="mu">Quanti premi</span>${piuMeno('premiN', k, p.n, 'Un premio in meno', 'Un premio in più')}</div>`
  }<div class="lista ${v.length > 5 ? 'r2' : ''}">${v
    .map(
      (x, i) =>
        `<div>${k === 'tombola' ? `<b class="g">${TOMBOLA[i]}</b>` : `<input type="text" class="g nomep" id="pn${i}" data-premio="${k}|nome|${i}" value="${esc(premioNome(k, i))}" maxlength="24" autocomplete="off" aria-label="Nome del premio ${i + 1}">`}${campo('v' + i, x, `Euro per ${esc(premioNome(k, i))}`).replace(`${k}|v${i}`, `${k}|v|${i}`)}<span>€</span></div>`,
    )
    .join('')}</div>${
    avanzo
      ? `<p class="mid" role="status" style="color:var(--ac)">${avanzo > 0 ? `Restano da dare ${euro(avanzo)}` : `I premi superano il totale di ${euro(-avanzo)}`}</p>`
      : ''
  }${Object.keys(p.mano).length ? btn('premiR', 'Ridividi da capo', 'sm', k) : '<p class="mu">Ogni premio si può riscrivere a mano: gli altri si adattano.</p>'}</div>`;
};

Object.assign(VIEW, { premi: () => `<div class="stage">${premiView('gioco')}</div>` });

/* azioni dei pulsanti */
Object.assign(ACT, {
  premiM: v => {
    const [k, m] = v.split('|');
    premi(k).modo = m;
  },
  premiP: v => {
    const [k, n] = v.split('|'),
      p = premi(k);
    p.pers = Math.min(99, Math.max(1, (p.pers ?? presenti().length) + +n));
  },
  premiN: v => {
    const [k, n] = v.split('|'),
      p = premi(k);
    p.n = Math.min(10, Math.max(1, p.n + +n));
    for (const i in p.mano) if (+i >= p.n) delete p.mano[i];
  },
  premiR: k => (premi(k).mano = {}),
});
// quello che si scrive nei campi (chiamato da comandi.js quando si lascia il campo)
const premiScrivi = (d, t) => {
  const [k, c, i] = d.split('|'),
    p = premi(k);
  if (c === 'nome') p.nomi[i] = t.trim().slice(0, 24);
  else if (c === 'v') {
    if (t.trim() === '') delete p.mano[i];
    else p.mano[i] = numero(t);
  } else p[c] = numero(t);
};
