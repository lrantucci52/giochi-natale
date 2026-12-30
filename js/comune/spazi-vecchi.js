/* LO SPAZIO TRA GLI ELEMENTI. Prima di Chrome 84 e di Safari 14.1 gap vale nelle griglie ma non nelle righe e nelle colonne flessibili:
   icone, scritte e tasti si toccherebbero. Il browser non lo ammette (@supports risponde di sì), quindi si misura; e dove manca lo
   spazio lo fanno i margini, messi qui: prima del secondo elemento, del terzo… Sui browser nuovi non succede niente. */
const Spazi = {
  mancano: false,
  bottoni: false, // prima di Chrome 83 un button non può essere una griglia
  metti() {}, // chi misura una pagina appena disegnata lo chiama prima (js/tv/disegno.js)
};
(() => {
  const e = document.createElement('div');
  e.style.cssText = 'display:flex;flex-direction:column;row-gap:1px;position:absolute;visibility:hidden';
  e.append(document.createElement('i'), document.createElement('i'));
  document.documentElement.append(e);
  Spazi.mancano = e.scrollHeight !== 1;
  e.style.width = '9px';
  e.innerHTML = '<button style="display:grid;grid-template-columns:2px 2px;padding:0;border:0"><i></i><i></i></button>';
  const [a, b] = e.querySelectorAll('i');
  Spazi.bottoni = a.offsetLeft === b.offsetLeft;
  e.remove();
})();
if (Spazi.mancano) {
  const LATI = ['Top', 'Right', 'Bottom', 'Left'];
  // dalle regole: chi ha uno spazio, chi ha un ::before o ::after che conta come elemento, chi ha un margine automatico
  let regole = null;
  const leggi = () => {
    const spazio = [],
      finti = { before: [], after: [] },
      auto = Object.fromEntries(LATI.map(l => [l, []]));
    const giro = L => {
      for (const r of L) {
        const s = r.style;
        if (!s || !r.selectorText) {
          if (r.cssRules) giro(r.cssRules);
          continue;
        }
        if (/::?(before|after)/.test(r.selectorText)) {
          if (s.content)
            for (const x of r.selectorText.split(/,(?![^()]*\))/)) {
              const k = /::?(before|after)\s*$/.exec(x)?.[1];
              if (k) finti[k].push(x.replace(/::?(before|after)\s*$/, '') || '*');
            }
          continue;
        }
        if (/::/.test(r.selectorText)) continue;
        if ([s.rowGap, s.columnGap].some(x => x && x !== 'normal')) spazio.push(r.selectorText);
        for (const l of LATI) if (s['margin' + l] === 'auto') auto[l].push(r.selectorText);
        if (s.marginInlineStart === 'auto') auto.Left.push(r.selectorText);
        if (s.marginInlineEnd === 'auto') auto.Right.push(r.selectorText);
      }
    };
    for (const f of document.styleSheets) giro(f.cssRules);
    const unisci = L => [...new Set(L)].join() || 'x-niente';
    regole = {
      spazio: unisci(spazio) + ',[style*="gap:"]',
      finti: { before: unisci(finti.before), after: unisci(finti.after) },
      auto: Object.fromEntries(LATI.map(l => [l, unisci(auto[l])])),
    };
  };
  const fatti = new Map(); // contenitore → { firma, figli, messi: [[elemento, lato, quello che c'era]], righe }
  const px = x => parseFloat(x) || 0;
  /* I TASTI A GRIGLIA diventano una colonna, o una riga se la griglia ha più colonne: qui non ne hanno mai anche più righe */
  const tasti = new Map(); // tasto → { classe, messi: [[elemento, proprietà, quello che c'era]] }
  const parti = x => x.match(/(?:[^\s()]|\((?:[^()]|\([^()]*\))*\))+/g) || [];
  const verso = x => ({ normal: 'stretch', start: 'flex-start', left: 'flex-start', end: 'flex-end', right: 'flex-end' })[x] || x;
  const annulla = o => {
    for (const [x, k, prima] of o.messi.reverse()) x.style[k] = prima;
  };
  const tasto = b => {
    const c = getComputedStyle(b);
    if (!/grid/.test(c.display) || /subgrid/.test(c.gridTemplateRows)) return null;
    const o = { classe: b.className, figli: b.childNodes.length, messi: [], daFare: [] },
      da = (x, y) => Object.keys(y).forEach(k => o.daFare.push([x, k, y[k]])),
      F = [...b.children]
        .map(x => [x, getComputedStyle(x)])
        .filter(([, s]) => s.display !== 'none' && !/absolute|fixed/.test(s.position)),
      colonne = parti(c.gridTemplateColumns),
      riga = colonne.length > 1,
      tracce = riga ? colonne : parti(c.gridTemplateRows),
      ferme = tracce.every(x => !/fr\b/.test(x)),
      giusto = riga ? c.justifyContent : c.alignContent,
      altro = riga ? c.alignItems : c.justifyItems;
    da(b, {
      display: /inline/.test(c.display) ? 'inline-flex' : 'flex',
      flexDirection: riga ? 'row' : 'column',
      alignItems: verso(altro),
      justifyContent: giusto !== 'normal' ? verso(giusto) : !riga && c.alignItems === 'center' ? 'center' : 'flex-start',
    });
    // una figura alta due righe con le scritte accanto, una sotto l'altra: la figura esce dalla colonna e le lascia il posto
    if (riga && F.length > 2 && /span [2-9]/.test(`${F[0][1].gridRowStart} ${F[0][1].gridRowEnd}`)) {
      const x = F[0][0],
        largo = x.getBoundingClientRect().width;
      // il gioco in primo piano: la figura è nella seconda colonna, a destra, e le scritte stanno in basso
      if (F[0][1].gridColumnStart === '2') {
        const [a, z] = colonne.map(t => +(/([\d.]+)fr/.exec(t) || [0, 1])[1]),
          due = lati =>
            `calc((100% - ${lati ? `${c.paddingLeft} - ${c.paddingRight} - ` : ''}${px(c.columnGap)}px) * ${z / (a + z)})`;
        da(b, { position: 'relative', flexDirection: 'column', alignItems: 'stretch', justifyContent: 'flex-end' });
        da(x, {
          position: 'absolute',
          right: c.paddingRight,
          top: c.paddingTop,
          width: due(1),
          height: `calc(100% - ${c.paddingTop} - ${c.paddingBottom})`,
          minHeight: '0px',
        });
        F.slice(1).forEach(([y]) => da(y, { marginRight: due(0).replace(/\)$/, ` + ${px(c.columnGap)}px)`), flexShrink: '0' }));
        return o;
      }
      da(b, { position: 'relative', flexDirection: 'column', alignItems: verso(c.justifyItems) });
      da(x, { position: 'absolute', left: c.paddingLeft, top: '50%', transform: 'translateY(-50%)' });
      F.slice(1).forEach(([y, s]) =>
        da(y, {
          marginLeft: `${largo + px(c.columnGap)}px`,
          ...(/auto|normal/.test(s.justifySelf) ? {} : { alignSelf: verso(s.justifySelf) }),
        }),
      );
      return o;
    }
    F.forEach(([x, s], i) => {
      const suo = riga ? s.alignSelf : s.justifySelf,
        t = tracce[i] || 'auto',
        fr = /([\d.]+)fr/.exec(t),
        n = px(t),
        figura = /^(svg|img|canvas)$/i.test(x.tagName);
      if (suo && !/auto|normal/.test(suo)) da(x, { alignSelf: verso(suo) });
      // una figura che riempie lo spazio che resta: non decide lei quanto è alto il tasto
      if (fr && !riga && figura)
        da(x, { flex: `${fr[1]} 1 0px`, height: '0px', minHeight: `${px((/minmax\(([\d.]+px)/.exec(t) || [])[1])}px` });
      else if (fr) da(x, riga ? { flex: `${fr[1]} 1 0px`, minWidth: '0px' } : { flex: `${fr[1]} 1 auto` });
      else if (!riga) da(x, { flexShrink: '0' });
      else if (n && figura) da(x, { flex: 'none', marginRight: `${Math.max(0, n - x.getBoundingClientRect().width)}px` });
      else if (n) da(x, { flex: `0 0 ${n}px`, minWidth: '0px' });
      else da(x, { flex: ferme && giusto === 'normal' ? '1 0 auto' : '0 0 auto' });
    });
    return o;
  };
  const aggiusta = () => {
    const nuovi = [];
    for (const b of tasti.keys()) if (!b.isConnected) tasti.delete(b);
    for (const b of document.querySelectorAll('button')) {
      const o = tasti.get(b);
      if (o && Spazi.bottoni && o.classe === b.className && o.figli === b.childNodes.length) continue;
      if (o) annulla(o);
      tasti.delete(b);
      if (Spazi.bottoni) nuovi.push(b);
    }
    const L = nuovi.map(b => [b, tasto(b)]);
    for (const [b, o] of L) {
      tasti.set(b, o || { classe: b.className, figli: b.childNodes.length, messi: [] });
      for (const [x, k, v] of o?.daFare || []) {
        o.messi.push([x, k, x.style[k]]);
        x.style[k] = v;
      }
    }
  };
  const firma = e => {
    const c = getComputedStyle(e);
    if (!/flex/.test(c.display)) return '';
    const in100 = (x, lungo) => (/%$/.test(x) ? (px(x) * lungo) / 100 : px(x)),
      r = in100(c.rowGap, e.clientHeight - px(c.paddingTop) - px(c.paddingBottom)),
      k = in100(c.columnGap, e.clientWidth - px(c.paddingLeft) - px(c.paddingRight));
    return r || k ? [c.flexDirection, c.flexWrap, r, k, e.className].join('|') : '';
  };
  const figli = e => [...e.childNodes].filter(x => x.nodeType === 1 || (x.nodeType === 3 && x.data.trim()));
  const uguali = (a, b) =>
    a.length === b.length && a.every((x, i) => x === b[i][0] && (x.nodeType === 3 || x.className === b[i][1]));
  const togli = o => {
    for (const [x, l, prima] of o.messi) x.style['margin' + l] = prima;
    o.messi = [];
  };
  // aggiunge n al margine che l'elemento ha già da quel lato; se è automatico dice di no
  const spingi = (o, x, l, n) => {
    if (!(x instanceof HTMLElement || x instanceof SVGElement) || x.matches(regole.auto[l]) || x.style['margin' + l] === 'auto')
      return false;
    const suo = o.messi.find(m => m[0] === x && m[1] === l),
      gia = suo ? suo[3] : px(getComputedStyle(x)['margin' + l]);
    if (!suo) o.messi.push([x, l, x.style['margin' + l], gia]);
    o.daFare.push([x, l, gia + n]);
    return true;
  };
  const scrivi = o => {
    for (const [x, l, n] of o.daFare) x.style['margin' + l] = `${n}px`;
    o.daFare = [];
  };
  // gli elementi che contano, nell'ordine in cui si vedono; quelli finti (::before, ::after) stanno ai bordi come null
  const elementi = (e, L) => {
    const V = L.map(x => {
      if (x.nodeType === 3) return [x, 0];
      const c = getComputedStyle(x);
      return c.display === 'none' || /absolute|fixed/.test(c.position) ? null : [x, +c.order || 0];
    }).filter(Boolean);
    if (V.some(x => x[1])) V.sort((a, b) => a[1] - b[1]);
    const finto = k => {
      if (!e.matches(regole.finti[k])) return false;
      const c = getComputedStyle(e, '::' + k);
      return c.content !== 'none' && c.content !== 'normal' && c.display !== 'none' && !/absolute|fixed/.test(c.position);
    };
    return [...(finto('before') ? [null] : []), ...V.map(x => x[0]), ...(finto('after') ? [null] : [])];
  };
  const tra = (o, a, b) => {
    // su più righe il margine sta dopo l'elemento, così la riga sotto parte dal bordo; su una riga sola prima di quello che segue
    const [dopo, prima] = o.lati;
    if (o.piega) return (a && spingi(o, a, dopo, o.g)) || (b && spingi(o, b, prima, o.g));
    return (b && spingi(o, b, prima, o.g)) || (a && spingi(o, a, dopo, o.g));
  };
  const posto = x => {
    if (x.nodeType === 1) return x.getBoundingClientRect();
    const r = document.createRange();
    r.selectNode(x);
    return r.getBoundingClientRect();
  };
  // a che riga sta ogni elemento: si va a capo quando il prossimo comincia più a sinistra di dove finiva questo
  const righe = o => {
    let n = 0,
      prima = null;
    return o.V.map(x => {
      if (!x) return n;
      const r = posto(x);
      if (prima && r.left < prima.right - 1 && r.top > prima.top + 1) n++;
      prima = r;
      return n;
    });
  };
  /* dove andrebbe a capo il browser nuovo, e quanto margine serve in fondo a ogni riga perché ci vada anche questo: di solito niente.
     Se qualcosa si allarga per riempire la riga la sua misura non dice niente, e si prende la riga in cui è finito */
  const conta = o => {
    const c = getComputedStyle(o.e),
      // la misura con i decimali; se la pagina sta entrando rimpicciolita (transform) si riporta a quella vera
      r = o.e.getBoundingClientRect(),
      scala = r.width / o.e.offsetWidth || 1,
      intera = Math.abs(scala - 1) < 0.01 ? 1 : scala,
      W =
        r.width / intera -
        ['paddingLeft', 'paddingRight', 'borderLeftWidth', 'borderRightWidth'].reduce((s, k) => s + px(c[k]), 0),
      E = o.V.map(x => x && (x.nodeType === 1 ? getComputedStyle(x) : 0)),
      w = o.V.map((x, i) =>
        x ? posto(x).width / intera + (E[i] ? suoi(o, x, 'Left', E[i]) + suoi(o, x, 'Right', E[i]) : 0) : 0,
      );
    o.dove = c.justifyContent;
    if (E.some(s => s && +s.flexGrow)) return [righe(o), {}];
    const L = [],
      resto = {};
    let n = 0,
      S = 0;
    w.forEach((x, i) => {
      if (i && S + o.g + x > W + 0.3) {
        resto[i - 1] = Math.max(0, Math.min(W - S - x + 1, W - S));
        n++;
        S = x;
      } else S += (i ? o.g : 0) + x;
      L.push(n);
    });
    return [L, resto];
  };
  // il margine che l'elemento ha di suo, senza quello messo qui
  const suoi = (o, x, l, c) => {
    const m = o.messi.find(m => m[0] === x && m[1] === l);
    return m ? m[3] : px(c['margin' + l]);
  };
  const largo = e => Math.round(e.clientWidth);
  const occhio = self.ResizeObserver
    ? new ResizeObserver(L => {
        for (const { target: e } of L) {
          const o = fatti.get(e);
          if (o && o.largo !== largo(e)) o.firma = '';
        }
        Spazi.metti();
      })
    : null;
  let guarda = null;
  Spazi.metti = () => {
    if (!document.body) return;
    if (!regole) leggi();
    aggiusta();
    const nuovi = [];
    for (const [e, o] of fatti)
      if (!e.isConnected) {
        occhio?.unobserve(e);
        fatti.delete(e);
      } else if (!e.matches(regole.spazio)) {
        togli(o);
        fatti.delete(e);
      }
    for (const e of document.querySelectorAll(regole.spazio)) {
      const f = firma(e),
        o = fatti.get(e),
        L = f || o ? figli(e) : [];
      if (o && o.firma === f && uguali(L, o.figli) && (!o.piega || o.righe + '' === righe(o) + '')) continue;
      if (o) togli(o);
      if (!f) fatti.delete(e);
      else nuovi.push([e, f, L]);
    }
    const O = nuovi.map(([e, f, L]) => {
      const [verso, a, r, k] = f.split('|'),
        riga = /^row/.test(verso),
        lati = riga ? ['Right', 'Left'] : ['Bottom', 'Top'];
      if (/reverse/.test(verso)) lati.reverse();
      const o = {
        e,
        firma: f,
        figli: L.map(x => [x, x.className]),
        lati,
        g: riga ? +k : +r,
        r: +r,
        piega: riga && a !== 'nowrap',
        messi: [],
        daFare: [],
        V: elementi(e, L),
        largo: largo(e),
      };
      if (o.g) o.V.forEach((x, i) => i && tra(o, o.V[i - 1], x));
      fatti.set(e, o);
      if (o.piega) occhio?.observe(e);
      return o;
    });
    O.forEach(scrivi);
    // chi va a capo: l'ultimo di ogni riga non ha niente dopo, e le righe sotto la prima si staccano
    const P = O.filter(o => o.piega && o.V.length > 1);
    for (const o of P) [o.righe, o.resto] = conta(o);
    for (const o of P)
      if (o.righe[o.righe.length - 1])
        o.V.forEach((x, i) => {
          const n = o.resto[i] || 0,
            inizio = o.righe.indexOf(o.righe[i]),
            a = o.V[inizio],
            meta = o.dove === 'center' && a && a.nodeType === 1;
          if (x && x.nodeType === 1 && o.righe[i + 1] > o.righe[i]) spingi(o, x, o.lati[0], meta ? n / 2 : n);
          if (n && meta) spingi(o, a, o.lati[1], n / 2);
          if (x && x.nodeType === 1 && o.righe[i] && o.r) spingi(o, x, 'Top', o.r);
        });
    P.forEach(scrivi);
    for (const o of P) o.righe = righe(o);
    guarda?.takeRecords();
  };
  addEventListener('resize', () => {
    for (const o of fatti.values()) o.firma = '';
    Spazi.metti();
  });
  addEventListener('DOMContentLoaded', () => {
    guarda = new MutationObserver(Spazi.metti);
    guarda.observe(document.body, {
      childList: true,
      characterData: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'hidden'],
    });
    Spazi.metti();
    document.fonts?.ready.then(Spazi.metti);
  });
}
