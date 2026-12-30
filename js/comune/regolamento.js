// Il regolamento di un gioco, da leggere prima e durante: sulla TV con «Regole», sul telefono con il libretto in alto.
// I testi stanno in js/testi/regole.js: { scopo, chi, parti, scelte, nostre, fonte }. Il telefono li prende (pronti/regole.js) solo se servono.
// ora: le scelte di questa partita [[titolo, pulsante acceso]], con le stesse parole dei pulsanti; tempo: quello scelto, a parole.
const REGOLE = {};
const Regolamento = {
  html(g, nome, tempo, ora = []) {
    const x = REGOLE[g];
    if (!x) return '';
    const testo = t =>
        t
          .replaceAll('{tempo}', tempo || '')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'),
      parte = (t, L, c = '') => `<section class="${c}"><h3>${t}</h3><ul>${L.map(f => `<li>${f}</li>`).join('')}</ul></section>`,
      // quelle uguali in tutti i giochi (difficoltà, punti, tono) non cambiano le regole: si leggono solo prima di partire
      comuni = (REGOLE.comuni?.scelte || []).filter(y => !x.scelte.some(s => s.t === y.t)).map(y => y.t),
      adesso = ora
        .filter(([t]) => !comuni.includes(t))
        .map(([t, b]) => {
          const s = x.scelte.find(y => y.t === t),
            o = s?.o?.find(y => y[0] === b);
          return `<b>${testo(t)}: ${testo(b)}</b>${o || s?.s ? `. ${testo(o?.[1] ? o[1][0].toUpperCase() + o[1].slice(1) : s.s || '').replace(/([^.!?…])$/, '$1.')}` : ''}`;
        }),
      altre = x.scelte
        .filter(s => s.o && !ora.some(y => y[0] === s.t))
        .map(s => `<b>${testo(s.t)}</b> ${testo(s.o.map(o => o[0]).join(', '))}`);
    return `<h2>${testo(nome)}</h2><p class="scopo">${testo(x.scopo)}</p><p class="mu">${testo(x.chi)}</p><div class="regola">${
      adesso.length ? parte('Questa volta', adesso, 'volta') : ''
    }${x.parti.map(([t, L]) => parte(testo(t), L.map(testo))).join('')}${altre.length ? parte('Si può anche scegliere', altre) : ''}${
      x.nostre?.length ? parte('Da noi è diverso', x.nostre.map(testo)) : ''
    }</div>${x.fonte ? `<p class="mu fonte">Fonte: <a href="${x.fonte[1]}" target="_blank" rel="noopener noreferrer">${testo(x.fonte[0])}</a></p>` : ''}`;
  },
};
