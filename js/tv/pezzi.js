// Pezzi di pagina usati da tutte le schermate.
const btn = (a, t, c = '', v = '') => `<button class="btn ${c}" data-a="${a}" data-v="${esc(v)}">${t}</button>`;
const row = (...b) => `<div class="row">${b.join('')}</div>`,
  mid = (t, c = '') => `<p class="mid ${c}">${t}</p>`,
  big = (t, c = '') => `<p class="big ${c}">${t}</p>`;
const card = (t, x = '', c = '') => `<div class="card">${big(t, c)}${x}</div>`;
const av = id =>
  P(id)?.av
    ? `<span class="av foto" aria-hidden="true">${Avatar.svg(P(id).av)}</span>`
    : `<span class="av" style="--h:${col(id)}" aria-hidden="true">${esc([...name(id)][0]?.toUpperCase() || '?')}</span>`;
const chip = (id, a, on, t = '') =>
  `<button class="chip" data-a="${a}" data-v="${id}" aria-pressed="${!!on}">${av(id)}${N(id)}${t}</button>`;
const tag = (id, t = '') => `<span class="chip">${av(id)}${N(id)}${t}</span>`;
const pick = (L, a = 'sel', sel = S.R?.sel || []) =>
  `<div class="row ${L.length > 14 ? 'many' : ''}" style="max-width:76rem">${L.map(p => chip(p.id, a, sel.includes(p.id))).join('')}</div>`;
const seg = (a, L, on) =>
  `<div class="seg">${L.map(([v, t]) => `<button data-a="${a}" data-v="${v}" aria-pressed="${String(on) === String(v)}">${t}</button>`).join('')}</div>`;
const livSeg = k =>
  livelli(k)
    ? seg(
        'liv',
        [
          ['s', 'Soft'],
          ['h', 'Hard'],
          ['t', 'Tutti e due'],
        ],
        S.liv,
      )
    : '';
// punto info accanto alla frase: 1 o 2 esempi, chiusi finché non si tocca la «i»
const info = R => {
  const e = tx(R).es,
    on = R.info === R.i;
  return e
    ? `<button class="inf" data-a="info" data-v="" aria-expanded="${on}" aria-label="${on ? 'Nascondi gli esempi' : 'Mostra un esempio'}">i</button>${on ? `<div class="es"><b>Per esempio</b>${e.map(x => `<p>${esc(x)}</p>`).join('')}</div>` : ''}`
    : '';
};
const time = () => `<div class="clock" id="clock" role="timer">${left()}</div>`,
  count = () => `<div class="clock" style="font-size:clamp(90px,13rem,460px)" id="clock">${left()}</div>`;
const pausa = () => btn('pausa', S.R.rest != null ? ico('play') + 'Riprendi' : ico('pause') + 'Ferma il tempo', 'sm');
const avviso = (t, i = 'eye') => `<p class="avviso">${ico(i)}${t}</p>`;
const cast = roles =>
  `<div class="cast ${roles.length > 2 ? 'many' : ''}">${roles.map((r, i) => `<div>${av(S.R.ps[i])}<p class="mu mid">${r}</p><p class="big draw">${N(S.R.ps[i])}</p>${btn('swap', 'Cambia', 'sm', i)}</div>`).join('')}</div>`;
const again = (t = 'Avanti') => row(btn('next', t, 'pri'), btn('go', 'Cambia gioco', '', 'home'));
const vuoto = (t, b = btn('side', 'Aggiungi persone', 'pri')) => `<div class="stage"><h2>${t}</h2>${b}</div>`;
/* azioni */
const toggle = (a, v) => {
  const i = a.indexOf(v);
  i < 0 ? a.push(v) : a.splice(i, 1);
};
