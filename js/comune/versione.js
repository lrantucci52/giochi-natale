// Versione del sito: chi tiene la pagina aperta da prima, o l’ha in memoria, userebbe il codice vecchio.
// Versione.cambiata() chiede la pagina al sito e dice se intanto il codice è cambiato.
const Versione = {
  mia: document.currentScript?.src.match(/pronti\/\w+\.js\?v=\w+/)?.[0],
  async cambiata() {
    if (!Versione.mia || document.hidden || !navigator.onLine) return false;
    try {
      const r = await fetch(location.pathname, { cache: 'no-store' }),
        nome = Versione.mia.split('?')[0],
        testo = r.ok ? await r.text() : '',
        v = testo.match(new RegExp(`${nome.replace('.', '\\.')}\\?v=\\w+`))?.[0];
      return !!v && v !== Versione.mia && v;
    } catch {
      return false; // senza rete si resta con quella che c'è
    }
  },
  // appena aperta: se il browser ha tirato fuori quella vecchia, la ricarica una volta sola
  async aggiorna(libero) {
    const v = await Versione.cambiata();
    if (!v || !libero()) return v;
    try {
      if (sessionStorage.getItem('versione') === v) return v;
      sessionStorage.setItem('versione', v);
    } catch {
      return v;
    }
    location.reload();
    return v;
  },
};
