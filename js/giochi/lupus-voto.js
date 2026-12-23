// Lupus, il voto del villaggio. Prima i sospettati: i due più votati, tre se c'è pari merito. Poi le difese e il ballottaggio.
// R.sos sospettati (nel voto lampo: i nomi in parità), R.dentro chi è già al ballottaggio, R.d quante difese sono finite,
// R.ri rivotazione, R.cv conteggio a voce: { o nomi, v voti segnati, max }.
const elettori = R => [...R.L.vivi, ...(S.lup.fantasmi ? R.ps.filter(i => !vivo(R, i) && P(i) && !P(i).off) : [])];
// si vota dal telefono se ce l'hanno tutti; altrimenti si indica con il dito e si contano i voti toccando i nomi
const lupVota = (R, who, b) => {
  R.b = R.cv = null;
  if (lupTel() || who.every(tel) || S.prova) apriVoto(R, { nomi: 1, noself: 1, ...b, who, o: b.o.map(i => [i, name(i)]) });
  else R.cv = { o: b.o, v: [], max: who.length };
};
const nomiCv = R => R.cv.o.filter(i => vivo(R, i));
const quantiV = (R, i) => R.cv.v.filter(x => x === i).length;
// c = voti di ognuno, L = nomi tra cui scegliere, ultimo = si è già rivotato: decide la sorte
const lupScegli = (R, c, L, ultimo) => {
  const v = i => c[i] || 0;
  let ord = [...L].sort((a, b) => v(b) - v(a));
  while (R.dentro.length < 2 && ord.length) {
    const g = ord.filter(i => v(i) === v(ord[0])),
      posti = 3 - R.dentro.length;
    if (g.length > posti && !ultimo) {
      R.sos = g;
      R.s = 'lampo';
      dico(R, racconta('pareggio_largo', { nomi: names(g) }));
      lupVota(R, elettori(R), { t: 'Voto lampo: chi sospetti?', s: 'Dieci secondi, solo tra chi è in parità.', o: g });
      return clock(12);
    }
    R.dentro.push(...(g.length > posti ? mix(g).slice(0, posti) : g));
    ord = ord.filter(i => !g.includes(i));
  }
  lupSospetti(R, R.dentro);
};
const lupSospetti = (R, L) => {
  R.sos = L;
  R.ri = 0;
  if (!L.length) return ACT.rogo('');
  if (L.length === 1) {
    R.s = 'unico';
    dico(R, racconta('sospettato_unico', { nome: name(L[0]) }));
    const w = R.L.vivi.filter(i => i !== L[0]);
    if (lupTel() || w.every(tel) || S.prova)
      apriVoto(R, {
        t: `${name(L[0])}: rogo o grazia?`,
        who: w,
        o: [
          ['rogo', 'Rogo'],
          ['grazia', 'Grazia'],
        ],
      });
    return;
  }
  lupDifesa(R, racconta(L.length > 2 ? 'ballottaggio_tre' : 'ballottaggio_due', { nomi: names(L) }));
};
const lupDifesa = (R, frase) => {
  basta(R);
  R.s = 'dif';
  R.d = 0;
  dico(R, frase);
};
const lupConta = (R, c) => {
  basta(R);
  R.cv = null;
  if (R.s === 'v1') {
    R.ct = c;
    R.dentro = R.L.gufo && vivo(R, R.L.gufo) ? [R.L.gufo] : [];
    lupScegli(
      R,
      c,
      R.L.vivi.filter(i => c[i] && !R.dentro.includes(i)),
    );
  } else if (R.s === 'lampo') lupScegli(R, c, R.sos, true);
  else if (R.s === 'unico') ACT.lupUn((c.rogo || 0) > (c.grazia || 0) ? 'rogo' : 'grazia');
  else {
    const t = primi(c).filter(i => R.sos.includes(i)),
      pari = t.length ? t : R.sos;
    if (pari.length === 1) return ACT.rogo(pari[0]);
    if (!R.ri) {
      R.ri = 1;
      R.sos = pari;
      return lupDifesa(R, racconta('rivoto', { nomi: names(pari) }));
    }
    R.s = 'sorte';
    R.sos = pari;
    R.scelto = pari[rnd(pari.length)];
    dico(R, racconta('sorte'));
    rullo(2.6);
    clock(2.8);
  }
};
// qualcuno è andato via mentre si votava: si toglie dai nomi e, se cambia il ballottaggio, si rivota
const lupUscito = (R, f) => {
  const resta = i => !f.includes(i);
  if (R.dentro) R.dentro = R.dentro.filter(resta);
  if (['v1', 'lampo'].includes(R.s)) {
    if (R.b) {
      R.b.o = R.b.o.filter(([i]) => resta(i));
      for (const i in R.b.v) if (!resta(R.b.v[i])) delete R.b.v[i];
    }
    if (R.cv) R.cv.v = R.cv.v.filter(resta);
    if (R.s === 'v1') return;
    R.sos = R.sos.filter(resta);
    if (!R.sos.length) {
      R.b = R.cv = null;
      basta(R);
      lupSospetti(R, R.dentro);
    }
    return;
  }
  if (!['dif', 'v2', 'unico', 'sorte'].includes(R.s) || R.sos.every(resta)) return;
  R.b = R.cv = null;
  basta(R);
  R.sos = R.sos.filter(resta);
  if (R.sos.length > 1) lupDifesa(R, '');
  else lupSospetti(R, R.sos);
};

