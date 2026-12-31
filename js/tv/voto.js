// Voti segreti, dal telefono o a voce sulla TV.
// «senza»: ha il telefono scollegato e si è deciso di andare avanti sulla TV; finisce da solo quando il telefono torna
const tel = id => !!P(id)?.tel && !P(id).senza,
  conTel = L => L.filter(p => tel(p.id)),
  anyTel = () => conTel(here()).length > 0;
// barre: i voti che crescono sulla TV, js/tv/barre.js
// b: ultimo chi, senza telefono, risponde dopo tutti gli altri, t titolo, s sottotitolo, who chi vota, o opzioni [[valore, scritta]], nomi, noself, tanti: quanti nomi dà ognuno (il voto è un elenco; finché non è pieno sta in b.par), mio { chi: l'opzione che non può votare }, type scegli|testo|numero|meme (testo sopra o dentro la foto: js/comune/scritte.js)
const apriVoto = (R, b) => {
  R.b = { type: 'scegli', v: {}, k: 'b' + ++S.bn, ...b, who: b.who.map(p => p.id || p) };
  R.man = null;
  provaVota(R, R.b);
};
const gente = L => L.map(p => [p.id, p.name]);
const opzioni = (b, id) => b.o?.filter(([v]) => !(b.noself && v === id) && b.mio?.[id] !== v);
const chiVota = b => b.who.filter(i => P(i) && !P(i).off);
const chiudiVoto = () => {
  const R = S.R,
    b = R?.b;
  if (!b) return;
  if (b.corre) basta(R);
  // chi è stato eliminato non conta più; chi è solo scollegato o in pausa sì
  Object.keys(b.v).forEach(i => P(i) || delete b.v[i]);
  R.b = null;
  R.man = null;
  G[R.g].chiuso(R, b);
};
const votato = (id, v) => {
  // vale per i telefoni e per chi vota a voce
  const b = S.R?.b;
  if (!b || !b.who.includes(id)) return false;
  if (b.tanti) {
    if (!Array.isArray(v)) return false;
    // un nome in più prende il posto del primo toccato; finché ne manca uno non è un voto
    v = [...new Set(v)].filter(x => opzioni(b, id).some(o => o[0] === x)).slice(-b.tanti);
    (b.par ||= {})[id] = v;
    if (v.length < b.tanti) {
      delete b.v[id];
      return true;
    }
  } else if (b.type === 'scegli' && !opzioni(b, id).some(o => o[0] === v)) return false;
  if (b.type === 'testo') {
    v = String(v).trim().slice(0, 90);
    if (!v) return false;
  }
  if (b.type === 'meme' && !(v = Scritte.pulisci(v))) return false;
  if (b.type === 'numero' && !Number.isFinite((v = +v))) return false;
  // una risposta con la forma che vuole il gioco (la schedina, la slot): vale(R, risposta, chi) la controlla e la restituisce
  if (G[S.R.g].vale && (v = G[S.R.g].vale(S.R, v, id)) === undefined) return false;
  const gia = id in b.v,
    w = chiVota(b);
  b.v[id] = v;
  const n = w.filter(i => i in b.v).length;
  if (!gia && n < w.length) beep(420 + (n / w.length) * 480, 0.09, 'sine', 0.2); // si sente che arrivano i voti
  // ha votato più della metà: agli altri restano 20 secondi, 45 se c'è da scrivere. Chi vota a voce si aspetta sempre
  const R = S.R;
  if (!OCCHIO && n > w.length / 2 && n < w.length && !R.end && R.rest == null && w.every(i => i in b.v || tel(i))) {
    b.corre = 1;
    clock(b.type === 'scegli' || b.type === 'numero' ? 20 : 45);
  }
  if (n === w.length) {
    if (b.corre) basta(R);
    rullo(0.8);
    traPoco(R, 800, () => R.b === b && chiVota(b).every(i => i in b.v), chiudiVoto);
  }
  return true;
};
// se chi non ha votato va via, il voto si chiude da solo
const finito = () => {
  const b = S.R?.b;
  if (b && S.view === 'game' && !side && chiVota(b).length && chiVota(b).every(i => i in b.v)) chiudiVoto();
};
// un campo per ogni scritta della foto
const moduloMeme = (x, i) =>
  `<form id="manF" class="add piu">${x.b
    .map(
      (q, k) =>
        `<input type="text" id="manI${k || ''}" maxlength="${Scritte.lettere(q, x.w / x.h)}" autocomplete="off" class="pallini" placeholder="Scritta ${k + 1}" aria-label="Scritta ${k + 1} di ${N(i)}">`,
    )
    .join('')}<button class="btn pri">Segna</button></form>`;
