// Le regole dei giochi con un regolamento, controllate da un arbitro scritto a parte leggendo i regolamenti e non il codice del gioco:
// gioca a caso migliaia di mosse e a ogni passo confronta. Un gioco che non c'è ancora si salta. G=lupus,uno,briscola solo questi.
// Fonti, regola per regola: Lupus in Tabula (dV Giochi), foglio Mattel di Uno, Pagat per la briscola.
const L = require('./lib');
const solo = (process.env.G || 'lupus,uno,briscola,navale,tombola,tris,chi,sapientoni,nomi,blackjack,tressette').split(',');

/* LUPUS: notti a caso. Chi deve uscire, chi si salva, chi vince */
const lupus = () => {
  const err = new Set(),
    conta = {},
    a = x => x[Math.floor(Math.random() * x.length)],
    male = (che, x) => err.add(`${che} ${JSON.stringify(x).slice(0, 260)}`),
    visto = k => (conta[k] = (conta[k] || 0) + 1);
  for (let giro = 0; giro < 1500; giro++) {
    start('lupus');
    S.lup.modo = 'narr';
    S.lup.narr = S.people[0].id;
    S.lup.cust = true;
    S.lup.lupi = 1 + (giro % 3);
    S.lup.calma = giro % 2;
    S.lup.on = Object.fromEntries(Object.keys(RUOLI).map(k => [k, Math.random() < 0.6]));
    if (lupConti().cont < 1) S.lup.on = { guardia: true, strega: true };
    ACT.lupVia();
    const R = S.R,
      G0 = R.L,
      // lo stato dell'arbitro, tenuto per conto suo
      io = { r: { ...G0.r }, vivi: [...R.ps], ieri: null, salva: 1, uccide: 1 };
    const sono = k => io.vivi.filter(i => io.r[i] === k);
    ACT.lupNotte();
    for (let n = 1; n < 12 && R.s === 'notte'; n++) {
      const v = io.vivi,
        altri = k => v.filter(i => io.r[i] !== k),
        sc = {
          lupo: a(altri('lupo')),
          veggente: a(altri('veggente')),
          guardia: a(altri('guardia')),
          mitomane: a(altri('mitomane')),
          gufo: a(altri('gufo')),
        };
      if (Math.random() < 0.5 && io.ieri && v.includes(io.ieri)) sc.guardia = sc.lupo = io.ieri; // il caso della regola
      if (io.r[sc.lupo] === 'lupo') sc.lupo = a(altri('lupo'));
      // la guardia, dall'elenco che vede il narratore
      if (sono('guardia').length && chiamati(R).includes('guardia')) {
        R.L.passo = 'guardia';
        const o = guida(R).o.map(x => x[0]);
        if (io.ieri && o.includes(io.ieri)) male('la guardia può ripetere il nome', n);
        if (o.includes(sono('guardia')[0])) male('la guardia può scegliere se stessa', n);
        R.L.passo = null;
      }
      if (n === 1 && !S.lup.calma && chiamati(R).includes('guardia')) visto('guardia già la prima notte');
      const colpo = (n > 1 || !S.lup.calma) && sono('lupo').length ? sc.lupo : null,
        strega = sono('strega')[0],
        cura = !!(strega && io.salva && colpo && Math.random() < 0.3),
        velo = strega && io.uccide && (n > 1 || !S.lup.calma) && Math.random() < 0.3 ? a(v.filter(i => i !== strega)) : null;
      Object.assign(R.L.man, sc);
      R.L.st.v = [...(cura ? ['salva'] : []), ...(velo ? ['x' + velo] : [])];
      const guarda = sono('guardia').length && chiamati(R).includes('guardia') && sc.guardia !== io.ieri ? sc.guardia : null;
      const via = new Set();
      if (colpo && colpo !== guarda && !cura && io.r[colpo] !== 'criceto') via.add(colpo);
      if (sono('veggente').length && io.r[sc.veggente] === 'criceto') via.add(sc.veggente);
      if (velo) via.add(velo);
      if (guarda && guarda === colpo) visto('la guardia salva');
      if (sc.guardia === io.ieri && colpo === io.ieri && colpo) visto('la guardia non può ripetere');
      if (cura) ((io.salva = 0), visto('la strega salva'));
      if (velo) io.uccide = 0;
      const mito = n === 2 && sono('mitomane')[0],
        copia = mito && io.r[sc.mitomane];
      ACT.nFine();
      io.ieri = guarda;
      io.vivi = v.filter(i => !via.has(i));
      if (mito && io.vivi.includes(mito) && ['lupo', 'veggente'].includes(copia))
        ((io.r[mito] = copia), visto('il mitomane copia'));
      if ([...io.vivi].sort().join() !== [...R.L.vivi].sort().join())
        male('chi è vivo al mattino', { n, sc, cura, velo, devono: io.vivi, sono: R.L.vivi, r: io.r });
      const spara = () => {
        if (!R.L.cac) return;
        const x = a(R.L.vivi);
        ACT.cac(x);
        io.vivi = io.vivi.filter(i => i !== x);
        visto('il cacciatore spara');
      };
      if ([...via].some(i => io.r[i] === 'cacciatore') !== !!R.L.cac) male('il cacciatore spara se esce', n);
      while (R.L.cac) spara();
      const fine = () => {
        const l = sono('lupo').length,
          t = io.vivi.length - l;
        return !l ? 'villaggio' : l >= t ? 'lupi' : null;
      };
      const vince = () => (fine() && sono('criceto').length ? 'criceto' : fine());
      ACT.lupG();
      if (vince() !== (R.s === 'fine' ? R.win : null)) male('chi vince al mattino', { dico: vince(), dice: R.win, s: R.s });
      if (R.s === 'fine') {
        visto('vince ' + R.win);
        break;
      }
      const rogo = a(io.vivi);
      ACT.rogo(rogo);
      io.vivi = io.vivi.filter(i => i !== rogo);
      while (R.L.cac) spara();
      ACT.lupNotte();
      if (vince() !== (R.s === 'fine' ? R.win : null)) male('chi vince la sera', { dico: vince(), dice: R.win, s: R.s });
      if (R.s === 'fine') visto('vince ' + R.win);
      else if (R.L.orig.includes('medium') && !chiamati(R).includes('medium')) male('il medium va chiamato', n);
      else if (R.L.eraLupo !== (io.r[rogo] === 'lupo')) male('il medium sa se era un lupo', n);
    }
  }
  return { err: [...err], conta };
};

/* LUPUS, IL VOTO: giornate a caso con tutte le scelte. Chi vota, chi va al ballottaggio, chi esce, quante volte decide la moneta */
const lupusCasa = () => {
  const err = new Set(),
    conta = {},
    a = x => x[Math.floor(Math.random() * x.length)],
    male = (che, x) => err.add(`${che} ${JSON.stringify(x).slice(0, 320)}`),
    visto = k => (conta[k] = (conta[k] || 0) + 1),
    uguali = (x, y) => [...x].sort().join() === [...y].sort().join(),
    monete = [0, 0],
    // alla pari: a volte si mettono d'accordo e toccano i nomi, a volte tirano a sorte
    decide = () => {
      const R = S.R,
        p = R.pari,
        fra = [...p.fra];
      let presi;
      if (Math.random() < 0.4) {
        presi = [...fra].sort(() => Math.random() - 0.5).slice(0, p.posti);
        presi.forEach(i => ACT.pariS(i));
        ACT.pariOk();
        visto('d’accordo a voce');
      } else {
        ACT.pariM();
        presi = [...p.presi];
        if (fra.length === 2 && presi.length === 1) monete[+(presi[0] === fra[0])]++;
        pariFine(R);
      }
      return presi;
    };
  for (let giro = 0; giro < 4000; giro++) {
    start('lupus');
    Object.assign(S.lup, { modo: 'narr', narr: S.people[0].id, cust: true, lupi: 1, on: {}, svela: 'no' });
    Object.assign(S.lup, { ballo: +(Math.random() < 0.6), obbligo: +(Math.random() < 0.5), fuori: a(['vota', 'guarda', 'sa']) });
    S.lup.voto = a(['turno', 'insieme', 'segreto']);
    ACT.lupVia();
    const R = S.R,
      n = 3 + Math.floor(Math.random() * (R.ps.length - 2)),
      lupo = R.ps.find(i => R.L.r[i] === 'lupo'), // resta in gioco, se no la partita è già finita
      vivi = [lupo, ...R.ps.filter(i => i !== lupo).sort(() => Math.random() - 0.5)].slice(0, n),
      caso = { n, ballo: S.lup.ballo, obbligo: S.lup.obbligo, fuori: S.lup.fuori };
    R.L.vivi = [...vivi];
    R.L.notte = 2;
    const gufo = Math.random() < 0.3 ? a(R.ps) : null, // anche uno che intanto è uscito: allora non conta
      G0 = vivi.includes(gufo) ? gufo : null;
    R.L.gufo = gufo;
    R.s = 'alba';
    // il tempo che finisce non fa votare nessuno
    ACT.lupV1();
    if (R.s !== 'alba') male('si vota solo dopo la discussione', R.s);
    ACT.lupG();
    basta(R);
    G.lupus.end(R);
    if (R.s !== 'giorno' || R.b || R.cv) male('a tempo finito si aspetta', R.s);
    ACT.lupV1();
    if (!uguali(R.lv.ord, S.lup.fuori === 'vota' ? R.ps : vivi)) male('chi vota i sospettati', caso);
    if (R.lv.o.includes('nessuno') === !!S.lup.obbligo) male('«Nessuno» c’è solo se si può', caso);
    // i voti: concentrati su pochi nomi, così i pareggi sono tanti
    const nomi = [...vivi].sort(() => Math.random() - 0.5).slice(0, 1 + Math.floor(Math.random() * 5));
    if (!S.lup.obbligo && Math.random() < 0.6) nomi.push('nessuno');
    const vota = (chi, tra) => Object.fromEntries(chi.map(i => [i, a(tra.filter(x => x !== i))]).filter(x => x[1])),
      conti = v => Object.values(v).reduce((c, x) => ((c[x] = (c[x] || 0) + 1), c), {});
    let v = Math.random() < 0.03 ? {} : vota(R.lv.ord, nomi);
    R.lv.v = v;
    lupChiuso(R);
    ACT.lupEs();
    const c = conti(v),
      p = i => c[i] || 0,
      max = Math.max(0, ...vivi.map(p)),
      primi = vivi.filter(i => p(i) === max && max),
      nessuno = !S.lup.obbligo && p('nessuno') >= max,
      x = { ...caso, c, gufo: G0 };
    // che cosa deve succedere: esce uno subito, nessuno, oppure si va in due. certi: ci vanno sicuro; forse: da qui si estrae
    let subito = null,
      certi = G0 ? [G0] : [],
      forse = [];
    if (nessuno) forse = [];
    else if (!max) forse = vivi.filter(i => i !== G0);
    else if (!S.lup.ballo && primi.length === 1 && (!G0 || G0 === primi[0])) subito = primi[0];
    else {
      // di due posti, prima i più votati; se per l'ultimo posto sono alla pari, uno di quelli
      const altri = (S.lup.ballo ? vivi.filter(p) : primi).filter(i => i !== G0).sort((m, k) => p(k) - p(m));
      while (certi.length < 2 && altri.length) {
        const pari = altri.filter(i => p(i) === p(altri[0]));
        if (pari.length > 2 - certi.length) {
          forse = pari;
          break;
        }
        certi.push(...pari);
        altri.splice(0, pari.length);
      }
    }
    let posti = forse.length ? 2 - certi.length : 0;
    if (forse.length && forse.length <= posti) ((certi = [...certi, ...forse]), (forse = []), (posti = 0));
    if (posti) {
      if (R.s !== 'pari' || !uguali(R.pari.fra, forse) || R.pari.posti !== posti) male('la parità per il ballottaggio', x);
      const presi = decide();
      visto(forse.length === 2 ? 'moneta per il secondo posto' : 'sorteggio in tre o più');
      certi = [...certi, ...presi];
    } else if (R.s === 'pari') male('la parità quando non serve', x);
    // con un nome solo: se uno deve uscire esce lui, se no si decide rogo o grazia
    if (!subito && certi.length === 1 && S.lup.obbligo) subito = certi[0];
    if (subito || !certi.length) {
      if (R.s !== 'rogo' || R.L.ultimo !== subito) male('esce subito', { ...x, subito, s: R.s, u: R.L.ultimo });
      visto(subito ? 'esce subito' : 'non esce nessuno');
      continue;
    }
    if (certi.length === 1) {
      if (R.s !== 'unico' || R.sos[0] !== certi[0]) male('rogo o grazia', { ...x, s: R.s });
      const rogo = Math.random() < 0.5;
      ACT.lupUn(rogo ? 'rogo' : 'grazia');
      if ((R.L.ultimo === certi[0]) !== rogo) male('rogo o grazia, chi esce', x);
      visto('rogo o grazia');
      continue;
    }
    if (R.s !== 'dif' || !uguali(R.sos, certi)) {
      male('chi va al ballottaggio', { ...x, certi, s: R.s, sos: R.sos });
      continue;
    }
    visto('ballottaggio a due');
    // si difende uno alla volta, poi si aspetta: il voto non parte con il tempo
    ACT.difVia();
    if (!R.end || R.d !== 0) male('la prima difesa ha il suo tempo', R.d);
    basta(R);
    G.lupus.end(R);
    if (R.s !== 'dif' || R.d !== 1) male('tocca al secondo', { s: R.s, d: R.d });
    ACT.lupV2();
    const w = vivi.filter(i => !certi.includes(i));
    if (!uguali(R.lv.ord, w)) male('chi vota al ballottaggio', { ...x, ord: R.lv.ord });
    v = vota(w, certi);
    R.lv.v = v;
    lupChiuso(R);
    ACT.lupEs();
    const [q, z] = certi.map(i => conti(v)[i] || 0);
    if (q !== z) {
      if (R.s !== 'rogo' || R.L.ultimo !== certi[q > z ? 0 : 1]) male('va al rogo il più votato', { ...x, v });
    } else if (S.lup.obbligo) {
      if (R.s !== 'pari' || !uguali(R.pari.fra, certi) || R.pari.posti !== 1) male('pari al ballottaggio: si decide', x);
      const [e] = decide();
      if (R.L.ultimo !== e) male('esce chi è stato deciso', x);
      visto('parità alla fine');
    } else {
      if (R.s !== 'rogo' || R.L.ultimo) male('pari al ballottaggio: si salvano', x);
      visto('parità che salva');
    }
    if (R.L.vivi.length !== n - (R.L.ultimo ? 1 : 0)) male('esce una persona sola', x);
  }
  const tot = monete[0] + monete[1];
  if (Math.abs(monete[0] / tot - 0.5) > 0.1) male('la moneta è metà e metà', monete);
  visto(`moneta ${Math.round((monete[0] / tot) * 100)} a ${Math.round((monete[1] / tot) * 100)}, lanci ${tot}, prove`);
  return { err: [...err], conta };
};

