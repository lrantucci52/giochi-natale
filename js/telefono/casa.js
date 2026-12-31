/* LA SERATA SENZA TV, dal lato dei telefoni. Una pagina con ?solo (è così anche nel QR code) è di una serata senza TV.
   Uno dei telefoni, quello di chi l'ha cominciata, tiene la partita: in un riquadro invisibile c'è la pagina della TV (js/tv/casa.js),
   e per il resto è un telefono come gli altri. Se quel telefono si spegne la prende un altro: js/telefono/vice.js. */
const Casa = {
  posto: 'giochi-natale-ospite', // il codice della serata che questo telefono tiene
  f: null,
  tiene() {
    try {
      return !!codice && localStorage.getItem(Casa.posto) === codice;
    } catch {
      return false;
    }
  },
  segna(v) {
    try {
      if (v) localStorage.setItem(Casa.posto, v);
      else localStorage.removeItem(Casa.posto);
    } catch {}
  },
  // l'ultima serata senza TV di questo telefono, anche se la partita ora la tiene un altro: chi riapre il sito la ritrova (js/tv/pagine.js)
  ricordata: 0,
  ricorda() {
    if (!SOLO || dentro || Date.now() - visto > 9000 || Date.now() - Casa.ricordata < 60000) return;
    Casa.ricordata = Date.now();
    try {
      localStorage.setItem('giochi-natale-solo', `${codice} ${Casa.ricordata}`);
    } catch {}
  },
  // serve una pagina vera, larga come una TV: i pulsanti di chi comanda si leggono da lì. Invisibile, così il telefono non la disegna
  monta() {
    if (dentro || Casa.f || !Casa.tiene()) return;
    const q = new URLSearchParams(location.search);
    q.delete('solo');
    Casa.f = el('iframe', {
      id: 'casa',
      src: `index.html?casa${q.toString() && '&' + q}#${codice}`,
      title: 'La partita',
      'aria-hidden': 'true',
      tabindex: '-1',
    });
    document.body.append(Casa.f);
  },
  // la partita ha un'epoca nuova: o l'ha appena presa questo telefono, o un altro ha preso il suo posto
  passa(e) {
    if (!Casa.f) return;
    try {
      if (Casa.f.contentWindow.epoca?.() === e) return;
    } catch {}
    Casa.smonta();
  },
  smonta() {
    try {
      Casa.f.contentWindow.smetti?.();
    } catch {}
    Casa.f.remove();
    Casa.f = null;
    Casa.segna('');
  },
  nuova() {
    codice = Rete.caso(8);
    Casa.segna(codice);
    try {
      for (const k of ['', '-ora', '-scorta', '-prima']) localStorage.removeItem('giochi-natale-casa' + k);
    } catch {}
    Casa.vai();
  },
  vai() {
    location.hash = codice;
    location.reload();
  },
  // la prima pagina: si comincia, o si torna a quella che questo telefono teneva
  inizio() {
    let c = '';
    try {
      const [ultima, da] = (localStorage.getItem('giochi-natale-solo') || '').split(' ');
      c = localStorage.getItem(Casa.posto) || (Date.now() - da < 216e5 ? ultima : '');
    } catch {}
    // chi ha già scelto «Solo con i telefoni» nella prima pagina comincia subito
    const q = new URLSearchParams(location.search);
    if (q.has('via')) {
      q.delete('via');
      history.replaceState(null, '', `?${String(q).replace('solo=', 'solo')}`);
      if (!c) return Casa.nuova();
    }
    const tasto = (t, k, f) => el('button', { class: `btn ${k}`, on: { click: f } }, t);
    m.className = 'c';
    m.replaceChildren(
      el('h1', {}, 'Giochi senza TV'),
      el('p', { class: 's' }, 'Basta il telefono di ognuno. Tu cominci, gli altri inquadrano il codice che ti appare.'),
      ...(c
        ? [tasto('Continua la serata', 'pri', () => ((codice = c), Casa.vai())), tasto('Comincia da capo', '', Casa.nuova)]
        : [tasto('Cominciamo', 'pri', Casa.nuova)]),
    );
  },
};
// il codice scritto a mano era di una serata senza TV: si riapre la pagina giusta, con lo stesso posto
Casa.eSolo = () => {
  const q = new URLSearchParams(location.search);
  location.replace(`${location.pathname}?solo${String(q) && '&' + q}#${codice}`);
};
self.ospite = Casa; // lo chiama anche la pagina di una persona, dal suo riquadro (js/telefono/profili.js)
// quello che è scritto per chi guarda la TV, qui si toglie: le frasi intere, e basta
const SENZA_TV = [
  [/Guarda la TV e urla/g, 'Guarda il disegno e urla'],
  [/(,| e|^|\s)\s*(Poi )?guarda(te)? la TV\.?/gi, ''],
  [/: sulla TV si muove con te/g, ': la vedono muoversi tutti'],
  [/(Serve almeno un telefono): [^.]* non appare mai sulla TV\./g, '$1.'],
  [/la TV fa i conti da sola/g, 'i conti si fanno da soli'],
  [/il tavolo è sulla TV/g, 'il tavolo lo vedono tutti'],
  [/(sinistra o a destra) della TV/g, '$1 della stanza'],
  [/, sulla TV e sul telefono /g, ', sul telefono '],
  [/, o dalla TV/g, ''],
  // dove si guarda: è già qui
  [/(^|\s)(Le risposte|I turni|I voti|I risultati|Le frasi da leggere e i tasti|Il tempo|Sono) (è |sono )?sulla TV\./g, ''],
  [/ (qui e|o|e) sulla TV/g, (_, x) => (x[0] === 'q' ? ' qui' : '')],
  [/,? (oppure|o) dalla TV/g, ''],
  [/Comandi della TV/g, 'Comandi'],
  [/I pulsanti che vedi sulla TV\.?/g, ''],
  [/al centro della TV/g, 'al centro del tavolo'],
  [/cioè la TV/g, 'cioè il telefono'],
  [/([Ss])ulla TV/g, '$1ui telefoni'],
  [/([Dd])alla TV/g, '$1al telefono di chi comanda'],
  [/([Dd])ella TV/g, '$1el gioco'],
  [
    /\b([Ll])a TV(?= (mostra|dice|dà|ne|gira|estrae|svela|fa|mette|adesso)\b)/g,
    (_, l) => (l === 'L' ? 'Il telefono' : 'il telefono'),
  ],
  [/(fa|mette) la TV/g, '$1 il telefono'],
];
const senzaTv = t => (SOLO && t.includes('TV') ? SENZA_TV.reduce((x, [a, b]) => x.replace(a, b), t).trim() : t);