const votoView = R => {
  const b = R.b,
    w = chiVota(b),
    manca = w.filter(i => !(i in b.v)),
    n = w.length - manca.length,
    m = R.man,
    aspetta = !tel(b.ultimo) && manca.length > 1 && b.ultimo; // sceglie qui davanti a tutti: per non svelarla, dopo gli altri
  // dove lo schermo è già pieno di risposte, in tanti restano le facce senza nomi
  const st = b.st || 0, // quanto stringere perché tutto stia in una schermata: lo misura entraTutto (js/tv/disegno.js)
    folla = w.length > 11 || st > 2,
    nome = i => (folla && largaParola(N(i)) > 10 ? `<span class="lungo">${N(i)}</span>` : N(i)),
    file = (st > 3 || (b.barre === 3 && w.length > 13)) && w.every(tel);
  return `${b.corre ? time('breve') : ''}<div class="vota ${file ? 'folla file' : folla ? 'folla' : st ? 'stretta' : ''}">${w.map(i => (tel(i) || i === aspetta ? `<div class="${i in b.v ? 'si' : ''}">${av(i)}${file ? '' : nome(i)}</div>` : `<button class="voce ${i in b.v ? 'si' : ''}" data-a="man" data-v="${i}" aria-pressed="${m === i}" aria-label="${N(i)}, senza telefono: segna il voto">${av(i)}${nome(i)}</button>`)).join('')}</div>${m ? '' : barreView(b, folla || st > 1)}
  ${
    m
      ? `<div class="card">${mid(`${N(m)} ${b.tanti ? `vota: ${b.tanti} nomi` : b.type === 'scegli' ? 'vota' : 'scrive qui: in TV si vedono solo pallini'}`)}${
          b.type === 'scegli'
            ? `<div class="row many ${b.nomi ? '' : 'frasi'}">${(b.nomi ? opzioni(b, m) : b.o)
                .map(
                  ([v, t]) =>
                    `<button class="chip ${b.nomi ? '' : 'nudo'}" ${b.par?.[m]?.includes(v) ? '' : 'style="background:var(--fill)"'} data-a="manV" data-v="${esc(v)}" ${b.tanti ? `aria-pressed="${!!b.par?.[m]?.includes(v)}"` : ''}>${b.nomi ? av(v) : ''}${esc(t)}</button>`,
                )
                .join('')}</div>`
            : b.type === 'meme' && fotoDi(R.foto).b
              ? moduloMeme(fotoDi(R.foto), m)
              : `<form id="manF" class="add"><input type="${b.type === 'numero' ? 'number' : 'text'}" step="any" id="manI" class="pallini" maxlength="90" autocomplete="off" aria-label="Risposta di ${N(m)}"><button class="btn pri">Segna</button></form>`
        }</div>`
      : w.some(i => !tel(i) && i !== aspetta) && !(folla && n) // in tanti, a voto avviato, il posto serve ai volti
        ? '<p class="rule">Chi è senza telefono: tocca il suo nome e segna qui la risposta.</p>'
        : ''
  }
  ${!m && !n && !b.corre && w.some(tel) && !(st > 3 && !w.every(tel)) ? mid({ testo: 'Scrivete dal telefono', meme: 'Scrivete la battuta dal telefono', numero: 'Scrivete il numero dal telefono' }[b.type] || 'Rispondete dal telefono', 'mu') : ''}
  ${!m && n && manca.length && manca.length < 4 ? mid(`${manca.length > 1 ? 'Mancano' : 'Manca'} solo <b>${NN(manca)}</b>`) : ''}
  ${!m && aspetta ? mid(`<b>${N(aspetta)}</b> risponde per ultimo, così nessuno copia`, 'mu') : ''}
  ${m ? '' : btn('chiudiV', `${b.type === 'testo' || b.type === 'meme' ? 'Andiamo avanti' : 'Chiudi il voto'}: ${n} di ${w.length}`, n === w.length ? 'pri' : '')}`;
};
const conta = b => {
  const c = {};
  Object.values(b.v)
    .flat()
    .forEach(v => (c[v] = (c[v] || 0) + 1));
  return c;
};
const primi = c => {
  const m = Math.max(0, ...Object.values(c));
  return m ? Object.keys(c).filter(k => c[k] === m) : [];
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  man: v => {
    const R = S.R,
      b = R.b;
    if (v === b.ultimo && !tel(v) && chiVota(b).some(i => i !== v && !(i in b.v))) return;
    R.man = R.man === v ? null : v;
  },
  manV: v => {
    const R = S.R,
      o = opzioni(R.b, R.man).find(x => String(x[0]) === v);
    // si vedono tutte: se mancasse la sua, si capirebbe qual è
    if (!o) return say('Questa non si può votare: scegline un’altra');
    if (R.b.tanti) {
      const L = [...(R.b.par?.[R.man] || [])];
      toggle(L, o[0]);
      votato(R.man, L);
      if (R.man in R.b.v) R.man = null;
      return;
    }
    votato(R.man, o[0]);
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
    ripensabile(R);
    meta1(R, Object.fromEntries(here().map(p => [p.id, R.sel.includes(p.id) ? 'a' : 'b'])), R.g === 'lati' ? 3 : 0);
  },
  uno: v => {
    ripensabile(S.R);
    give([v], 1);
    S.R.s = 3;
  },
});
