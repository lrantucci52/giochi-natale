pronti(() => {
  const s = $('#s'), W = 1920, H = 1080, BO = TEMPI.boom, P = TEMPI.passa, TM = 5.5;
  const casa = nodo('g', {}, s), gioco = nodo('g', {}, s); O(t => { vedi(casa, t < TM); vedi(gioco, t >= TM && t < BO); });
  // — prima pagina: tre righe che riempiono lo schermo; il codice è una lettera come le altre —
  const f1 = blocco(casa, ROSSO), f2 = blocco(casa, BIANCO), f3 = blocco(casa, NERO), g1 = parola(casa, 'GIOCHI', BIANCO), di = parola(casa, 'DI', ROSSO), na = parola(casa, 'NATALE', NERO);
  const q = qrcode(0, 'M'); q.addData('https://lrantucci52.github.io/giochi-natale/t.html'); q.make(); const n = q.getModuleCount(); let d = ''; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1.02v1.02h-1.02z`;
  const qr = nodo('g', {}, casa); nodo('path', { d, fill: NERO }, qr); const inq = parola(casa, 'INQUADRA ED ENTRA', GIALLO, { gap: .06 });
  const celle = NOMI.map(x => [blocco(casa, COLORI[x]), parola(casa, x.toUpperCase(), x === 'Marco' ? NERO : BIANCO, { gap: .05 })]);
  O(t => { if (t >= TM) return; const a = tra(t, .15, .7, -W, 0, 'out5'), b = tra(t, .4, .95, W, 0, 'out5'), c = tra(t, .7, 1.15, 240, 0, 'out5'), A = 408, B = 402, onda = .1 + .42 * tra(t, .5, 1.6), z = 34;
    f1.pos(0 + a, 0, W, A); g1.pos(z + a, z, W - 2 * z, A - 2 * z, t, onda);
    const lq = B - 2 * 26; f2.pos(b, A, W, B); di.pos(z + b, A + z, 150, B - 2 * z, t, .15); na.pos(z + 176 + b, A + z, W - 2 * z - 176 - lq - 40, B - 2 * z, t + 1.4, onda * .8); at(qr, 'transform', `translate(${num(W - lq - 30 + b)} ${A + 26}) scale(${num(lq / n)})`);
    const Y = A + B, h = H - Y; f3.pos(0, Y + c, W, h + 5); const L = TEMPI.entra.map(e => tra(t, e, e + .42, 0, 1, 'out5')), tot = L.reduce((x, y) => x + y, 0), lib = 1 - tra(t, TEMPI.entra[0], TEMPI.entra[0] + .5, 0, 1, 'out5'); vedi(inq.e, lib > .02); if (lib > .02) inq.pos(z, Y + c + 62, W * lib - 2 * z, h - 124, t, .12); let X = W * lib; const lar = W - X;
    celle.forEach(([bl, p], i) => { const w = tot ? lar * L[i] / tot : 0; bl.pos(X, Y, w + 1, h + 5); vedi(p.e, w > 90); if (w > 90) p.pos(X + 26, Y + 50, w - 52, h - 100, t * 1.4 + i, .16 + .5 * Math.max(0, 1 - (t - TEMPI.entra[i]) * 1.2)); X += w; }); });
  // la O di GIOCHI si stacca, diventa la bomba e copre tutto
  // — il gioco: il tema in tre righe, e sotto il nome di chi ha la bomba. La bomba è una O nera —
  const giro = nodo('g', {}, gioco), ft = blocco(giro, GIALLO), righe = ['COSE CHE TROVI', 'SOTTO UN SEDILE', 'DELL’AUTO'].map(r => parola(giro, r, NERO, { gap: .05, spazio: 30 }));
  const strisce = [1, 2, 3].map(i => { const G = nodo('g', {}, giro); return { b: blocco(G, COLORI[NOMI[i]]), p: parola(G, NOMI[i].toUpperCase(), BIANCO, { gap: .03 }), e: G }; }), boc = tondo(giro, NERO), lum = nodo('path', { fill: BIANCO }, giro);
  const dado = t => { let i = 0, k = 1; P.forEach((p, j) => { if (t >= p) { i = j + 1; k = tra(t, p, p + .42, 0, 1, 'io'); } }); return { i, k }; };
  O(t => { if (t < TM || t >= BO) return; const an = tra(t, 6.6, BO, 0, 1, 'lin'), ap = tra(t, TM + .1, 6.3, 0, 1, 'out5'); at(giro, 'transform', `rotate(${num(-3.2 * ap + Math.sin(t * 38) * .35 * an * an)} 960 540)`);
    ft.pos(-100, -100, 2200, 740); const h = 158; righe.forEach((r, i) => { const e = tra(t, TM + .1 + i * .09, TM + .75 + i * .09, i % 2 ? 1 : -1, 0, 'out5'); r.pos(96 + e * 2200, 84 + i * (h + 22), 1728, h, t * (1 + an * 2), .06 + an * .14); });
    const D = dado(t), Y = 638, hh = 410, su = tra(t, TM + .2, 6.2, 560, 0, 'out5'); strisce.forEach((S, i) => { const x = i === D.i ? (1 - D.k) * 2200 * (D.i ? 1 : 0) : i === D.i - 1 ? -D.k * 2200 : 9e3; vedi(S.e, x < 3e3); if (x > 3e3) return; S.b.pos(x - 100, Y + su, 2230, hh + 160); S.p.pos(x + 96, Y + 44 + su, 1270 - 90 * an, hh - 88, t * (1.6 + 3 * an), .12 + .3 * an); });
    const pul = Math.pow(Math.max(0, Math.sin(t * (6 + 9 * an))), 2), r = (178 + 50 * an + 24 * pul * (.4 + an)) * tra(t, TM, 6.2, 6.2, 1, 'out5'), sp = D.k < 1 && D.i ? Math.sin(D.k * Math.PI) : 0, bx = 1624 - sp * 420, by = Y + 205 + su * .2 - sp * 60; boc.pos(bx, by, r); vedi(lum, t > 6.1); at(lum, 'd', arcoLuce(r)); at(lum, 'transform', `translate(${num(bx)} ${num(by)}) rotate(${num(D.i * 360 + (D.k - 1) * (D.i ? 360 : 0))})`); });
  const arcoLuce = r => { const R = r * .72, w = r * .13; return `M${num(-R)} 0A${num(R)} ${num(R)} 0 0 1 ${num(-R * .3)} ${num(-R * .954)}L${num(-(R - w) * .3)} ${num(-(R - w) * .954)}A${num(R - w)} ${num(R - w)} 0 0 0 ${num(-(R - w))} 0z`; };
  // il passaggio: il tondo nero parte dalla O e copre la prima pagina
  const cop = tondo(s, NERO); O(t => { const v = t > 4.75 && t < TM + .02; vedi(cop.e, v); if (v) cop.pos(960 - 60 * (1 - tra(t, 4.75, 5.4)), 204 + 336 * tra(t, 4.9, 5.4), tra(t, 4.75, 5.02, 0, 230, 'back') + tra(t, 5.1, 5.45, 0, 1250, 'in')); });
  scoppio(s, W, H, BO, 1.35, ['BOOM']);
  // — l'esito: il nome crolla —
  const fine = nodo('g', {}, s), ff = blocco(fine, BLU), im = parola(fine, 'SCOPPIATA IN MANO A', BIANCO, { gap: .06 }), ch = [...'CHIARA'].map(c => lettera(fine, c, BIANCO)), fr = tondo(fine, NERO);
  const tr = TEMPI.boom + 1.35, PESI = [1.05, 1.1, .55, 1.15, 1.05, 1.15]; O(t => { vedi(fine, t >= tr); if (t < tr) return; ff.pos(-10, -10, 1940, 1100); im.pos(50, 50, tra(t, tr, tr + .5, 300, 1820, 'out5'), 210, t, .05); fr.pos(960, 1290, tra(t, tr, tr + .5, 1500, 330, 'out5')); vedi(fr.e, 0); let X = 50; const S = PESI.reduce((a, b) => a + b, 0);
    ch.forEach((l, i) => { const w = 1820 / S * PESI[i], q = t - tr - .45 - i * .07, giu = Math.min(1, Math.max(0, q / .5)), an = [-14, 9, -24, 17, -8, 21][i] * C2(giu), H1 = 700; l.metti(X + 12, 310 + [18, 34, 60, 46, 22, 58][i] * C2(giu), w - 24, (H1) * (1 - .12 * C2(giu)), an * .62); X += w; }); });
  const C2 = x => { const n = 7.5625, d = 2.75; return x < 1 / d ? n * x * x : x < 2 / d ? n * (x -= 1.5 / d) * x + .75 : x < 2.5 / d ? n * (x -= 2.25 / d) * x + .9375 : n * (x -= 2.625 / d) * x + .984375; };
});