/* UNO: carte a caso tra quelle permesse e no. Chi tocca, quante si pescano, che cosa si può giocare */
const uno = () => {
  const err = new Set(),
    conta = {},
    a = x => x[Math.floor(Math.random() * x.length)],
    male = (che, x) => err.add(`${che} ${JSON.stringify(x).slice(0, 260)}`),
    visto = k => (conta[k] = (conta[k] || 0) + 1),
    // la carta letta dal suo nome, come la leggerebbe una persona
    leggi = c => {
      const n = Uno.nome(c),
        col = ['rosso', 'giallo', 'verde', 'blu'].findIndex(x => n.endsWith(x));
      return { col, f: col < 0 ? n : n.slice(0, n.lastIndexOf(' ')) };
    };
  for (let giro = 0; giro < 500; giro++) {
    const n = 2 + (giro % 9);
    const R = {
      g: 'uno',
      id: 'x' + giro,
      s: 'gioco',
      po: S.people.slice(0, n).map(p => p.id),
      tot: Array(n).fill(0),
      serve: 500,
      cumulo: 0,
      finche: 0,
      re: { r22: 0, r44: 0, r42: 0, r24: 0, sf: 0, ob: 0, fi: 0, du: 2, sz: 0, id: 0, pc: 0, pu: 0 }, // il foglio Mattel
      nr: -1,
      maz: giro % n,
      tifo: {},
      tifaOk: 1,
    };
    S.R = R;
    S.tav = {};
    unoMano(R);
    basta(R);
    const tutte = () => R.mz.length + R.sc.length + R.mani.reduce((x, H) => x + H.length, 0),
      m = R.maz,
      d = x => (((m + x) % n) + n) % n,
      p = leggi(R.sc[0]);
    if (tutte() !== 108) male('108 carte', tutte());
    // la prima carta scoperta, regolamento: +4 mai; +2 pesca e salta; salta; giro: comincia il mazziere; jolly: sceglie chi comincia
    const atteso = { 'Più due': d(2), 'Salta turno': d(2), 'Cambia giro': d(0) }[p.f] ?? d(1);
    if (p.f === 'Più quattro') male('prima carta +4', 0);
    if (R.t !== atteso) male('chi comincia', { carta: p, n, t: R.t, atteso });
    if (R.mani.some((H, k) => H.length !== (p.f === 'Più due' && k === d(1) ? 9 : 7))) male('sette carte', p);
    if (p.f === 'Cambia colore' && R.p !== 'colore') male('jolly: si sceglie il colore', 0);
    let dir = p.f === 'Cambia giro' ? -1 : 1;
    const dopo = (k, q = 1) => (((k + dir * q) % n) + n) % n;
    for (let passo = 0; passo < 900 && R.p !== 'conta'; passo++) {
      const k = R.t,
        H = R.mani[k],
        prima = R.mani.map(x => x.length);
      if (R.p === 'colore') {
        unoColore(R, 0);
        if (R.col !== 0 || R.t !== k) male('scelta del colore', 0);
        continue;
      }
      const cima = leggi(R.sc.at(-1)),
        buona = c => {
          const x = leggi(c);
          return x.col < 0 || x.col === R.col || (cima.col >= 0 && x.f === cima.f);
        },
        c = Math.random() < 0.15 ? a(H) : H.find(buona);
      if (c == null || (Math.random() < 0.05 && R.p === 'tira')) {
        const era = R.p;
        unoPrendi(R);
        if (era !== 'tira') continue;
        const cima2 = R.mani[k].length - prima[k];
        if (cima2 !== 1) male('si pesca una carta', cima2);
        if (R.p === 'pescata') {
          const altra = R.mani[k].find(x => x !== R.presa && buona(x));
          if (altra != null) {
            unoGioca(R, altra);
            if (R.p !== 'pescata') male('pescata una, non se ne gioca un’altra', 0);
          }
          visto('tiene la carta pescata');
          unoPassa(R);
        }
        if (R.t !== dopo(k)) male('dopo aver pescato tocca al prossimo', { k, t: R.t });
        continue;
      }
      const x = leggi(c),
        col = Math.floor(Math.random() * 4),
        aveva = H.some(y => leggi(y).col === R.col);
      unoGioca(R, c, col);
      if (!buona(c)) {
        if (R.sc.at(-1) === c) male('carta non permessa', { x, cima, col: R.col });
        visto('carta sbagliata rifiutata');
        continue;
      }
      if (R.sc.at(-1) !== c) male('carta permessa rifiutata', { x, cima, col: R.col });
      if (tutte() !== 108) male('108 carte durante', tutte());
      const sg = dopo(k);
      if (R.p === 'conta') {
        // ultima carta +2 o +4: chi segue pesca, e si contano
        const piu = { 'Più due': 2, 'Più quattro': 4 }[x.f] || 0;
        if (piu && R.mani[sg].length !== prima[sg] + piu) male('ultima carta con più', { piu });
        const val = y => (/^\d$/.test(leggi(y).f) ? +leggi(y).f : leggi(y).col < 0 ? 50 : 20);
        if (R.tot[k] !== R.mani.flat().reduce((s, y) => s + val(y), 0)) male('punti', R.tot);
        visto('mani finite');
        break;
      }
      if (x.f === 'Cambia giro') dir = -dir;
      if (x.f === 'Più due') {
        if (R.mani[sg].length !== prima[sg] + 2 || R.t !== dopo(k, 2)) male('+2: pesca 2 e salta', { n });
      } else if (x.f === 'Salta turno') {
        if (R.t !== dopo(k, 2)) male('salta', { n });
      } else if (x.f === 'Cambia giro') {
        if (R.t !== (n === 2 ? k : dopo(k))) male('cambia giro', { n, k, t: R.t });
      } else if (x.f === 'Più quattro') {
        if (R.p !== 'deb' || R.t !== sg || R.col !== col) male('+4: decide chi segue', { p: R.p });
        const h = R.mani.map(z => z.length);
        if (Math.random() < 0.5) {
          unoSfida(R);
          if (aveva ? R.mani[k].length !== h[k] + 4 || R.mani[sg].length !== h[sg] : R.mani[sg].length !== h[sg] + 6)
            male('sfida al +4', { aveva });
          G.uno.end(R);
          if (R.t !== (aveva ? sg : dopo(sg))) male('dopo la sfida', { aveva });
          visto(aveva ? 'sfida vinta' : 'sfida persa');
        } else {
          unoPrendi(R);
          if (R.mani[sg].length !== h[sg] + 4 || R.t !== dopo(sg)) male('+4: pesca 4 e salta', 0);
        }
      } else if (R.t !== sg) male('tocca al prossimo', { k, t: R.t });
      // la penultima carta senza dire «Uno»: 2 carte, solo finché il prossimo non gioca
      if (R.mani[k].length === 1) R.un = k; // qui nessuno ha il telefono, quindi per il gioco l'avrebbe detto a voce
      if (R.un != null && Math.random() < 0.5) {
        const u = R.un,
          q = R.mani[u].length;
        unoBeccato(R, dopo(u));
        if (R.mani[u].length !== q + 2 || R.un != null) male('beccato', q);
        visto('beccato senza Uno');
      }
      basta(R);
    }
  }
  return { err: [...err], conta };
};

