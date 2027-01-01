// TV e telefoni d’accordo: in ogni momento di ogni gioco si ricarica un telefono, poi la TV. Tutto deve tornare com’era: la partita, la pagina
// della TV, la schermata di ogni telefono. Scrive anche che cosa si legge in quel momento sulla TV e sui telefoni: out/accordo.txt (o DOVE).
// Da solo gioca tutti i giochi (G, GIRI, OPZ, TEL e VOCE come in gioca.js); la funzione la usa gioca.js con ACCORDO=1.
const L = require('./lib'),
  fs = require('fs'),
  FILE = process.env.DOVE || __dirname + '/out/accordo.txt';
// quello che cambia da solo (secondi che scorrono, avvisi) non conta
const pulito = t =>
  t
    .replace(/^[\s\S]*?(?=Se finisse adesso|Nessuno ha giocato)/, '') // Schedina: il campo e la telecronaca riprendono dall'ultimo gol
    .replace(/\d+:\d\d|\b\d+\s*(secondi|secondo|s)\b/g, '#')
    // Sintonia: chi sta muovendo la lancetta in questo istante
    .replace(/La sposta (?!no)\S+(?= )(?= \S+ (o|sposta|ferma)| Fermiamola| Aspettate)|Trascinala: sulla TV si muove con te/g, '')
    // «⋯» con «Ho sbagliato a toccare»: ricaricando la TV non c'è più, apposta (js/tv/ripensa.js)
    .replace(/(?<=\s)Altro(?=\s+Persone|\s*$)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
const accordo = async ({ p, tel, cod, k, note }) => {
  // il podio si scopre in quattro secondi: si confronta quello che resta
  await p.waitForFunction(() => typeof Podio !== 'object' || !Podio.sale(), null, { timeout: 15000 }).catch(() => {});
  // Indovina la parola: finché l'ultima riga si scopre il telefono dice «Vediamo…», poi la soluzione
  for (const f of tel)
    await f
      .waitForFunction(() => schermo?.v !== 'lettere' || !Tentativo.resta(schermo), null, { timeout: 8000 })
      .then(() => f.waitForTimeout(100))
      .catch(() => {});
  const suTV = () =>
      p.evaluate(() => {
        // i secondi che scorrono non contano
        const testo = s => {
          const e = document.querySelector(s),
            o = [...e.querySelectorAll('#clock, .clock')].map(x => [x, x.innerHTML]);
          // si toglie dal suo posto: cercato nel testo, un 1 poteva essere quello di «10 punti»
          for (const [x] of o) if (x.innerText) x.textContent = '#';
          const t = e.innerText;
          for (const [x, h] of o) x.innerHTML = h;
          return t;
        };
        if (S.R?.g === 'sintonia') Lancetta.lascia(Lancetta.chi); // chi la muove in questo istante non si salva
        // il punteggio delle freccette scorre: con l'orologio fermo resterebbe a metà strada
        if (S.R?.g === 'frecce' && document.querySelector('#app .frenum'))
          document.querySelector('#app .frenum').textContent = Pedana.punti;
        const per = {};
        for (const t in S.phones) if (P(S.phones[t].pid)) per[P(S.phones[t].pid).name] = JSON.stringify(Tel.schermo(t));
        const R = { ...S.R };
        delete R.end;
        return { per, R: JSON.stringify(R), t: testo('#app') };
      }),
    sulTel = f =>
      f.evaluate(() => {
        const s = { ...schermo };
        for (const x of ['mis', 'pa', 'cm', 'tm', 're']) delete s[x];
        return {
          s: JSON.stringify(s),
          // il conto dei secondi che scorre da solo non conta
          t: [...document.querySelectorAll('#m [data-fine]')].reduce(
            (t, x) => (x.innerText ? t.replace(x.innerText, '#') : t),
            document.querySelector('#m').innerText,
          ),
          tu: !!s.tu,
          stato: document.querySelector('#rete').innerText,
        };
      }),
    // le chiavi possono essere in un altro ordine
    ordina = j =>
      JSON.stringify(JSON.parse(j), (_, v) => (v?.constructor === Object ? Object.fromEntries(Object.entries(v).sort()) : v)),
    fermi = v => Promise.all(tel.map(f => f.evaluate(v => (window.__stop = v), v).catch(() => {})));
  // aspetta che ogni telefono mostri quello che la TV vuole fargli vedere
  const uguali = async (quando, ms = 9000) => {
    let no = [],
      T;
    for (let da = Date.now(); Date.now() - da < ms; await L.att(200)) {
      T = await suTV();
      no = [];
      for (const f of tel) {
        const v = await sulTel(f).catch(() => null);
        if (!v || !T.per[f.nome] || ordina(v.s) !== ordina(T.per[f.nome])) no.push([f.nome, v?.s, T.per[f.nome]]);
      }
      if (!no.length) return T;
    }
    for (const [n, a, b] of no) note(`ACCORDO ${k} ${quando}`, `${n}\n   telefono ${a}\n   TV vuole ${b}`);
    return T;
  };
  await fermi(true);
  // la scelta dell’avatar all’ingresso coprirebbe il gioco
  await Promise.all(tel.map(f => f.evaluate(() => ((modifica = nuovo = false), disegna())).catch(() => {})));
  // i nomi che girano prima di fermarsi su uno: si aspetta che la pagina sia ferma
  for (let x = '', n = 0, giri = 0; n < 3 && giri < 30; giri++, await L.att(300)) {
    const y = (await suTV()).t;
    n = x === y ? n + 1 : 0;
    x = y;
  }
  const T = await uguali('prima'),
    V = await Promise.all(tel.map(sulTel));
  const gruppi = {};
  tel.forEach((f, i) => (gruppi[(V[i].tu ? '[TOCCA A TE] ' : '') + pulito(V[i].t)] ||= []).push(f.nome));
  fs.appendFileSync(
    FILE,
    `\n== ${k}\nTV: ${pulito(T.t).slice(0, 500)}\n${Object.entries(gruppi)
      .map(([t, n]) => `  ${n.length > 3 ? n.length + ' telefoni' : n.join(', ')}: ${t.slice(0, 330)}`)
      .join('\n')}\n`,
  );
  const stesso = async quando => {
    const D = await uguali(quando);
    if (D.R !== T.R) return D; // nel frattempo il gioco è andato avanti da solo: non c'è niente da confrontare
    await L.att(250);
    for (const [i, f] of tel.entries()) {
      const v = await sulTel(f);
      if ((await suTV()).R !== T.R) return D;
      if (pulito(v.t) !== pulito(V[i].t))
        note(
          `ACCORDO ${k} ${quando}`,
          `la pagina di ${f.nome} è cambiata\n   prima ${pulito(V[i].t).slice(0, 400)}\n   dopo  ${pulito(v.t).slice(0, 400)}`,
        );
    }
    return D;
  };
  // un telefono si ricarica: meglio uno a cui tocca, se c'è
  const miei = tel.filter((_, i) => V[i].tu),
    f = (miei.length ? miei : tel)[Math.floor(Math.random() * (miei.length || tel.length))];
  await f.reload();
  await f.evaluate(() => (window.__stop = 1));
  await stesso(`telefono di ${f.nome} ricaricato`);
  const prima = await suTV();
  await p.reload();
  await p
    .waitForFunction(() => typeof S !== 'undefined' && S.view === 'game' && Tel.su, null, { timeout: 15000 })
    .catch(() => note(`ACCORDO ${k}`, 'la TV ricaricata non torna alla partita'));
  await p.evaluate(() => (Tel.pazienza = 1e12));
  const poi = await stesso('TV ricaricata');
  if (prima.R !== T.R || poi.R !== prima.R) {
    const a = JSON.parse(prima.R),
      b = JSON.parse(poi.R),
      d = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(x => JSON.stringify(a[x]) !== JSON.stringify(b[x]));
    if (d.length)
      fs.appendFileSync(
        FILE,
        `  (dopo la TV ricaricata: ${d.map(x => `${x} ${JSON.stringify(a[x])?.slice(0, 80)} → ${JSON.stringify(b[x])?.slice(0, 80)}`).join('; ')})\n`,
      );
  } else if (pulito(poi.t) !== pulito(T.t))
    note(
      `ACCORDO ${k} TV ricaricata`,
      `la pagina della TV è cambiata\n   prima ${pulito(T.t).slice(0, 500)}\n   dopo  ${pulito(poi.t).slice(0, 500)}`,
    );
  await fermi(0);
};
module.exports = accordo;
if (require.main === module) {
  fs.mkdirSync(__dirname + '/out', { recursive: true });
  fs.writeFileSync(FILE, '');
  const e = { TEL: 5, VOCE: 1, GIRI: 1, ...process.env, ACCORDO: 1, PIATTO: 1, OUT: __dirname + '/out/accordo' };
  require('child_process')
    .spawn('node', [__dirname + '/gioca.js'], { env: e, stdio: 'inherit' })
    .on('close', c => process.exit(c));
}