const contaView = R =>
  `${mid('Al tre indicate tutti insieme. Per ogni dito puntato, tocca il nome.')}<div class="row conta-v">${nomiCv(R)
    .map(i => {
      const n = quantiV(R, i);
      return `<button class="chip" data-a="contaV" data-v="${i}" aria-pressed="${!!n}">${av(i)}${N(i)}<b class="voti">${n}</b></button>`;
    })
    .join(
      '',
    )}</div>${row(btn('contaF', `Conferma: ${R.cv.v.length} ${R.cv.v.length === 1 ? 'voto' : 'voti'} su ${R.cv.max}`, R.cv.v.length ? 'pri' : ''), R.cv.v.length ? btn('contaX', 'Togli l’ultimo', 'sm') : '')}`;
const lupVotoView = R => {
  const L = R.L,
    voto = () => (R.cv ? contaView(R) : R.b ? votoView(R) : ''),
    gufo = L.gufo && vivo(R, L.gufo) ? L.gufo : null,
    facce = c =>
      `<div class="cast ${R.sos.length > 2 ? 'many' : ''} ${c}">${R.sos.map((i, k) => `<div class="${c === 'difese' ? (k < R.d ? 'fatto' : k === R.d ? 'ora' : '') : ''}">${av(i)}<p class="big">${N(i)}</p>${R.ct ? `<p class="mu mid">${R.ct[i] ? `${R.ct[i]} ${R.ct[i] === 1 ? 'voto' : 'voti'}` : ''}${i === gufo ? `${R.ct[i] ? ', ' : ''}scelto dal gufo` : ''}</p>` : ''}</div>`).join('')}</div>`;
  if (R.s === 'v1')
    return `${big('Chi sospettate?', 'l')}${mid(`I due più votati vanno al ballottaggio, tre se c’è pari merito.${gufo ? ` Il gufo ha già scelto <b>${N(gufo)}</b>.` : ''}`, 'mu')}${voto()}`;
  if (R.s === 'lampo') return `${big('Voto lampo', 'l')}${storia(R)}${time()}${voto()}`;
  if (R.s === 'dif') {
    const parla = R.end || R.rest != null,
      chi = R.sos[R.d],
      poi = R.sos[R.d + 1],
      sec = R.ri ? 10 : 20;
    return `${big(R.ri ? 'Parità: ultima difesa' : 'Ballottaggio', 'l')}${storia(R)}${facce('difese')}${
      parla
        ? time() + row(btn('difVia', poi ? `Ha finito, tocca a ${N(poi)}` : 'Ha finito, si vota', 'pri'), pausa())
        : chi
          ? row(btn('difVia', `Si difende ${N(chi)}: ${sec} secondi`, 'pri'), btn('lupV2', 'Salta le difese', 'sm'))
          : btn('lupV2', 'Si vota: chi va al rogo?', 'pri')
    }`;
  }
  if (R.s === 'v2')
    return `${big(R.ri ? 'Si rivota: chi va al rogo?' : 'Chi va al rogo?', 'l')}${mid(R.L.vivi.filter(i => !R.sos.includes(i)).length > 1 ? `Votano gli altri, non ${NN(R.sos)}.` : 'Siete rimasti in pochi: votano tutti, mai per sé.', 'mu')}${voto()}`;
  if (R.s === 'unico')
    return `${big(`${N(R.sos[0])}: rogo o grazia?`, 'l')}${storia(R)}${facce('')}${R.b ? votoView(R) : `${mid('Votano gli altri per alzata di mano. In parità, grazia.')}${row(btn('lupUn', 'Rogo', 'pri', 'rogo'), btn('lupUn', 'Grazia', '', 'grazia'))}`}`;
  return `${big('Decide la sorte', 'l')}${storia(R)}${facce('sorte')}`;
};

