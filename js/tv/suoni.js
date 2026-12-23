// Suoni, senza file audio. Tutto passa da un volume unico (S.vol) e da un limitatore, così è forte ma non gracchia.
let ac, uscita;
const audio = () => {
  if (!ac) {
    ac = new AudioContext();
    uscita = ac.createGain();
    const c = ac.createDynamicsCompressor();
    uscita.connect(c).connect(ac.destination);
    // un filo di suono che non si sente: molte TV addormentano l'audio nel silenzio e si mangiano l'inizio dei suoni
    const o = ac.createOscillator(),
      g = ac.createGain();
    o.frequency.value = 30;
    g.gain.value = 0.002;
    o.connect(g).connect(ac.destination);
    o.start();
  }
  if (ac.state !== 'running') ac.resume();
  uscita.gain.value = S.sound ? (S.vol / 100) ** 1.6 * 3 : 0;
  return ac;
};
const beep = (f = 660, d = 0.12, t = 'triangle', v = 0.25, at = 0) => {
  if (!S.sound) return;
  try {
    audio();
    const o = ac.createOscillator(),
      g = ac.createGain(),
      t0 = ac.currentTime + 0.01 + at;
    o.type = t;
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(v, t0 + 0.006);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + d);
    o.connect(g).connect(uscita);
    o.start(t0);
    o.stop(t0 + d);
  } catch {}
};
const jingle = () =>
  [659, 659, 659, 0, 659, 659, 659, 0, 659, 784, 523, 587, 659].forEach((f, i) => f && beep(f, 0.24, 'triangle', 0.3, i * 0.13));
const good = () => {
    beep(660, 0.16);
    beep(880, 0.3, 'triangle', 0.3, 0.1);
  },
  buzz = () => {
    beep(150, 0.75, 'sawtooth', 0.28);
    beep(104, 0.8, 'square', 0.18);
  };
// rullo di tamburi prima di svelare qualcosa
const rullo = s => {
  for (let t = 0; t < s; t += 0.055) beep(105 + Math.random() * 30, 0.07, 'triangle', 0.1 + (0.3 * t) / s, t);
};
const scoppio = (forza = 1.1) => {
  if (!S.sound) return;
  try {
    botto(audio(), uscita, forza);
  } catch {}
};
// il ticchettio della miccia: sempre più fitto e più acuto (quanto = da 0, appena accesa, a 1)
const ticchetta = quanto => {
  beep(620 + quanto * 700, 0.07, 'square', 0.3);
  beep(1900 + quanto * 900, 0.03, 'triangle', 0.22);
};
// voce che legge la storia: quella italiana del computer, se c'è (le più naturali per prime)
const voce = () => {
  try {
    const L = speechSynthesis.getVoices().filter(v => /^it/i.test(v.lang));
    return L.find(v => /natural|online/i.test(v.name)) || L.find(v => /google/i.test(v.name)) || L[0];
  } catch {}
};
const parla = t => {
  const v = voce();
  if (!v) return;
  speechSynthesis.cancel();
  if (!t || !S.sound) return;
  const u = new SpeechSynthesisUtterance(t);
  u.voice = v;
  u.lang = v.lang;
  u.rate = 0.96;
  u.volume = Math.min(1, S.vol / 100 + 0.15);
  speechSynthesis.speak(u);
};
self.speechSynthesis?.addEventListener?.('voiceschanged', () => S.R?.g === 'lupus' && S.R.s === 'set' && aggiorna());
// i browser accendono l'audio solo dopo un tocco: si fa al primo, ovunque sia
for (const x of ['pointerdown', 'keydown'])
  addEventListener(
    x,
    () => {
      try {
        if (S.sound) audio();
      } catch {}
    },
    true,
  );
// volume e prova: all'ingresso, nella Bomba e nel pannello dell'altoparlante
const audioView = () =>
  `<div class="volume"><button class="tondo" data-a="sound" data-v="" aria-label="${S.sound ? 'Spegni i suoni' : 'Accendi i suoni'}" aria-pressed="${!S.sound}">${ico(S.sound ? 'volume-2' : 'volume-x')}</button><input type="range" id="vol" min="0" max="100" step="5" value="${S.sound ? S.vol : 0}" aria-label="Volume dei suoni">${btn('provaS', ico('play') + 'Prova il suono', 'sm')}</div>`;

/* azioni dei pulsanti */
Object.assign(ACT, {
  sound: () => {
    S.sound = !S.sound;
    if (S.sound) good();
    else {
      if (uscita) uscita.gain.value = 0;
      parla('');
    }
    if ($('#regole').open) ACT.volumeV();
  },
  volume: () => {
    const d = $('#regole');
    d.innerHTML = `<h2>Volume</h2>${audioView()}<p class="mu">Se non si sente, controllate che sulla TV sia scelto l’audio del computer.</p><form method="dialog"><button class="btn pri">Fatto</button></form>`;
    stop();
    d.showModal();
    return 2;
  },
  volumeV: () => ($('#regole .volume').outerHTML = audioView()),
  provaS: () => {
    S.sound = true;
    S.vol = Math.max(S.vol, 30);
    jingle();
    if ($('#regole').open) ACT.volumeV();
    say('Non si sente? Alzate il volume del computer e della TV');
  },
});
