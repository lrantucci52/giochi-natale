// La platea: chi gioca sta in piedi sulla pista in fondo alla TV e fa quello che sta succedendo. Scrive al telefono finché non ha risposto,
// aspetta tranquillo quando ha finito, esulta o si dispera quando arriva il risultato.
// Non cambia niente del gioco e non sposta i tasti: se la pagina non lascia posto le figure si fanno più piccole, e poi non ci sono.
const Platea = (() => {
  // i giochi che hanno già le persone o un tavolo in scena stanno senza
  const CON = new Set(
    'carte mai probabile completa lati nomi trivia sapientoni fake lingua emoji numero impostore vero conosci bevi soldi tabu raffica rovescio cinque mimi stress sfide intesa lettere'.split(
      ' ',
    ),
  );
  // la larghezza di una figura, in rem; 1: la pagina si stringe (via le barre dei voti, risposte più basse)
  const MISURE = [[9.6], [8], [6.6], [8, 1], [6.6, 1], [5.6, 1], [4.8, 1]],
    TANTI = 14; // di più non ci stanno in fila: restano le facce nella pagina
  let presa = 0, // la misura scelta in questo momento del gioco: non torna più grande finché non cambia
    quando = '',
    riprova = 0; // quando non ci stava, si riguarda dopo un secondo: la pagina può essersi accorciata
  // chi ha appena preso o perso punti, e chi ha risposto giusto nei quiz
  const esito = R => {
    const x = R.presi;
    if (R.s === 'ris' && R.bravi) return Object.fromEntries(R.bravi.map(i => [i, 1]));
    if (x && (x.m == null || x.m === momento(R))) return x.d;
    return null;
  };
  const una = (R, id, i, d) => {
    const sua = G[R.g].platea?.(R, id, i);
    if (sua) return sua;
    const p = P(id),
      calmo = p.beve ? 'brinda' : 'fianchi';
    // chi deve ancora rispondere: al voto, a una domanda, o con le carte in mano
    const v = R.b ? R.b.v : R.s === 'dom' ? R.v : R.s === 'gioca' ? R.gio : R.g === 'impostore' && R.s === 0 ? R.vis : null;
    if (v) {
      if (id in v) return { posa: calmo, c: 'fatto', sotto: ico('check') };
      return tel(id) && (R.b ? R.b.who.includes(id) : id !== R.giu) ? { posa: 'scrive' } : { posa: 'fermo' };
    }
    if (d)
      return d[id] > 0 ? { posa: 'esulta', bocca: 'ride', c: 'preso' } : { posa: i % 3 ? 'triste' : 'fianchi', bocca: 'boh' };
    const T = Platea.turno,
      suo = (T?.size < 3 && T.has(id)) || (R.ps.length < 3 && R.ps.includes(id));
    return suo ? { posa: 'indica', c: 'ora' } : { posa: ['fermo', calmo, 'fermo'][i % 3] };
  };
  const html = R => {
    const L = presenti().map(p => p.id),
      d = esito(R),
      fatto = d && L.some(i => d[i] > 0);
    return Folla.ritti(L, (id, i) => una(R, id, i, fatto && d));
  };
  const via = e => {
    document.body.classList.remove('conplatea', 'stringi');
    if (e.fatto) e.innerHTML = e.fatto = '';
  };
  return {
    turno: null, // di chi sono i tasti in questo momento: lo dice soloSuo (js/tv/turno.js)
    metti(R, leggero) {
      const e = $('#platea'),
        n = presenti().length;
      app.classList.remove('fitto');
      // da qui in poi chi non mette le figure risponde «no», e la pagina si stringe come sa fare da sola (entraTutto)
      if (
        S.view !== 'game' ||
        !R ||
        !(CON.has(R.g) || G[R.g].platea) ||
        R.s === 'prima' ||
        R.sqv ||
        R.man ||
        innerWidth < 1000 ||
        n < 2 ||
        n > TANTI ||
        R.b?.st
      )
        return via(e);
      const ora = `${momento(R)},${R.b?.k}`;
      if (ora !== quando || (presa === MISURE.length && Date.now() > riprova)) presa = 0;
      quando = ora;
      document.body.classList.add('conplatea');
      document.body.style.setProperty('--giu', sottoView() ? '3.2rem' : '0rem');
      document.body.style.setProperty('--quanti', n);
      const largo = Math.min(MISURE[0][0], 82 / (n * 1.25));
      const alta = () => {
        Spazi.metti();
        return document.scrollingElement.scrollHeight > innerHeight + 1;
      };
      for (; presa < MISURE.length; presa++) {
        const [w, s] = MISURE[presa];
        document.body.classList.toggle('stringi', !!s);
        document.body.style.setProperty('--pf', `${Math.min(w, largo).toFixed(2)}rem`);
        if (!alta()) break;
      }
      if (presa === MISURE.length) {
        if (Date.now() > riprova) riprova = Date.now() + 1000;
        return via(e);
      }
      metti(e, html(R), leggero);
      return true;
    },
  };
})();
