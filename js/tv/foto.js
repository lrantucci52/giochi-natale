// Le foto del gioco dei meme: quelle pronte (js/testi/meme.js) e quelle caricate da voi, che restano solo in questo browser.
// Una foto è il suo numero in TESTI.meme, oppure «f…» se è vostra. Foto.mie: { chiave: { src, mini, w, h } }.
const Foto = {
  mie: {},
  db: null,
  MASSIMO: 200,
  apri: () =>
    (Foto.db ||= new Promise((si, no) => {
      const r = indexedDB.open('giochi-natale-foto', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('foto');
      r.onsuccess = () => si(r.result);
      r.onerror = () => no(r.error);
    })),
  // una cosa sola nella memoria del browser: fai(archivio) torna la richiesta
  async fai(modo, fai) {
    const db = await Foto.apri();
    return new Promise((si, no) => {
      const t = db.transaction('foto', modo),
        r = fai(t.objectStore('foto'));
      t.oncomplete = () => si(r?.result);
      t.onerror = t.onabort = () => no(t.error);
    });
  },
  metti(k, { blob, mini, w, h }) {
    Foto.mie[k] = { src: URL.createObjectURL(blob), mini, w, h };
  },
  async carica() {
    try {
      const k = await Foto.fai('readonly', a => a.getAllKeys()),
        v = await Foto.fai('readonly', a => a.getAll());
      k.forEach((x, i) => Foto.metti(x, v[i]));
      if (k.length) aggiorna();
    } catch {
      // finestra privata o memoria piena: si gioca con quelle pronte
    }
  },
  // rimpicciolita e ridisegnata: più leggera, e senza i dati nascosti nella foto (luogo, data)
  async prepara(file) {
    const b = await createImageBitmap(file),
      a = (lato, q) => {
        const k = Math.min(1, lato / Math.max(b.width, b.height)),
          c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(b.width * k));
        c.height = Math.max(1, Math.round(b.height * k));
        const x = c.getContext('2d');
        x.fillStyle = '#fff';
        x.fillRect(0, 0, c.width, c.height);
        x.drawImage(b, 0, 0, c.width, c.height);
        return [c, q];
      };
    const [c, q] = a(1400, 0.84),
      blob = await new Promise(si => c.toBlob(si, 'image/jpeg', q)),
      [m, qm] = a(260, 0.55);
    return { blob, mini: m.toDataURL('image/jpeg', qm), w: c.width, h: c.height };
  },
  async aggiungi(files) {
    let ok = 0,
      no = 0;
    for (const f of files) {
      if (Object.keys(Foto.mie).length >= Foto.MASSIMO) {
        say(`Si possono tenere ${Foto.MASSIMO} foto: le altre no`);
        break;
      }
      try {
        const x = await Foto.prepara(f),
          k = 'f' + Date.now().toString(36) + rnd(1e6).toString(36);
        await Foto.fai('readwrite', a => a.put(x, k));
        Foto.metti(k, x);
        ok++;
        if (ok % 5 === 0) aggiorna();
      } catch {
        no++;
      }
    }
    if (no) say(`${no === 1 ? 'Una foto non si legge' : `${no} foto non si leggono`}: servono JPG o PNG`);
    else if (ok) say(ok === 1 ? 'Foto aggiunta' : `${ok} foto aggiunte`);
    aggiorna();
  },
  async togli(k) {
    const via = k ? [k] : Object.keys(Foto.mie);
    for (const x of via) {
      URL.revokeObjectURL(Foto.mie[x]?.src);
      delete Foto.mie[x];
    }
    await Foto.fai('readwrite', a => (k ? a.delete(k) : a.clear())).catch(() => {});
  },
};
// come si vede sulla TV e sui telefoni: quelle vostre ai telefoni arrivano piccole
const fotoDi = (k, tel) => {
  const x = typeof k === 'string' ? Foto.mie[k] : TESTI.meme[k];
  if (!x) return { src: '', w: 4, h: 3, t: '' };
  if (typeof k === 'string') return { src: tel ? x.mini : x.src, w: x.w, h: x.h, t: 'Foto vostra' };
  // la parte vuota sopra e sotto si nasconde, tranne dove servono le caselle
  const { y = 0, g = 0 } = x.b ? {} : x;
  return {
    src: x.f ? `foto/${x.f}` : `https://i.imgflip.com/${x.u}`,
    w: x.w,
    h: Math.round(x.h * (1 - y - g)),
    t: x.t,
    ...(y || g ? { p: `50% ${Math.round((100 * y) / (y + g))}%` } : {}),
    ...(x.b ? { b: x.b } : {}),
  };
};
const fotoR = x => (x.w / x.h).toFixed(3);
const fotoHtml = k => {
  const x = fotoDi(k);
  return `<img src="${x.src}" width="${x.w}" height="${x.h}" style="${x.p ? `object-position:${x.p}` : ''}" alt="${esc(x.t)}" data-foto="${k}" referrerpolicy="no-referrer">`;
};
// le foto che non si sono caricate: non escono più finché la pagina resta aperta
const fotoRotte = new Set();
const fotoPesca = n => {
  const usate = (S.used.meme ||= []),
    mie = Object.keys(Foto.mie),
    tutte = [...(S.mem.solo && mie.length >= 6 ? [] : numeri(TESTI.meme)), ...mie].filter(k => !fotoRotte.has(k)),
    // le vostre escono più spesso, poi quelle mai viste
    peso = k => (usate.includes(k) ? 2 : 0) + (typeof k === 'string' ? 0 : 1) + Math.random() * 1.5,
    r = tutte
      .map(k => [peso(k), k])
      .sort((a, b) => a[0] - b[0])
      .slice(0, n)
      .map(x => x[1]);
  S.used.meme = [...usate.filter(k => !r.includes(k)), ...r].slice(-Math.floor(tutte.length * 0.8));
  return mix(r);
};
// scaricate in anticipo, così la foto appare subito
const fotoPrima = L =>
  L.forEach(k => {
    const i = new Image();
    i.referrerPolicy = 'no-referrer';
    i.src = fotoDi(k).src;
  });
document.addEventListener(
  'error',
  e => {
    const k = e.target.dataset?.foto;
    if (k == null) return;
    fotoRotte.add(k in Foto.mie ? k : +k);
    G.meme.rotta(S.view === 'game' && S.R?.g === 'meme' && S.R, k in Foto.mie ? k : +k);
  },
  true,
);

/* azioni dei pulsanti */
Object.assign(ACT, {
  fotoA: () => {
    const i = document.createElement('input');
    i.type = 'file';
    i.accept = 'image/*';
    i.multiple = true;
    i.addEventListener('change', () => Foto.aggiungi([...i.files]));
    i.click();
    return 2;
  },
  fotoX: () => {
    if (sure !== 'foto') {
      sure = 'foto';
      return 1;
    }
    Foto.togli();
  },
});
