// Secret Santa: estrazione, abbinamenti segreti, voti ai regali da 1 a 100.
const santaNext = () => {
  const s = S.santa,
    j = s.o.findIndex((id, i) => i > s.k && P(id) && !P(id).off);
  s.st = 0;
  s.val = 50;
  if (j < 0) {
    s.k = s.o.length;
    jingle();
    return;
  }
  s.k++;
  [s.o[s.k], s.o[j]] = [s.o[j], s.o[s.k]];
  S.spinS = 1;
  good();
};
const santaRank = () => {
  const v = Object.entries(S.santa?.v || {}).sort((a, b) => b[1].v - a[1].v),
    due = v.length > 9;
  return v.length
    ? `<div class="${due ? 'col2' : ''} ${v.length > 20 ? 'tre' : ''}" style="width:min(100%,${v.length > 20 ? 120 : due ? 90 : 60}rem);text-align:left">${v.map(([r, x]) => `<div class="bar" style="--h:${x.g ? col(x.g) : '#8e8e93'}"><span class="p"><span>${x.g ? N(x.g) : 'Regalo misterioso'}<small>scartato da ${N(r)}${x.n > 1 ? `, ${x.n} voti` : ''}</small></span></span><i style="width:${x.v}%"></i><input type="number" min="1" max="100" id="v${r}" data-voto="${r}" value="${x.v}" aria-label="Voto al regalo scartato da ${N(r)}"></div>`).join('')}</div>`
    : '';
};
// voti di tutti a un regalo: chi l'ha portato non conta, il risultato è la media
const santaMedia = (vt, g) => {
  const v = Object.keys(vt)
    .filter(i => i !== g)
    .map(i => vt[i]);
  return v.length ? { v: Math.round(v.reduce((a, x) => a + x, 0) / v.length), n: v.length } : null;
};
const santaSegna = (id, v) => {
  const s = S.santa,
    k = s.k;
  s.vt[id] = Math.min(100, Math.max(1, Math.round(+v) || 1));
  if (presenti().every(p => p.id in s.vt))
    setTimeout(() => {
      if (S.santa === s && s.k === k && s.st === 1 && S.santaT && S.view === 'santa' && !side) {
        ACT.santaVoto();
        render({});
      }
    }, 800);
};
const perChi = id => Object.keys(S.santa.from).find(r => S.santa.from[r] === id);
const santaTel = id => {
  const s = S.santa;
  if (!s) return null;
  if (s.ph === 'read' && s.o.includes(id))
    return {
      v: 'segreto',
      k: 'sr' + s.id,
      t: 'Secret Santa',
      my: s.vis[id] || null,
      l: 'Il tuo regalo è per',
      w: name(perChi(id)),
    };
  if (s.ph === 'open' && s.st === 1 && S.santaT)
    return {
      v: 'voto',
      k: 'st' + s.id + '.' + s.k,
      t: s.o[s.k] === id ? 'Che voto dai al tuo regalo?' : `Che voto dai al regalo scartato da ${name(s.o[s.k])}?`,
      s:
        s.from?.[s.o[s.k]] === id
          ? 'L’hai portato tu: vota lo stesso, ma il tuo voto non conta.'
          : 'Vota anche chi guarda: alla fine si fa la media.',
      my: s.vt[id] ?? null,
    };
  if (s.ph === 'open' && s.st === 1 && s.o[s.k] === id)
    return { v: 'voto', k: 'sv' + s.id + '.' + s.k, t: 'Che voto dai al regalo?' };
  if (s.ph === 'open' && s.st === 0 && s.o[s.k] === id)
    return {
      v: 'attesa',
      t: 'Tocca a te!',
      s: s.m === 'pacco' ? `Scarta il pacco portato da ${name(s.from[id])}.` : 'Vai sotto l’albero e scarta un pacco.',
    };
  return null;
};
const santaVoto = (id, k, v) => {
  const s = S.santa,
    c = santaTel(id);
  if (!c || c.k !== k) return;
  if (c.v === 'segreto') s.vis[id] = true;
  else if (Number.isFinite(+v) && S.santaT) santaSegna(id, v);
  else if (Number.isFinite(+v)) {
    s.val = Math.min(100, Math.max(1, Math.round(+v)));
    ACT.santaVoto();
  }
};
const santaChi = () =>
  row(
    '<span class="mu">Chi vota i regali?</span>',
    seg(
      'santaT',
      [
        [0, 'Solo chi lo riceve'],
        [1, 'Tutti, si fa la media'],
      ],
      S.santaT ? 1 : 0,
    ),
  );
