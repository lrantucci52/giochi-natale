// «Regole»: il regolamento del gioco aperto, con le scelte di questa partita. Lo stesso, dal telefono di ognuno (js/telefono/regole.js).
const regScelte = g => {
  const d = document.createElement('template');
  return primaOpz(g).flatMap(([t, , c]) => {
    d.innerHTML = c;
    const L = [...d.content.querySelectorAll('.seg [aria-pressed=true],.seg [aria-checked=true]')].map(b => b.textContent.trim());
    return L.length ? [[t, L.join(', ')]] : [];
  });
};
// uguale per tutti i telefoni: si rifà al massimo due volte al secondo
let regMemo = { k: '', da: 0, v: null };
const regTel = R => {
  const k = R.g + R.id;
  if (regMemo.k !== k || Date.now() - regMemo.da > 500)
    regMemo = { k, da: Date.now(), v: [R.g, G[R.g].n, G[R.g].tempi ? aParole(tempoDi(R.g)) : '', regScelte(R.g)] };
  return regMemo.v;
};
ACT.regole = () => {
  const g = S.R.g,
    o = G[g],
    d = $('#regole');
  d.innerHTML = `<div class="foglio">${Regolamento.html(...regTel(S.R))}${
    ESEMPI[g] ? `<div class="es"><b>Un turno, per esempio</b><p>${esc(ESEMPI[g])}</p></div>` : ''
  }<p class="mu">Domande, prove e penitenze si possono sempre rifiutare: se ne pesca un’altra.</p>${
    o.crediti ? `<p class="crediti">${o.crediti}</p>` : ''
  }</div><form method="dialog"><button class="btn pri">Ho capito</button></form>`;
  d.className = 'largo';
  stop();
  d.showModal();
  if (Frecce.su) Frecce.scegli(d.querySelector('.pri')); // i browser di prima partirebbero da un link in fondo
  d.querySelector('.foglio').scrollTop = 0;
  return 2;
};
