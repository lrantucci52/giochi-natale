// Impostazioni della serata: sorprese, suoni e aspetto, telefoni, dati salvati e «Ricomincia da zero».
const impoView = () => {
  const riga = (t, s, c) => `<div><span class="g">${t}${s ? `<small>${s}</small>` : ''}</span>${c}</div>`,
    prima = salvata('prima');
  return `<div class="head"><h2>Impostazioni</h2><button class="tondo" data-a="side" data-v="" aria-label="Chiudi">${ico('x')}</button></div>
  <h3>Contenuti</h3><div class="lista">${seraRiga()}</div>
  <h3>Shottino a sorpresa</h3><p class="mu sotto">Vale in tutti i giochi e nel Secret Santa. Arriva tra un turno e l’altro, solo a chi ha scelto «Beve».</p>${seg(
    'freq',
    Object.entries(FREQ).map(([k, f]) => [k, f[0]]),
    S.freq,
  )}
  <div class="row l" style="margin-top:.8rem"><span>Massimo a testa</span><button class="tondo" data-a="cap" data-v="-1" aria-label="Uno in meno">${ico('minus')}</button><b style="font-size:1.3rem">${S.cap}</b><button class="tondo" data-a="cap" data-v="1" aria-label="Uno in più">${ico('plus')}</button>${btn('shot', 'Fallo uscire adesso', 'sm')}</div>
  <h3>Missione segreta</h3><p class="mu sotto">${MIS_INFO}</p><div class="lista">${riga('Accesa', 'Servono almeno tre persone e due telefoni', sw('misO', S.mis.on, 'Missione segreta'))}${
    S.mis.on
      ? riga('Quanto spesso', '', seg('misF', MIS_FREQ, S.mis.ogni)) +
        riga('Falla partire adesso', 'Arriva a uno a caso', btn('misN', 'Parti', 'sm'))
      : ''
  }</div>
  <h3>Dati della serata</h3><p class="mu sotto">Si salvano da soli su questo computer a ogni mossa: se la pagina si chiude, riaprite lo stesso indirizzo e siete dove eravate.</p>
  <div class="lista">${riga('Copia su file', 'Per continuare su un altro computer', `${btn('copiaS', ico('download') + 'Salva', 'sm')}${btn('copiaA', ico('upload') + 'Apri', 'sm')}`)}
  ${riga('Azzera i punti', 'Restano persone, squadre e telefoni', btn('zero', sure === 'zero' ? 'Tocca ancora' : 'Azzera', 'sm'))}
  ${riga('Ricomincia da zero', 'Cancella persone, squadre, punti, Secret Santa e partite', btn('reset', 'Ricomincia', 'sm rosso'))}
  ${prima ? riga('Serata di prima', descrivi(prima), btn('prima', sure === 'prima' ? 'Tocca ancora' : 'Riprendi', 'sm')) : ''}</div>
  <h3>Schermo e suoni</h3><div class="lista">${riga('Aspetto', '', seg('tema', ASPETTI, S.tema))}<div>${audioView()}</div></div>
  ${S.net ? `<h3>Telefoni</h3><div class="lista">${riga('Nuovo codice', 'Scollega tutti i telefoni e ne fa entrare di nuovi', btn('codiceN', sure === 'cod' ? 'Tocca ancora' : 'Cambia', 'sm'))}</div>` : ''}`;
};
// Soft o Normale: si chiede quando si aggiungono i giocatori e si cambia da qui, anche a metà di un gioco
const seraRiga = () =>
  `<div><span class="g">Che serata è?<small>${
    S.sera === 's'
      ? 'Soft: niente che parli di sesso, in nessun gioco. Si può leggere davanti a tutti'
      : 'Normale: c’è di tutto, anche domande sconce'
  }</small></span>${seg(
    'sera',
    [
      ['s', 'Soft'],
      ['n', 'Normale'],
    ],
    S.sera,
  )}</div>`;
const ASPETTI = [
  ['dark', 'Scuro'],
  ['light', 'Chiaro'],
];
const descrivi = d => {
  const n = d.people.filter(p => !p.f).length;
  return `${n} ${n === 1 ? 'persona' : 'persone'}, ${punti(d.people.reduce((a, p) => a + p.pts, 0))} in tutto`;
};
// si cambia serata: quella di adesso resta da parte e si può riprendere
const cambiaSerata = d => {
  if (veri().length) metteDaParte();
  stop();
  basta(S.R || {});
  shotOn = null;
  side = false;
  S = d;
  save();
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  impo: () => ACT.side('impo'),
  tema: v => (S.tema = v),
  sera: v => {
    if (S.sera === v) return;
    S.sera = v;
    if (v !== 's') return;
    // quello che è già pronto per dopo si ripulisce subito
    if (S.mis.cur && !adatta(misTesto())) misFine();
    const R = S.R,
      g = R && G[R.g];
    if (g && R.s !== 'prima') {
      g.pulisci?.(R);
      const x = TESTI[R.g]?.[R.i];
      say(
        x && !adatta(x)
          ? 'Da adesso solo contenuti soft. Se la frase aperta non va bene, saltatela'
          : 'Da adesso solo contenuti soft',
      );
    }
  },
  // la conferma sta in un riquadro a parte: qui un tocco di troppo costerebbe la serata
  reset: () => {
    const d = $('#regole');
    d.innerHTML = `<h2>Ricominciare da zero?</h2><p style="margin-bottom:.8rem">Si cancellano persone, squadre, punti, Secret Santa e la partita aperta.</p><p class="mu" style="margin-bottom:1.2rem">I telefoni restano collegati e chiedono di nuovo il nome. Se ci ripensate, la serata di adesso si riprende dalle impostazioni.</p><form method="dialog"><div class="row"><button class="btn" autofocus>Annulla</button><button class="btn pri" data-a="resetV" data-v="">Ricomincia da zero</button></div></form>`;
    d.showModal();
    return 2;
  },
  resetV: () => {
    const { net, sound, vol, tema, used, phones, bn } = S;
    for (const t in phones) Object.assign(phones[t], { pid: null, err: '' });
    // le frasi già uscite non si ripetono nemmeno nella serata nuova
    cambiaSerata(Object.assign(fresh(), { net, sound, vol, tema, used, phones, bn, view: 'entra' }));
    say('Si riparte da zero');
  },
  prima: () => {
    if (sure !== 'prima') {
      sure = 'prima';
      return 1;
    }
    const d = salvata('prima');
    if (d) riprendiSerata(d);
  },
  copiaS: () => {
    const a = document.createElement('a'),
      o = new Date();
    a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' }));
    a.download = `giochi-di-natale-${o.getDate()}-${o.getMonth() + 1}-ore-${o.getHours()}-${String(o.getMinutes()).padStart(2, '0')}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    say('Copia salvata tra i file scaricati');
  },
  copiaA: () => {
    const i = document.createElement('input');
    i.type = 'file';
    i.accept = '.json,application/json';
    i.addEventListener('change', async () => {
      let d = null;
      try {
        d = JSON.parse(await i.files[0].text());
      } catch {}
      if (!serataOk(d)) return say('Questo file non è una copia dei giochi');
      riprendiSerata(d);
    });
    i.click();
    return 2;
  },
});
const riprendiSerata = d => {
  cambiaSerata(Object.assign(fresh(), d));
  if (S.R && !G[S.R.g]) S.R = null;
  render();
  say(`Ripresa la serata: ${descrivi(S)}`);
  Tel.avvia().then(() => render());
};