/* UNO con le regole di casa: combinazioni a caso delle opzioni, ognuna come la spiega la pagina prima della partita */
const unoCasa = () => {
  const err = new Set(),
    conta = {},
    a = x => x[Math.floor(Math.random() * x.length)],
    visto = k => (conta[k] = (conta[k] || 0) + 1);
  if (typeof unoScambia === 'undefined') return { err: [], conta: { 'regole di casa': 'non ci sono in questa versione' } };
  for (let giro = 0; giro < 1500; giro++) {
    const n = 2 + (giro % 7),
      re = Object.fromEntries(
        ['r22', 'r44', 'r42', 'r24', 'ob', 'fi', 'sz', 'id', 'pc', 'pu'].map(k => [k, Math.random() < 0.4 ? 1 : 0]),
      );
    re.sf = Math.floor(Math.random() * 3);
    re.du = a([2, 4]);
    const male = (che, x) => err.add(`${che} ${JSON.stringify({ x, re, n }).slice(0, 300)}`),
      R = {
        g: 'uno',
        id: 'c' + giro,
        s: 'gioco',
        po: S.people.slice(0, n).map(p => p.id),
        tot: Array(n).fill(0),
        serve: 500,
        re,
        nr: -1,
        maz: giro % n,
        tifo: {},
        tifaOk: 1,
      };
    S.R = R;
    S.tav = {};
    unoMano(R);
    basta(R);
    const f = c =>
        c >= 100 ? (c < 104 ? 'J' : 'J4') : ({ 10: 'salta', 11: 'giro', 12: '+2' }[Uno.tipo(c)] ?? String(Uno.tipo(c))),
      col = c => (c >= 100 ? -1 : Uno.colore(c)),
      piu = c => ({ '+2': 2, '+4': 4, J4: 4 })[f(c)] || 0,
      tutte = () => R.mz.length + R.sc.length + R.mani.reduce((x, H) => x + H.length, 0),
      dopo = (k, q = 1) => (((k + R.dir * q) % n) + n) % n;
    if (re.pc && !/^\d$/.test(f(R.sc[0]))) male('la prima carta è un numero', f(R.sc[0]));
    let debito = 0;
    for (let passo = 0; passo < 700 && R.p !== 'conta'; passo++) {
      const k = R.t,
        H = [...R.mani[k]],
        l = R.mani.map(x => x.length),
        cima = R.sc.at(-1),
        ho = H.some(c => col(c) === R.col),
        si = c => col(c) < 0 || col(c) === R.col || (col(cima) >= 0 && f(c) === f(cima)),
        va = c => si(c) && !(f(c) === 'J4' && re.sf === 1 && ho);
      if (tutte() !== 108) return { err: [`108 carte ${tutte()} ${JSON.stringify(re)}`], conta };
      if (R.mz.length + R.sc.length < 45) break; // con le mani enormi il mazzo può non bastare: non succede giocando davvero
      if (R.p === 'colore') {
        unoColore(R, a([0, 1, 2, 3]));
        // all'inizio della mano chi ha scelto il colore poi gioca
        if (piu(cima)) debito += piu(cima);
        if (debito && R.p !== 'deb') {
          if (R.mani[dopo(k)].length !== l[dopo(k)] + debito) male('non può rispondere: pesca tutto', { debito });
          debito = 0;
        }
        basta(R);
        continue;
      }
      if (R.p === 'scambia') {
        const j = a(R.po.flatMap((_, i) => (i === k ? [] : [i]))),
          mia = R.mani[k].join(),
          sua = R.mani[j].join();
        unoScambia(R, k);
        if (R.p !== 'scambia') male('non si scambia con sé stessi', 0);
        unoScambia(R, j);
        if (R.mani[k].join() !== sua || R.mani[j].join() !== mia) male('il 7 scambia le mani', 0);
        if (R.t !== dopo(k)) male('dopo il 7 tocca al prossimo', 0);
        visto('il 7 scambia');
        basta(R);
        continue;
      }
      if (R.p === 'deb') {
        if (R.deb.n !== debito) male('quante se ne pescano', { debito, dice: R.deb.n });
        const risp = c => {
            const [x, y] = [piu(c), piu(cima)];
            return !!x && !!re[`r${x}${y}`] && !(x === 2 && y === 4 && col(c) !== R.col);
          },
          L = H.filter(risp);
        if (JSON.stringify([...unoLecite(R)].sort()) !== JSON.stringify([...L].sort()))
          male('come si risponde', { cima: f(cima), dice: unoLecite(R).map(f), devono: L.map(f) });
        const no = H.find(c => !risp(c)),
          sc = R.sc.length;
        if (no != null) unoGioca(R, no, 0);
        if (R.sc.length !== sc) {
          male('risposta non permessa', f(no));
          break;
        }
        if (L.length && Math.random() < 0.8) {
          const c = a(L);
          unoGioca(R, c);
          visto(`${f(c) === 'J4' ? '+4' : '+2'} su ${piu(cima) === 4 ? '+4' : '+2'}`);
          if (R.p === 'conta') break;
          if (f(c) === '+2') {
            debito += 2;
            const sg = dopo(k);
            if (R.p !== 'deb') {
              if (R.mani[sg].length !== l[sg] + debito || R.t !== dopo(k, 2)) male('chi non risponde le pesca tutte', { debito });
              debito = 0;
            }
          }
          basta(R);
          continue;
        }
        if (piu(cima) === 4 && Math.random() < 0.4) {
          const da = R.deb.da,
            vero = R.bluff;
          unoSfida(R);
          if (re.sf) {
            if (R.p === 'svela') male('non si contesta', 0);
          } else {
            const [chi, quante] = vero ? [da, debito] : [k, debito + 2];
            if (R.mani[chi].length !== l[chi] + quante) male('la sfida', { vero, debito });
            G.uno.end(R);
            if (R.t !== (vero ? k : dopo(k))) male('dopo la sfida', { vero });
            visto('sfida');
            debito = 0;
            basta(R);
            continue;
          }
        }
        unoPrendi(R);
        if (R.mani[k].length !== l[k] + debito || R.t !== dopo(k)) male('pesca tutto e salta', { debito });
        debito = 0;
        basta(R);
        continue;
      }
      // la carta identica fuori turno
      const cj =
          R.giocate && col(cima) >= 0
            ? R.mani.flatMap((M, i) => (i === k ? [] : M.filter(c => col(c) === col(cima) && f(c) === f(cima)).map(c => [i, c])))
            : [],
        s0 = R.sc.length;
      let c,
        chi = k;
      if (cj.length && Math.random() < 0.7) {
        const [i, x] = cj[0];
        unoSalta(R, x);
        if (!re.id) {
          if (R.sc.length !== s0) male('fuori turno non si può', f(x));
        } else {
          if (R.sc.at(-1) !== x) {
            male('carta identica rifiutata', f(x));
            break;
          }
          visto('carta identica fuori turno');
          c = x;
          chi = i;
        }
      }
      if (c == null) {
        const L = H.filter(va),
          deve = re.ob && L.some(x => f(x) !== 'J4' || !ho),
          vietata = H.find(x => !va(x));
        if (vietata != null && Math.random() < 0.3) {
          unoGioca(R, vietata, 0);
          if (R.sc.length !== s0) {
            male('carta non permessa', { c: f(vietata), cima: f(cima) });
            break;
          }
        }
        if (!L.length || Math.random() < 0.2) {
          unoPrendi(R);
          const prese = R.mani[k].slice(l[k]);
          if (deve) {
            if (prese.length) male('deve giocare, non può pescare', 0);
            visto('chi può deve giocare');
          } else {
            if (!re.fi && prese.length !== 1) male('ne pesca una', prese.length);
            if (re.fi && (prese.slice(0, -1).some(va) || !si(prese.at(-1))) && R.mz.length + R.sc.length > 1)
              male('pesca finché va bene', prese.map(f));
            if (re.fi && prese.length > 1) visto('pesca finché va bene');
            if (R.p === 'pescata') {
              const u = prese.at(-1),
                obbl = re.ob && va(u) && (f(u) !== 'J4' || !R.mani[k].some(x => col(x) === R.col));
              unoPassa(R);
              if (obbl) {
                if (R.p !== 'pescata') male('la carta pescata va giocata', f(u));
                else unoGioca(R, u);
                // si ricomincia dal giro dopo senza altri controlli su questa carta
                if (R.p === 'conta') break;
                if (R.p === 'deb') debito += 2;
                basta(R);
                continue;
              }
            }
            if (R.t !== dopo(k)) male('dopo aver pescato tocca al prossimo', 0);
            basta(R);
            continue;
          }
        }
        if (!L.length) break;
        c = a(L);
        unoGioca(R, c);
        if (R.sc.at(-1) !== c) {
          male('carta permessa rifiutata', { c: f(c), cima: f(cima), col: R.col });
          break;
        }
      }
      if (R.p === 'conta') break;
      const t = f(c),
        sg = dopo(chi);
      if (t === '+2') {
        debito = 2;
        if (R.p !== 'deb') {
          if (R.mani[sg].length !== l[sg] + 2 || R.t !== dopo(chi, 2)) male('+2', 0);
          debito = 0;
        }
      } else if (t === 'salta') {
        if (R.t !== dopo(chi, 2)) male('salta', 0);
      } else if (t === 'giro') {
        if (R.t !== (n === 2 ? chi : dopo(chi))) male('cambia giro', 0);
      } else if (t === '0' && re.sz) {
        // le mani girano nel verso in cui si gioca
        const M = l.map((x, i) => x - (i === chi ? 1 : 0));
        if (M.some((x, i) => R.mani[dopo(i)].length !== x)) male('lo 0 passa le carte', { M, dir: R.dir });
        if (R.t !== sg) male('dopo lo 0 tocca al prossimo', 0);
        visto('lo 0 passa le carte');
      } else if (t === '7' && re.sz) {
        if (n > 2 && R.p !== 'scambia') male('il 7 fa scegliere', R.p);
      } else if (!t.startsWith('J') && R.t !== sg) male('tocca al prossimo', t);
      if (R.mani[chi].length === 1 && R.p === 'tira' && !(re.sz && '07'.includes(t))) {
        R.un = chi;
        unoBeccato(R, dopo(chi));
        if (R.mani[chi].length !== 1 + re.du) male('chi dimentica Uno', re.du);
        visto('dimentica Uno');
      }
      basta(R);
    }
    if (R.p === 'conta') {
      const val = y => (/^\d$/.test(f(y)) ? +f(y) : col(y) < 0 ? 50 : 20),
        V = R.mani.map(H => H.reduce((x, y) => x + val(y), 0)),
        T = re.pu ? V : V.map((_, i) => (i === R.vinta ? V.reduce((x, y) => x + y, 0) : 0));
      if (R.mani[R.vinta].length || R.tot.join() !== T.join()) male('i punti', { T, tot: R.tot });
      // si arriva alla fine: con «ognuno i suoi» vince chi ne ha meno
      R.serve = 1;
      const tot = [...R.tot];
      unoContati(R);
      const m = re.pu ? Math.min(...tot) : Math.max(...tot),
        v = tot.flatMap((x, i) => (x === m ? [i] : []));
      if (Math.max(...tot) && [R.vince].flat().join() !== v.join()) male('chi vince ai punti', { tot, vince: R.vince });
      visto('mani finite');
    }
    basta(R);
  }
  return { err: [...err], conta };
};

