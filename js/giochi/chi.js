// Gioco: Indovina chi?. Ogni lato indovina il personaggio segreto di quello dopo. I personaggi: js/testi/chi.js. Chi gioca: js/tv/sfidanti.js.
// R.c le 24 caselle, R.seg il segreto di ogni lato, R.via le caselle abbassate da ogni lato, R.t di chi è il turno,
// R.f chiede | abbassa | tenta | esito.
const CAMPI = {
  musica: 'mic-vocal',
  sport: 'dumbbell',
  inventato: 'drama',
  cinema: 'clapperboard',
  politica: 'landmark',
  tv: 'tv',
  fumetti: 'zap',
  cartoni: 'sparkles',
  web: 'smartphone',
  cucina: 'chef-hat',
  affari: 'briefcase',
  scienza: 'flask-conical',
  videogiochi: 'gamepad-2',
  storia: 'scroll',
  reali: 'crown',
  letteratura: 'book-open',
  religione: 'star',
  arte: 'palette',
  crimine: 'skull',
  leggende: 'moon',
  porno: 'flame',
  mio: 'heart-handshake',
};
const FILTRI = { t: () => true, r: x => x.r, f: x => !x.r, i: x => x.i };
// ne pesca n tra quelli mai usciti, poi tra gli altri
const chiPesca = (n, vale, gia) => {
  const usati = (S.used.chi ||= []),
    L = TESTI.chi.map((x, i) => i).filter(i => vale(TESTI.chi[i]) && !gia.includes(i)),
    f = L.filter(i => !usati.includes(i)),
    r = [...mix(f), ...mix(L.filter(i => usati.includes(i)))].slice(0, n);
  S.used.chi = [...usati.filter(i => !r.includes(i)), ...r];
  return r;
};
const chiGriglia = R => {
  const miei = (S.chiMiei || []).map(t => ({ t, c: 'mio' })),
    n = 24 - miei.length,
    ok = FILTRI[R.filtro],
    gia = [];
  const aggiungi = (q, f) => {
    const r = chiPesca(Math.max(0, Math.min(q, n - gia.length)), x => ok(x) && f(x), gia);
    gia.push(...r);
  };
  aggiungi(Math.min(8, n >> 1), x => x.d); // mai una scacchiera di soli uomini
  if (R.filtro === 't') aggiungi(Math.round(n * 0.4) - gia.filter(i => !TESTI.chi[i].r).length, x => !x.r);
  if (R.filtro === 't') aggiungi(n, x => x.r);
  aggiungi(n, () => true);
  R.c = mix([...miei, ...gia.map(i => ({ t: TESTI.chi[i].t, c: TESTI.chi[i].c, i }))]);
};
const chiTurno = R => R.sq[R.t],
  chiRestano = (R, a) => R.c.length - (R.via[a] || []).length;
const chiAvanti = R => {
  R.q = null;
  for (;;) {
    if (++R.t >= R.sq.length) {
      // il giro si completa sempre: chi indovina nello stesso giro vince insieme
      if (R.vinti.length) {
        R.s = 'fine';
        give(R.vinti, 3);
        vittoria();
        return;
      }
      R.t = 0;
    }
    const a = chiTurno(R);
    if (!R.salta[a]) break;
    R.salta[a] = 0;
  }
  R.f = 'chiede';
  R.n++;
};
const chiProva = (R, i) => {
  const a = chiTurno(R);
  R.prova = i;
  R.f = 'esito';
  if (R.seg[dopo(R, a)] === i) {
    R.vinti.push(a);
    good();
  } else {
    if (!R.via[a].includes(i)) R.via[a].push(i);
    R.salta[a] = 1;
    buzz();
  }
};
const chiSegretiFatti = R => R.sq.every(i => R.vis[i]);
const chiVia = R => {
  for (const i of R.sq) R.seg[i] ??= rnd(R.c.length);
  Object.assign(R, { s: 'gioco', t: -1, f: '', salta: {}, vinti: [], n: 0 });
  chiAvanti(R);
};
const chiScacchiera = (R, a, tocca) =>
  `<div class="scacchi">${R.c
    .map((x, i) => {
      const giu = a && R.via[a].includes(i),
        fuori = a ? R.sq.filter(s => s !== a && R.via[s].includes(i)) : [],
        dentro = `${ico(CAMPI[x.c] || 'star')}<b>${esc(x.t)}</b>${fuori.length ? `<span class="segni">${fuori.map(s => `<i style="--h:${col(s)}" title="${N(s)}"></i>`).join('')}</span>` : ''}`;
      return tocca
        ? `<button class="casella ${giu ? 'giu' : ''}" data-a="${tocca}" data-v="${i}" ${tocca === 'chiT' ? `aria-pressed="${giu}"` : giu ? 'disabled' : ''}>${dentro}</button>`
        : `<div class="casella ${giu ? 'giu' : ''}">${dentro}</div>`;
    })
    .join('')}</div>`;

