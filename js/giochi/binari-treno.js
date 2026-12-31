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
      return `<div class="binp ${c.m === 'c' ? 'col' : ''} ${su && nuovo ? 'nuovo' : ''} ${su ? 'fresco' : ''}" style="--b:${b}"><span class="binfig">${Passeggeri.svg(c.d, c.m === 'c')}</span><div class="bincart ${lungo > 185 ? 'molto' : lungo > 118 ? 'poco' : ''}"><b>${esc(testi[0])}</b>${testi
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
  return `<div class="binari s-${R.s} ${R.via == null ? '' : `via${R.via}`}" style="${binDa(R)}"><div class="bintop"><span class="bingui">${av(R.mac)}<span><small>Turno ${R.n}, guida</small><b>${N(R.mac)}</b></span></span><p class="binfase">${testo}</p>${R.end || R.rest != null ? (R.s === 'treno' ? '' : `<div class="bintempo">${time('breve')}</div>`) : ''}</div><div class="binscena"><svg class="binbivio" viewBox="0 0 200 400" preserveAspectRatio="none" aria-hidden="true"><path d="M0 214H40C110 214 90 188 200 188M0 214H40C120 214 80 388 200 388"/></svg>${[0, 1].map(a => `<section class="binlin l${a}">${binTesta(R, a)}<div class="binposti">${binPosti(R, a)}</div></section>`).join('')}${Treno.html(R)}</div>${tasti}</div>`;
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
