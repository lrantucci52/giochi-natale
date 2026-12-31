/* CORREGGERE LA PARTITA: un pannello nascosto, solo sullo schermo principale. Si apre tenendo premuto il nome del gioco in alto, così
   non parte per sbaglio. Sui telefoni non c'è, nemmeno su quello dell'admin, e non mostra mai parole o carte segrete.
   Un gioco dice che cosa si può correggere:
     G[g].corr = R => [{ k: che cosa, id: di chi, v: quanto vale adesso, passo, min, max, nome, sotto,
       tasto: [valore, 'testo'] in vista, altro: [[k, id, valore, 'testo']] dietro «⋯» }]
     G[g].corrFa = (R, k, id, v) => mette il valore e restituisce quello di prima, oppure niente se adesso non si può.
     G[g].corrNota = che cosa vuol dire il numero, in una frase
   Annullare è rimettere il valore di prima con la stessa corrFa. I giochi con i punti in R.pt non devono scrivere niente.
   R.corr le correzioni fatte, dalla più vecchia: [k, id, valore di prima, 'testo']. */
// in questi giochi chi non ha ancora preso punti non è in R.pt: vale zero, e il primo punto gli si può dare anche da qui
const CORR_ZERI = ['trivia', 'disegna', 'carte', 'meme', 'fake', 'lingua'];
const corrVale = (R, id) => R.pt?.[id] ?? (CORR_ZERI.includes(R.g) && here().some(p => p.id === id) ? 0 : undefined);
const corrPunti = R => {
  const L = R.sq?.length ? R.sq : [...new Set([...Object.keys(R.pt), ...here().map(p => p.id)])];
  return L.filter(i => (P(i) || T(i)) && typeof corrVale(R, i) === 'number').map(id => ({
    k: 'pt',
    id,
    v: corrVale(R, id),
    cosa: 'punti',
  }));
};
const corrRighe = R => {
  const o = G[R.g];
  if (R.s === 'prima' || R.s === 'fine') return [];
  return o.corr ? o.corr(R) : R.pt && !Array.isArray(R.pt) && !o.corrNo ? corrPunti(R) : [];
};
const corrMetti = (R, k, id, v) => {
  if (k !== 'pt') return G[R.g].corrFa?.(R, k, id, v);
  const prima = corrVale(R, id);
  if (typeof prima !== 'number' || !Number.isFinite(+v)) return;
  R.pt[id] = Math.round(+v);
  return prima;
};
const corrFa = (k, id, v) => {
  const R = S.R,
    prima = corrMetti(R, k, id, v);
  if (prima == null) return say('Adesso non si può: aspettate un momento');
  if (String(prima) === String(v)) return;
  // tanti tocchi sullo stesso tasto sono una correzione sola
  const u = (R.corr ||= []).at(-1);
  if (u?.[0] !== k || u[1] !== id) R.corr.push([k, id, prima]);
  R.corr = R.corr.slice(-20);
};
let corrA = ''; // la riga aperta con «⋯»
const corrRiga = x => {
  const chiave = `${x.k}|${x.id}`,
    su = corrA === chiave,
    nome = x.nome || name(x.id),
    passo = x.passo || 1,
    tasto = (n, i, t) =>
      `<button class="tondo" data-a="corr" data-v="${chiave}|${n}" data-tel="${i === 'minus' ? '−' : '+'}" ${n < (x.min ?? -99999) || n > (x.max ?? 99999) ? 'disabled' : ''} aria-label="${t}: ${esc(nome)}">${ico(i)}</button>`;
  return `<div>${P(x.id) ? av(x.id) : ''}<span class="g">${esc(nome)}${x.sotto ? `<small>${esc(x.sotto)}</small>` : ''}</span>${
    x.v == null
      ? btn('corr', esc(x.tasto[1]), 'sm', `${chiave}|${x.tasto[0]}`)
      : `<b class="quanti" hidden>${x.v}</b><span class="corrn">${tasto(+x.v - passo, 'minus', 'Meno')}<input type="number" step="${passo}" data-corr="${chiave}" value="${x.v}" aria-label="${esc(x.cosa || 'valore')}: ${esc(nome)}">${tasto(+x.v + passo, 'plus', 'Più')}</span>`
  }${
    x.altro?.length
      ? `<button class="tondo" data-a="corrA" data-v="${chiave}" aria-expanded="${su}" aria-label="${su ? 'Chiudi' : `Altro su ${esc(nome)}`}">${ico(su ? 'x' : 'ellipsis')}</button>`
      : ''
  }${su && x.altro?.length ? `<div class="sottoz row l">${x.altro.map(([k, id, v, t]) => btn('corr', esc(t), 'sm', `${k}|${id}|${v}`)).join('')}</div>` : ''}</div>`;
};
const corrVuoto = () =>
  G[S.R?.g]?.corr || S.R?.pt
    ? 'In questo momento non c’è niente da correggere.'
    : 'I punti di questo gioco si correggono in Classifica.';