/* BRISCOLA: chi prende, chi pesca, i punti */
const briscola = () => {
  const err = new Set(),
    conta = {},
    male = (che, x) => err.add(`${che} ${JSON.stringify(x).slice(0, 260)}`),
    visto = k => (conta[k] = (conta[k] || 0) + 1),
    ordine = [1, 3, 10, 9, 8, 7, 6, 5, 4, 2],
    vale = { 1: 11, 3: 10, 10: 4, 9: 3, 8: 2 },
    num = c => (c % 10) + 1,
    seme = c => Math.floor(c / 10);
  for (let giro = 0; giro < 600; giro++) {
    const n = [2, 3, 4, 6][giro % 4],
      cop = n > 3;
    const R = {
      g: 'briscola',
      id: 'b' + giro,
      s: 'gioco',
      cop,
      po: S.people.slice(0, n).map(p => p.id),
      nr: -1,
      maz: giro % n,
      vv: Array(cop ? 2 : n).fill(0),
      serve: 99,
      tifo: {},
    };
    S.R = R;
    briMano(R);
    const br = R.br,
      tot = Array(cop ? 2 : n).fill(0),
      due = [...R.mz, ...R.mani.flat()].filter(c => num(c) === 2).length;
    if (R.mz.length + n * 3 !== { 2: 40, 3: 39, 4: 40, 6: 36 }[n] || due !== { 2: 4, 3: 3, 4: 4, 6: 0 }[n])
      male('le carte', { n, due });
    if (R.t !== (R.maz + 1) % n) male('comincia chi viene dopo il mazziere', 0);
    let mano = 0;
    while (R.p === 'tira' && mano++ < 60) {
      const primo = R.t,
        tav = [];
      for (let j = 0; j < n; j++) {
        const k = (primo + j) % n,
          H = R.mani[k];
        if (R.t !== k) male('il turno', { k, t: R.t });
        const c = H[Math.floor(Math.random() * H.length)];
        briGioca(R, c); // qualunque carta è permessa: non c'è obbligo di seme
        tav.push([k, c]);
      }
      if (R.p !== 'presa') male('finito il giro si prende', R.p);
      const g = tav.some(x => seme(x[1]) === seme(br)) ? seme(br) : seme(tav[0][1]),
        chi = tav.filter(x => seme(x[1]) === g).sort((x, y) => ordine.indexOf(num(x[1])) - ordine.indexOf(num(y[1])))[0][0];
      if (R.ult[0] !== chi) male('chi prende', { tav, br, chi, dice: R.ult });
      tot[cop ? chi % 2 : chi] += tav.reduce((s, x) => s + (vale[num(x[1])] || 0), 0);
      const resto = [...R.mz];
      briRaccogli(R);
      if (resto.length) {
        // il primo a pescare è chi ha preso, l'ultima carta è la briscola scoperta
        if (!R.mani[chi].includes(resto.at(-1))) male('pesca per primo chi ha preso', 0);
        if (resto.length === n && !R.mani[(chi + n - 1) % n].includes(br)) male('la briscola va all’ultimo', 0);
      }
      if (R.p === 'tira' && R.t !== chi) male('gioca chi ha preso', 0);
    }
    if (tot.join() !== R.punti?.join() || tot.reduce((s, x) => s + x, 0) !== 120) male('i punti', { tot, p: R.punti });
    const m = Math.max(...tot),
      v = tot.filter(x => x === m).length > 1 ? null : tot.indexOf(m);
    if (R.vinta !== v) male('chi vince la mano', { tot, v: R.vinta });
    visto('mani in ' + n);
  }
  return { err: [...err], conta };
};

/* BATTAGLIA NAVALE: flotte giuste, acqua, colpito, affondato, chi tira e chi vince */
const navale = () => {
  const err = new Set(),
    conta = {},
    male = (che, x) => err.add(`${che} ${JSON.stringify(x).slice(0, 260)}`),
    visto = k => (conta[k] = (conta[k] || 0) + 1);
  for (let giro = 0; giro < 360; giro++) {
    S.people.forEach(p => (p.team = null));
    S.teams = [];
    const n = 2 + (giro % 3),
      colpo = ['uno', 'fino', 'salve'][Math.floor(giro / 6) % 3],
      largo = giro % 12 > 5 ? 1 : 0;
    S.nav = { tira: colpo, largo };
    S.R = { g: 'navale', id: 'n' + giro, s: 'set', fmt: giro % 2, sel: S.people.slice(0, n).map(p => p.id) };
    ACT.navM();
    const R = S.R;
    if (R.s === 'navi') ACT.navV();
    const lato = giro % 2 ? 10 : 8,
      caselle = ([x, y, l, v]) => Array.from({ length: l }, (_, i) => (y + (v ? i : 0)) * lato + x + (v ? 0 : i)),
      mare = Object.fromEntries(R.sq.map(i => [i, R.navi[i].map(caselle)])),
      colpiti = Object.fromEntries(R.sq.map(i => [i, new Set()]));
    for (const i of R.sq) {
      const t = mare[i].flat();
      if (mare[i].map(x => x.length).join() !== '5,4,3,3,2') male('le navi', mare[i]);
      if (new Set(t).size !== 17 || t.some(c => c < 0 || c >= lato * lato)) male('navi sovrapposte o fuori', mare[i]);
      if (largo) {
        const vicine = (c, d) => Math.abs((c % lato) - (d % lato)) + Math.abs(Math.floor(c / lato) - Math.floor(d / lato)) < 2; // di spigolo si può
        if (mare[i].some((x, k) => mare[i].some((y, j) => j > k && x.some(c => y.some(d => vicine(c, d))))))
          male('navi attaccate', mare[i]);
        visto('navi staccate');
      }
    }
    const giu = i => mare[i].flat().every(y => colpiti[i].has(y)),
      diritto = i =>
        colpo === 'uno'
          ? 1
          : colpo === 'fino'
            ? Infinity
            : Math.max(1, mare[i].filter(x => !x.every(y => colpiti[i].has(y))).length);
    let tiri = 1,
      turno = 0,
      max = diritto(R.sq[0]);
    const vinti = [];
    for (let k = 0; k < 2000 && R.s === 'gioco'; k++) {
      const a = R.sq[turno],
        b = R.sq[(turno + 1) % n],
        libere = Array.from({ length: lato * lato }, (_, i) => i).filter(i => !colpiti[b].has(i));
      if (navTurno(R) !== a) male('a chi tocca', { turno, t: R.t });
      const c = libere[Math.floor(Math.random() * libere.length)],
        nave = mare[b].find(x => x.includes(c));
      colpiti[b].add(c);
      navSpara(R, c);
      const x = !nave ? 'a' : nave.every(y => colpiti[b].has(y)) ? 'f' : 'c';
      if (R.ult.x !== x) male('esito del colpo', { x, dice: R.ult.x });
      visto({ a: 'acqua', c: 'colpito', f: 'affondato' }[x]);
      const tutta = giu(b);
      if (tutta) vinti.push(a);
      if (tiri === 1) visto(`${colpo}: ${max} tiri`);
      if ((x !== 'a' || colpo === 'salve') && tiri < max && !tutta) tiri++;
      else {
        tiri = 1;
        turno++;
        max = diritto(R.sq[turno % n]);
      }
      navAvanti(R);
      if (turno === n) turno = 0;
      // la prima flotta affondata chiude subito la partita
      if ((R.s === 'fine') !== tutta) male('fine della partita', { vinti, s: R.s });
    }
    if (R.s !== 'fine' || R.vinti.join() !== vinti.join()) male('chi vince', { vinti, dice: R.vinti });
    basta(R);
  }
  return { err: [...err], conta };
};

/* TOMBOLA: cartelle giuste, premi in ordine sulla stessa riga, tutti quelli che vincono insieme */
const tombola = () => {
  const err = new Set(),
    conta = {},
    male = (che, x) => err.add(`${che} ${JSON.stringify(x).slice(0, 260)}`),
    visto = k => (conta[k] = (conta[k] || 0) + 1);
  for (let i = 0; i < 3000; i++) {
    const g = cartella(),
      r = [0, 1, 2].map(k => g.slice(k * 9, k * 9 + 9)),
      n = g.filter(Boolean);
    if (n.length !== 15 || new Set(n).size !== 15 || r.some(x => x.filter(Boolean).length !== 5)) male('cartella', g);
    for (let c = 0; c < 9; c++) {
      const col = r.map(x => x[c]).filter(Boolean);
      if (!col.length || col.some(x => (x === 90 ? 8 : Math.floor(x / 10)) !== c) || col.some((x, k) => k && x <= col[k - 1]))
        male('colonna', col);
    }
    visto('cartelle');
  }
  for (let giro = 0; giro < 240; giro++) {
    S.tomR = giro % 2;
    S.tomB = Math.floor(giro / 2) % 2;
    S.people.forEach((p, i) => (p.tel = 'T' + i)); // le cartelle sono sui telefoni
    S.R = { g: 'tombola', id: 't' + giro };
    G.tombola.init(S.R);
    const R = S.R,
      q = 1 + (giro % 3),
      ids = S.people.slice(0, 8).map(p => p.id);
    // le cartelle le tiene l'arbitro, e chiede al gioco chi ha vinto
    R.q = q;
    R.s = 'gioco';
    const mie = Object.fromEntries(ids.map(i => [i, cartelle(R, i)])),
      fuori = [],
      ultimo = S.tomB ? 5 : 4,
      gia = new Set(); // righe e cartelle già premiate
    if (new Set(R.sacco).size !== 90) male('90 numeri', R.sacco.length);
    let liv = 0;
    while (fuori.length < 90 && liv <= ultimo) {
      fuori.push(R.sacco.pop());
      R.u.push(fuori.at(-1));
      const serve = [2, 3, 4, 5, 15, 15][liv],
        buone = i =>
          mie[i].flatMap((g, k) =>
            liv > 3
              ? g.filter(x => x && fuori.includes(x)).length === 15 && !gia.has(`${i} ${k} tutta`)
                ? [`${i} ${k} tutta`]
                : []
              : [0, 1, 2]
                  .filter(r => g.slice(r * 9, r * 9 + 9).filter(x => x && fuori.includes(x)).length >= serve)
                  .map(r => `${i} ${k} ${r}`)
                  .filter(x => !S.tomR || !gia.has(x)),
          ),
        io = ids.filter(i => buone(i).length),
        tu = ids.filter(i => haVinto(R, i));
      if (io.join() !== tu.join()) male('chi vince', { liv, io, tu });
      if (!io.length) continue;
      visto(['ambo', 'terno', 'quaterna', 'cinquina', 'tombola', 'tombolino'][liv]);
      io.flatMap(buone).forEach(x => gia.add(x));
      if (io.length > 1) visto('premio diviso');
      R.s = 'vinto';
      R.sel = io;
      ACT.tomOk();
      liv++;
      if (liv <= ultimo && R.liv !== liv) male('premi in ordine', { liv, dice: R.liv });
      if (liv > ultimo && R.s !== 'fine') male('dopo l’ultimo premio si finisce', R.s);
    }
    S.people.forEach(p => (p.tel = null));
    basta(R);
  }
  return { err: [...err], conta };
};

