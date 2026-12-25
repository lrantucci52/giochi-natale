// La ruota: estrae una persona, un Sì o No, oppure una scelta scritta da voi. Ogni spicchio è grande quanto la sua probabilità.
// S.gir: m che cosa gira (p persone, s sì o no, c scelte vostre), via chi resta fuori, s e c le voci { t, w } (w = peso),
// p le stesse voci per le persone, { id, w } in ordine sulla ruota (chi non c'è vale 1, in fondo), pr 1 mentre si cambiano le loro
// probabilità, chi la persona toccata; a l'angolo a cui è ferma, e l'esito. La freccia sta a destra, così il nome uscito si legge dritto.
const GIRO = { dur: 5200, giri: 6 },
  VOCI_MAX = 12;
let giro = null; // la ruota sta girando: { t0, da, a, L, i }
const giraModo = () => S.gir.m || (here().length > 1 ? 'p' : 's'),
  // le persone in gioco, nell'ordine della ruota: i nuovi arrivati in fondo
  giraPersone = () => {
    const ora = here().map(p => p.id),
      L = (S.gir.p = S.gir.p.filter(x => P(x.id))); // chi è in pausa ritrova il suo posto
    ora.forEach(id => L.some(x => x.id === id) || L.push({ id, w: 1 }));
    return L.filter(x => ora.includes(x.id));
  },
  giraVoci = m => (m === 'p' ? giraPersone().filter(x => !S.gir.via.includes(x.id)) : S.gir[m]),
  giraPiene = m => (m === 'p' ? giraVoci(m) : giraVoci(m).filter(x => x.t.trim())),
  giraUguali = m => giraPiene(m).every((x, _, L) => Math.abs(x.w - L[0].w) < 1e-9);
// che cosa c'è adesso sulla ruota: [testo, parte da 0 a 1]
const giraLista = () => {
  if (giro) return giro.L;
  const m = giraModo(),
    L = giraPiene(m),
    tot = L.reduce((a, x) => a + x.w, 0);
  return L.map(x => (m === 'p' ? { id: x.id, t: name(x.id), q: x.w / tot } : { t: x.t.trim(), q: x.w / tot }));
};
// le percentuali da leggere, intere, che insieme fanno sempre 100
const giraPercento = L => {
  const tot = L.reduce((a, x) => a + x.w, 0),
    v = L.map(x => (x.w / tot) * 100),
    n = v.map(Math.floor);
  let resto = 100 - n.reduce((a, x) => a + x, 0);
  v.map((x, i) => [x - n[i], i])
    .sort((a, b) => b[0] - a[0])
    .forEach(([, i]) => resto-- > 0 && n[i]++);
  return n;
};
// con poche voci gli spicchi si ripetono: le parti restano le stesse e la ruota è più bella da vedere
const giraSpicchi = L => {
  const volte = L.length && L.length < 5 ? Math.ceil(6 / L.length) : 1;
  let da = 0;
  return Array.from({ length: volte }, () => L)
    .flat()
    .map((x, k) => {
      const s = { ...x, i: k % L.length, da, a: da + (x.q / volte) * 360 };
      da = s.a;
      return s;
    });
};
const giraDisegno = L => {
  const pt = (g, r) => `${(r * Math.cos((g * Math.PI) / 180)).toFixed(2)} ${(r * Math.sin((g * Math.PI) / 180)).toFixed(2)}`,
    n = L.length,
    tinta = i => COLORI[i === n - 1 && n > 1 && i % COLORI.length === 0 ? 5 : i % COLORI.length];
  return giraSpicchi(L)
    .map(s => {
      const t = s.t.length > 18 ? s.t.slice(0, 17) + '…' : s.t,
        arco = ((s.a - s.da) / 360) * 2 * Math.PI,
        f = Math.min(10, arco * 52 * 0.85, 64 / (t.length * 0.56));
      return `<path d="M0 0L${pt(s.da, 98)}A98 98 0 ${s.a - s.da > 180 ? 1 : 0} 1 ${pt(s.a, 98)}Z" fill="${tinta(s.i)}"/><text transform="rotate(${((s.da + s.a) / 2).toFixed(2)})" x="81" font-size="${f.toFixed(2)}">${esc(t)}</text>`;
    })
    .join('');
};
const giraQuota = (m, i, t, pc) =>
  `<button class="tondo" data-a="girQ" data-v="${m}|${i}|-1" aria-label="${esc(t)}: meno probabile" ${pc <= 1 ? 'disabled' : ''}>${ico('minus')}</button><b class="pc">${pc}%</b><button class="tondo" data-a="girQ" data-v="${m}|${i}|1" aria-label="${esc(t)}: più probabile" ${pc >= 95 ? 'disabled' : ''}>${ico('plus')}</button>`;
