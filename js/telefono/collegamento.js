// Telefono: messaggi da e per la TV.
const manda = async o => {
  if (!rete) return;
  const b = { id: D.id, pub: D.pub, a: seq };
  if (o && chiave) {
    o.q = mio = Math.max(mio + 1, Date.now());
    b.b = Rete.b64(await Rete.cifra(chiave, o));
  }
  rete.manda('tv', b);
};
const rispondi = (v, k = schermo.k) => {
  attesa = { t: 'voto', k, v, da: Date.now() };
  schermo = { ...schermo, my: v };
  manda({ t: 'voto', k, v });
  disegna();
};
const ricevi = async o => {
  if (o.id !== D.id || !o.hp) return;
  if (host && host !== o.hp) {
    host = null;
    seq = 0;
  }
  if (!host) {
    host = o.hp;
    chiave = await Rete.coppia(D.priv, host);
  }
  let x;
  try {
    x = await Rete.apri(chiave, Rete.un64(o.b));
  } catch {
    return; // non era per questo telefono
  }
  visto = Date.now();
  if (x.q < seq) return;
  const uguale = x.q === seq;
  seq = x.q;
  manda();
  if (uguale) return stato();
  const s = x.s,
    prima = schermo;
  if (attesa) {
    if (s.k !== attesa.k || JSON.stringify(s.my) === JSON.stringify(attesa.v)) attesa = null;
    else s.my = attesa.v;
  }
  if (s.k !== prima?.k) {
    bozza = {};
    if (s.k && s.k !== 'sq') {
      modifica = false;
      nuovo = false;
    }
  }
  schermo = s; // le preferenze restano aperte finché non arriva qualcosa da fare
  stato();
  // mentre si tocca o si scrive la pagina non cambia sotto le dita: si ridisegna appena finito
  const stessa = prima && s.k === prima.k && s.v === prima.v && s.err === prima.err && !s.me === !prima.me;
  if (premuto || dito || (stessa && scrive())) rimandato = stessa && rimandato < 2 ? 1 : 2;
  else disegna();
};
const scrive = () => document.activeElement?.tagName === 'INPUT' && document.activeElement.type !== 'range';
const riprendi = () =>
  setTimeout(() => {
    if (rimandato && !premuto && !dito && (rimandato > 1 || !scrive())) disegna();
  }, 80);
addEventListener('pointerdown', () => (dito = true), true);
for (const x of ['pointerup', 'pointercancel', 'blur'])
  addEventListener(
    x,
    () => {
      dito = false;
      riprendi();
    },
    true,
  );
addEventListener('focusout', riprendi);
const stato = () => {
  const r = $('#rete'),
    ok = su && Date.now() - visto < 26000;
  r.className = ok || (!visto && su) ? '' : 'no';
  r.textContent = ok ? '' : !visto ? (su ? 'Cerco la TV…' : 'Mi collego…') : 'Collegamento perso, riprovo da solo…';
};
