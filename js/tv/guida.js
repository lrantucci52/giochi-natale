// «Come funziona» e «Guarda un turno»: due o tre immagini vere, una alla volta, con una frase. Si può saltare in ogni momento.
// Le frasi: js/testi/guida.js. Le immagini si scaricano solo quando si apre.
let guidaV = null; // { g gioco o 'come', i immagine }
const guidaPagine = g =>
  GUIDA[g].map((x, i) => {
    const t = x.t || x,
      soloTv = t.startsWith('TV: ');
    return { t: soloTv ? t.slice(4) : t, foto: x.foto || g + (i + 1), tel: !soloTv };
  });
const guidaDisegna = () => {
  const { g, i } = guidaV,
    L = guidaPagine(g),
    x = L[i],
    ultima = i === L.length - 1,
    img = (f, c, w, h, alt) =>
      `<img class="${c}" src="guida/${f}.webp" width="${w}" height="${h}" alt="${alt}" draggable="false">`;
  $('#regole').innerHTML =
    `<div class="gscena ${x.tel ? '' : 'sola'}">${img(x.foto, 'gtv', 1200, 675, 'La TV')}${x.tel ? img(x.foto + 't', 'gtel', 330, 643, 'Il telefono') : ''}</div>
    <div class="gsotto"><p class="gfrase" aria-live="polite"><b>${g === 'come' ? 'Come funziona' : G[g].n}</b>${esc(x.t)}</p><div class="gtasti"><span class="gpunti" aria-label="${i + 1} di ${L.length}">${L.map((_, k) => `<i ${k === i ? 'class="su"' : ''}></i>`).join('')}</span>${
      ultima
        ? `${i ? `<button class="btn" data-a="guardaI" data-v="${i - 1}">Indietro</button>` : ''}<button class="btn pri" data-a="guardaX" data-v="" autofocus>Ho capito</button>`
        : `<button class="btn" data-a="guardaX" data-v="">Salta</button><button class="btn pri" data-a="guardaI" data-v="${i + 1}" autofocus>Avanti</button>`
    }</div></div>`;
  // quelle dopo si scaricano già adesso
  L[i + 1] && (new Image().src = `guida/${L[i + 1].foto}.webp`);
};
// senzaGuida: () => vero quando, con le scelte fatte, si gioca in un modo diverso da quello delle immagini
const guidaTasto = (g, t) => (G[g]?.senzaGuida?.() ? '' : btn('guarda', ico('eye') + t, 'sm', g));

/* azioni dei pulsanti */
Object.assign(ACT, {
  guarda: g => {
    const d = $('#regole');
    guidaV = { g, i: 0 };
    guidaDisegna();
    d.className = 'unturno';
    stop();
    d.showModal();
    return 2;
  },
  guardaI: i => {
    guidaV.i = +i;
    guidaDisegna();
    $('#regole .pri').focus();
    return 2;
  },
  guardaX: () => {
    $('#regole').close();
    return 2;
  },
});