const giraMescola = () => btn('girO', ico('shuffle') + 'Mescola', 'sm');
const giraRighe = m => {
  const L = giraVoci(m),
    piene = giraPiene(m),
    pc = giraPercento(piene),
    fisse = m === 's';
  return `<div class="lista">${L.map((x, i) => {
    const k = piene.indexOf(x),
      quota = k < 0 || piene.length < 2 ? '' : giraQuota(m, i, x.t, pc[k]);
    return `<div>${fisse ? `<b class="g">${x.t}</b>` : `<input type="text" class="g" id="gir${i}" data-gir="${i}" value="${esc(x.t)}" placeholder="Scelta ${i + 1}" maxlength="28" autocomplete="off" aria-label="Scelta ${i + 1}">`}${quota}${!fisse && L.length > 2 ? `<button class="tondo" data-a="girX" data-v="${i}" aria-label="Togli ${esc(x.t) || `la scelta ${i + 1}`}">${ico('x')}</button>` : ''}</div>`;
  }).join(
    '',
  )}</div>${row(!fisse && L.length < VOCI_MAX ? btn('girN', ico('plus') + 'Un’altra scelta', 'sm') : '', piene.length > 1 ? giraMescola() : '', giraUguali(m) ? '' : btn('girU', 'Tutte uguali', 'sm', m))}`;
};
// le persone: un tocco le lascia fuori. Con «Probabilità» un tocco le sceglie, e sotto c'è un solo comando per lei: niente elenchi lunghi
const giraGente = () => {
  if (here().length < 2)
    return `${mid('Per estrarre una persona servono almeno due giocatori', 'mu')}${btn('side', ico('user-plus') + 'Aggiungi persone')}`;
  const g = S.gir,
    L = giraPiene('p'),
    pr = g.pr && L.length > 1,
    pc = giraPercento(L),
    k = Math.max(
      0,
      L.findIndex(x => x.id === g.chi),
    ),
    chip = pr
      ? L.map((x, i) => [x.id, i === k, 'girC', L.length > 16 ? '' : `&ensp;<b>${pc[i]}%</b>`])
      : giraPersone().map(x => [x.id, !g.via.includes(x.id), 'girV', '']);
  return `<p class="mu">${pr ? 'Toccate una persona e cambiate la sua probabilità' : 'Toccate chi volete lasciare fuori'}</p>${
    pr
      ? `<div class="lista girquota"><div><b class="g">${N(L[k].id)}</b>${giraQuota('p', L[k].id, name(L[k].id), pc[k])}</div></div>`
      : ''
  }<div class="row ${chip.length > 10 ? 'many' : ''} ${chip.length > 16 ? 'girfolla' : ''}">${chip
    .map(
      ([id, on, a, q]) =>
        `<button class="chip ${pr ? (on ? 'scelta' : '') : on ? '' : 'fuori'}" data-a="${a}" data-v="${id}" aria-pressed="${on}">${av(id)}${N(id)}${q}</button>`,
    )
    .join('')}</div>${row(
    pr ? '' : giraMescola(),
    L.length > 1 ? btn('girP', pr ? 'Fatto' : 'Probabilità', 'sm') : '',
    giraUguali('p') ? '' : btn('girU', 'Tutte uguali', 'sm', 'p'),
    g.via.length && !pr ? btn('girT', 'Rimetti tutti', 'sm') : '',
  )}`;
};
const giraEsito = () => {
  const e = S.gir.e;
  if (giro) return `<p class="big l mu">Gira…</p>`;
  if (!e) return '';
  return `<div class="esito" role="status">${e.id ? av(e.id) : ''}<p class="big">${esc(e.t)}</p></div>`;
};
Object.assign(VIEW, {
  ruota: () => {
    const m = giraModo(),
      L = giraLista(),
      pronta = L.length > 1,
      e = S.gir.e;
    return `<div class="girella"><button class="disco" data-a="gira" data-v="disco" aria-label="Gira la ruota" ${pronta && !giro ? '' : 'disabled'}><svg viewBox="-100 -100 200 200" aria-hidden="true"><g id="disco" style="transform:rotate(${S.gir.a}deg)">${pronta ? giraDisegno(L) : '<circle r="98" fill="var(--c3)"/>'}</g><circle r="11" fill="var(--bg)"/><path d="M99 -8V8L84 0Z" class="freccia"/></svg></button>
    <div>${
      giro
        ? ''
        : seg(
            'girM',
            [
              ['p', 'Persone'],
              ['s', 'Sì o no'],
              ['c', 'Scelte'],
            ],
            m,
          )
    }${giraEsito()}${
      giro
        ? ''
        : `${pronta ? row(btn('gira', e ? 'Gira ancora' : 'Gira la ruota', 'pri grande'), e?.id && L.length > 2 ? btn('girF', `Senza ${N(e.id)}`, '', e.id) : '') : m === 'c' ? mid('Scrivete almeno due scelte', 'mu') : ''}${m === 'p' ? giraGente() : giraRighe(m)}`
    }</div></div>`;
  },
});
// un passo dell'animazione: la ruota rallenta, un tic a ogni spicchio che passa sotto la freccia
const giraPasso = () => {
  if (!giro) return;
  if (S.view !== 'ruota') return (giro = null);
  const k = Math.min(1, (performance.now() - giro.t0) / GIRO.dur),
    ang = giro.da + (giro.a - giro.da) * (1 - (1 - k) ** 3.4),
    e = $('#disco'),
    sotto = (((-ang % 360) + 360) % 360) + 0.001,
    s = giro.sp.findIndex(x => sotto <= x.a);
  if (e) e.style.transform = `rotate(${ang}deg)`;
  if (s !== giro.s) {
    giro.s = s;
    if (performance.now() - (giro.tic || 0) > 45) {
      giro.tic = performance.now();
      beep(720, 0.03, 'square', 0.12);
    }
  }
  if (k < 1) return requestAnimationFrame(giraPasso);
  giraFine();
};
const giraFine = () => {
  const x = giro.L[giro.i];
  S.gir.a = giro.a % 360;
  S.gir.e = { id: x.id, t: x.t };
  giro = null;
  good();
  render({ a: 'gira', v: '' });
};
const giraVia = () => {
  const L = giraLista();
  if (giro || L.length < 2) return;
  let x = Math.random(),
    i = L.findIndex(v => (x -= v.q) < 0);
  if (i < 0) i = L.length - 1;
  const sp = giraSpicchi(L),
    suoi = sp.filter(s => s.i === i),
    s = suoi[rnd(suoi.length)],
    // si ferma dentro lo spicchio, mai proprio sul bordo
    punto = s.da + (s.a - s.da) * (0.15 + Math.random() * 0.7),
    da = S.gir.a % 360,
    a = da + GIRO.giri * 360 + ((((-punto - da) % 360) + 360) % 360);
  S.gir.e = null;
  giro = { t0: performance.now(), da, a, L, i, sp, s: -1 };
  S.gir.a = da;
  if (calm) return giraFine();
  requestAnimationFrame(giraPasso);
};
const giraCambia = () => (S.gir.e = null);

