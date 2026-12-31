// Impostazioni della serata: schermo e suoni, sorprese, dati salvati, telefoni e «Ricomincia da zero».
// In cima le cose che servono durante la serata, a un tocco solo; poi le sorprese, e in «Altro» quello che serve di rado
let impoP = '';
const impoRiga = (t, s, c) =>
  `<div><span class="g">${t}${s ? `<small>${s}</small>` : ''}</span><span class="insieme">${c}</span></div>`;
const rapido = (a, v, icona, t, s, on) =>
  `<button class="rapido" data-a="${a}" data-v="${v}"${on === undefined ? '' : ` aria-pressed="${on}"`}><i>${ico(icona)}</i><span><b>${t}</b><small>${s}</small></span></button>`;
const impoVoce = (k, icona, t, s, stato) =>
  `<button class="altre" data-a="impoP" data-v="${k}">${ico(icona)}<span class="g"><b>${t}</b><small>${s}</small></span><span class="mu">${stato}</span>${ico('chevron-right')}</button>`;
const IMPO = {
  shot: [
    'Shottino a sorpresa',
    () => `<p class="mu sotto">Ogni tanto, tra un turno e l’altro, tocca a qualcuno. Solo a chi ha scelto «Beve».</p>
  <div class="lista"><div class="larga"><span class="g">Quanto spesso</span>${seg(
    'freq',
    Object.entries(FREQ).map(([k, f]) => [k, f[0]]),
    S.freq,
  )}</div>
  ${impoRiga('Quanti a testa', 'Al massimo, in tutta la serata', `<button class="tondo" data-a="cap" data-v="-1" aria-label="Uno in meno">${ico('minus')}</button><b class="quanti" style="font-size:1.3rem">${S.cap}</b><button class="tondo" data-a="cap" data-v="1" aria-label="Uno in più">${ico('plus')}</button>`)}
  ${impoRiga('Fallo uscire adesso', '', btn('shot', 'Shottino', 'sm'))}</div>`,
  ],
  mis: [
    'Sfida segreta',
    () => `<p class="mu sotto">${MIS_INFO}.</p>
  <div class="lista">${impoRiga('Sfida segreta', 'Servono almeno tre persone e due telefoni', sw('misO', S.mis.on, 'Sfida segreta'))}${
    S.mis.on
      ? impoRiga('Quanto spesso', '', seg('misF', MIS_FREQ, S.mis.ogni)) +
        impoRiga('Falla partire adesso', 'Arriva a uno a caso', btn('misN', 'Sfida', 'sm'))
      : ''
  }</div>`,
  ],
  dati: [
    'Punti e salvataggio',
    () => {
      const prima = salvata('prima');
      return `<p class="mu sotto">Si salva tutto da solo a ogni mossa. Se la pagina si chiude, riaprite lo stesso indirizzo e siete dove eravate.</p>
  <div class="lista">${prima ? impoRiga('Serata di prima', descrivi(prima), btn('prima', sure === 'prima' ? 'Tocca ancora' : 'Riprendi', 'sm')) : ''}
  ${impoRiga('Copia su file', 'Una scorta. Per cambiare schermo basta inquadrare il codice nuovo', `${btn('copiaS', ico('download') + 'Salva', 'sm')}${btn('copiaA', ico('upload') + 'Apri', 'sm')}`)}
  ${S.net ? impoRiga('Nuovo codice', 'Scollega tutti i telefoni e ne fa entrare di nuovi', btn('codiceN', sure === 'cod' ? 'Tocca ancora' : 'Cambia', 'sm')) : ''}</div>
  <h3>Cancellare</h3><div class="lista">${impoRiga('Azzera i punti', 'Restano persone, squadre e telefoni', btn('zero', sure === 'zero' ? 'Tocca ancora' : 'Azzera', 'sm rosso'))}
  ${impoRiga('Ricomincia da zero', 'Cancella persone, squadre, punti, Secret Santa e partite', btn('reset', 'Ricomincia', 'sm rosso'))}</div>`;
    },
  ],
};
// le ultime cadute del collegamento, con il motivo (js/comune/registro.js)
IMPO.reg = [
  'Collegamento',
  () => {
    const L = Registro.righe();
    return `<p class="mu sotto">Le ultime volte che la TV o un telefono si sono scollegati, e perché. La più recente è in alto.${Veglia.TV ? ' Se compare il salvaschermo, spegnetelo dalle impostazioni della TV.' : ''}</p>
  ${L.length ? `<div class="lista registro">${L.map(([o, x]) => `<div><span class="g">${esc(x)}</span><span class="mu">${o}</span></div>`).join('')}</div>` : '<p>Nessuna caduta finora.</p>'}`;
  },
];
// quello che serve di rado, tutto in una pagina
IMPO.altro = [
  'Altro',
  () => `<div class="lista">
  <div><span class="g">Reazioni dai telefoni<small>Chi aspetta manda una faccina in TV</small></span>${sw('noRe', !S.noRe, 'Reazioni dai telefoni')}</div>
  <div><span class="g">Grafica leggera<small>Senza animazioni né 3D: per una TV che va a scatti</small></span>${sw('leggera', leggera, 'Grafica leggera')}</div>
${
    // nella prova non c’è niente da salvare né da scollegare: si chiude la pagina
    OCCHIO
      ? ''
      : `${impoVoce('reg', 'smartphone', 'Collegamento', 'Chi si è scollegato, quando e perché', '')}
  ${impoVoce('dati', 'download', SOLO ? 'Azzera i punti' : 'Punti e salvataggio', 'Azzerare, ricominciare, copiare su file', '')}`
  }</div>`,
];
const IMPO_IN = ['reg', 'dati']; // le pagine che stanno dentro «Altro»
const impoView = () => {
  const chiudi = `<button class="tondo" data-a="side" data-v="" aria-label="Chiudi">${ico('x')}</button>`,
    pag = IMPO[impoP],
    pieno = Schermo.pieno();
  if (pag)
    return `<div class="head"><span class="row"><button class="tondo indietro" data-a="impoP" data-v="${IMPO_IN.includes(impoP) ? 'altro' : ''}" aria-label="Indietro">${ico('chevron-right')}</button><h2>${pag[0]}</h2></span>${chiudi}</div>${pag[1]()}`;
  return `<div class="head"><h2>Impostazioni</h2>${chiudi}</div>
  <div class="lista"><div>${audioView()}</div></div>
  <div class="rapidi">${SOLO && S.view === 'game' && S.R?.s !== 'prima' ? rapido('corrS', '', 'check', 'Correggi la partita', 'I punti di questo gioco') : ''}${rapido('sera', S.sera === 's' ? 'n' : 's', 'heart-handshake', 'Serata soft', S.sera === 's' ? 'Accesa' : 'Per genitori e parenti', S.sera === 's')}
  ${rapido('tema', S.tema === 'light' ? 'dark' : 'light', S.tema === 'light' ? 'sun' : 'moon', S.tema === 'light' ? 'Chiaro' : 'Scuro', 'Aspetto della TV')}
  ${Schermo.puo() || pieno ? rapido('full', '', 'maximize', 'Schermo intero', pieno ? 'Attivo' : 'Per la TV', pieno) : ''}
  ${rapido('guarda', 'come', 'eye', 'Come funziona', 'Tre immagini, un attimo')}</div>
  <div class="lista">${impoVoce('shot', 'martini', 'Shottino a sorpresa', 'Solo per chi ha scelto «Beve»', FREQ[S.freq][0])}
  ${impoVoce('mis', 'venetian-mask', 'Sfida segreta', 'Una sorpresa sul telefono di uno a caso', S.mis.on ? 'Accesa' : 'Spenta')}
  ${impoVoce('altro', 'settings', 'Altro', SOLO ? 'Faccine e punti da azzerare' : 'La TV va a scatti, un telefono cade, si ricomincia da zero', '')}</div>`;
};
// Serata soft: un interruttore nella prima pagina e nelle impostazioni. Si cambia anche a metà di un gioco
const seraRiga = () =>
  `<div><span class="g">Serata soft<small>Con genitori e parenti: niente sesso né parolacce pesanti</small></span>${sw('sera', S.sera === 's', 'Serata soft', S.sera === 's' ? 'n' : 's')}</div>`;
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
  impo: () => {
    impoP = '';
    ACT.side('impo');
  },
  impoP: v => {
    impoP = v;
    sure = '';
    $('#side').scrollTop = 0;
  },
  persone: () => {
    side = true;
    $('#side').scrollTop = 0;
  },
  tema: v => (S.tema = v),
  // la pagina si riapre da capo, nello stesso punto della serata
  leggera: () => {
    Leggera.scrivi(leggera ? '0' : '1');
    save();
    location.reload();
    return 2;
  },
  sera: v => {
    if (S.sera === v) return;
    S.sera = v;
    if (v !== 's') return;
    // quello che è già pronto per dopo si ripulisce subito
    if (S.mis.cur && !S.mis.cur.sh && !adatta(misTesto())) misFine();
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
    const { net, sound, vol, tema, used, bn, bevMie } = S,
      // i telefoni si liberano solo nella serata nuova: quella messa da parte ricorda di chi erano
      phones = Object.fromEntries(
        Object.entries(S.phones).map(([t, ph]) => [t, { ...ph, pid: null, vuole: null, era: null, err: '' }]),
      );
    // le frasi già uscite non si ripetono nemmeno nella serata nuova, e le domande scritte da voi restano
    cambiaSerata(Object.assign(fresh(), { net, sound, vol, tema, used, phones, bn, bevMie, view: 'entra' }));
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
    a.download = `caciara-${o.getDate()}-${o.getMonth() + 1}-ore-${o.getHours()}-${String(o.getMinutes()).padStart(2, '0')}.json`;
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
  cambiaSerata(completaSerata(d));
  sistemaAvatar();
  if (S.R && !G[S.R.g]) S.R = null;
  tempoRipreso();
  render();
  say(`Ripresa la serata: ${descrivi(S)}`);
  Tel.avvia().then(() => render());
};
