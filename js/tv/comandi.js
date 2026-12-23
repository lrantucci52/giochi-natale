// Clic, tastiera, campi di testo e «tieni premuto».
const hold = on => {
  const R = S.R,
    e = $('#role'),
    h = $('#hold');
  if (on) {
    if (!e || !h) return;
    const x = G[R.g].segreto(R, h.dataset.chi);
    e.innerHTML = `${mid(esc(x.l), 'mu')}${big(esc(x.w), 'l')}<p class="rule" style="white-space:pre-line">${esc(x.d)}</p>`;
    R.seen = 1;
    hold.on = 1;
  } else if (hold.on) {
    hold.on = 0;
    render();
    $('#app [data-a=visto]')?.focus({ preventScroll: true });
  }
};
/* eventi */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (!b) return;
  const r = ACT[b.dataset.a](b.dataset.v);
  if (r === 2) return;
  if (r !== 1 && !r?.then) sure = '';
  render(b.dataset);
});
document.addEventListener('pointerdown', e => e.target.id === 'hold' && hold(1));
for (const x of ['pointerup', 'pointercancel', 'blur']) addEventListener(x, () => hold(0));
document.addEventListener('keydown', e => {
  if (e.target.id === 'hold' && (e.key === ' ' || e.key === 'Enter')) {
    e.preventDefault();
    hold(1);
  } else if (e.key === 'Escape' && side) {
    ACT.side();
    render({ a: 'side' });
  }
});
document.addEventListener('keyup', () => hold(0));
$('#regole').addEventListener('close', () => {
  if (S.R && !S.R.man2 && !side) play();
  render();
});
document.addEventListener('submit', e => {
  if (e.target.id === 'manF') {
    e.preventDefault();
    if (votato(S.R.man, $('#manI').value)) S.R.man = null;
    return render({});
  }
  if (e.target.id !== 'add') return;
  e.preventDefault();
  const [n, err] = nomeOk($('#nome').value);
  if (err) return say(err);
  $('#nome').value = '';
  entra(n, false);
  render();
  $('#nome')?.focus();
});
document.addEventListener('input', e => {
  const t = e.target,
    d = t.dataset;
  if (d.num) S.R.v[d.num] = t.value;
  else if (d.team) T(d.team).name = t.value.trim() || 'Squadra';
  else if (d.nome) {
    const [n] = nomeOk(t.value, d.nome);
    if (n) P(d.nome).name = n;
  } else if (t.id === 'lib') S.libero.t = t.value;
  else if (t.id === 'votoR') {
    S.santa.val = +t.value;
    $('#voto').textContent = t.value;
  } else return;
  save();
});
document.addEventListener('change', e => {
  const r = e.target.dataset.voto;
  if (r) {
    S.santa.v[r].v = Math.min(100, Math.max(1, Math.round(+e.target.value) || 1));
    render();
  } else if (e.target.dataset.nome) render();
});
