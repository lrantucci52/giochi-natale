// Suoni, senza file audio.
let ac;
const beep = (f = 660, d = 0.12, t = 'triangle', v = 0.25, at = 0) => {
  if (!S.sound) return;
  try {
    ac ||= new AudioContext();
    if (ac.state === 'suspended') ac.resume();
    const o = ac.createOscillator(),
      g = ac.createGain(),
      t0 = ac.currentTime + at;
    o.type = t;
    o.frequency.value = f;
    g.gain.setValueAtTime(v, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + d);
    o.connect(g).connect(ac.destination);
    o.start(t0);
    o.stop(t0 + d);
  } catch {}
};
const jingle = () =>
  [659, 659, 659, 0, 659, 659, 659, 0, 659, 784, 523, 587, 659].forEach((f, i) => f && beep(f, 0.2, 'triangle', 0.25, i * 0.13));
const good = () => {
    beep(660);
    beep(880, 0.2, 'triangle', 0.25, 0.1);
  },
  buzz = () => beep(110, 0.7, 'sawtooth', 0.3);