/* TRIS: file, pareggi, turni, al meglio di, solo tre segni */
const tris = () => {
  const err = new Set(),
    conta = {},
    male = (che, x) => err.add(`${che} ${JSON.stringify(x).slice(0, 260)}`),
    visto = k => (conta[k] = (conta[k] || 0) + 1);
  for (let giro = 0; giro < 600; giro++) {
    const m = [3, 5, 7][giro % 3],
      tre = giro % 2;
    S.tris = { m, tre };
    S.R = { g: 'tris', id: 'r' + giro, sel: S.people.slice(0, 2).map(p => p.id) };
    trisPartita(S.R);
    const R = S.R,
      pt = [0, 0];
    for (let nr = 0; R.s !== 'fine' && nr < 200; nr++) {
      let chi = nr % 2;
      const c = Array(9).fill(null),
        ordine = [[], []];
      for (let k = 0; k < 300; k++) {
        if (R.t !== chi) male('a chi tocca', { nr, k });
        const libere = c.flatMap((x, i) => (x == null ? [i] : [])),
          i = libere[Math.floor(Math.random() * libere.length)],
          piena = c.findIndex(x => x != null);
        if (piena >= 0) {
          const era = R.mosse;
          trisMossa(R, piena);
          if (R.mosse !== era) male('casella già presa', piena);
        }
        trisMossa(R, i);
        if (tre && ordine[chi].length === 3) c[ordine[chi].shift()] = null;
        c[i] = chi;
        ordine[chi].push(i);
        if (c.join() !== R.c.join()) male('le caselle', { c, dice: R.c });
        const righe = [0, 1, 2].flatMap(x => [
            [x * 3, x * 3 + 1, x * 3 + 2],
            [x, x + 3, x + 6],
          ]),
          fatta = [...righe, [0, 4, 8], [2, 4, 6]].some(f => f.every(x => c[x] === chi));
        if (fatta) {
          pt[chi]++;
          visto('tris');
        } else if (!c.includes(null)) {
          visto('pareggio');
          if (tre) male('con tre segni non si pareggia', c);
        }
        if (fatta || !c.includes(null)) break;
        chi = 1 - chi;
      }
      if (pt.join() !== R.pt.join()) male('i punti', { pt, dice: R.pt });
      const vinta = pt.some(x => x === (m + 1) / 2);
      if (vinta !== (R.s === 'fine')) male('al meglio di', { m, pt, s: R.s });
      if (!vinta) trisNuovo(R);
    }
    basta(R);
  }
  return { err: [...err], conta };
};

/* INDOVINA CHI: chi deve indovinare chi, un turno a testa, il nome sbagliato, vince subito il primo che indovina */
const chi = () => {
  const err = new Set(),
    conta = {},
    male = (che, x) => err.add(`${che} ${JSON.stringify(x).slice(0, 260)}`),
    visto = k => (conta[k] = (conta[k] || 0) + 1);
  for (let giro = 0; giro < 200; giro++) {
    S.people.forEach(p => (p.team = null));
    S.teams = [];
    S.chiN = giro % 2 ? 'salta' : 'perso';
    start('chi');
    const R = S.R,
      n = 2 + (giro % 3);
    R.sel = S.people.slice(0, n).map(p => p.id);
    ACT.chiG();
    if (new Set(R.rosa).size !== 50) male('50 personaggi', R.rosa.length);
    ACT.chiVia();
    if (R.c.length !== S.chiQ || new Set(R.c.map(x => x.k)).size !== S.chiQ) male('la scacchiera', R.c.length);
    if (R.sq.some(i => R.c[R.seg[i]]?.k !== R.sc[i])) male('il personaggio scelto è sulla scacchiera', R.seg);
    let turno = 0,
      finita = false;
    const salta = {},
      out = {},
      vinti = [];
    for (let k = 0; k < 900 && !finita; k++) {
      const a = R.sq[turno],
        b = R.sq[(turno + 1) % n];
      if (chiTurno(R) !== a) {
        male('a chi tocca', { turno, t: R.t });
        break;
      }
      if (Math.random() < 0.6) {
        ACT.chiR(Math.random() < 0.5 ? 1 : 0);
        ACT.chiN();
        visto('domande');
      } else {
        const giusto = Math.random() < 0.15,
          i = giusto ? R.seg[b] : R.c.findIndex((_, j) => j !== R.seg[b]);
        chiProva(R, i);
        if (giusto) vinti.push(a);
        else (S.chiN === 'perso' ? out : salta)[turno] = 1;
        if (R.vinti.length !== vinti.length) male('il nome', { giusto });
        visto(giusto ? 'nome giusto' : `nome sbagliato, ${S.chiN === 'perso' ? 'ha perso' : 'salta un turno'}`);
        ACT.chiN();
      }
      const vivi = R.sq.filter((_, i) => !out[i]);
      if (vivi.length === 1 && !vinti.length) {
        vinti.push(vivi[0]);
        visto('resta uno solo');
      }
      finita = vinti.length > 0;
      // tocca al prossimo ancora in gioco; chi salta sta fermo una volta
      while (!finita) {
        if (++turno === n) turno = 0;
        if (out[turno]) continue;
        if (!salta[turno]) break;
        salta[turno] = 0;
      }
      if (finita !== (R.s === 'fine')) {
        male('quando finisce', { finita, s: R.s });
        break;
      }
    }
    if (vinti.length && R.vinti.join() !== vinti.join()) male('chi vince', { vinti, dice: R.vinti });
  }
  return { err: [...err], conta };
};

/* JEOPARDY: a chi tocca, i punti, il doppio rischio, stesso numero di domande a testa, la finale, chi vince */
const sapientoni = () => {
  const err = new Set(),
    conta = {},
    a = x => x[Math.floor(Math.random() * x.length)],
    male = (che, x) => err.add(`${che} ${JSON.stringify(x).slice(0, 260)}`),
    visto = k => (conta[k] = (conta[k] || 0) + 1);
  for (let giro = 0; giro < 300; giro++) {
    S.people.forEach(p => (p.team = null));
    S.teams = [];
    S.sapM = 'turni';
    S.sapE = giro % 2 ? 'niente' : 'perde';
    S.quizT = giro % 3 === 0 ? 1 : 0;
    start('sapientoni');
    const R = S.R,
      n = 2 + (giro % 11);
    R.modo = 'pers';
    R.sel = S.people.slice(0, n).map(p => p.id);
    R.corto = giro % 5 === 0 ? 1 : 0;
    ACT.sapV();
    const perde = S.sapE === 'perde',
      pt = Object.fromEntries(R.sq.map(i => [i, 0])),
      fatte = Object.fromEntries(R.sq.map(i => [i, 0])),
      caselle = R.tab.length * R.val.length,
      usate = new Set();
    let t = 0,
      doppi = 0;
    if (R.val.join() !== (R.corto ? '100,300,500' : '100,200,300,400,500')) male('i valori', R.val);
    for (let k = 0; k < 60 && R.s === 'tab'; k++) {
      const chi = R.sq[t % n],
        libere = R.tab.flatMap((c, j) => R.val.map((_, i) => `${j}.${i}`).filter(x => !usate.has(x))),
        v = a(libere),
        giusta = Math.random() < 0.5;
      if (R.sq[R.t] !== chi) male('a chi tocca', { t, dice: R.t });
      ACT.sapQ(v);
      usate.add(v);
      let vale = R.val[+v.split('.')[1]];
      if (R.d.solo) {
        doppi++;
        if (perde) {
          if (R.s !== 'doppio') male('doppio rischio: prima si punta', R.s);
          const tetto = Math.max(500, pt[chi]);
          vale = a([1, tetto, tetto + 300]);
          sapDoppio(R, vale);
          vale = Math.min(vale, tetto);
        } else vale *= 2;
      }
      if (R.s !== 'dom') male('la domanda', R.s);
      if (Math.random() < 0.3) {
        // il tempo finisce: la risposta si vede, e se l'aveva detta vale
        G.sapientoni.end(R);
        if (R.s !== 'risp') male('tempo scaduto', R.s);
      } else ACT.sapM();
      const punti = JSON.stringify(R.pt);
      ACT.sapS(giusta ? 1 : 0);
      pt[chi] += giusta ? vale : perde ? -vale : 0;
      if (R.sq.some(i => R.pt[i] !== pt[i])) male('i punti', { vale, giusta, prima: punti, dopo: R.pt });
      fatte[chi]++;
      ACT.sapA();
      t++;
    }
    const q = Object.values(fatte);
    // una casella che avanza va bene (Rantu, 24/12), ma nessuno deve restare senza domande
    if (Math.min(...q) < 1 || Math.max(...q) - Math.min(...q) > 1) male('quante domande a testa', { n, q });
    if (caselle - t >= n) male('restano caselle per un altro giro', { n, t });
    if (doppi > 1) male('un doppio rischio solo', doppi);
    if (R.s !== 'finP') male('poi la finale', R.s);
    const pu = {};
    R.sq.forEach(i => {
      const tetto = pt[i] > 0 ? pt[i] : 300;
      pu[i] = a([0, tetto, tetto + 5000]);
      R.pu[i] = puntata(R, i, pu[i]);
      pu[i] = Math.min(pu[i], tetto);
    });
    ACT.sapD();
    ACT.sapFR();
    const ok = R.sq.filter(() => Math.random() < 0.5);
    ok.forEach(i => ACT.sapO(i));
    R.sq.forEach(i => (pt[i] += ok.includes(i) ? pu[i] : -pu[i]));
    ACT.sapT();
    if (R.sq.some(i => R.pt[i] !== pt[i])) male('i punti della finale', { pt, dice: R.pt });
    const m = Math.max(...Object.values(pt)),
      top = R.sq.filter(i => pt[i] === m);
    if (top.length > 1) {
      if (R.s !== 'spa' || R.spa.L.join() !== top.join()) male('chi va allo spareggio', { top, s: R.s });
      const fuori = R.sq.find(i => !top.includes(i));
      if (fuori) {
        ACT.sapSp(fuori);
        if (R.spa.prn) male('si prenota chi non è in parità', fuori);
      }
      let w = null;
      for (let k = 0; k < 20 && !w; k++) {
        if (Math.random() < 0.3) ACT.sapSn();
        const primo = a(top);
        ACT.sapSp(primo);
        ACT.sapSp(top.find(i => i !== primo));
        if (R.spa.prn !== primo) male('vale il primo che si prenota', { primo, dice: R.spa.prn });
        ACT.sapSv();
        const ok = k === 19 || Math.random() < 0.5;
        ACT.sapSg(ok ? 1 : 0);
        if (ok) w = primo;
        else if (R.s !== 'spa' || R.spa.prn) male('spareggio sbagliato: un’altra domanda', R.s);
      }
      top.splice(0, top.length, w);
      visto('spareggio');
    }
    if (R.s !== 'fine' || R.top.join() !== top.join()) male('chi vince', { pt, top: R.top });
    visto(`in ${n}`);
    basta(R);
  }
  return { err: [...err], conta };
};