/* FAR ENTRARE GLI ALTRI: il codice da inquadrare, da mostrare o da mandare. Lo può fare chiunque sia già dentro. */
const Invito = {
  pronto: false,
  // il disegno del codice serve solo qui: si scarica la prima volta
  carica() {
    if (Invito.pronto || Invito.s) return;
    Invito.s = document.createElement('script');
    Invito.s.src = 'lib/qrcode.js';
    Invito.s.onload = () => {
      Invito.pronto = true;
      disegna();
    };
    Invito.s.onerror = () => {
      Invito.s.remove();
      Invito.s = null;
    };
    document.head.append(Invito.s);
  },
  indirizzo() {
    const q = new URLSearchParams(location.search);
    q.delete('p');
    return `${location.origin}${location.pathname}?${String(q).replace('solo=', 'solo')}#${codice}`;
  },
  riquadro() {
    Invito.carica();
    const e = el('div', { class: 'qrtel', role: 'img', 'aria-label': 'QR code per entrare' });
    if (Invito.pronto) {
      const q = qrcode(0, 'M');
      q.addData(Invito.indirizzo());
      q.make();
      e.innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
    }
    return e;
  },
  async manda() {
    const url = Invito.indirizzo();
    try {
      if (navigator.share) return await navigator.share({ title: 'Giochi di Natale', url });
      await navigator.clipboard.writeText(url);
      bozza.copiato = 1;
      disegna();
    } catch {} // ci ha ripensato
  },
  parti: () => [
    Invito.riquadro(),
    el('p', { class: 's' }, 'Codice ', el('b', { class: 'codtel' }, `${codice.slice(0, 4)} ${codice.slice(4)}`)),
    el(
      'button',
      { class: 'btn', on: { click: Invito.manda } },
      bozza.copiato ? 'Link copiato' : navigator.share ? 'Manda il link' : 'Copia il link',
    ),
  ],
};
