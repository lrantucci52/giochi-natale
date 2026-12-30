// AVANTI=1 in gioca.js: in ogni schermata il tasto per andare avanti è in vista ed è il più evidente, sulla TV e sul telefono di chi comanda.
// Sulla TV conta solo se la partita aspetta un tocco: con il tempo che corre o un voto aperto va avanti da sola.
exports.TV = () => {
  const R = S.R,
    B = [...document.querySelectorAll('#app [data-a]')].filter(e => e.offsetParent && !e.disabled),
    q = e => e.getBoundingClientRect(),
    pri = B.filter(e => e.matches('.btn.pri')),
    vede = e => q(e).top >= -1 && q(e).bottom <= innerHeight + 1 && q(e).left >= -1 && q(e).right <= innerWidth + 1,
    no = [],
    scritta = e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 30),
    ferma = S.view === 'game' && R && !R.end && !R.b && !shotOn && !hold.on;
  if (ferma && B.length && !pri.length) no.push(`nessun tasto principale: ${B.slice(0, 5).map(scritta).join(' / ')}`);
  for (const e of pri) if (!vede(e)) no.push(`fuori dallo schermo: ${scritta(e)}`);
  if (pri.length > 1) no.push(`${pri.length} tasti principali: ${pri.map(scritta).join(' / ')}`);
  const dietro = [...document.querySelectorAll('#app .altro [data-a], #app details [data-a]')]
    .filter(e => /^(avanti|prossim|continua|chi ha vinto)/i.test(scritta(e)))
    .map(scritta);
  if (dietro.length) no.push('nascosto dietro ⋯: ' + dietro.join(' / '));
  return no;
};
// che cosa vede chi comanda: la sua schermata, i tasti della TV e se per andare avanti deve prima aprire «Comandi»
exports.TEL = () => {
  const s = schermo;
  if (!s?.cm) return null;
  const p = s.cm.v.flatMap(g => g.L).filter(x => x[0] === 'p' && x[1] !== 'chiudiV'), // un voto si chiude da solo
    b = [...document.querySelectorAll('#m button, #m a.btn')].filter(e => e.offsetParent),
    qui = p.filter(x => b.some(e => e.textContent.trim() === x[3])),
    y = e => e.getBoundingClientRect(),
    t = b.find(e => p.some(x => e.textContent.trim() === x[3]));
  return {
    v: s.v,
    lib: s.lib,
    my: s.my === undefined ? '-' : s.my === null ? 'null' : 'sì',
    b: (s.b || []).map(x => x[2] + (x[3] ? '*' : '')),
    p: p.map(x => x[3]),
    qui: qui.length,
    doppio: p.some(x => b.filter(e => e.textContent.trim() === x[3]).length > 1) || undefined,
    sotto: t ? Math.round(y(t).bottom - innerHeight) : null,
    prima: b.slice(0, 6).map(e => e.textContent.trim().slice(0, 24)),
  };
};
