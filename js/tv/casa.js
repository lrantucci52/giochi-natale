/* LA PARTITA SENZA TV. Di solito la serata sta nel browser della TV; qui la tiene il telefono di chi comanda, in un riquadro invisibile
   dentro la sua pagina (js/telefono/casa.js): è questa stessa pagina, con ?casa, e ai telefoni parla come una TV. Con la TV niente di
   questo si accende: SOLO è falso e il resto del codice non se ne accorge.
   Un telefono si spegne, va in un'altra app, finisce la batteria. Per questo altri due telefoni, i VICE, hanno una copia della partita
   sempre aggiornata, chiusa con una chiave che loro non hanno: ce l'hanno un paio di altri telefoni, i CUSTODI. Se chi tiene la partita
   tace, un vice chiede la chiave, un custode controlla che taccia anche per lui e gliela dà, e la partita riparte da lì. Così nessun
   telefono, da solo, può leggere le parole e i ruoli degli altri.
   L'EPOCA è un numero che cresce a ogni passaggio e viaggia con ogni messaggio: i telefoni ascoltano solo la più alta. Chi si risveglia
   e trova un'epoca più alta della sua smette: due partite insieme non ci possono essere. */
const Casa = {
  QUANTI: 2, // i vice
  VIVO: 8000, // un telefono sentito da meno di così è buono per tenere una copia
  LONTANO: 14000, // uno che tace da più di così si cambia
  PEZZO: 45000, // quanto si manda per volta
  CEDE: 15000, // chi tiene la partita guarda altro da così tanto: tace, e la prende un vice
  pronti: {}, // che cosa si sa di ogni telefono: { ok 1 se può tenere una copia, da quando, g l'ultimo giro di compiti che ha letto (0 non si è ancora presentato, -1 nessuno), chiesto quando }
  vice: [], // { t telefono, r posto (1 o 2), id, kb la chiave, k pronta per cifrare, fin fin dove ha la copia, inv quando gli si è scritto, man che cosa, cu i custodi }
  giro: Date.now(), // cambia quando cambiano i compiti, e quando la pagina si ricarica
  pezzi: {}, // la partita a pezzi, uno per ogni voce di S: { js, v }. Si manda solo quello che è cambiato
  v: 0,
  sporca: true,
  // i telefoni che sono questo telefono: se si spegne si spengono con lui, e non gli servono né copie né chiavi
  miei() {
    const L = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k.startsWith('giochi-natale-tel-' + S.net.codice)) L.push(JSON.parse(localStorage.getItem(k))?.id);
      }
    } catch {}
    return L.filter(Boolean);
  },
  sa: t => (Casa.pronti[t] ||= { ok: 0, da: Date.now(), g: 0, chiesto: 0 }),
  accesi(ms) {
    const miei = Casa.miei();
    return Object.keys(S.phones).filter(
      t => !miei.includes(t) && P(S.phones[t].pid) && Date.now() - (Tel.live[t]?.last || 0) < ms,
    );
  },
  // chi tiene le copie e chi le chiavi. Chi lo fa già continua, finché risponde
  async scegli() {
    const vivi = Casa.accesi(Casa.LONTANO).filter(t => Casa.sa(t).g),
      tiene = Casa.vice.filter(x => vivi.includes(x.t) && Casa.sa(x.t).ok),
      nuovi = Casa.accesi(Casa.VIVO)
        .filter(t => Casa.sa(t).ok && !tiene.some(x => x.t === t))
        .sort((a, b) => Casa.sa(a).da - Casa.sa(b).da)
        .slice(0, Casa.QUANTI - tiene.length);
    let L = [...tiene];
    for (const t of nuovi) {
      const kb = crypto.getRandomValues(new Uint8Array(32));
      L.push({
        t,
        r: L.some(x => x.r === 1) ? 2 : 1,
        id: Rete.caso(8),
        kb: Rete.b64(kb),
        k: await crypto.subtle.importKey('raw', kb, 'AES-GCM', false, ['encrypt']),
        fin: 0,
        inv: 0,
        cu: [],
      });
    }
    // un telefono solo non basta: avrebbe la copia e anche la chiave
    if (vivi.length < 2) L = [];
    // la chiave di ognuno la tengono l'altro vice e un terzo telefono
    const custodi = L.map(x => {
      const buoni = [...x.cu, ...L.map(y => y.t), ...vivi].filter(
        (t, i, A) => t !== x.t && vivi.includes(t) && A.indexOf(t) === i,
      );
      return buoni.slice(0, 2);
    });
    if (L.length === Casa.vice.length && L.every((x, i) => x === Casa.vice[i] && String(x.cu) === String(custodi[i]))) return;
    L.forEach((x, i) => (x.cu = custodi[i]));
    Casa.vice = L;
    Casa.giro++;
  },
  // che cosa deve sapere un telefono: r se è un vice, cu chi ha la sua chiave, ch le chiavi che tiene lui
  compito(t) {
    const x = Casa.vice.find(y => y.t === t),
      pub = q => [q, S.phones[q]?.pub];
    return {
      t: 'ruolo',
      g: Casa.giro,
      ...(x ? { r: x.r, id: x.id, cu: x.cu.map(pub) } : { r: 0 }),
      ch: Casa.vice.filter(y => y.cu.includes(t)).map(y => [...pub(y.t), y.kb]),
    };
  },
  compiti() {
    const ora = Date.now();
    for (const t of Casa.accesi(Casa.LONTANO)) {
      const p = Casa.sa(t);
      if (p.g === Casa.giro || ora - p.chiesto < 2500) continue;
      const c = p.g ? Casa.compito(t) : { t: 'chi' }; // prima si presenta
      if (p.g < 0 && !c.r && !c.ch.length) continue; // non ha compiti, e non ne ha mai avuti: non si disturba
      p.chiesto = ora;
      Tel.nota(t, { vi: c });
    }
  },
  // che cosa è cambiato dall'ultima volta: ogni pezzo cambiato prende un numero nuovo
  leggi() {
    if (!Casa.sporca) return;
    Casa.sporca = false;
    for (const k of new Set([...Object.keys(S), ...Object.keys(Casa.pezzi)])) {
      const js = JSON.stringify(S[k]) ?? '';
      if (Casa.pezzi[k]?.js !== js) Casa.pezzi[k] = { js, v: ++Casa.v };
    }
  },
  // a ogni vice i pezzi con un numero più alto di quello che ha già. Tanti insieme si dividono: la copia vale quando ci sono tutti
  async copie() {
    if (!Casa.vice.length) return;
    Casa.leggi();
    const ora = Date.now();
    for (const x of Casa.vice) {
      // gli si riscrive appena cambia qualcosa, ma non più di una volta al secondo; la stessa cosa dopo tre, se non ha risposto
      if (Casa.sa(x.t).g !== Casa.giro || x.fin >= Casa.v || ora - x.inv < (x.man === Casa.v ? 3000 : 900)) continue;
      x.inv = ora;
      x.man = Casa.v;
      const p = {},
        tot = Casa.v;
      let peso = 0,
        fin = x.fin;
      for (const [k, y] of Object.entries(Casa.pezzi)
        .filter(([, y]) => y.v > x.fin)
        .sort((a, b) => a[1].v - b[1].v)) {
        if (peso && peso + y.js.length > Casa.PEZZO) break;
        p[k] = Rete.b64(await Rete.cifra(x.k, [k, y.js]));
        peso += y.js.length;
        fin = y.v;
      }
      Tel.nota(x.t, { vi: { t: 'copia', id: x.id, da: x.fin, fin, tot, p } });
    }
  },
  // quello che dice un telefono: ok se può tenere una copia, g i compiti che ha letto, c fin dove ha la copia id
  arriva(t, m) {
    if (!P(S.phones[t]?.pid)) return;
    const p = Casa.sa(t);
    if (m.ok != null) {
      if (m.ok && !p.ok) p.da = Date.now();
      p.ok = m.ok ? 1 : 0;
    }
    if (Number.isFinite(m.g)) p.g = m.g || -1;
    const x = Casa.vice.find(y => y.t === t && y.id === m.id);
    if (x && Number.isFinite(m.c)) {
      if (m.c > x.fin) x.man = 0; // è andato avanti: il resto parte subito
      x.fin = Math.min(m.c, Casa.v);
    }
  },
  // la pagina è rimasta ferma (schermo spento, un'altra app) e nessuno ha preso il suo posto: il tempo della partita riparte da
  // dov'era. Lo chiede anche l'orologio (js/tv/tempo.js), che al risveglio può arrivare per primo
  batte: Date.now(),
  risveglio() {
    const ora = Date.now(),
      buco = ora - Casa.batte;
    Casa.batte = ora;
    if (buco < 3000) return false;
    if (S.R?.end) S.R.end += buco;
    Tel.da = ora;
    return true;
  },
  /* CHI TIENE LA PARTITA GUARDA ALTRO. L'iPhone ferma la pagina quasi subito; dove invece continua a girare di nascosto, dopo un po'
     tace da solo: la partita passa a un telefono acceso, e la batteria di questo riposa. Se nessuno la prende ricomincia lui. */
  via: 0,
  muta: false,
  guarda() {
    const v = document.hidden;
    if (v === !!Casa.via) return;
    Casa.via = v ? Date.now() : 0;
    if (v) for (const x of Casa.vice) Tel.nota(x.t, { vi: { t: 'via' } });
    Casa.muta = false;
  },
  async passo() {
    if (fermo || !S.net) return;
    if (Casa.risveglio()) {
      Tel.saluta();
      aggiorna();
    }
    Casa.segna();
    const da = Casa.via && Date.now() - Casa.via;
    Casa.muta = da > Casa.CEDE && da < Casa.CEDE + 45000 && Casa.vice.some(x => x.fin && Casa.accesi(Casa.LONTANO).includes(x.t));
    if (!Tel.su || Casa.muta || Casa.lavora) return;
    Casa.lavora = true;
    try {
      await Casa.scegli();
      Casa.compiti();
      await Casa.copie();
    } finally {
      Casa.lavora = false;
    }
  },
  // l'ora dell'ultima volta che la partita era viva: se la pagina si ricarica, o riparte su un altro telefono, il tempo passato non conta
  segna() {
    try {
      localStorage.setItem(DOVE + '-ora', Date.now());
    } catch {}
  },
  riprende() {
    const da = +localStorage.getItem(DOVE + '-ora');
    if (da && S.R?.end) S.R.end += Date.now() - da;
  },
  // la partita adesso è su un altro telefono, con un'epoca più alta: qui non resta niente
  smetti() {
    fermo = true;
    clearInterval(tick);
    Tel.r?.chiudi();
    try {
      for (const k of ['', '-ora', '-scorta', '-prima']) localStorage.removeItem(DOVE + k);
    } catch {}
  },
  parte() {
    S.epoca ||= 10;
    S.visto = true;
    if (S.view === 'entra') S.view = 'home';
    self.smetti = Casa.smetti;
    self.epoca = () => S.epoca;
    // qui non si vede e non si sente niente: la pagina di sopra è di chi sta giocando, e non le si toglie la tastiera
    HTMLElement.prototype.focus = () => {};
    if (self.speechSynthesis) speechSynthesis.speak = () => {};
    document.addEventListener('visibilitychange', Casa.guarda);
    setInterval(Casa.passo, 1000);
  },
};