const corrView = () => {
  const L = S.view === 'game' && S.R ? corrRighe(S.R) : [];
  return `<div class="head"><h2>Correggi la partita</h2><button class="tondo" data-a="side" data-v="" aria-label="Torna al gioco">${ico('x')}</button></div>
  <p class="mu">Solo da questo schermo, dai telefoni non si può.${L.length ? ' ' + (G[S.R.g].corrNota || 'Il numero sono i punti di questa partita.') : ''}</p>
  ${L.length ? `<div class="lista corr" style="margin-top:0.9rem">${L.map(corrRiga).join('')}</div>` : `<p class="mid" style="margin-top:1.4rem">${corrVuoto()}</p>`}
  <div class="row l" style="margin-top:1.2rem">${btn('side', 'Fatto', 'pri')}${S.R?.corr?.length ? btn('corrU', 'Annulla l’ultima correzione') : ''}</div>`;
};
// tenere premuto il nome del gioco: la barra sotto si riempie, e se si lascia prima non succede niente
const CORR_TIENE = 1200;
let corrT = 0;
const corrLascia = () => {
  clearTimeout(corrT);
  corrT = 0;
  $('#top').classList.remove('tieni');
};
$('#top').addEventListener('pointerdown', e => {
  if (!e.target.closest('h1,.icona') || S.view !== 'game' || S.R.s === 'prima' || side || shotOn || e.button) return;
  corrLascia();
  $('#top').classList.add('tieni');
  corrT = setTimeout(() => {
    corrLascia();
    if (S.view !== 'game' || S.R.s === 'prima' || side || shotOn) return;
    corrA = '';
    ACT.side('corr');
    render({});
  }, CORR_TIENE);
});
for (const x of ['pointerup', 'pointercancel', 'blur']) addEventListener(x, corrLascia);
// su tablet e telefono tenere premuto non deve aprire il menu del browser
$('#top').addEventListener('contextmenu', e => corrT && e.preventDefault());
document.addEventListener('change', e => {
  const k = e.target.dataset.corr;
  if (!k || side !== 'corr' || !S.R) return;
  const n = Math.round(+e.target.value),
    x = corrRighe(S.R).find(x => `${x.k}|${x.id}` === k);
  if (x && e.target.value.trim() && Number.isFinite(n)) corrFa(x.k, x.id, Math.max(x.min ?? -99999, Math.min(x.max ?? 99999, n)));
  e.target.scritto = e.target.value;
  app.fatto = '';
  render({});
});

/* azioni dei pulsanti */
Object.assign(ACT, {
  // senza TV: dalle impostazioni, sul telefono dell'admin
  corrS: () => {
    corrA = '';
    side = 'corr';
  },
  corr: v => {
    const [k, id, n] = v.split('|');
    if (side !== 'corr' || !S.R) return 2;
    corrFa(k, id, n);
  },
  corrA: v => {
    corrA = corrA === v ? '' : v;
  },
  corrU: () => {
    const R = S.R,
      u = R?.corr?.pop();
    if (!u) return 2;
    if (corrMetti(R, ...u) == null) say('Non si può più annullare: la partita è andata avanti');
    else say('Correzione annullata');
  },
});