/* NOMI, COSE E CITTÀ: punti decisi da Rantu il 24/12. 10 da soli, 5 in compagnia, 0 se non comincia con la lettera
   o se più della metà di chi vota dice di no. Si consegna anche incompleti; il tempo parte dopo i primi 1, 2 o 3 completi */
const nomi = () => {
  const err = new Set(),
    conta = {},
    a = x => x[Math.floor(Math.random() * x.length)],
    male = (che, x) => err.add(`${che} ${JSON.stringify(x).slice(0, 260)}`),
    visto = k => (conta[k] = (conta[k] || 0) + 1),
    persona = Tel.perso;
  Tel.perso = () => false;
  for (let giro = 0; giro < 200; giro++) {
    const n = 3 + (giro % 10), // con meno persone è una prova, e si aggiungono quelle finte
      modo = a(['it', 'facili', 'tutte']);
    S.people.forEach((p, i) => {
      p.team = null;
      p.off = i >= n;
      p.tel = 'finto' + i;
    });
    Object.assign(S.nom, { m: giro % 4 ? 'primo' : 'subito', n: 1 + (giro % 3), l: modo, g: 5, v: 30, x: giro % 2, uscite: [] });
    start('nomi');
    const R = S.R,
      ps = here().map(p => p.id),
      pt = Object.fromEntries(ps.map(i => [i, 0])),
      uscite = [];
    ACT.nomV();
    for (let q = 0; q < 5; q++) {
      if (R.s !== 'lettera') male('prima esce la lettera', R.s);
      G.nomi.end(R);
      const l = R.let;
      if (uscite.includes(l)) male('lettera già uscita', { l, uscite });
      uscite.push(l);
      if (modo !== 'tutte' && 'HJKWXY'.includes(l)) male('lettera non italiana', l);
      if (modo === 'facili' && 'QUZ'.includes(l)) male('lettera difficile', l);
      if (modo === 'tutte' && 'HJKWXY'.includes(l)) visto('straniere');
      // poche parole, così capitano spesso uguali; alcune con l'articolo o il maiuscolo, alcune sbagliate, alcune vuote
      // a volte una categoria la trova uno solo: con la regola dei 20 punti vale doppio
      const scritte = {},
        solo = R.cat.map(() => (Math.random() < 0.3 ? a(ps) : null));
      let pieni = 0,
        dati = 0;
      mix(ps).forEach((id, k) => {
        const w = R.cat.map((_, c) => {
          if (solo[c] && solo[c] !== id) return '';
          const x = Math.random();
          return x < (k % 2 ? 0 : 0.15)
            ? ''
            : x < (k % 2 ? 0 : 0.25)
              ? l === 'B'
                ? 'Zzz'
                : 'Bzz'
              : `${a(['', '', 'il '])}${a([l, l.toLowerCase()])}${a(['alfa', 'orma', 'erto', 'iudo'])}${c}`;
        });
        scritte[id] = w;
        const pieno = w.every(x => x && !/zz/i.test(x)),
          prima = !!R.stop;
        G.nomi.voto(R, id, nomK(R), { w, f: 1 });
        if (w.some(Boolean)) dati++;
        if (pieno) pieni++;
        else if (w.some(Boolean)) visto('consegna incompleta');
        if (w.some(Boolean) && !R.w[id].f) male('non ha potuto consegnare', w);
        if (S.nom.m === 'primo' && !prima) {
          const serve = Math.max(1, Math.min(S.nom.n, n - 1)),
            deve = pieni >= serve || dati >= Math.max(2, n / 2);
          if (!!R.stop !== deve) male('quando parte il tempo', { n, serve, pieni, dati, stop: R.stop });
          if (R.stop && (R.end || 0) - Date.now() > S.nom.p * 1000 + 50) male('quanto tempo resta', S.nom.p);
        }
      });
      nomFerma(R);
      if (R.s === 'raccoglie') G.nomi.end(R);
      const da = Object.fromEntries(ps.map(i => [i, 0])),
        base = x => x.toLowerCase().replace(/^il /, '');
      for (let c = 0; R.s === 'vota' && c < 20; c++) {
        const cat = R.giri[R.c],
          L = R.gr[cat],
          no = L.map(() => 0);
        mix(ps).forEach(id => {
          const boccia = L.map((_, g) => g).filter(() => Math.random() < 0.55);
          G.nomi.voto(R, id, nomKV(R), { no: boccia, f: 1 });
          boccia.forEach(g => L[g].ids.includes(id) || no[g]++); // la propria non si boccia
        });
        const vale = id => {
            const w = scritte[id][cat],
              g = L.findIndex(x => x.ids.includes(id)),
              uguali = ps.filter(i => scritte[i][cat] && base(scritte[i][cat]) === base(w)).length;
            return !w || /zz/i.test(w) || no[g] > n / 2 ? 0 : uguali > 1 ? 5 : 10;
          },
          prese = ps.filter(vale);
        for (const id of ps) {
          const w = scritte[id][cat];
          if (!w) continue;
          const g = L.findIndex(x => x.ids.includes(id)),
            val = S.nom.x && prese.length === 1 && prese[0] === id ? 20 : vale(id);
          if (nomPt(R, cat, g) !== val) male('i punti di una parola', { w, no: no[g], n, val, dice: nomPt(R, cat, g) });
          visto(`parole da ${val}`);
          da[id] += val;
        }
        nomAvanti(R);
      }
      if (R.s !== 'ris') male('poi i punti', R.s);
      for (const id of ps) {
        pt[id] += da[id];
        if ((R.pt[id] || 0) !== pt[id]) male('i punti della partita', { deve: pt[id], dice: R.pt[id] });
      }
      ACT.nomA();
    }
    if (R.s !== 'fine') male('cinque lettere e poi si vince', R.s);
    basta(R);
  }
  Tel.perso = persona;
  return { err: [...err], conta };
};