G.chi = {
  n: 'Indovina chi?',
  min: 2,
  prep: 1,
  sub: 'Personaggi famosi',
  cerca: 'personaggi famosi squadre domande',
  ic: 'user-round-search',
  capi: 1,
  c: '#c04fd8',
  tv: 'Domande da sì o no: scoprite il personaggio dell’altra squadra.',
  how: [
    'Aggiungete i personaggi che volete, anche voi stessi. La TV ne mette 24 sulla scacchiera, uguale per tutti.',
    'Il capitano di ogni squadra sceglie in segreto un personaggio. Senza telefono lo pesca la TV, con gli altri girati.',
    'A turno una squadra fa una domanda da sì o no sul personaggio degli altri. Poi il capitano abbassa quelli esclusi.',
    'Invece della domanda si può tentare il nome. Se è sbagliato si salta il turno dopo.',
    'Il giro si completa sempre. 3 punti a chi indovina per primo.',
  ],
  init: R => {
    sfidaInit(R, 4);
    Object.assign(R, { filtro: 't', c: [], seg: {}, via: {}, vis: {}, agg: {} });
  },
  segreto: (R, a) => {
    R.seg[a] ??= rnd(R.c.length);
    return { l: `Il personaggio di ${name(a)}`, w: R.c[R.seg[a]].t, d: 'Ricordatelo e non ditelo a nessuno.' };
  },
  view: R => {
    const miei = S.chiMiei || [];
    if (R.s === 'set')
      return `<div class="due pari">${sfidaView(R)}<div class="blocco"><h3>Personaggi</h3>${seg(
        'chiF',
        [
          ['t', 'Tutti'],
          ['r', 'Persone reali'],
          ['f', 'Inventati'],
          ['i', 'Solo italiani'],
        ],
        R.filtro,
      )}<form class="add" id="chiA"><input type="text" id="chiN" placeholder="Aggiungi un personaggio tuo" maxlength="24" autocomplete="off" aria-label="Aggiungi un personaggio"><button class="btn pri" aria-label="Aggiungi">${ico('plus')}</button>${btn('chiNoi', 'Aggiungi anche voi')}</form>${
        miei.length
          ? `<div class="row many">${miei.map((x, i) => `<button class="chip nudo" data-a="chiX" data-v="${i}" aria-label="Togli ${esc(x)}">${esc(x)}${ico('x')}</button>`).join('')}</div>`
          : `<p class="mu">Se non aggiungete niente va bene lo stesso: ce ne sono ${TESTI.chi.length} pronti.</p>`
      }</div></div>${R.sel.length > 1 ? btn('chiG', 'Mostra la scacchiera', 'pri') : ''}`;
    if (R.s === 'griglia')
      return `${mid('Qualcuno non lo conoscete? Toccate la casella e cambia.')}${chiScacchiera(R, null, 'chiC')}${btn('chiS', 'Vanno bene, si gioca', 'pri')}`;
    if (R.s === 'segreti') {
      const f = R.sq.filter(capoTel),
        senza = R.sq.find(i => !capoTel(i) && !R.vis[i]),
        tutti = chiSegretiFatti(R);
      return senza
        ? `${avviso('Tutti girati! Guarda la TV solo')}${big(N(senza))}<div class="card" id="role">${mid('Nascosto', 'mu')}</div><button class="btn pri hold" id="hold" data-chi="${senza}">Tieni premuto per vedere</button>${R.seen ? btn('visto', 'Fatto, giratevi', '', senza) : ''}`
        : `${big(tutti ? 'Tutti pronti' : 'Scegliete il personaggio segreto', 'l')}${tutti ? '' : mid('Lo fa il capitano, dal telefono', 'mu')}<div class="row">${f.map(i => latoTag(i, R.vis[i] ? ico('check') : '')).join('')}</div>${btn('chiVia', tutti ? 'Si comincia' : 'Comincia lo stesso', tutti ? 'pri' : '')}`;
    }
    if (R.s === 'fine')
      return `${mid(R.vinti.length > 1 ? 'Hanno indovinato nello stesso giro' : 'Ha indovinato per primo', 'mu')}${big(NN(R.vinti))}<div class="row">${R.sq.map(i => `<span class="chip nudo t" style="--h:${col(i)}">${N(i)} aveva <b>${esc(R.c[R.seg[i]].t)}</b></span>`).join('')}</div>${again('Altra partita')}`;
    const a = chiTurno(R),
      b = dopo(R, a),
      stato = `<div class="row">${R.sq.map(i => `<span class="chip nudo t ${i === a ? 'attivo' : ''}" style="--h:${col(i)}">${N(i)}<b>${R.vinti.includes(i) ? ico('check') : chiRestano(R, i)}</b></span>`).join('')}</div>`;
    if (R.f === 'esito') {
      const si = R.vinti.includes(a) && R.seg[b] === R.prova;
      return `${stato}${mid(`${N(a)} dice`)}${big(esc(R.c[R.prova].t))}${mid(si ? 'Giusto! Era il personaggio segreto.' : 'No, non è il personaggio. Al prossimo giro saltano il turno.')}${btn('chiN', 'Avanti', 'pri')}`;
    }
    const testa =
      R.f === 'chiede'
        ? `${mid(`<b>${N(a)}</b> fa una domanda a <b>${N(b)}</b>${R.q == null ? '' : `: «${CHI_DOMANDE[R.q].t}»`}`)}`
        : R.f === 'abbassa'
          ? `${mid(`Risposta: <b>${R.risp ? 'sì' : 'no'}</b>. ${N(a)}, abbassate i personaggi esclusi`)}`
          : mid(`${N(a)}, quale nome dite?`);
    return `${stato}${testa}${chiScacchiera(R, a, R.f === 'tenta' ? 'chiPr' : 'chiT')}${
      R.f === 'chiede'
        ? row(
            btn('chiR', 'Ha risposto sì', 'ok', 1),
            btn('chiR', 'Ha risposto no', '', 0),
            btn('chiR', 'Non si può dire', '', -1),
            btn('chiH', 'Suggerisci'),
            btn('chiP', 'Tentano il nome'),
          )
        : R.f === 'abbassa'
          ? btn('chiN', 'Fatto', 'pri')
          : btn('chiP', 'Ci ripensano')
    }`;
  },
  tel: (R, id) => {
    const a = latoDi(R, id),
      mio = a && capo(a) === id;
    if (R.s === 'set')
      return (S.chiMiei || []).length < 12
        ? {
            v: 'testo',
            lib: 1,
            k: `ca${R.id}.${R.agg[id] || 0}`,
            max: 24,
            t: 'Aggiungi un personaggio famoso',
            s: R.agg[id] ? 'Aggiunto! Se vuoi, scrivine un altro.' : 'Se vuoi: comparirà sulla scacchiera.',
          }
        : { v: 'attesa', t: 'Indovina chi?', s: 'I personaggi aggiunti bastano. Guarda la TV.' };
    if (!a) return { v: 'attesa', t: 'Indovina chi?', s: 'Stavolta fai il tifo. Guarda la TV.' };
    if (R.s === 'segreti')
      return mio
        ? {
            v: 'scegli',
            k: 'cs' + R.id,
            fi: 1,
            t: 'Scegli il personaggio segreto',
            s: 'Gli altri dovranno indovinarlo. Mostralo solo alla tua squadra.',
            my: R.vis[a] ? R.seg[a] : null,
            o: R.c.map((x, i) => [i, x.t]),
          }
        : { v: 'attesa', t: 'Quasi pronti', s: `${name(capo(a))} sceglie il personaggio della squadra.` };
    if (R.s !== 'gioco') return null;
    const t = chiTurno(R),
      b = dopo(R, t);
    if (mio && a === t) {
      if (R.f === 'chiede')
        return {
          v: 'parola',
          k: `ct${R.id}.${R.n}.${R.q}`,
          t: 'Tocca alla tua squadra',
          w: 'Fate una domanda',
          s: R.q == null ? `A voce, a ${name(b)}: da sì o no.` : `Per esempio: ${CHI_DOMANDE[R.q].t}`,
          b: [
            ['chiH', '', 'Suggerisci', ''],
            ['chiP', '', 'Diciamo il nome', 'pri'],
          ],
        };
      if (R.f === 'abbassa')
        return {
          v: 'scegli',
          k: `cb${R.id}.${R.n}`,
          m: 1,
          fi: 1,
          x: 1,
          t: `Risposta: ${R.risp ? 'sì' : 'no'}`,
          s: 'Tocca i personaggi da escludere.',
          my: R.via[a],
          o: R.c.map((x, i) => [i, x.t]),
          ok: 'Fatto',
        };
      if (R.f === 'tenta')
        return {
          v: 'scegli',
          k: `cp${R.id}.${R.n}`,
          fi: 1,
          t: 'Chi è?',
          s: 'Se sbagliate saltate il prossimo turno.',
          o: R.c.map((x, i) => [i, x.t]).filter(([i]) => !R.via[a].includes(i)),
        };
    }
    if (mio && a === b && R.f === 'chiede')
      return {
        v: 'parola',
        k: `cr${R.id}.${R.n}`,
        t: `${name(t)} fa una domanda`,
        w: 'Che cosa rispondi?',
        s: 'Se è un’opinione, vale quello che pensa la tua squadra.',
        b: [
          ['chiR', 1, 'Sì', 'ok'],
          ['chiR', 0, 'No', 'pri'],
          ['chiR', -1, 'Non si può dire', ''],
        ],
      };
    return {
      v: 'attesa',
      t: a === t ? 'Tocca alla tua squadra' : a === b ? 'Fanno la domanda a voi' : 'Indovina chi?',
      s: 'Guarda la TV.',
    };
  },
  ruolo: (R, id) => {
    const a = latoDi(R, id);
    return a && R.s === 'gioco'
      ? {
          b: 'il personaggio',
          l: 'Il personaggio della tua squadra',
          w: R.c[R.seg[a]].t,
          d: `Lo deve scoprire ${name(R.sq[(R.sq.indexOf(a) + R.sq.length - 1) % R.sq.length])}.`,
        }
      : null;
  },
  voto: (R, id, k, v) => {
    if (R.s === 'set') {
      if (k === `ca${R.id}.${R.agg[id] || 0}` && chiAggiungi(v)) R.agg[id] = (R.agg[id] || 0) + 1;
      return;
    }
    const a = latoDi(R, id);
    if (!a || capo(a) !== id) return;
    if (k === 'cs' + R.id && R.s === 'segreti' && R.c[v]) {
      R.seg[a] = +v;
      R.vis[a] = true;
    } else if (R.s === 'gioco' && chiTurno(R) === a) {
      if (k === `cb${R.id}.${R.n}` && R.f === 'abbassa' && Array.isArray(v))
        R.via[a] = [...new Set(v.filter(i => R.c[i]).map(Number))];
      if (k === `cp${R.id}.${R.n}` && R.f === 'tenta' && R.c[v] && !R.via[a].includes(+v)) chiProva(R, +v);
    }
  },
  letto: (R, id, k) => {
    if (R.s === 'gioco' && k === `cb${R.id}.${R.n}` && R.f === 'abbassa' && capo(chiTurno(R)) === id) chiAvanti(R);
  },
  uscito: sfidaUscito,
};
const chiAggiungi = t => {
  t = String(t).replace(/\s+/g, ' ').trim().slice(0, 24);
  const L = (S.chiMiei ||= []);
  if (!t || L.length >= 12) return false;
  if (!L.some(x => x.toLowerCase() === t.toLowerCase())) L.push(t);
  return true;
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  chiF: v => (S.R.filtro = v),
  chiX: v => S.chiMiei.splice(+v, 1),
  chiNoi: () => {
    const c = here().filter(p => !(S.chiMiei || []).some(x => x.toLowerCase() === p.name.toLowerCase()));
    c.forEach(p => chiAggiungi(p.name));
    if ((S.chiMiei || []).length >= 12) say('Se ne possono aggiungere 12: togliete chi volete');
  },
  chiG: () => {
    const R = S.R;
    R.sq = mix(R.sel);
    R.sq.forEach(i => (R.via[i] = []));
    chiGriglia(R);
    R.s = 'griglia';
  },
  chiC: v => {
    const R = S.R,
      x = R.c[v],
      gia = R.c.map(y => y.i).filter(i => i != null),
      ok = FILTRI[R.filtro],
      i = chiPesca(1, y => ok(y) && (x.i == null || !y.r === !TESTI.chi[x.i].r), gia)[0];
    if (i != null) R.c[v] = { t: TESTI.chi[i].t, c: TESTI.chi[i].c, i };
  },
  chiS: () => (S.R.s = 'segreti'),
  chiVia: () => chiVia(S.R),
  chiR: v => {
    const R = S.R;
    if (+v < 0) {
      R.q = null;
      R.n++;
      return say('Non si può dire: fate un’altra domanda');
    }
    R.risp = +v;
    R.f = 'abbassa';
  },
  chiH: () => {
    const R = S.R,
      L = CHI_DOMANDE.map((_, i) => i).filter(i => i !== R.q && (S.liv === 't' || CHI_DOMANDE[i].l === S.liv));
    R.q = L[rnd(L.length)];
  },
  chiP: () => (S.R.f = S.R.f === 'tenta' ? 'chiede' : 'tenta'),
  chiT: v => {
    const R = S.R;
    toggle(R.via[chiTurno(R)], +v);
  },
  chiPr: v => chiProva(S.R, +v),
  chiN: () => chiAvanti(S.R),
});
