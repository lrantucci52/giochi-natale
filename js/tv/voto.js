// Voti segreti, dal telefono o a voce sulla TV.
const tel = id => !!P(id)?.tel,
  conTel = L => L.filter(p => p.tel),
  anyTel = () => here().some(p => p.tel);
// b: t titolo, s sottotitolo, who chi vota, o opzioni [[valore, scritta]], nomi, noself, type scegli|testo|numero
const apriVoto = (R, b) => {
  R.b = { type: 'scegli', v: {}, k: 'b' + ++S.bn, ...b, who: b.who.map(p => p.id || p) };
  R.man = null;
};
const gente = L => L.map(p => [p.id, p.name]);
const opzioni = (b, id) => b.o?.filter(([v]) => !(b.noself && v === id));
const chiVota = b => b.who.filter(i => P(i) && !P(i).off);
const chiudiVoto = () => {
  const R = S.R,
    b = R?.b;
  if (!b) return;
  R.b = null;
  R.man = null;
  G[R.g].chiuso(R, b);
};
const votato = (id, v) => {
  // vale per i telefoni e per chi vota a voce
  const b = S.R?.b;
  if (!b || !b.who.includes(id)) return false;
  if (b.type === 'scegli' && !opzioni(b, id).some(o => o[0] === v)) return false;
  if (b.type === 'testo') {
    v = String(v).trim().slice(0, 90);
    if (!v) return false;
  }
  if (b.type === 'numero' && !Number.isFinite((v = +v))) return false;
  b.v[id] = v;
  if (chiVota(b).every(i => i in b.v))
    setTimeout(() => {
      if (S.R?.b === b && S.view === 'game' && !side) {
        chiudiVoto();
        render({});
      }
    }, 800);
  return true;
};
// se chi non ha votato va via, il voto si chiude da solo
const finito = () => {
  const b = S.R?.b;
  if (b && S.view === 'game' && !side && chiVota(b).length && chiVota(b).every(i => i in b.v)) chiudiVoto();
};
const votoView = R => {
  const b = R.b,
    w = chiVota(b),
    n = w.filter(i => i in b.v).length,
    m = R.man;
  return `<div class="vota">${w.map(i => (tel(i) ? `<div class="${i in b.v ? 'si' : ''}">${av(i)}${N(i)}</div>` : `<button class="voce ${i in b.v ? 'si' : ''}" data-a="man" data-v="${i}" aria-pressed="${m === i}" aria-label="${N(i)}, senza telefono: segna il voto">${av(i)}${N(i)}</button>`)).join('')}</div>
  ${
    m
      ? `<div class="card">${mid(`${N(m)} ${b.type === 'scegli' ? 'vota' : 'scrive qui, gli altri si girano'}`)}${
          b.type === 'scegli'
            ? `<div class="row many">${opzioni(b, m)
                .map(
                  ([v, t]) =>
                    `<button class="chip ${b.nomi ? '' : 'nudo'}" style="background:var(--fill)" data-a="manV" data-v="${esc(v)}">${b.nomi ? av(v) : ''}${esc(t)}</button>`,
                )
                .join('')}</div>`
            : `<form id="manF" class="add"><input type="${b.type === 'numero' ? 'number' : 'text'}" step="any" id="manI" maxlength="90" autocomplete="off" aria-label="Risposta di ${N(m)}"><button class="btn pri">Segna</button></form>`
        }</div>`
      : w.some(i => !tel(i))
        ? '<p class="rule">Chi è senza telefono: tocca il suo nome e segna qui la risposta.</p>'
        : ''
  }
  ${m ? '' : btn('chiudiV', `Chiudi il voto: ${n} di ${w.length}`, n === w.length ? 'pri' : '')}`;
};
const conta = b => {
  const c = {};
  Object.values(b.v).forEach(v => (c[v] = (c[v] || 0) + 1));
  return c;
};
const primi = c => {
  const m = Math.max(0, ...Object.values(c));
  return m ? Object.keys(c).filter(k => c[k] === m) : [];
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  man: v => (S.R.man = S.R.man === v ? null : v),
  manV: v => {
    const R = S.R,
      o = opzioni(R.b, R.man).find(x => String(x[0]) === v);
    if (o) votato(R.man, o[0]);
    R.man = null;
  },
  chiudiV: () => chiudiVoto(),
  voti: () => {
    const R = S.R;
    R.sel = [];
    if (anyTel()) {
      R.s = 2;
      G[R.g].apri(R);
    } else if (R.g === 'lati') {
      R.s = 1;
      clock(3);
    } else R.s = 2;
  },
  dueM: () => {
    const R = S.R;
    meta1(R, Object.fromEntries(here().map(p => [p.id, R.sel.includes(p.id) ? 'a' : 'b'])), R.g === 'lati' ? 3 : 0);
  },
  uno: v => {
    give([v], 1);
    S.R.s = 3;
  },
});