const santaTutti = (s, id) => {
  const L = presenti(),
    n = L.filter(p => p.id in s.vt).length,
    m = P(s.man) && !P(s.man).off ? s.man : null;
  return `${big(`Che voto date al regalo scartato da ${N(id)}?`, 'l')}<div class="vota">${L.map(p => {
    const c = p.id in s.vt ? 'si' : '';
    return tel(p.id)
      ? `<div class="${c}">${av(p.id)}${N(p.id)}</div>`
      : `<button class="voce ${c}" data-a="santaM" data-v="${p.id}" aria-pressed="${m === p.id}" aria-label="${N(p.id)}, senza telefono: segna il voto">${av(p.id)}${N(p.id)}</button>`;
  }).join('')}</div>${
    m
      ? `<div class="card" style="width:min(100%,46rem)">${mid(`Il voto di ${N(m)}`)}<p class="clock" id="voto">${s.val}</p><input type="range" id="votoR" min="1" max="100" value="${s.val}" aria-label="Voto di ${N(m)}, da 1 a 100">${btn('santaS', 'Segna', 'pri')}</div>`
      : `${L.some(p => !tel(p.id)) ? '<p class="rule">Chi è senza telefono: tocca il suo nome e segna qui il voto.</p>' : ''}${btn('santaVoto', `Chiudi il voto: ${n} di ${L.length}`, n === L.length ? 'pri' : '')}`
  }`;
};
const santaView = () => {
  const s = S.santa,
    bye = btn('santa', sure === 'santa' ? 'Tocca ancora: si cancellano voti ed estrazione' : 'Ricomincia da capo', 'sm');
  if (!s)
    return `<div class="stage"><h2>Come fate il Secret Santa?</h2><div class="opts">${[
      [
        'ordine',
        'Chi scarta adesso',
        'Estrae una persona alla volta, che va sotto l’albero e sceglie un pacco. Se è il suo, lo cambia.',
      ],
      [
        'pacco',
        'Chi scarta e quale pacco',
        'Ognuno ha portato un regalo. Estrae chi scarta e di chi è il pacco, mai il proprio.',
      ],
      [
        'segreto',
        'Abbinamenti segreti',
        'Prima decide chi fa il regalo a chi, sul telefono o uno alla volta davanti alla TV. Poi, quando i pacchi sono pronti, si scarta.',
      ],
    ]
      .map(x => `<button class="opt" data-a="santa" data-v="${x[0]}"><b>${x[1]}</b>${x[2]}</button>`)
      .join(
        '',
      )}</div>${santaChi()}<p class="rule">Ogni regalo prende un voto da 1 a 100. Alla fine esce la classifica dei regali.</p></div>`;
  const id = s.o[s.k];
  if (s.ph === 'read') {
    const senza = s.o.filter(i => P(i) && !tel(i) && !s.vis[i]),
      tutti = s.o.every(i => !P(i) || s.vis[i]);
    return `<div class="stage">${
      tutti
        ? `<h2>Tutti sanno a chi fare il regalo</h2>${mid('Quando i pacchi sono pronti, tornate qui per scartarli.', 'mu')}${btn('santaOpen', 'È il momento: si scarta', 'pri')}`
        : `${
            s.o.some(tel)
              ? `${senza.length ? '' : big('Guardate il telefono', 'l')}<div class="vota">${s.o
                  .filter(tel)
                  .map(i => `<div class="${s.vis[i] ? 'si' : ''}">${av(i)}${N(i)}</div>`)
                  .join('')}</div>`
              : ''
          }${senza.length ? (s.show ? `${mid(`${N(senza[0])}, il tuo regalo è per`)}${card(N(perChi(senza[0])))}${btn('santaRead', 'Ho letto, nascondi', 'pri', senza[0])}` : `${avviso('Tutti girati! Guarda la TV solo')}${big(N(senza[0]))}${btn('santaShow', 'Mostra il mio nome', 'pri')}`) : ''}`
    }${bye}</div>`;
  }
  if (s.k < 0)
    return `<div class="stage"><h2>Pronti sotto l’albero?</h2>${btn('santaNext', 'Estrai la prima persona', 'pri')}${santaChi()}${s.m === 'ordine' ? '<p class="rule">Variante con furto: invece di prendere un pacco nuovo si può rubare un regalo già aperto. Chi lo perde sceglie subito un altro pacco. Nello stesso turno un regalo si ruba una volta sola, e dopo tre furti il turno finisce. Alla fine chi ha scartato per primo può fare un ultimo scambio. In questo caso date i voti alla fine.</p>' : ''}${bye}</div>`;
  if (s.k >= s.o.length) {
    const b = Object.values(s.v),
      m = Math.max(...b.map(x => x.v)),
      w = [...new Set(b.filter(x => x.v === m && x.g).map(x => x.g))];
    return `<div class="stage"><h2>${w.length ? `Miglior regalo: ${NN(w)}, ${m} su 100` : 'I pacchi sono finiti. Buon Natale!'}</h2>${santaRank()}${bye}</div>`;
  }
  const g = s.from?.[id],
    more = s.o.some((x, i) => i > s.k && P(x) && !P(x).off);
  return `<div class="stage">${
    s.st === 0
      ? `<div class="uscito">${av(id)}${mid('Sotto l’albero va', 'mu')}<p class="big draw">${N(id)}</p></div>${s.m === 'pacco' ? `<div class="card">${mid(`e scarta il pacco portato da <b>${N(g)}</b>`)}</div>` : ''}${row(btn('santaSt', 'Scartato! Ora il voto', 'pri', 1), btn('santaNext', 'Senza voto, avanti'))}`
      : s.st === 1 && S.santaT
        ? santaTutti(s, id)
        : s.st === 1
          ? `${mid(`${N(id)}, che voto dai al regalo?${tel(id) ? ' Puoi farlo dal telefono' : ''}`)}<p class="clock" id="voto">${s.val}</p><input type="range" id="votoR" style="max-width:44rem" min="1" max="100" value="${s.val}" aria-label="Voto da 1 a 100">${btn('santaVoto', 'Conferma il voto', 'pri')}`
          : s.st === 2
            ? `${mid('Chi l’aveva portato?')}${pick(
                S.people.filter(p => p.id !== id),
                'santaG',
                [],
              )}${btn('santaG', 'Non si sa', '', '')}`
            : `${big(`<span data-conta="${s.v[id].v}">${s.v[id].v}</span> su 100`)}${mid(s.v[id].g ? `al regalo di <b>${N(s.v[id].g)}</b>` : 'al regalo misterioso')}${s.v[id].n > 1 ? mid(`Media di ${s.v[id].n} voti`, 'mu') : ''}${btn('santaNext', more ? 'Estrai ancora' : 'Vedi la classifica finale', 'pri')}`
  }
    ${s.st === 3 ? santaRank() : ''}<p class="rule">Pacco ${s.k + 1} di ${s.o.length}</p>${bye}</div>`;
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  santa: v => {
    if (!v) {
      if (sure !== 'santa') {
        sure = 'santa';
        return 1;
      }
      S.santa = null;
      return;
    }
    if (presenti().length < 3) provaInizia(6);
    const c = mix(presenti()).map(p => p.id),
      from = v === 'ordine' ? null : {};
    if (from) c.forEach((x, i) => (from[x] = c[(i + 1) % c.length]));
    S.santa = {
      id: ++S.bn,
      ...(S.prova ? { prova: 1 } : {}),
      m: v,
      o: mix(c),
      from,
      k: v === 'segreto' ? 0 : -1,
      ph: v === 'segreto' ? 'read' : 'open',
      v: {},
      vis: {},
      st: 0,
      val: 50,
    };
  },
  santaShow: () => (S.santa.show = 1),
  santaRead: v => {
    S.santa.show = 0;
    S.santa.vis[v] = true;
  },
  santaOpen: () => Object.assign(S.santa, { ph: 'open', k: -1, o: mix(S.santa.o) }),
  santaNext,
  santaSt: v => Object.assign(S.santa, { st: +v, vt: {}, man: null, val: 50 }),
  santaT: v => (S.santaT = !!+v),
  santaM: v => Object.assign(S.santa, { man: S.santa.man === v ? null : v, val: S.santa.vt[v] ?? 50 }),
  santaS: () => {
    const s = S.santa;
    santaSegna(s.man, s.val);
    s.man = null;
  },
  santaVoto: () => {
    const s = S.santa,
      id = s.o[s.k],
      g = s.from?.[id] || null;
    if (S.santaT) {
      const x = santaMedia(s.vt, g);
      if (!x) return say('Manca ancora un voto');
      s.v[id] = { ...x, g, vt: s.vt };
    } else s.v[id] = { v: s.val, g };
    s.st = s.from ? 3 : 2;
  },
  santaG: v => {
    const s = S.santa;
    const x = s.v[s.o[s.k]];
    x.g = v || null;
    if (x.vt) Object.assign(x, santaMedia(x.vt, x.g)); // chi l'ha portato non conta nella media
    s.st = 3;
  },
});