/* BLACKJACK: regolamento dei casinò, con tutte le varianti a caso. L'arbitro rifà i conti da solo, carta per carta */
const blackjack = () => {
  const err = new Set(),
    conta = {},
    a = x => x[Math.floor(Math.random() * x.length)],
    male = (che, x) => err.add(`${che} ${JSON.stringify(x).slice(0, 260)}`),
    visto = k => (conta[k] = (conta[k] || 0) + 1),
    num = c => (c % 54) % 13, // 0 asso … 12 re
    vale = c => (num(c) > 8 ? 10 : num(c) + 1),
    tot = L => {
      let n = 0,
        assi = 0;
      for (const c of L) num(c) ? (n += vale(c)) : ((n += 11), assi++);
      while (n > 21 && assi) {
        n -= 10;
        assi--;
      }
      return { n, morbido: assi > 0 };
    },
    ventuno = L => L.length === 2 && tot(L).n === 21;
  for (let giro = 0; giro < 400; giro++) {
    const n = 1 + (giro % 10),
      re = { mo: a([0, 1]), cop: a([0, 1]), ra: a([0, 1]), dv: a([4, 2]), resa: a([0, 1]), pg: a([0, 1]) },
      dote = a([500, 1000, 2000]),
      pr = a([0, 1]),
      m = 10;
    S.people.forEach((p, i) => (p.off = i >= n));
    (S.tav ||= {}).blackjack = { n, m, fi: dote, pr, ...re };
    start('blackjack');
    const R = S.R;
    if (R.po.length !== n) {
      male('quanti al tavolo', { n, dice: R.po.length });
      continue;
    }
    if (R.fi.some(x => x !== dote)) male('stesse fiches a tutti', R.fi);
    const fi = Array(n).fill(dote),
      avute = Array(n).fill(0);
    let mani = 0;
    G.blackjack.end(R);
    while (R.s === 'gioco' && mani < 20) {
      const dove = { re, giro, mano: mani };
      // chi è a secco riceve metà della dote, una volta sola
      fi.forEach((x, i) => {
        if (x < 10 && pr && !avute[i]) {
          avute[i] = dote / 2;
          fi[i] += dote / 2;
          visto('prestito');
        }
      });
      if (R.mischiate) {
        const L = {};
        R.mz.forEach(c => (L[c % 54] = (L[c % 54] || 0) + 1));
        if (R.mz.length !== 312 || Object.keys(L).length !== 52 || L[52] || L[53] || Object.values(L).some(x => x !== 6))
          male('sei mazzi senza jolly', R.mz.length);
      } else if (R.mz.length < 78) male('si rimischia a un quarto', R.mz.length);
      const punta = fi.map((x, i) => {
        if (x < 10) return 0;
        const max = Math.floor(x / 10) * 10,
          vuole = a([10, 50, 100, dote / 2, x, x + 500, 1]);
        bjMetti(R, i, vuole);
        return Math.max(10, Math.min(max, Math.floor(vuole / 10) * 10));
      });
      if (punta.join() !== R.bet.join()) male('le puntate', { punta, dice: R.bet });
      punta.forEach((x, i) => (fi[i] -= x));
      G.blackjack.end(R); // si danno le carte
      const io = R.mn.map(h => ({ i: h.i, b: h.b, c: [...h.c], dv: 0, fine: '' }));
      if (io.some(h => h.c.length !== 2) || R.bn.length !== (re.cop ? 2 : 1)) male('due carte a testa', dove);
      if (io.map(h => h.i).join() !== punta.flatMap((x, i) => (x ? [i] : [])).join()) male('chi gioca la mano', dove);
      const su = R.bn[0],
        bjb = re.cop && ventuno(R.bn),
        ass = Array(n).fill(0),
        pari = new Set();
      G.blackjack.end(R);
      if ((R.p === 'assic') !== (num(su) === 0 && io.some(h => fi[h.i] >= h.b / 2 || (!re.pg && ventuno(h.c)))))
        male('assicurazione solo con un asso', { su: num(su), p: R.p });
      if (R.p === 'assic') {
        io.forEach(h => {
          const si = Math.random() < 0.5;
          if (si && fi[h.i] >= h.b / 2) {
            ass[h.i] = h.b / 2;
            fi[h.i] -= h.b / 2;
            visto('assicurazione');
          } else if (si && !re.pg && ventuno(h.c)) {
            pari.add(h.i);
            visto('blackjack sicuro senza altre fiches');
          }
          bjAssicura(R, h.i, si);
        });
        G.blackjack.end(R);
      }
      if (bjb) {
        visto('il banco ha blackjack subito');
        if (R.p !== 'banco') male('con il blackjack del banco la mano finisce', R.p);
      }
      // le persone, una mano alla volta
      let k = 0;
      for (let giri = 0; giri < 300 && !['banco', 'paga'].includes(R.p); giri++) {
        if (R.p === 'vede') {
          k = R.k;
          const h = io[k];
          if (!h.fine) {
            if (h.dv && h.c.length === 1) h.c.push(R.mn[k].c[1]);
            if (tot(h.c).n !== 21 && !(h.dv && num(h.c[0]) === 0)) male('si salta un turno', { mano: h.c.map(num), ...dove });
            h.fine = 'sta';
          }
          G.blackjack.end(R);
          continue;
        }
        const h = io[R.k],
          vera = R.mn[R.k];
        if (R.p !== 'tira' || !h || h.fine) {
          male('momento strano', { p: R.p, k: R.k, ...dove });
          break;
        }
        if (h.dv && h.c.length === 1) h.c.push(vera.c[1]);
        if (h.c.join() !== vera.c.join()) male('le carte in mano', dove);
        const { n: t, morbido } = tot(h.c),
          due = h.c.length === 2,
          soldi = fi[h.i] >= h.b,
          puo = {
            sta: t > 11,
            doppio: due && soldi && (!re.ra || (!morbido && t >= 9 && t <= 11)),
            divide: due && soldi && vale(h.c[0]) === vale(h.c[1]) && io.filter(x => x.i === h.i).length < re.dv,
            resa: due && !!re.resa && !h.dv,
          },
          dice = bjPuo(R);
        for (const x in puo)
          if (!!dice[x] !== puo[x]) male(`si può: ${x}`, { mano: h.c.map(num), fi: fi[h.i], b: h.b, deve: puo[x], ...dove });
        // chi non ha più niente da decidere non deve essere interrogato
        if (t === 21) male('con 21 non si chiede niente', h.c.map(num));
        const L = ['carta', ...Object.keys(puo).filter(x => puo[x])],
          fa = puo.divide && Math.random() < 0.7 ? 'divide' : a(L),
          lunghe = R.mz.length;
        if (fa === 'sta') {
          bjSta(R);
          h.fine = 'sta';
        } else if (fa === 'resa') {
          bjResa(R);
          h.fine = 'resa';
        } else if (fa === 'divide') {
          fi[h.i] -= h.b;
          h.dv = 1;
          io.splice(R.k + 1, 0, { i: h.i, b: h.b, c: [h.c.pop()], dv: 1, fine: '' });
          bjDividi(R);
          h.c.push(vera.c[1]);
          // assi divisi: una carta sola
          if (num(h.c[0]) === 0) visto('assi divisi');
        } else {
          if (fa === 'doppio') {
            fi[h.i] -= h.b;
            h.b *= 2;
            bjDoppio(R);
          } else bjCarta(R);
          h.c.push(vera.c.at(-1));
          if (R.mz.length !== lunghe - 1) male('una carta sola', fa);
          const x = tot(h.c).n;
          if (x > 21) h.fine = 'sballa';
          else if (x === 21 || fa === 'doppio') h.fine = 'sta';
          if (!!h.fine !== (R.p === 'vede')) male('la mano finisce', { fa, x, p: R.p });
        }
        visto(fa);
      }
      if (!bjb && io.some(h => !h.fine)) male('qualcuno non ha giocato', dove);
      for (let j = 0; j < 20 && R.p === 'banco'; j++) G.blackjack.end(R);
      // il banco
      const B = R.bn,
        fermo = L => tot(L).n > 17 || (tot(L).n === 17 && !(re.mo && tot(L).morbido)),
        nat = h => !h.dv && ventuno(h.c),
        serve = !ventuno(B) && io.some(h => !['sballa', 'resa'].includes(h.fine) && !nat(h));
      if (B[0] !== su) male('la carta scoperta del banco', dove);
      if (serve ? !fermo(B) : B.length !== 2) male('quando si ferma il banco', { b: B.map(num), serve, ...dove });
      for (let j = 2; j < B.length; j++) if (fermo(B.slice(0, j))) male('il banco pesca troppo', { b: B.map(num), ...dove });
      if (B.length > 2 && tot(B.slice(0, -1)).n === 17) visto('il banco pesca con asso e 6');
      const tb = tot(B).n;
      for (const h of io) {
        const x = tot(h.c).n;
        let torna = 0,
          che = 'persa';
        if (x > 21) che = 'sballa';
        else if (h.fine === 'resa') {
          che = 'resa';
          torna = h.b / 2;
        } else if (pari.has(h.i) && nat(h)) {
          che = 'blackjack';
          torna = h.b * 2;
        } else if (ventuno(B)) {
          if (nat(h)) {
            che = 'pari';
            torna = h.b;
          }
        } else if (nat(h)) {
          che = 'blackjack';
          torna = h.b + (re.pg ? h.b * 1.2 : h.b * 1.5);
        } else if (tb > 21 || x > tb) {
          che = 'vinta';
          torna = h.b * 2;
        } else if (x === tb) {
          che = 'pari';
          torna = h.b;
        }
        visto(che);
        fi[h.i] += Math.round(torna);
      }
      if (ventuno(B)) ass.forEach((x, i) => (fi[i] += x * 3)); // 2 a 1, più quello che si era messo
      if (R.fi.some((x, i) => x !== fi[i])) male('le fiches', { deve: fi, dice: R.fi, b: B.map(num), ...dove });
      if (R.fi.some(x => x < 0 || x % 1)) male('fiches rotte', R.fi);
      mani++;
      G.blackjack.end(R);
      G.blackjack.end(R);
    }
    const netto = fi.map((x, i) => x - avute[i]),
      top = Math.max(...netto),
      deve = top <= 0 ? [] : netto.flatMap((x, i) => (x === top ? [i] : []));
    if (R.s !== 'fine') male('la partita finisce', { mani, s: R.s });
    if ([R.vince ?? []].flat().join() !== deve.join()) male('chi vince', { netto, dice: R.vince });
    if (mani < m && fi.some((x, i) => x >= 10 || (pr && !avute[i]))) male('finita troppo presto', { mani, fi });
    visto('partite');
    basta(R);
  }
  S.people.forEach(p => (p.off = false));
  return { err: [...err], conta };
};

/* TRESSETTE: carte, obbligo di seme, accuse, segnali, punti con i terzi, cappotto, chiamarsi fuori, a vincere e a perdere.
   Fonti: Pagat (tressette, ciapanò), Sisal, la «Bibbia del tressette» */
