// Una nota breve: quanto acuta, quanto dura, che timbro, quanto forte, tra quanto. Usata dalla TV e, senza TV, dal telefono di chi comanda.
const nota = (ac, uscita, [f, d, t, v, at]) => {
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
};
// Lo scoppio della bomba, senza file audio: un colpo profondo più un rumore che si spegne. Usato dalla TV e dai telefoni.
const botto = (ac, uscita, v = 1) => {
  const t = ac.currentTime + 0.02,
    n = ac.createBuffer(1, ac.sampleRate * 2.4, ac.sampleRate),
    d = n.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2.2;
  const r = ac.createBufferSource(),
    f = ac.createBiquadFilter(),
    g = ac.createGain();
  r.buffer = n;
  f.type = 'lowpass';
  f.frequency.setValueAtTime(5200, t);
  f.frequency.exponentialRampToValueAtTime(140, t + 1.9);
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 2.3);
  r.connect(f).connect(g).connect(uscita);
  r.start(t);
  const o = ac.createOscillator(),
    h = ac.createGain();
  o.frequency.setValueAtTime(170, t);
  o.frequency.exponentialRampToValueAtTime(34, t + 0.9);
  h.gain.setValueAtTime(v, t);
  h.gain.exponentialRampToValueAtTime(0.001, t + 1.3);
  o.connect(h).connect(uscita);
  o.start(t);
  o.stop(t + 1.4);
};
