// Clic, tastiera, campi di testo e «tieni premuto».
// Con certi telecomandi non si può tenere premuto: dopo un tocco solo quello che c'è da vedere resta qualche secondo, o fino al tocco dopo
const hold = on => {
  const R = S.R,
    e = $('#role'),
    h = $('#hold');
  if (on) {
    if (hold.on || !e || !h || !daSoli()) return;
    const x = G[R.g].segreto(R, h.dataset.chi);
    e.innerHTML = `<p class="mid mu" style="white-space:pre-line">${esc(x.l)}</p>${big(esc(x.w), 'l')}${x.d ? `<p class="rule" style="white-space:pre-line">${esc(x.d)}</p>` : ''}${x.i ? `<p class="rule"><b>i</b>&ensp;${esc(x.i)}</p>` : ''}${x.p ? `<div class="carta">${x.p.map(([t, y]) => `<p><b>${esc(t)}</b>${esc(y)}</p>`).join('')}</div>` : ''}`;
    R.seen = 1;
    hold.on = 1;
    hold.da = Date.now();
  } else if (hold.on) {
    clearTimeout(hold.t);
    if (on === 0 && Date.now() - hold.da < 300) return void (hold.t = setTimeout(hold, 6000, false));
    hold.on = 0;
    hold.fine = Date.now();
    render();
    $('#app [data-a=visto]')?.focus({ preventScroll: true });
  }
};
/* eventi */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (!b) return;
  clearTimeout(hold.t);
  hold.on = 0;
  const volo = b.dataset.a === 'play' && Volo.da(b),
    r = ACT[b.dataset.a](b.dataset.v);
  if (r === 2) return aggiorna(); // chi comanda dal telefono deve sapere che sul computer si è aperta una finestra
  if (r !== 1 && !r?.then) sure = '';
  passaggio(b.dataset.a);
  render(b.dataset);
  Volo.a(volo);
});
document.addEventListener('pointerdown', e => {
  if (hold.on) e.target.closest('[data-a]') || hold(false);
  else if (e.target.id === 'hold') hold(1);
});
for (const x of ['pointerup', 'pointercancel', 'blur']) addEventListener(x, () => hold(0));
// le TV che mandano solo il tocco finito
document.addEventListener('click', e => {
  if (e.target.id !== 'hold' || hold.on || Date.now() - (hold.fine || 0) < 600) return;
  hold(1);
  hold(0);
});
document.addEventListener('keydown', e => {
  // Intesa vincente: la barra ferma il tempo, e non tocca mai il pulsante sotto (due colpi non segnano la risposta)
  if (e.key === ' ' && S.view === 'game' && S.R?.g === 'intesa' && S.R.s === 2 && !side && !shotOn && !$('#regole').open) {
    e.preventDefault();
    if (e.repeat || S.R.hold || tel(S.R.ps[2])) return; // se ha il telefono, ferma chi indovina da lì
    ACT.fermaI();
    return render({});
  }
  if (e.target.id === 'hold' && (e.key === ' ' || e.key === 'Enter')) {
    e.preventDefault();
    if (!e.repeat) hold(!hold.on);
  } else if (e.target.id === 'cerca' && e.key === 'Enter') $('#elenco .tile')?.click();
  else if (e.target.dataset?.gir && e.key === 'Enter') {
    // invio passa alla scelta dopo, e dopo l'ultima ne aggiunge una
    e.preventDefault();
    const dopo = $(`#gir${+e.target.dataset.gir + 1}`);
    if (dopo) dopo.focus();
    else if (e.target.value.trim()) $('[data-a=girN]')?.click();
  } else if (e.key === 'Escape' && side) {
    ACT.side();
    render({ a: 'side' });
  }
});
document.addEventListener('keyup', e => {
  if (e.key === ' ' && S.view === 'game' && S.R?.g === 'intesa' && S.R.s === 2 && !side && !shotOn) e.preventDefault();
  hold(0);
});
$('#regole').addEventListener('close', () => {
  $('#regole').className = '';
  if (S.R && !S.R.man2 && !side) play();
  render();
});
document.addEventListener('submit', e => {
  if (e.target.id === 'manF') {
    e.preventDefault();
    const testi = [...e.target.querySelectorAll('input')].map(i => i.value),
      v = S.R.b?.type === 'meme' ? Scritte.riempi(fotoDi(S.R.foto).b, testi) : testi[0];
    if (votato(S.R.man, v)) S.R.man = null;
    return render({});
  }
  if (e.target.id === 'impF') {
    e.preventDefault();
    ACT.impP($('#manIp').value);
    return render({});
  }
  if (e.target.id === 'chiA') {
    e.preventDefault();
    const i = $('#chiN');
    if (!i.value.trim()) return;
    if (!chiAggiungi(i.value)) return say('Se ne possono aggiungere 12: togliete chi volete');
    i.value = '';
    render();
    return $('#chiN')?.focus();
  }
  if (e.target.id === 'nomF') {
    e.preventDefault();
    const i = $('#nomI');
    say(nomAggiungi(i.value));
    i.value = '';
    render();
    return $('#nomI')?.focus();
  }
  if (e.target.id === 'sapF') {
    e.preventDefault();
    sapDoppio(S.R, $('#sapI').value);
    return render({});
  }
  if (e.target.id !== 'add') return;
  e.preventDefault();
  const [n, err] = nomeOk($('#nome').value);
  if (err) return say(err);
  entra(n, nuovoN.b);
  nuovoN = { t: '', b: false };
  $('#nome').value = '';
  render();
  $('#nome')?.focus();
});
document.addEventListener('input', e => {
  const t = e.target,
    d = t.dataset;
  if (t.id === 'nome') nuovoN.t = t.value;
  else if (t.id === 'beveN') nuovoN.b = t.checked;
  else if (d.num) S.R.v[d.num] = t.value;
  else if (d.team) T(d.team).name = t.value.trim() || 'Squadra';
  else if (d.nome) {
    const [n] = nomeOk(t.value, d.nome);
    if (n) P(d.nome).name = n;
  } else if (d.punta) S.R.pu[d.punta] = puntata(S.R, d.punta, t.value);
  else if (t.id === 'cerca') {
    S.cerca = t.value;
    $('#elenco').innerHTML = elencoView();
    app.fatto = '';
  } else if (d.gir) {
    S.gir.c[d.gir].t = t.value;
    S.gir.e = null;
  } else if (t.id === 'lib') S.libero.t = t.value;
  else if (t.id === 'vol') {
    S.vol = +t.value;
    S.sound = S.vol > 0;
    beep(700, 0.15);
  } else if (t.id === 'votoR') {
    S.santa.val = +t.value;
    $('#voto').textContent = t.value;
  } else return;
  save();
});
// scritto un campo si ridisegna, ma dopo: chi tocca il campo accanto non lo deve perdere sotto le dita
document.addEventListener('change', e => {
  const r = e.target.dataset.voto,
    pr = e.target.dataset.premio,
    poi = () => {
      e.target.scritto = e.target.value; // valore già preso: si può mostrare corretto
      app.fatto = '';
      aggiorna();
    };
  if (e.target.dataset.pts) {
    const p = P(e.target.dataset.pts),
      n = Math.round(+e.target.value);
    if (p && e.target.value.trim() && Math.abs(n) < 1e4) correggi(p.id, n - p.pts);
    poi();
  } else if (r) {
    S.santa.v[r].v = Math.min(100, Math.max(1, Math.round(+e.target.value) || 1));
    poi();
  } else if (pr) {
    premiScrivi(pr, e.target.value);
    poi();
  } else if (e.target.dataset.nome || e.target.dataset.punta || e.target.dataset.gir) poi();
});
