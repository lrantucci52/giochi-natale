// La ruota: estrae una persona, un Sì o No, oppure una scelta scritta da voi. Ogni spicchio è grande quanto la sua probabilità.
// S.gir: m che cosa gira (p persone, s sì o no, c scelte vostre), via chi resta fuori, s e c le voci { t, w } (w = peso),
// a l'angolo a cui è ferma, e l'esito. La freccia sta a destra, così il nome uscito si legge dritto.
const GIRO = { dur: 5200, giri: 6 },
  VOCI_MAX = 12;
let giro = null; // la ruota sta girando: { t0, da, a, L, i }
const giraModo = () => S.gir.m || (here().length > 1 ? 'p' : 's'),
  giraVoci = m => (m === 'p' ? [] : S.gir[m]),
  giraPiene = m => giraVoci(m).filter(x => x.t.trim());
// che cosa c'è adesso sulla ruota: [testo, parte da 0 a 1]
const giraLista = () => {
  if (giro) return giro.L;
  const m = giraModo();
  if (m === 'p') {
    const L = here().filter(p => !S.gir.via.includes(p.id));
    return L.map(p => ({ id: p.id, t: p.name, q: 1 / L.length }));
  }
  const L = giraPiene(m),
    tot = L.reduce((a, x) => a + x.w, 0);
  return L.map(x => ({ t: x.t.trim(), q: x.w / tot }));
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
const giraRighe = m => {
  const L = giraVoci(m),
    piene = giraPiene(m),
    pc = giraPercento(piene),
    fisse = m === 's';
  return `<div class="lista">${L.map((x, i) => {
    const k = piene.indexOf(x),
      quota =
        k < 0 || piene.length < 2
          ? ''
          : `<button class="tondo" data-a="girQ" data-v="${m}|${i}|-1" aria-label="${esc(x.t)}: meno probabile" ${pc[k] <= 5 ? 'disabled' : ''}>${ico('minus')}</button><b class="pc">${pc[k]}%</b><button class="tondo" data-a="girQ" data-v="${m}|${i}|1" aria-label="${esc(x.t)}: più probabile" ${pc[k] >= 95 ? 'disabled' : ''}>${ico('plus')}</button>`;
    return `<div>${fisse ? `<b class="g">${x.t}</b>` : `<input type="text" class="g" id="gir${i}" data-gir="${i}" value="${esc(x.t)}" placeholder="Scelta ${i + 1}" maxlength="28" autocomplete="off" aria-label="Scelta ${i + 1}">`}${quota}${!fisse && L.length > 2 ? `<button class="tondo" data-a="girX" data-v="${i}" aria-label="Togli ${esc(x.t) || `la scelta ${i + 1}`}">${ico('x')}</button>` : ''}</div>`;
  }).join(
    '',
  )}</div>${row(!fisse && L.length < VOCI_MAX ? btn('girN', ico('plus') + 'Un’altra scelta', 'sm') : '', new Set(pc).size > 1 && piene.some(x => x.w !== piene[0].w) ? btn('girU', 'Tutte uguali', 'sm', m) : '')}`;
};
const giraGente = () =>
  here().length < 2
    ? `${mid('Per estrarre una persona servono almeno due giocatori', 'mu')}${btn('side', ico('user-plus') + 'Aggiungi persone')}`
    : `<p class="mu">Toccate chi volete lasciare fuori</p><div class="row ${here().length > 10 ? 'many' : ''}">${here()
        .map(p => {
          const fuori = S.gir.via.includes(p.id);
          return `<button class="chip ${fuori ? 'fuori' : ''}" data-a="girV" data-v="${p.id}" aria-pressed="${!fuori}">${av(p.id)}${N(p.id)}</button>`;
        })
        .join('')}</div>${S.gir.via.length ? btn('girT', 'Rimetti tutti', 'sm') : ''}`;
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
  },
  // cambia una probabilità di 5 punti alla volta: le altre si adattano tra loro in proporzione
  girQ: v => {
    const [m, i, d] = v.split('|'),
      L = giraPiene(m),
      x = S.gir[m][i],
      tot = L.reduce((a, y) => a + y.w, 0),
      p = Math.min(95, Math.max(5, Math.round(((x.w / tot) * 100) / 5) * 5 + d * 5)),
      altre = tot - x.w;
    L.forEach(y => (y.w = y === x ? p : (y.w / altre) * (100 - p)));
    giraCambia();
  },
});
