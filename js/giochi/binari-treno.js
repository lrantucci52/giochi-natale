// Binario morto, la TV: i due binari con chi ci sta sopra, il treno che parte, le squadre e il podio.
const Treno = {
  // la locomotiva, di lato, verso destra: il finestrino è vuoto, ci si affaccia chi guida
  svg: (() => {
    const I = '#1d1545',
      f = (d, c, w = 10) =>
        `<path d="${d}" fill="${c}" stroke="${I}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`,
      r = (d, w = 8, c = I) =>
        `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,
      ruota = (x, y, k, c = '#ff8a1c') =>
        `<g class="binru" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="${k}" fill="${c}" stroke="${I}" stroke-width="10"/><path d="M${x - k + 8} ${y}H${x + k - 8}M${x} ${y - k + 8}V${y + k - 8}" stroke="${I}" stroke-width="7"/><circle cx="${x}" cy="${y}" r="${k * 0.28}" fill="#fffaf0" stroke="${I}" stroke-width="6"/></g>`;
    return `<svg viewBox="0 0 420 330" aria-hidden="true">
<g class="binfumo">${[
      [278, 40, 26],
      [246, 18, 20],
      [216, 34, 14],
    ]
      .map(([x, y, k]) => `<circle cx="${x}" cy="${y}" r="${k}" fill="#fffaf0" stroke="${I}" stroke-width="8"/>`)
      .join('')}</g>
${f('M262 120V74L244 52H318L300 74V120z', '#3a3152')}${f('M190 118H356Q392 120 392 172Q392 226 356 228H190z', '#e2452f')}
${r('M226 122V224M340 122V224', 9, '#ffc51f')}${r('M226 118V228M340 118V228', 4)}
${f('M20 40Q110 14 200 40V64H20z', '#3a3152')}${f('M34 64H186V228H34z', '#c2301f')}${f('M56 84H164V158H56z', '#bfeaff', 9)}
${f('M34 182H186V204H34z', '#ffc51f', 7)}${f('M16 226H372V254H16z', '#3a3152')}${f('M360 236L412 288H336L330 254z', '#aaa7ba')}${r('M362 252L356 284M382 264L378 284', 6)}
${f('M382 132h20q10 0 10 14t-10 14h-20z', '#ffe27a', 8)}
${ruota(82, 268, 44)}${ruota(180, 268, 44)}${ruota(274, 280, 32, '#ffc51f')}${r('M82 268H180', 12)}${r('M82 268H180', 5, '#aaa7ba')}
<g class="binfac">${f('M356 158a17 17 0 1 0 .1 0z', '#fff', 7)}<circle cx="361" cy="177" r="8" fill="${I}"/>${f('M338 172Q340 156 357 157Q374 158 374 172z', '#e2452f', 7)}${r('M330 206Q350 216 374 202', 8)}</g></svg>`;
  })(),
  // che cosa c'è dietro: un deserto sul binario rosso, la città di notte sul blu. Pieno fino ai lati, si taglia da solo
  fondo: (() => {
    const s = (d, c) => `<path d="${d}" fill="${c}"/>`,
      cactus = (x, k, c) =>
        `<g transform="translate(${x} 200) scale(${k})">${s('M-8 0V-74a8 8 0 0 1 16 0V-44H18V-58a7 7 0 0 1 14 0V-32a6 6 0 0 1-6 6H8V0zM-8-20H-24a6 6 0 0 1-6-6V-46a7 7 0 0 1 14 0V-36H-8z', c)}</g>`,
      casa = ([x, w, h], i) =>
        s(`M${x} 200V${200 - h}h${w}V200z`, i % 2 ? '#a9c6f7' : '#b9d2fb') +
        [0, 1, 2, 3, 4, 5]
          .filter(k => (k * 7 + i * 3) % 4 < 2 && 26 + ((k / 2) | 0) * 26 < h - 20)
          .map(k => s(`M${x + 14 + (k % 2) * (w - 44)} ${200 - h + 16 + ((k / 2) | 0) * 26}h16v12h-16z`, '#fff3c4'))
          .join('');
    return [
      `<circle cx="770" cy="76" r="44" fill="#ffc98f"/>${s('M0 200V140Q90 92 190 128T400 104Q470 84 560 128T800 118Q920 92 1000 136V200z', '#ffc4b3')}${s('M128 200L150 92Q152 78 168 78H176Q178 62 190 62H236Q246 62 248 76H256Q268 78 270 92L296 200zM622 200L644 106Q646 94 660 94H668Q670 80 682 80H746Q756 80 758 96Q772 96 774 110L800 200z', '#ffb7a3')}${cactus(60, 0.9, '#f59c86')}${cactus(420, 0.7, '#f59c86')}${cactus(905, 1, '#f59c86')}`,
      `<circle cx="210" cy="80" r="28" fill="#fffaf0"/><circle cx="223" cy="74" r="25" fill="#cfe2ff"/>${[
        [0, 90, 92],
        [84, 70, 132],
        [262, 96, 104],
        [352, 74, 146],
        [520, 110, 88],
        [624, 76, 128],
        [694, 90, 104],
        [860, 76, 150],
        [930, 80, 96],
      ]
        .map(casa)
        .join('')}`,
    ].map(x => `<svg class="binfondo" viewBox="0 0 1000 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${x}</svg>`);
  })(),
  // la leva dello scambio: il braccio va verso il binario scelto
  leva: `<svg class="binleva" viewBox="0 0 200 200" aria-hidden="true"><g class="binbra"><path d="M62 128L150 128" stroke="#1d1545" stroke-width="26" stroke-linecap="round"/><path d="M62 128L150 128" stroke="#d9d6e6" stroke-width="10" stroke-linecap="round"/><circle cx="156" cy="128" r="23" fill="#e2452f" stroke="#1d1545" stroke-width="9"/></g><path d="M22 176Q22 92 62 92T102 176z" fill="#ffc51f" stroke="#1d1545" stroke-width="9" stroke-linejoin="round"/><circle cx="62" cy="130" r="11" fill="#1d1545"/><path d="M8 178H116" stroke="#1d1545" stroke-width="16" stroke-linecap="round"/></svg>`,
  tomba:
    '<svg class="bintomba" viewBox="0 0 120 100" aria-hidden="true"><path d="M22 92V44Q22 8 60 8T98 44V92z" fill="#bdb9cd" stroke="#1d1545" stroke-width="6" stroke-linejoin="round"/><path d="M84 88V44Q84 24 70 17Q94 20 94 46V88z" fill="#9691ad"/><text x="58" y="58" text-anchor="middle">RIP</text><path d="M40 70H76" stroke="#1d1545" stroke-width="5" stroke-linecap="round"/><path d="M8 94Q14 74 24 90Q30 78 38 92M84 92Q92 76 98 90Q106 78 112 94" fill="#3fc46a" stroke="#1d1545" stroke-width="5" stroke-linejoin="round"/></svg>',
  suona() {
    beep(620, 0.5, 'square', 0.16);
    beep(780, 0.5, 'square', 0.12);
    setTimeout(() => S.R?.s === 'treno' && buzz(), calm ? 100 : 2300);
  },
  // il treno, con la faccia di chi guida al finestrino
  html: R => `<div class="bintreno"><span class="binmac">${av(R.mac)}</span>${Treno.svg}</div>`,
};
// da quanto è cominciato un movimento: se la pagina si ridisegna a metà non riparte da capo
const binDa = R => `--t:-${Math.max(0, Math.min(60000, Date.now() - (R.quando || 0)))}ms`;
const binPosti = (R, a) => {
  const nuovo = Date.now() - (R.quando || 0) < 1400 && R.s !== 'treno' && R.s !== 'ris';
  return [0, 1, 2]
    .map(b => {
      const x = R.tr[a][b];
      if (!x) return `<div class="binp vuoto"><span>${b === 2 && R.tr[a][1] ? 'Qui arriva un colpevole' : ''}</span></div>`;
      const c = TESTI.passeggeri[x.i],
        su = R.nuovi.includes([a, b].join()),
        testi = [binTesto(R, x.i), ...x.m.map(i => binTesto(R, i))],
        lungo = testi.join('').length + testi.length * 12; // in una carta con due modifiche le scritte si stringono
      return `<div class="binp ${c.m === 'c' ? 'col' : ''} ${su && nuovo ? 'nuovo' : ''} ${su ? 'fresco' : ''}" style="--b:${b}"><span class="binfig">${Passeggeri.svg(c.d, c.m === 'c')}${R.s === 'ris' && R.via === a ? Treno.tomba : ''}</span><div class="bincart ${lungo > 165 ? 'molto' : lungo > 118 ? 'poco' : ''}"><b>${esc(testi[0])}</b>${testi
        .slice(1)
        .map(t => `<small>${esc(t)}</small>`)
        .join('')}</div></div>`;
    })
    .join('');
};
const binTesta = (R, a) => {
  const L = R.sq[a],
    stato = binAdesso(R)
      ? R.gio[a]
        ? `<i class="ok">${ico('check')}Pronti</i>`
        : '<i>Scelgono…</i>'
      : R.s === 'arringa' && R.tu === a
        ? '<i class="ok">Parlate voi</i>'
        : '';
  return `<header><b>Squadra ${Passeggeri.SQ[a].toLowerCase()}</b><span class="binfacce">${L.slice(0, 8).map(av).join('')}${L.length > 8 ? `<small>+${L.length - 8}</small>` : ''}</span>${binAdesso(R) ? `<small class="capo2">${ico('crown')}${N(R.cp[a])}</small>` : ''}${stato}</header>`;
};
const binTreniView = R => {
  const mac = `<b>${N(R.mac)}</b>`,
    p = binPresta(R),
    manca = binAdesso(R) ? [0, 1].filter(t => !R.gio[t]) : [],
    fermo = altro(binAdesso(R) ? btn('binS', 'Sceglie il caso per chi manca', 'sm') : '', btn('binX', 'Finiamo qui', 'sm')),
    testo =
      R.s === 'arringa'
        ? R.tu == null
          ? `Convincete ${mac}: il treno deve passare dagli altri`
          : `Parla la squadra ${Passeggeri.SQ[R.tu].toLowerCase()}`
        : R.s === 'decidi'
          ? `${mac}, tira la leva`
          : R.s === 'treno'
            ? `${mac} ha deciso…`
            : R.s === 'ris'
              ? `Sotto ci finisce la squadra ${Passeggeri.SQ[R.via].toLowerCase()}`
              : R.s === 'posa'
                ? { col: 'Un innocente per binario', mod: 'E adesso un colpevole per binario' }[R.poiF]
                : p
                  ? `Passate il telefono di <b>${N(p.su)}</b> a <b>${N(R.cp[p.t])}</b>`
                  : {
                      inn: 'Ogni squadra mette un innocente sul suo binario',
                      col: 'Ora un colpevole sul binario degli altri',
                      mod: 'Ora una modifica a chi si vuole',
                    }[R.s],
    tasti =
      R.s === 'posa'
        ? row(btn('binP2', R.poiF === 'col' ? 'Avanti: i colpevoli' : 'Avanti: le modifiche', 'pri'), fermo)
        : ['arringa', 'decidi'].includes(R.s)
          ? row(btn('binL', 'Binario rosso', 'binr', 0), btn('binL', 'Binario blu', 'binb', 1), fermo)
          : R.s === 'ris'
            ? `${sorsoView(R, R.sotto)}${row(btn('binN', binFinito(R) ? 'Chi ha vinto?' : 'Prossimo turno', 'pri'), binFinito(R) ? '' : fermo)}`
            : R.s === 'treno'
              ? '<div class="binpausa"></div>'
              : row(manca.length ? fermo : '');
  return `<div class="binari s-${R.s} ${R.via == null ? '' : `via${R.via}`}" style="${binDa(R)}"><div class="bintop"><span class="bingui">${av(R.mac)}<span><small>Turno ${R.n}, guida</small><b>${N(R.mac)}</b></span></span><p class="binfase">${testo}</p>${R.end || R.rest != null ? (R.s === 'treno' ? '' : `<div class="bintempo">${time('breve')}</div>`) : ''}</div><div class="binscena"><svg class="binbivio" viewBox="0 0 200 400" preserveAspectRatio="none" aria-hidden="true">${['trav', 'nero', 'ferro'].map(k => `<path class="${k} v1" d="M0 205H30C130 205 70 381 200 381"/><path class="${k} v0" d="M0 205H30C110 205 90 181 200 181"/>`).join('')}</svg>${Treno.leva}${[0, 1].map(a => `<section class="binlin l${a}">${binTesta(R, a)}<div class="binposti">${Treno.fondo[a]}${binPosti(R, a)}</div></section>`).join('')}${Treno.html(R)}</div>${tasti}</div>`;
};
const binSquadreView = R => {
  const scelta = S.bin.c === 'voi';
  return `<div class="binsq"><div class="binguida ${R.sq[0].length > 7 ? 'tanti' : ''}">${Treno.html(R)}<div><p class="mid mu">Turno ${R.n}. Guida il treno</p><p class="big">${N(R.mac)}</p></div></div><div class="bindue">${[
    0, 1,
  ]
    .map(
      a =>
        `<section class="binteam l${a}"><h3>Squadra ${Passeggeri.SQ[a].toLowerCase()}</h3><div class="row ${R.sq[a].length > 7 ? 'many' : ''}">${R.sq[
          a
        ]
          .map(i => {
            const t = R.cp[a] === i ? `<small class="capo2 cap">${ico('crown')}capitano</small>` : '';
            return scelta ? chip(i, 'binCp', R.cp[a] === i, t) : tag(i, t);
          })
          .join('')}</div></section>`,
    )
    .join(
      '',
    )}</div>${scelta ? mid('Per cambiare capitano toccate un nome', 'mu') : ''}${row(btn('binV', 'Si parte', 'pri'), R.giocati ? altro(btn('binX', 'Finiamo qui', 'sm')) : '')}</div>`;
};
const binFineView = R => {
  if (!R.giocati) return `${big('Nessun turno giocato')}${again('Altra partita')}`;
  const lv = binLivelli(R),
    c = k => {
      const L = lv.length > k ? binOrdine(R).filter(i => R.morti[i] === lv[k]) : [];
      return Podio.gradino(k, L, lv[k] ? `sotto ${volte(lv[k])}` : 'mai sotto');
    };
  return `<div class="finale ${Podio.classe()}"><div class="podio">${c(1)}${c(0)}${c(2)}</div>${lv.length > 2 ? binClassifica(R, i => R.morti[i] > lv[2]) : ''}</div>${mid(`Vince chi è finito sotto meno volte${seGara('. In classifica 3 punti al primo, 2 al secondo, 1 al terzo')}`, 'mu')}${again('Altra partita')}`;
};
