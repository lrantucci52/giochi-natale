/* SE CHI TIENE LA PARTITA SI SPEGNE. Come funziona, e perché nessuno può leggere i segreti degli altri: js/tv/casa.js.
   Qui c'è quello che fa ogni altro telefono: il vice conserva la copia, il custode la chiave della copia di un vice. */
const Vice = {
  SILENZIO: 12000, // chi tiene la partita risponde almeno ogni 5 secondi: oltre questo tempo non c'è più
  SILENZIO_VIA: 7000, // aveva detto che stava andando via
  SVEGLIO: 8000, // appena riaperta la pagina non si può sapere chi c'è
  e: 0, // l'epoca più alta sentita: 0 con la TV
  g: 0, // i compiti, e quali: r il posto da vice (0 no), id la copia, cu i custodi [[telefono, pub]], ch le chiavi { telefono: { pub, kb } }
  r: 0,
  id: '',
  cu: [],
  ch: {},
  pezzi: {}, // la copia, intera; nuovi: quello che è arrivato finora di quella dopo
  nuovi: {},
  fin: 0,
  intera: 0,
  via: false,
  dato: { t: '', da: 0 }, // a chi ha dato una chiave
  /* i compiti e la copia di prima del passaggio. Restano finché chi ha preso la partita non parla da un po': se si spegne subito,
     prima di avere dato le copie sue, si riparte da questi */
  scorta: null,
  SALDO: 12000,
  nato: 0, // da quando si segue l'epoca di adesso
  salva() {
    try {
      localStorage.setItem(K(), JSON.stringify(D));
    } catch {}
  },
  // vero se chi parla è chi tiene la partita adesso; se è uno nuovo si riparte da lui
  epoca(e) {
    if (e < Vice.e) return false;
    if (e > Vice.e) {
      const prima = Vice.e;
      Vice.e = D.e = e;
      Vice.salva();
      if (prima) {
        seq = 0;
        scarto = -1e9;
        Buz.azzera();
        if (!Vice.scorta && (Vice.intera || Object.keys(Vice.ch).length)) {
          const { r, cu, ch, pezzi, intera } = Vice;
          Vice.scorta = { e: prima, r, cu, ch, pezzi, intera };
        }
        Vice.scorda();
        Vice.nato = Date.now();
        Vice.dato = { t: '', da: 0 };
        Vice.dopo = true;
        (dentro ? parent : self).ospite?.passa(e);
      }
      Vice.dillo();
    }
    return true;
  },
  scorda() {
    Object.assign(Vice, { g: 0, r: 0, id: '', cu: [], ch: {}, pezzi: {}, nuovi: {}, fin: 0, intera: 0, via: false });
  },
  // si presenta, o conferma: può tenere una copia solo una pagina intera, non quella di una persona in un riquadro
  dillo(piu) {
    spedisci({ t: 'vi', ok: dentro || Casa.f || Profili.L.length > 1 ? 0 : 1, g: Vice.g, id: Vice.id, c: Vice.fin, ...piu });
  },
  arriva(v) {
    if (v.t === 'chi') return Vice.dillo();
    if (v.t === 'via') return void (Vice.via = true);
    if (v.t === 'ruolo') {
      if (v.id !== Vice.id) Object.assign(Vice, { pezzi: {}, nuovi: {}, fin: 0, intera: 0 });
      Object.assign(Vice, { g: v.g, r: v.r, id: v.id || '', cu: v.cu || [] });
      Vice.ch = Object.fromEntries(v.ch.map(([t, pub, kb]) => [t, { pub, kb }]));
      return Vice.dillo();
    }
    if (v.t === 'copia' && v.id === Vice.id) {
      // se in mezzo se n'è persa una, si dice fin dove si è arrivati e quella torna
      if (v.da <= Vice.fin) {
        Object.assign(Vice.nuovi, v.p);
        Vice.fin = Math.max(Vice.fin, v.fin);
        if (v.fin === v.tot) {
          Object.assign(Vice.pezzi, Vice.nuovi);
          Vice.nuovi = {};
          Vice.intera = v.tot;
        }
      }
      Vice.dillo();
    }
  },
  // tra telefoni: solo quelli che chi tiene la partita ha messo in contatto, ognuno con la chiave di quei due
  async scrivi(t, pub, o) {
    const k = await Rete.coppia(D.priv, pub);
    rete.manda('t/' + t, { id: t, da: D.id, b: Rete.b64(await Rete.cifra(k, o)) });
  },
  async posta(o) {
    const di = x => x && (x.ch[o.da]?.pub || x.cu.find(y => y[0] === o.da)?.[1]),
      pub = di(Vice) || di(Vice.scorta);
    if (!pub) return;
    let x;
    try {
      x = await Rete.apri(await Rete.coppia(D.priv, pub), Rete.un64(o.b));
    } catch {
      return;
    }
    if (x.t === 'chiave') Vice.chiesta(o.da, pub, x);
    else if (x.t === 'eccola' && x.e === Vice.e) Vice.prendi(x);
  },
  // da quanto tace chi tiene la partita; 0 se questo telefono non lo può sapere
  muto() {
    const ora = Date.now();
    return !visto || !su || document.hidden || ora - Math.max(tornato, Vice.su) < Vice.SVEGLIO ? 0 : ora - visto;
  },
  // un vice chiede la chiave: la ha solo se chi tiene la partita tace anche per questo telefono, e uno solo alla volta
  chiesta(t, pub, x) {
    const k = (x.v === Vice.e ? Vice : Vice.scorta?.e === x.v ? Vice.scorta : null)?.ch[t],
      ora = Date.now();
    if (!k || x.e !== Vice.e || Vice.muto() < Vice.SILENZIO_VIA - 1000) return;
    if (Vice.dato.t && Vice.dato.t !== t && ora - Vice.dato.da < 30000) return;
    if (Vice.chiede && Vice.turno() < x.r) return; // tocca prima a me
    Vice.dato = { t, da: ora };
    Vice.scrivi(t, pub, { t: 'eccola', e: Vice.e, v: x.v, kb: k.kb });
  },
  voto: null, // l'ultima risposta data { k, v }, e se la partita è appena passata a un altro telefono
  dopo: false,
  chiede: 0,
  su: 0, // da quando è collegato
  // la copia da cui si può ripartire: quella di adesso, o quella di prima del passaggio
  copia: () => [Vice, Vice.scorta].find(x => x?.r && x.intera),
  // chi viene prima: i due vice di adesso (1 e 2), poi quelli di prima (3 e 4)
  turno() {
    const x = Vice.copia();
    return x ? x.r + (x === Vice ? 0 : 2) : 0;
  },
  giro() {
    if (Casa.f) Vice.scorta = null; // adesso la partita è qui
    if (!Vice.e || Casa.f) return;
    if (!su) Vice.su = Date.now();
    if (Vice.scorta && visto - Vice.nato > Vice.SALDO && (!Vice.r || Vice.intera)) Vice.scorta = null;
    const zitta = Vice.muto(),
      n = Vice.turno();
    if (!n || zitta < (Vice.via ? Vice.SILENZIO_VIA : Vice.SILENZIO) + [0, 8000, 11000, 15000][n - 1]) {
      Vice.chiede = 0;
      return;
    }
    const ora = Date.now();
    if (ora - Vice.chiede < 2500) return;
    Vice.chiede = ora;
    const c = Vice.copia();
    for (const [t, pub] of c.cu) Vice.scrivi(t, pub, { t: 'chiave', e: Vice.e, v: c.e, r: n });
  },
  // la partita passa qui, da dov'era: il tempo riparte da quando si è sentita l'ultima volta
  async prendi(x) {
    const c = Vice.copia(),
      n = Vice.turno();
    if (!Vice.chiede || Vice.preso || c?.e !== x.v) return;
    Vice.preso = true;
    try {
      const k = await crypto.subtle.importKey('raw', Rete.un64(x.kb), 'AES-GCM', false, ['decrypt']),
        S = {};
      for (const b of Object.values(c.pezzi)) {
        const [n, js] = await Rete.apri(k, Rete.un64(b));
        if (js) S[n] = JSON.parse(js);
      }
      if (!Vice.chiede || !Array.isArray(S.people) || S.net?.codice !== codice) return;
      const e = (Math.floor(Vice.e / 10) + 1) * 10 + 5 - n; // due vice insieme non hanno mai la stessa, e vince chi viene prima
      localStorage.setItem('giochi-natale-casa', JSON.stringify({ ...S, epoca: e }));
      localStorage.setItem('giochi-natale-casa-ora', visto + scarto);
      Casa.segna(codice);
      Casa.monta();
    } catch {
      // la copia non si apre: resta l'altro vice
    } finally {
      Vice.preso = false;
    }
  },
};
setInterval(Vice.giro, 1000);