const tressette = () => {
  const err = new Set(),
    conta = {},
    a = x => x[Math.floor(Math.random() * x.length)],
    male = (che, x) => err.add(`${che} ${JSON.stringify(x).slice(0, 320)}`),
    visto = k => (conta[k] = (conta[k] || 0) + 1),
    ordine = [3, 2, 1, 10, 9, 8, 7, 6, 5, 4], // dalla più forte
    num = c => (c % 10) + 1,
    seme = c => Math.floor(c / 10),
    terzi = c => (num(c) === 1 ? 3 : num(c) < 4 || num(c) > 7 ? 1 : 0),
    somma = L => L.reduce((s, c) => s + terzi(c), 0),
    giu = x => Math.floor(x / 3),
    // quanto valgono le accuse di una mano; se è stata pescata una carta, solo quelle in cui c'è quella
    accuse = (H, con) => {
      let n = 0;
      for (const v of [1, 2, 3]) {
        const q = H.filter(c => num(c) === v).length;
        if (q > 2 && (con == null || num(con) === v)) n += q;
      }
      for (const s of [0, 1, 2, 3])
        if (
          [1, 2, 3].every(v => H.some(c => seme(c) === s && num(c) === v)) &&
          (con == null || (seme(con) === s && num(con) < 4))
        )
          n += 3;
      return n;
    };
  const uguali = (x, y) => [...x].sort((p, q) => p - q).join() === [...y].sort((p, q) => p - q).join();
  for (let giro = 0; giro < 700; giro++) {
    const n = 2 + (giro % 4),
      re = {
        acc: a([0, 0, 1, 2]),
        seg: a([0, 1]),
        cap: a([0, 1, 2]),
        mon: a([0, 1]),
        fu: a([0, 1]),
        pri: a([0, 1]),
        sco: a([0, 1]),
      },
      m = a([11, 21, 31, 41]),
      scelta = a([0, 1]),
      perde = n === 5 || (n > 2 && !!scelta),
      cop = n === 4 && !perde,
      L = cop ? 2 : n,
      lato = k => (cop ? k % 2 : k);
    S.people.forEach((p, i) => (p.off = i >= n));
    (S.tav ||= {}).tressette = { n, m, pe: scelta, ...re };
    start('tressette');
    const R = S.R;
    if (R.s === 'set') tavVia(R);
    if (R.po.length !== n || !!R.cop !== cop || !!R.pe !== perde) {
      male('chi gioca e come', { n, scelta, po: R.po.length, cop: R.cop, pe: R.pe });
      continue;
    }
    const tot = Array(L).fill(0);
    let mani = 0,
      maz = null,
      vince = null;
    while (R.s === 'gioco' && mani < 60) {
      const dove = { n, perde, re, giro, mano: mani };
      mani++;
      if (maz != null && R.maz !== (maz + 1) % n) male('il mazziere gira', { ...dove, maz, ora: R.maz });
      maz = R.maz;
      const dopo = (maz + 1) % n,
        tutte = [...R.mz, ...R.mani.flat()];
      if (
        !uguali(
          tutte,
          Array.from({ length: 40 }, (_, c) => c),
        )
      )
        male('le quaranta carte', dove);
      R.mani.forEach((H, k) => {
        if (H.length !== { 2: 10, 3: k === maz ? 14 : 13, 4: 10, 5: 8 }[n]) male('quante carte', { ...dove, k, l: H.length });
        if (!perde && re.mon && H.length === 10 && somma(H) < 3) male('mano da ridare', { ...dove, H });
      });
      if (n === 4 && re.pri && mani === 1) {
        if (!R.mani[R.t].includes(3)) male('comincia il 4 di denari', dove);
        visto('comincia il 4 di denari');
      }
      let scarto = null;
      if (n === 3) {
        if (R.p !== 'scarta' || R.t !== maz) male('il mazziere mette via una carta', dove);
        scarto = a(R.mani[maz]);
        ACT.treS(scarto);
      }
      if (R.p !== 'tira' || R.t !== dopo) male('comincia chi viene dopo il mazziere', { ...dove, t: R.t, dopo });
      const io = R.mani.map(H => [...H]),
        prese = Array.from({ length: L }, () => []),
        quante = Array(L).fill(0),
        solo = Array.from({ length: n }, () => ({ q: 0, z: 0 })),
        bon = Array(L).fill(0),
        pesc = Array(n).fill(null);
      let mz = [...R.mz],
        t = dopo,
        giri = 0,
        ultimo = null,
        fuori = null;
      const giriTot = { 2: 20, 3: 13, 4: 10, 5: 8 }[n];
      while (R.p === 'tira' && giri < giriTot && !fuori) {
        const tav = [];
        let segno = null;
        for (let j = 0; j < n; j++) {
          const k = (t + j) % n;
          if (R.t !== k || R.p !== 'tira') male('il turno', { ...dove, k, t: R.t, p: R.p });
          if (!uguali(R.mani[k], io[k])) male('le carte in mano', { ...dove, k });
          // chiamarsi fuori: solo chi comincia, dopo la prima presa
          // (le accuse automatiche contano già da quando si pesca la carta)
          const pescata = !perde && re.acc === 1 && pesc[k] != null ? accuse(io[k], pesc[k]) : 0,
            mio = tot[lato(k)] + bon[lato(k)] + pescata + giu(somma(prese[lato(k)])),
            puo = treFuoriPuo(R, k);
          if (puo && (j || perde || !re.fu || !giri)) male('fuori quando non si può', { ...dove, j, giri });
          if (!j && giri && !perde && re.fu && mio >= m && !puo) male('chi è fuori deve poterlo dire', { ...dove, mio, m });
          if (puo && (mio >= m ? Math.random() < 0.7 : Math.random() < 0.02)) {
            ACT.treF('chiedi');
            ACT.treF('si');
            fuori = { k, si: mio >= m };
            visto(mio >= m ? 'fuori giusto' : 'fuori sbagliato');
            break;
          }
          // le accuse: al primo giro, o in due con la carta appena pescata
          const val = perde || re.acc === 2 ? 0 : !giri ? accuse(io[k]) : pesc[k] != null ? accuse(io[k], pesc[k]) : 0,
            offre = treAccuse(R, k).reduce((s, x) => s + x[1], 0);
          if (re.acc === 1) {
            bon[lato(k)] += val;
            if (offre) male('le accuse automatiche restano da dire', dove);
          } else {
            if (offre !== val) male('che cosa si può accusare', { ...dove, val, offre, H: io[k], pesc: pesc[k], giri });
            if (val && Math.random() < 0.7) {
              ACT.treA(k);
              bon[lato(k)] += val;
              ACT.treA(k); // due volte non vale
            }
          }
          if (val) visto(giri ? 'accuse con la carta pescata' : 'accuse');
          if (R.bon.join() !== bon.join()) male('punti delle accuse', { ...dove, bon, dice: R.bon });
          // si risponde al seme
          const stesso = tav.length ? io[k].filter(c => seme(c) === seme(tav[0][1])) : [],
            si = stesso.length ? stesso : io[k],
            no = io[k].filter(c => !si.includes(c));
          if (no.length) {
            ACT.treG(String(a(no)));
            if (R.t !== k || !uguali(R.mani[k], io[k])) male('si può non rispondere al seme', dove);
            visto('obbligo di seme');
          }
          const c = a(si),
            resta = io[k].filter(x => x !== c && seme(x) === seme(c)),
            vero = {
              b: true,
              s: resta.some(x => ordine.indexOf(num(x)) > 2),
              v: !resta.length,
            },
            s = a(['', 'b', 's', 'v']);
          ACT.treG(s ? `${c}|${s}` : String(c));
          if (!j) {
            const vale = !!s && cop && !!re.seg && vero[s] && io[k].length > 1;
            if (!!R.sg !== vale) male('i segnali', { ...dove, s, vero, dice: R.sg });
            if (vale) visto('segnali');
          }
          io[k] = io[k].filter(x => x !== c);
          pesc[k] = null;
          tav.push([k, c]);
        }
        if (fuori) break;
        if (R.p !== 'presa') male('finito il giro si prende', R.p);
        const buone = tav.filter(x => seme(x[1]) === seme(tav[0][1])),
          chi = buone.sort((x, y) => ordine.indexOf(num(x[1])) - ordine.indexOf(num(y[1])))[0][0];
        if (R.ult[0] !== chi) male('chi prende', { ...dove, tav, chi, dice: R.ult });
        const C = tav.map(x => x[1]);
        prese[lato(chi)].push(...C);
        quante[lato(chi)]++;
        solo[chi].q++;
        solo[chi].z += somma(C);
        giri++;
        ultimo = chi;
        const prima = [...R.mz];
        G.tressette.end(R);
        if (n === 2 && prima.length) {
          // pesca prima chi ha preso, una carta a testa
          for (const k of [chi, 1 - chi]) {
            const c = R.mani[k].find(x => !io[k].includes(x));
            if (!prima.includes(c)) male('la carta pescata', dove);
            io[k].push(c);
            pesc[k] = c;
          }
          if (R.mz.length !== prima.length - 2 || pesc[chi] !== prima.at(-1)) male('chi pesca per primo', dove);
          visto('pescate');
        }
        t = chi;
      }
      if (fuori) {
        const altri = Array.from({ length: L }, (_, l) => l).filter(l => l !== lato(fuori.k)),
          q = l => tot[l] + bon[l] + giu(somma(prese[l])),
          top = Math.max(...altri.map(q));
        vince = fuori.si ? [lato(fuori.k)] : altri.filter(l => q(l) === top);
        G.tressette.end(R);
        break;
      }
      if (giri !== giriTot) male('quante prese', { ...dove, giri });
      const lu = lato(ultimo);
      if (scarto != null) prese[lu].push(scarto);
      const z = prese.map(somma);
      let p,
        capp = null;
      if (perde) {
        const altri = z.reduce((s, x, l) => s + (l === lu ? 0 : giu(x)), 0);
        p = z.map((x, l) => (l === lu ? 11 - altri : giu(x)));
        if (!altri) {
          p = p.map((_, l) => (l === lu ? 0 : 11));
          visto('cappotto a perdere');
        }
      } else {
        // meno di un punto agli altri, senza contare l'ultima presa
        capp = z.findIndex((x, l) => z.reduce((s, y, h) => s + (h === l ? 0 : y), 0) < 3);
        p = z.map((x, l) => giu(x) + (l === lu ? 1 : 0));
        if (L === 2 && p[0] + p[1] !== 11) male('undici punti a mano', { ...dove, p });
        if (capp >= 0) {
          visto('cappotto o stramazzo');
          if (re.cap === 1) bon.forEach((_, l) => l !== capp && (bon[l] = 0));
          const uno = cop && solo.some((x, k) => lato(k) === capp && 32 - x.z < 3),
            nome =
              quante[capp] === giriTot
                ? solo.some(x => x.q === giriTot)
                  ? 'Cappottone'
                  : 'Cappotto'
                : uno
                  ? 'Stramazzone'
                  : 'Stramazzo';
          if (R.capp?.l !== capp || (cop && R.capp.t !== nome)) male('il nome del cappotto', { ...dove, nome, dice: R.capp });
        } else if (R.capp) male('cappotto che non c’è', dove);
        p = p.map((x, l) => x + bon[l]);
      }
      if (R.punti?.join() !== p.join()) male('i punti della mano', { ...dove, z, p, dice: R.punti });
      G.tressette.end(R); // contati
      p.forEach((x, l) => (tot[l] += x));
      visto(`mani in ${n}${perde ? ' a perdere' : ''}`);
      if (!perde && capp >= 0 && !re.cap) vince = [capp];
      else {
        const top = Math.max(...tot);
        if (top >= m) {
          const cerca = perde ? Math.min(...tot) : top,
            V = tot.flatMap((x, l) => (x === cerca ? [l] : []));
          if (perde || V.length === 1) vince = V;
          else visto('pari al traguardo, altra mano');
        }
      }
      if (R.tot.join() !== tot.join()) male('i punti della partita', { ...dove, tot, dice: R.tot });
      if (vince) break;
      if (R.s === 'fine') male('finita troppo presto', { ...dove, tot, m });
      else G.tressette.end(R); // mano nuova
    }
    if (R.s !== 'fine') male('la partita finisce', { n, m, mani, s: R.s, p: R.p });
    else if ([R.vince].flat().join() !== vince?.join()) male('chi vince', { n, perde, re, m, tot, vince, dice: R.vince });
    visto('partite');
    basta(R);
  }
  S.people.forEach(p => (p.off = false));
  return { err: [...err], conta };
};

(async () => {
  const b = await L.chromium.launch();
  for (const [g, f] of Object.entries({
    lupus,
    lupusCasa,
    uno,
    unoCasa,
    briscola,
    navale,
    tombola,
    tris,
    chi,
    sapientoni,
    nomi,
    blackjack,
    tressette,
  })) {
    if (!solo.includes(g.replace('Casa', ''))) continue;
    const p = await L.tv(b, { rete: false, calm: 1 });
    if (!(await p.evaluate(g => !!G[g], g.replace('Casa', '')))) {
      console.log(`${g}: non c’è in questa versione`);
      continue;
    }
    await p.evaluate(() => {
      for (let i = 0; i < 12; i++) entra('Prova ' + (i + 1), false);
      S.sound = false;
    });
    const r = await p.evaluate(f);
    console.log(
      `${g}: ${r.err.length} regole sbagliate. Provati: ${Object.entries(r.conta)
        .map(([k, n]) => `${k} ${n}`)
        .join(', ')}`,
    );
    r.err.slice(0, 12).forEach(x => L.note('REGOLA', g + ': ' + x));
    await p.close();
  }
  await b.close();
  const n = L.err.filter(x => !/ERR_UNSAFE_PORT/.test(x)).length; // il collegamento qui è spento apposta
  console.log('ERRORI', n);
  process.exit(n ? 1 : 0);
})();