Object.assign(ACT, {
  lupV1: () => {
    const R = S.R;
    basta(R);
    R.s = 'v1';
    R.ct = null;
    R.sos = R.dentro = [];
    dico(R, racconta('voto'));
    lupVota(R, elettori(R), { t: 'Chi sospetti?', s: 'Il voto è segreto. I più votati vanno al ballottaggio.', o: R.L.vivi });
  },
  difVia: () => {
    const R = S.R,
      parla = R.end || R.rest != null;
    basta(R);
    if (parla) R.d++;
    if (R.d < R.sos.length) clock(R.ri ? 10 : 20);
    else ACT.lupV2();
  },
  lupV2: () => {
    const R = S.R;
    basta(R);
    R.s = 'v2';
    let w = R.L.vivi.filter(i => !R.sos.includes(i));
    if (w.length < 2) w = R.L.vivi;
    lupVota(R, w, { t: R.ri ? 'Si rivota: chi va al rogo?' : 'Chi va al rogo?', o: R.sos });
  },
  lupUn: v => {
    const R = S.R;
    R.b = null;
    if (v === 'rogo') return ACT.rogo(R.sos[0]);
    ACT.rogo('', R.sos[0]);
  },
  contaV: v => {
    const c = S.R.cv;
    if (c.v.length >= c.max) return say(`I voti sono già ${c.max}: se avete sbagliato, «Togli l’ultimo»`);
    c.v.push(v);
    beep(420 + c.v.length * 30, 0.08, 'sine', 0.2);
  },
  contaX: () => S.R.cv.v.pop(),
  contaF: () => {
    const R = S.R,
      c = {};
    if (!R.cv) return;
    R.cv.v.forEach(i => (c[i] = (c[i] || 0) + 1));
    lupConta(R, c);
  },
  rogo: (v, graziato) => {
    const R = S.R,
      L = R.L;
    basta(R);
    L.ultimo = v || null;
    L.graziato = graziato || null;
    if (v) {
      L.rogo = v;
      L.eraLupo = eLupo(R, v);
      uccidi(R, v, 'rogo');
      buzz();
    }
    R.s = 'rogo';
    dico(
      R,
      v
        ? racconta('rogo', { nome: name(v) }) + (L.cac ? ' ' + racconta('cacciatore', { nome: name(v) }) : '')
        : graziato
          ? racconta('grazia', { nome: name(graziato) })
          : '',
    );
  },
});