/* azioni dei pulsanti */
Object.assign(ACT, {
  gira: () => {
    giraVia();
  },
  girM: v => {
    S.gir.m = v;
    giraCambia();
  },
  girV: v => {
    toggle(S.gir.via, v);
    giraCambia();
  },
  girT: () => {
    S.gir.via = [];
    giraCambia();
  },
  // chi è appena uscito resta fuori e si gira subito di nuovo
  girF: v => {
    if (!S.gir.via.includes(v)) S.gir.via.push(v);
    giraVia();
  },
  girN: () => {
    const L = S.gir.c;
    L.push({ t: '', w: L.reduce((a, x) => a + x.w, 0) / L.length });
    setTimeout(() => $(`#gir${L.length - 1}`)?.focus());
  },
  girX: i => {
    S.gir.c.splice(+i, 1);
    giraCambia();
  },
  girU: m => {
    S.gir[m].forEach(x => (x.w = 1));
    giraCambia();
  },
  // un altro ordine sulla ruota, sempre diverso da quello di prima. Le probabilità restano a chi le aveva
  girO: () => {
    const m = giraModo(),
      era = giraPiene(m);
    if (era.length < 2) return;
    while (giraPiene(m).every((x, i) => x === era[i])) S.gir[m] = mix(S.gir[m]);
    giraCambia();
  },
  girP: () => {
    S.gir.pr = S.gir.pr ? 0 : 1;
  },
  girC: v => {
    S.gir.chi = v;
  },
  // cambia una probabilità di 5 punti alla volta (di 1 sotto il 10%, se no in tanti non si può): le altre si adattano tra loro
  girQ: v => {
    const [m, i, d] = v.split('|'),
      L = giraPiene(m),
      x = m === 'p' ? L.find(y => y.id === i) : S.gir[m][i],
      tot = L.reduce((a, y) => a + y.w, 0),
      ora = (x.w / tot) * 100,
      passo = ora < 9.5 || (d < 0 && ora < 10.5) ? 1 : 5,
      p = Math.min(95, Math.max(1, (d > 0 ? Math.floor(ora / passo + 0.001) + 1 : Math.ceil(ora / passo - 0.001) - 1) * passo)),
      altre = tot - x.w;
    L.forEach(y => (y.w = y === x ? p : (y.w / altre) * (100 - p)));
    giraCambia();
  },
});
