/* IL PUNTATORE. Con il telecomando di una TV o con un mouse da lontano centrare un tasto è difficile. Qui: il tasto sotto il puntatore
   si vede bene, basta arrivarci vicino, e quello che non sta nello schermo si scorre con due frecce grandi. Con il dito non cambia niente. */
const Puntatore = {
  x: -1,
  y: -1,
  tipo: '',
  // il tasto a un passo dal punto toccato, solo se non ci sono dubbi su quale. Mai uno che cancella o che chiude la partita
  vicino(x, y) {
    const L = Frecce.tutti(Frecce.box())
      .map(e => {
        const q = e.getBoundingClientRect();
        return [Math.hypot(Math.max(q.left - x, x - q.right, 0), Math.max(q.top - y, y - q.bottom, 0)), e];
      })
      .sort((a, b) => a[0] - b[0]);
    if (!L.length || L[0][0] > Math.max(18, innerHeight / 38) || (L[1] && L[1][0] < L[0][0] * 1.8 + 5)) return null;
    const e = L[0][1];
    return e.matches('.rosso,#top [data-v=home],#hold') ? null : e;
  },
};
addEventListener(
  'pointermove',
  e => {
    if (e.pointerType !== 'mouse' || (e.clientX === Puntatore.x && e.clientY === Puntatore.y)) return; // la pagina cambia sotto un puntatore fermo
    const primo = Puntatore.x < 0;
    Puntatore.x = e.clientX;
    Puntatore.y = e.clientY;
    if (primo) return;
    if (Date.now() - Frecce.da < 200) {
      Frecce.cursore = true;
      Frecce.vuote = 0;
    }
    Frecce.accendi(false);
    if (!document.documentElement.classList.contains('punta')) {
      document.documentElement.classList.add('punta');
      Scorri.mostra();
    }
  },
  { passive: true },
);
addEventListener(
  'pointerdown',
  e => {
    Puntatore.tipo = e.pointerType;
    Frecce.accendi(false);
    if (e.pointerType === 'mouse') return;
    document.documentElement.classList.remove('punta');
    Scorri.mostra();
  },
  true,
);
document.addEventListener('click', e => {
  if (Puntatore.tipo !== 'mouse' || !e.detail || innerWidth < 1000 || hold.on) return;
  if (e.target.closest('button,a,input,select,label,summary,[data-a],[role=slider]')) return;
  const b = Puntatore.vicino(e.clientX, e.clientY);
  if (b) b.matches('input[type=text],input[type=number]') ? b.focus() : b.click();
});

/* due frecce per scorrere, solo con il puntatore e solo se c'è davvero altro da vedere. Chi ha la rotella non ne ha bisogno */
const Scorri = {
  e: null,
  rotella: false,
  COSE: '.foglio,#side,#shot,.ocalato,.tavlato',
  // che cosa scorre adesso: il foglio, il pannello, o tutta la pagina
  cosa(box) {
    if (box !== document.body && box.scrollHeight > box.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(box).overflowY))
      return box;
    return (
      [...box.querySelectorAll(Scorri.COSE)].find(
        e => e.offsetParent && e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY),
      ) || (box === document.body ? document.scrollingElement : box)
    );
  },
  puo: (s, su) => (su > 0 ? s.scrollTop + s.clientHeight < s.scrollHeight - 4 : s.scrollTop > 4),
  di: (s, su) => s.scrollBy({ top: su * s.clientHeight * 0.6, behavior: calm ? 'auto' : 'smooth' }),
  mostra() {
    const box = Frecce.box(),
      s = !Scorri.rotella && innerWidth >= 1000 && document.documentElement.classList.contains('punta') && Scorri.cosa(box),
      su = s && Scorri.puo(s, -1),
      giu = s && Scorri.puo(s, 1);
    if (!s || s.scrollHeight < s.clientHeight + 40 || !(su || giu)) return Scorri.e?.remove();
    if (!Scorri.e) {
      Scorri.e = document.createElement('div');
      Scorri.e.id = 'scorri';
      Scorri.e.innerHTML = [-1, 1]
        .map(
          v =>
            `<button class="tondo" type="button" data-su="${v}" aria-label="Scorri ${v < 0 ? 'in su' : 'in giù'}">${ico('chevron-right')}</button>`,
        )
        .join('');
      Scorri.e.addEventListener('click', e => {
        const b = e.target.closest('button');
        if (b) Scorri.di(Scorri.cosa(Frecce.box()), +b.dataset.su);
      });
    }
    const dentro = box.tagName === 'DIALOG' ? box : document.body, // una finestra sta sopra a tutto: le frecce devono starci dentro
      q =
        s === document.scrollingElement
          ? { right: innerWidth, bottom: innerHeight }
          : (dentro === box ? box : s).getBoundingClientRect(); // nella riga di «Ho capito», per non coprire il testo
    if (Scorri.e.parentNode !== dentro) dentro.append(Scorri.e);
    Scorri.e.style.right = `${Math.round(innerWidth - q.right + 14)}px`;
    Scorri.e.style.bottom = `${Math.round(Math.max(0, innerHeight - q.bottom) + 14)}px`;
    Scorri.e.firstChild.disabled = !su;
    Scorri.e.lastChild.disabled = !giu;
  },
};
addEventListener(
  'wheel',
  () => {
    if (Scorri.rotella) return;
    Scorri.rotella = true;
    Scorri.mostra();
  },
  { passive: true },
);
addEventListener('scroll', () => Scorri.e?.isConnected && Scorri.mostra(), { passive: true, capture: true });
addEventListener('resize', () => Scorri.mostra());
