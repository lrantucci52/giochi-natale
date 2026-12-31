const TIPO = ['dado', 'oca', 're', 'palla'], P = TEMPI.passa, BO = TEMPI.boom;
Promise.all([document.fonts.load('40px Chango'), document.fonts.load('900 40px Grand')]).then(() => {
  const s = $('#s'), cielo = raggi($('#fondo'), 1920, 1080, 960, 640); const TM = 5.62; // l'istante in cui si cambia scena
  O(t => cielo(t, t < TM ? 0 : t > BO + .6 ? 0 : tra(t, 6.2, BO - .3, 1, 3, 'lin')));
  const fiocchi = el('', s); neve(fiocchi, 1920, 1080, 46, 9);
  const suolo = el(forma('M-40 900Q300 800 760 842T1500 830T1960 862L1960 1120L-40 1120z', '#fff', 12) + `<g opacity=".9">${''}</g><path d="M-40 1010Q500 940 1000 985T1960 960L1960 1120L-40 1120z" fill="#dfe6fb"/>`, s);
  // — prima pagina —
  const casa = el('', s), gioco = el('', s); O(t => { vedi(casa, t < TM); vedi(gioco, t >= TM); });
  const bPalo = el('', casa);
  // il cartello col codice: un'asse piantata nella neve
  const q = qrcode(0, 'M'); q.addData('https://lrantucci52.github.io/giochi-natale/t.html'); q.make(); const n = q.getModuleCount(); let d = ''; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
  const car = el(forma('M-26 0L26 0L22 300L-22 300z', '#b5682f') + forma('M-222 -466Q0 -480 226 -462L218 22Q0 34 -226 18z', '#fff', 13) + `<path d="M-222 -466Q0 -480 226 -462L225 -372Q0 -384 -223 -374z" fill="${ROSSO}" stroke="${I}" stroke-width="13" stroke-linejoin="round"/><text text-anchor="middle" y="-400" font-size="46" fill="#fff">Entra qui</text><g transform="translate(-172 -354) scale(${344 / n})" shape-rendering="crispEdges"><path d="${d}" fill="${I}"/></g>`, casa);
  O(t => { const y = tra(t, .75, 1.15, -900, 0, 'in'), w = t > 1.15 ? Math.sin((t - 1.15) * 22) * 7 * Math.exp(-(t - 1.15) * 4) : 0; car.setAttribute('transform', `translate(960 ${800 + y}) rotate(${w - 1.5})`); });
  const T = scritta(casa, 'Giochi di Natale', 960, 172, 174, { arco: 70 }); O(t => T.forEach(l => { const a = .1 + l.i * .045, k = tra(t, a, a + .75, 0, 1, 'el'), o = Math.max(0, Math.sin(t * 3.1 - l.i * .42)) ** 8 * 16; l.pos(0, -o, k, (1 - k) * 40); }));
  const XC = [262, 590, 1330, 1660], XG = [330, 750, 1170, 1590];
  const bCasa = pers('bomba', casa, 1500, 950, .62); // la bomba spunta dietro alla neve e poi salta addosso
  TIPO.forEach((k, i) => { const p = pers(k, casa, XC[i], 948, .84), nm = nastro(casa, NOMI[i], XC[i], 1008, 62), t0 = TEMPI.entra[i];
    O(t => { vedi(p.el, t > t0); vedi(nm.e, t > t0 + .38); if (t < t0) return; const u = t - t0, cade = tra(u, 0, .34, 900, 0, 'in'), sq = u > .34 ? Math.exp(-(u - .34) * 7) * Math.cos((u - .34) * 24) : 0, b = u - .9;
      const guarda = t > 4.45, sal = !guarda && b > 0 ? Math.abs(Math.sin(b * 5.2 + i)) * 26 : 0; const sa = Math.max(0, 1 - b * 1.2);
      p.posa({ t: t + i, salta: cade + sal, sx: 1 + sq * .34, sy: 1 - sq * .34 + (cade ? .16 : 0), r: Math.sin(t * 5.2 + i) * (guarda ? 1 : 3), bocca: guarda ? 'o' : u < .34 ? 'o' : 'ride', sguardo: guarda ? [i < 3 ? 1 : -1, .1] : [Math.sin(t * 1.3 + i) * .8, -.1], mani: cade ? [[-170, -420], [170, -420]] : guarda ? [[-150, -150], [150, -150]] : [[-172, -90 - 30 * Math.sin(t * 5.2 + i)], [i === 3 || i === 1 ? 178 : 176, -330 - 24 * Math.sin(t * 9 + i)]], giroM: [0, guarda ? 0 : 14 * Math.sin(t * 9 + i)] });
      const z = tra(t, t0 + .38, t0 + .8, 0, 1, 'el'); nm.pos(0, 0, Math.max(.001, z), i % 2 ? 1.5 : -2); }); });
  O(t => { const a = tra(t, 4.3, 4.6, 0, 1, 'back'), z = tra(t, 4.95, 5.5, 0, 1, 'in'); vedi(bCasa.el, t > 4.3); bCasa.posa({ t, x: 1010 - z * 50, y: 1120 + (1 - a) * 420 - Math.sin(z * Math.PI) * 420 + z * 720, s: .8 + z * 2.6, bocca: 'cattiva', sguardo: z ? [0, 0] : [-.4, -.5], mani: [[-215, -330], [215, -330]], piega: [-40, 40], ira: z * .5, r: Math.sin(t * 30) * 2 }); });
  // — il gioco —
  const PT = TIPO.map((k, i) => pers(k, gioco, XG[i], 948, .74)), NM = NOMI.map((x, i) => nastro(gioco, x, XG[i], 1010, 64)), bom = pers('bomba', gioco, 0, 0, .66); bom.el.querySelectorAll('.g0,.g1,.p0,.p1,.ombra').forEach(e => { e.style.display = 'none'; });
  const alto = { dado: -372, oca: -540, re: -505, palla: -500 }, sopra = i => ({ x: XG[i], y: 948 + (alto[TIPO[i]] + 60) * .74 });
  const dove = t => { if (t < 6.35) { const q = tra(t, 5.8, 6.35, 0, 1, 'lin'), S = sopra(1); return { x: 960 + (S.x - 960) * q, y: -300 + (S.y + 300) * q * q, r: q * 360, v: 1, i: 1 }; } let i = 1, o = { v: 0, r: 0 }; const D = .46; for (let j = 0; j < 2; j++) if (t >= P[j]) { i = j + 2; if (t < P[j] + D) { const q = (t - P[j]) / D, A = sopra(j + 1), B = sopra(j + 2); return { x: A.x + (B.x - A.x) * q, y: A.y + (B.y - A.y) * q - Math.sin(q * Math.PI) * 190, r: q * 360, v: 1, i, da: j + 1 }; } } const S = sopra(i); return { ...S, ...o, i }; };
  const an = t => tra(t, 6.4, BO, 0, 1, 'lin');
  PT.forEach((p, i) => O(t => { if (t < TM) return; const D = dove(t), mia = D.i === i && !D.v && t < BO, prende = D.v && D.i === i, a = an(t), dir = Math.sign(XG[D.i] - XG[i]); let arr = [6.35, P[0] + .46, P[1] + .46][i - 1], u = t - arr, sq = u > 0 && u < .8 ? Math.exp(-u * 7) * Math.cos(u * 24) : 0, tira = [9e9, P[0], P[1]][i] - t; if (i === 0 || i === 3) tira = 9; const car = tira > 0 && tira < .2 ? 1 - tira / .2 : 0, dopo = t > BO, su = (alto[k = TIPO[i]]) + 8; var k;
    if (dopo) { const nero = i === 3, b = t - BO - 1.2; p.posa({ t: t + i, nero, bocca: nero ? 'boh' : 'ride', salta: nero ? 0 : Math.abs(Math.sin(b * 7 + i)) * 30, r: nero ? Math.sin(t * 2) * 2 : Math.sin(t * 7 + i) * 4, sguardo: nero ? [0, 0] : [1, .1], mani: nero ? [[-165, -70], [165, -70]] : i % 2 ? [[-120, -190], [172, -300]] : [[-172, -100], [180, -230]], chiusi: nero && (b % 1.1) > .9 ? .92 : 0 }); return; }
    const m = mia || prende ? [[-112, su], [112, su]] : [[-150, -200 - 14 * Math.sin(t * 8 + i)], [150, -200 + 14 * Math.sin(t * 8 + i)]]; const tr = mia ? Math.sin(t * 50) * 1.6 * a : 0;
    p.posa({ t: t + i * 3, r: mia || prende ? tr : -dir * 6, sx: 1 + sq * .22 + car * .14, sy: 1 - sq * .22 - car * .16, mani: m, piega: mia || prende ? [-26, 26] : [36, -36], bocca: mia ? (a > .55 ? 'urla' : 'ansia') : prende ? 'o' : a > .5 ? 'ansia' : 'ride', sguardo: mia || prende ? [0, -1] : [dir, -.7], suda: mia ? .3 + a : 0 }); }));
  O(t => { if (t < TM) return; vedi(bom.el, t < BO + .05); const D = dove(t), a = an(t), pul = Math.max(0, Math.sin(t * (7 + 9 * a))); bom.posa({ t, x: D.x, y: D.y + 36, s: .66 * (1 + .09 * a * pul), r: D.r + (D.v ? 0 : Math.sin(t * 44) * 2.4 * a), bocca: a > .6 ? 'urla' : 'cattiva', ira: a * .95, mani: [[-205, -300 - 40 * pul], [205, -300 - 40 * pul]], piega: [-34, 34], sguardo: [0, .5] }); });
  NM.forEach((m, i) => O(t => { if (t < TM) return; const D = dove(t); m.pos(0, 0, (D.i === i && !D.v ? 1.14 : 1) * tra(t, 5.7 + i * .06, 6.2 + i * .06, .001, 1, 'el'), i % 2 ? 1.5 : -2); }));
  // il tema in un fumetto
  const tema = el(forma('M-640 -96Q-660 -112 -600 -114L600 -118Q652 -116 648 -70L656 66Q654 108 606 108L-606 112Q-656 112 -652 62z', '#fff', 13), gioco); [['Cose che trovi sotto', -14], ['un sedile dell’auto', 72]].forEach(([x, y]) => { tema.innerHTML += `<text text-anchor="middle" y="${y}" font-size="84" fill="${I}">${x}</text>`; });
  gioco.insertBefore(tema, gioco.firstChild);
  O(t => { const k = tra(t, 5.95, 6.5, .001, 1, 'back'); tema.setAttribute('transform', `translate(960 ${152 - (t > BO ? 600 : 0)}) rotate(-1) scale(${k})`); });
  sbuffi(gioco, XG[3], 640, BO + 1.3, 1, 8);
  const fine = el(forma('M-640 -96Q-660 -112 -600 -114L600 -118Q652 -116 648 -70L656 66Q654 108 606 108L-606 112Q-656 112 -652 62z', GIALLO, 13) + `<text text-anchor="middle" y="32" font-size="96" fill="${I}">Boom a Chiara!</text>`, gioco); O(t => { const k = tra(t, BO + 1.5, BO + 2, .001, 1, 'back'); vedi(fine, t > BO + 1.5); fine.setAttribute('transform', `translate(960 152) rotate(1) scale(${k})`); });
  scoppio(s, 1590 - 480, 520, 760, 330, BO);
  O(t => { const q = t - BO, a = q > 0 && q < .8 ? 30 * (1 - q / .8) : 0, k = Math.floor(t * 24); s.style.transform = a ? `translate(${(caso(k) - .5) * 2 * a}px,${(caso(k + 9) - .5) * 2 * a}px)` : ''; });
  iride(s, 1920, 1080, 5.05, TM, 6.15, [960, 640], [960, 560, 210]);
  parti(); window.PRONTO = 1; if (window.__t !== undefined) vai(window.__t);
});
