/* La TV dentro «Dai un’occhiata» (js/comune/occhio.js, occhiata.html). Al tavolo c’è chi prova, con il telefono accanto, e cinque giocatori
   finti: per il sito sono persone normali con un telefono (finto: 1), così punti, squadre, segreti e schermate sono quelli veri.
   Che cosa rispondono è in js/tv/finti.js, che si carica solo qui.
   Niente va avanti da solo: i finti giocano il loro turno ma non premono mai i tasti che portano avanti la partita (fintoFa), e finché
   chi prova deve rispondere o giocare il suo tempo sta fermo (occhioFermo). S.occhio = { io: chi prova }. */
const OCCHIO_FINTI = 5;
// i giochi dove il tempo è il gioco: una volta dato il via corre anche per chi prova
const OCCHIO_CORRE = ['cinque', 'stress', 'raffica', 'rovescio', 'tabu', 'mimi', 'intesa', 'disegna', 'bomba'];
const finto = id => !!P(id)?.finto;
const occhioIo = () => P(S.occhio?.io);
const occhioParte = () => {
  document.documentElement.classList.add('occhio');
  if (!S.occhio) {
    // nome, tema e serata soft di chi prova, se su questo browser si è già giocato: li passa occhiata.html
    const { n, av, tema, sera } = top.Inizio || {},
      nome = n || 'Ospite';
    S.tema = tema || S.tema;
    S.sera = sera || S.sera;
    S.visto = true;
    S.consiglio = 1;
    S.view = 'home';
    S.occhio = { io: entra(nome, false) };
    if (Avatar.ok(av)) occhioIo().av = av;
    for (const x of ESEMPIO.filter(x => x.toLowerCase() !== nome.toLowerCase()).slice(0, OCCHIO_FINTI)) {
      const p = P(entra(x, false));
      p.finto = 1;
      p.tel = 'FINTO' + p.id.slice(1).padStart(7, '0');
      S.phones[p.tel] = { pub: '', pid: p.id, q: 0, finto: 1 };
    }
    // da soli davanti allo schermo nessuno ha fretta
    Object.assign(S.tvl, { dama: 0, scacchi: 0 });
  }
  const js = document.createElement('script');
  js.src = top.document.querySelector('#pfinti').href;
  document.head.append(js);
};
// il telefono accanto è di chi prova: entra da solo
const occhioEntra = (tid, ph) => {
  const p = occhioIo();
  if (!p) return;
  if (S.phones[p.tel]) S.phones[p.tel].pid = null;
  p.tel = tid;
  ph.pid = p.id;
  render();
};
// chi prova ha qualcosa da fare sul suo telefono: come «Tocca a te» in js/telefono/profili.js
const occhioTocca = () => {
  const p = occhioIo();
  if (!p || p.off || !S.phones[p.tel]) return false;
  const s = Tel.schermo(p.tel);
  if (s.notte && s.v !== 'segreto') return (s.v === 'scegli' && s.my == null) || (s.ruolo?.atti?.length > 0 && !s.my);
  if (s.tu) return true;
  if (s.v === 'attesa' || s.calmo) return false;
  return s.my === null || (s.my === undefined && !s.lib && !!s.b?.length);
};
const occhioFermo = () => OCCHIO && S.view === 'game' && !!S.R && !OCCHIO_CORRE.includes(S.R.g) && occhioTocca();
let occhioPrima = 0;
const occhioTempo = () => {
  const ora = Date.now(),
    dt = Math.min(250, ora - occhioPrima);
  occhioPrima = ora;
  if (S.R?.end && occhioFermo()) S.R.end += dt;
};
// i tasti che un finto preme da sé: quelli del suo turno. Gli altri, che portano avanti la partita, restano sulla TV e nei comandi di chi prova
const FINTO_NO = ['next'];
const fintoFa = a => !FINTO_NO.includes(a);
