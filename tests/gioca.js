// Gioca da sola i giochi fino in fondo, con telefoni e senza: TEL telefoni, VOCE persone senza telefono (in tutto al massimo 30), G giochi, GIRI.
// SEGRETI=1: a ogni passo controlla che dalla TV e dai telefoni degli altri non si capisca niente di segreto (segreti-regole.js).
// STACCA=1: ogni tanto un telefono si scollega davvero a metà partita e poi rientra; a volte si va avanti sulla TV, a volte lo si aspetta.
// INSIEME=1: su alcuni telefoni giocano in due o in tre (js/telefono/profili.js).
// COMANDI=1: il computer non si tocca mai. Il gioco si apre, si imposta (tutte le scelte), si avvia e si finisce dai comandi sul telefono
// dell'admin e del co-admin; un pulsante che si può premere solo dal computer è un errore.
// DUE=1: da ogni telefono giocano in due, e se lo passano (in tutto TEL × 2 + VOCE persone).
// SCOMPIGLIO=1: in ogni momento qualcuno entra, va in pausa, si toglie, cambia squadra, tocca due volte, ricarica la TV o un telefono.
// MEMORIA=1: dopo ogni gioco scrive la memoria usata dalla TV e da un telefono, e quanto pesa la serata salvata.
// ALC=1: la Roulette nel modo «Alcolica».
// BUZZ=1: Trivia, Quanto mi conosci? e Jeopardy nel modo col buzzer.
// FRECCE=1: con le frecce del telecomando si arriva a ogni tasto della TV, e si vede dove si è (frecce.js).
// AVANTI=1: dove il tasto per andare avanti è nascosto o meno visibile di altro (avanti.js).
// SPAZI=1: ogni schermata resta uguale anche sui browser senza lo spazio tra gli elementi (spazi.js).
// GUIDA=1: le foto della guida (guida.js). CATTIVI=1: nomi e risposte con dentro del codice. ACCORDO=1: ricarica telefoni e TV in ogni momento (accordo.js).
const L = require('./lib'),
  fs = require('fs');
const { err, note, NOMI, att } = L;
const NT = +process.env.TEL || 0,
  NV = +process.env.VOCE || 0,
  DUE = !!process.env.DUE,
  GIOCHI = (process.env.G || '').split(',').filter(Boolean),
  GIRI = +process.env.GIRI || 3,
  OUT = process.env.OUT || __dirname + '/out/foto';
fs.mkdirSync(OUT, { recursive: true });
const GIOCO_CARTE = ['briscola', 'uno', 'blackjack', 'tressette', 'scopa', 'scopone', 'poker', 'burraco', 'bugia', 'bugiad'];
(async () => {
  const b = await L.chromium.launch();
  const p = await L.tv(b, {
    ua: process.env.UA,
    calm: !!process.env.GUIDA && !['cavalli', 'schedina', 'slot', 'ruotone', 'roulette', 'sicbo'].includes(process.env.G),
  });
  const visti = new Set();
  await p.evaluate(() => (Tel.pazienza = 1e12)); // qui il tempo si salta: nessuno è davvero scollegato
  if (process.env.ALC) await p.evaluate(() => (S.ro.m = 'alc'));
  if (process.env.BUZZ) await p.evaluate(() => ((S.tri.m = S.con = 'buzzer'), (S.sapM = 'preno')));
  if (process.env.LUCE || process.env.SCURO)
    await p.evaluate(
      t => {
        S.tema = t;
        render();
      },
      process.env.SCURO ? 'dark' : 'light',
    );
  const cod = await p.evaluate(() => S.net.codice);
  const tel = [];
  // INSIEME=1: le TEL persone stanno in tre, in due o da sole su ogni telefono
  const gruppi = [];
  for (let i = 0, k = 0; i < NT; k++) {
    const n = process.env.INSIEME ? [3, 2, 1, 2][k % 4] : 1;
    gruppi.push(NOMI.slice(i, Math.min(NT, i + n)));
    i += n;
  }
  for (const g of gruppi) {
    const f = await L.phone(b, cod, g[0], g.length > 1 ? { nomi: g } : DUE ? { due: NOMI[NT + tel.length] } : {});
    tel.push(f);
    for (let j = 1; j < g.length; j++) {
      const dentro = n => p.waitForFunction(n => S.people.some(x => x.name === n && x.tel), n, { timeout: 20000 });
      await dentro(g[j - 1]);
      await f.evaluate(() => Profili.aggiungi());
      await dentro(g[j]);
    }
  }
  for (let i = 0; i < NV; i++) {
    await p.evaluate(
      n => {
        entra(n, false);
        render();
      },
      NOMI[NT * (DUE ? 2 : 1) + i],
    );
  }
  for (let k = 0; k < 80 && (await p.evaluate(() => S.people.length)) < NT * (DUE ? 2 : 1) + NV; k++) await att(300);
  console.log('dentro', await p.evaluate(() => [S.people.length, conTel(here()).length, Tel.su]));
  await p.screenshot({ path: OUT + '/entra.png' });
  if (process.env.GUIDA) await require('./guida').inizio({ b, p, tel, cod });
  let spaziVisti = 0;
  const spazi = async (x, dove) => {
    const [n, ...no] = await x.evaluate(require('./spazi').CONFRONTA);
    spaziVisti += +n || 0;
    if (!Number.isInteger(n)) no.push(n);
    no.slice(0, 4).forEach(t => note('spazi ' + dove, t));
  };
  const foto = async () => {
    const k = await p.evaluate(() => {
      const R = S.R;
      return S.view === 'game'
        ? [
            R.g,
            R.s,
            R.b ? (R.b.corre ? 'votocorre' : 'voto') : '', // quando manca poco c'è anche il tempo
            R.man ? 'man' : '',
            R.hold ? 'hold' : '',
            R.f || '',
            S.lup && R.g === 'lupus' ? S.lup.modo + (R.s === 'notte' ? R.L.passo : '') : '',
          ].join('_')
        : S.view +
            (S.view === 'santa' && S.santa
              ? S.santa.m + S.santa.ph + S.santa.st + (S.santa.k < 0 ? 'pre' : '') + (S.santa.k >= S.santa.o.length ? 'fine' : '')
              : '');
    });
    if (process.env.GUIDA) return require('./guida').scatta({ p, tel });
    if (visti.has(k)) return;
    visti.add(k);
    await att(+process.env.POSA || 60);
    await p.screenshot({ path: `${OUT}/${k}.png` });
    const o = await p.evaluate(() => {
      const d = document.scrollingElement,
        r = [];
      if (d.scrollWidth > innerWidth + 1) r.push('largo ' + d.scrollWidth);
      if (d.scrollHeight > innerHeight + 1) r.push('alto ' + d.scrollHeight);
      document.querySelectorAll('#app *').forEach(e => {
        if (e.children.length || !e.textContent.trim() || e.closest('.ocanomi')) return;
        const q = e.getBoundingClientRect();
        if (q.width && (q.left < -1 || q.right > innerWidth + 1)) r.push('fuori: ' + e.textContent.slice(0, 40));
        if (
          !e.classList.contains('av') &&
          e.scrollWidth > e.clientWidth + 2 &&
          getComputedStyle(e).display !== 'inline' &&
          e.tagName !== 'INPUT' &&
          !e.ownerSVGElement // le scritte dentro un disegno non hanno una larghezza loro
        )
          r.push('tagliato: ' + e.textContent.slice(0, 40));
      });
      const t = document.querySelector('#app').innerText;
      for (const x of [/undefined/, /NaN/, /\[object/, /\bnull\b/]) if (x.test(t)) r.push('testo ' + x);
      return r.slice(0, 4);
    });
    if (L.CATTIVI) (await L.pulita(p)).forEach(x => note('TV ' + k, x));
    if (process.env.ACCORDO && !k.endsWith('hold') && (await p.evaluate(() => S.view === 'game' && !shotOn)))
      await require('./accordo')({ p, tel, cod, k, note });
    if (o.length) console.log('  grafica', k, o.join(' | '));
    if (process.env.SPAZI) await spazi(p, 'TV ' + k);
    if (process.env.LEGGE) for (const x of await p.evaluate(require('./si-legge'))) console.log('  si legge', k, x);
    if (process.env.FRECCE) for (const x of await p.evaluate(require('./tasti-frecce'))) console.log('  frecce', k, x);
    if (process.env.AVANTI) {
      const A = require('./avanti');
      for (const x of await p.evaluate(A.TV)) console.log('  avanti TV', k, x);
      await att(250);
      const a = await p.evaluate(() => name(Comando.admin())),
        f = tel.find(x => x.nome === a),
        x = f && (await f.evaluate(A.TEL));
      // chi sta scrivendo o votando non lo vede, finché non ha finito: lo trova in «Comandi»
      if (x?.doppio || (x?.p.length && !x.qui && x.my !== 'null' && x.v !== 'nomi'))
        console.log('  avanti telefono', k, JSON.stringify(x));
      else if (x?.sotto > 0) console.log('  avanti telefono sotto', k, x.sotto, JSON.stringify(x));
    }
    const i = Math.floor(Math.random() * Math.max(1, tel.length));
    if (tel[i] && !visti.has('t' + k)) {
      visti.add('t' + k);
      await att(150);
      await tel[i].screenshot({ path: `${OUT}/tel_${k}.png` });
      if (process.env.SPAZI) await spazi(tel[i], 'telefono ' + k);
      if (process.env.LEGGE)
        for (const x of await tel[i].evaluate(require('./si-legge'))) console.log('  si legge al telefono', k, x);
      if (L.CATTIVI) (await L.pulita(tel[i])).forEach(x => note('telefono ' + k, x));
      for (const [j, f] of tel.slice(0, 6).entries()) {
        const x = await f.evaluate(() => {
          const l = [...document.querySelectorAll('body *')].filter(e => {
            const q = e.getBoundingClientRect();
            return !e.children.length && e.textContent.trim() && q.width && q.height && (q.left < -1 || q.right > innerWidth + 1);
          });
          return document.scrollingElement.scrollWidth > innerWidth + 1 ? 'largo ' + (l[0]?.textContent.slice(0, 40) || '') : '';
        });
        if (x) console.log('  grafica telefono', k, x);
        if (process.env.TUTTI && j < 4) await f.screenshot({ path: `${OUT}/tel${j}_${k}.png` });
      }
    }
  };
  if (process.env.SEGRETI) await p.evaluate(`(${require('./segreti-regole')})()`);
  const gia = new Set(); // lo stesso segreto scoperto si dice una volta sola
  const inv = async w => {
    if (process.env.SEGRETI)
      for (const x of await p.evaluate(() => window.__segreti())) {
        const k = x.split(' (momento')[0].replace(/telefono di .*/, 'telefono');
        if (!gia.has(k)) note('SEGRETO', x);
        gia.add(k);
      }
    const r = await p.evaluate(() => {
      const e = [];
      for (const x of S.people) {
        const s = S.log.reduce((a, l) => a + (l.d[x.id] || 0), 0);
        if (S.log.length < 80 && s !== x.pts) e.push(x.name + ' punti ' + x.pts + ' somma ' + s);
      }
      const R = S.R;
      if (S.view === 'game' && R) {
        if (R.g === 'impostore' && ![3, 5].includes(R.s)) {
          const w = tx(R).t;
          if (
            !hold.on &&
            app.innerText
              .toLowerCase()
              .split(/[^a-zà-ù]+/i)
              .includes(w.toLowerCase())
          )
            e.push('parola in TV: ' + w);
          for (const t in S.phones) {
            const pid = S.phones[t].pid;
            const x = Tel.schermo(t);
            // il suo telefono può essere quello prestato a chi non ce l'ha: lì la parola è di chi lo sta tenendo
            if (
              R.imp.includes(pid) &&
              !/^Passa il telefono|questo è solo per te/.test(x.t) &&
              JSON.stringify(x).includes('"' + w + '"')
            )
              e.push('impostore vede la parola: ' + JSON.stringify(x).slice(0, 300));
          }
        }
        if (R.g === 'lupus' && R.L && !['fine'].includes(R.s)) {
          for (const t in S.phones) {
            const pid = S.phones[t].pid,
              s = { ...Tel.schermo(t) };
            delete s.ruolo;
            if (s.v === 'segreto') continue;
            // chi è fuori non vede i ruoli, se non lo si è scelto; e nessuno legge il ruolo di un altro
            if (!lupTel() && pid === S.lup.narr) continue;
            const j = JSON.stringify(s);
            if (s.v !== 'guida' && Object.values(RUOLI).some(x => j.includes('"' + x.n + '"')))
              e.push('ruolo in chiaro ' + j.slice(0, 200));
          }
          // sulla TV nessun ruolo, né scritto né disegnato, se non quando la regola scelta lo fa scoprire (o si narra dal computer)
          // si legge la pagina che la TV disegnerebbe adesso; il gufo non è un segreto: il nome che ha scelto lo sanno tutti
          const svela = S.lup.svela !== 'no' && ['alba', 'rogo'].includes(R.s),
            tutto = G.lupus
              .view(R)
              .replace(R.L.frase, '')
              .replaceAll('scelto dal gufo', '')
              .replace('Chi ha scelto il gufo?', '')
              .toLowerCase();
          // con il narratore, di notte, la TV dice quale ruolo è sveglio e che cosa deve fare: con altri ruoli e altri vivi deve restare identica
          if (R.s === 'notte' && !lupTel()) {
            const L = R.L,
              era = [L.r, L.vivi, L.man, L.st],
              prima = G.lupus.view(R),
              gira = R.ps.map(i => L.r[i]),
              // se il telefono del narratore è scollegato, la TV propone di raccontare a chi è già uscito: quello lo sanno tutti
              cercaNarr = !lupPc() && !narrTel();
            L.r = Object.fromEntries(R.ps.map((i, k) => [i, gira[(k + 1) % gira.length]]));
            if (!cercaNarr) L.vivi = R.ps.slice(1);
            L.man = {};
            L.st = { v: [], ok: false };
            if (G.lupus.view(R) !== prima) e.push('la notte in TV cambia con i ruoli, i vivi o le scelte');
            [L.r, L.vivi, L.man, L.st] = era;
          } else if (!svela)
            for (const k in RUOLI)
              if (tutto.includes(RUOLI[k].n.toLowerCase()) && !(k === 'cacciatore' && R.L.cac))
                e.push('ruolo in TV ' + k + ' in ' + R.s);
        }
      }
      return e;
    });
    r.forEach(x => note('INVARIANTE ' + w, x));
  };
  // il telefono k va su una pagina vuota (come chi chiude il browser) e più tardi torna: per la TV è scollegato finché non torna
  const via = new Set();
  if (process.env.STACCA)
    await p.evaluate(() => {
      window.__persi = [];
      Tel.perso = x => !!x.tel && __persi.includes(x.name);
    });
  const persi = () =>
    p.evaluate(
      L => (__persi = L),
      [...via].flatMap(k => gruppi[k]),
    );
  const stacca = async () => {
    if (Math.random() < 0.06 && via.size < Math.max(1, tel.length / 3)) {
      const k = Math.floor(Math.random() * tel.length);
      if (via.has(k)) return;
      via.add(k);
      await tel[k].goto('about:blank');
      await persi();
    } else if (via.size && Math.random() < 0.08) {
      const k = [...via][0];
      await tel[k].goto(L.B + 't.html' + L.Q + '#' + cod);
      await att(700);
      via.delete(k);
      await persi();
    }
    // un telefono che si aspetta: qualcuno preme «Vai avanti sulla TV», oppure lo si mette in pausa
    await p.evaluate(caso => {
      if (attesi().length && caso < 0.5) {
        ACT[caso < 0.4 ? 'daTv' : 'pausaA']();
        render({});
      }
    }, Math.random());
  };
  // la serata vera: gente che va e viene, tocchi doppi, pagine ricaricate. La partita deve finire lo stesso, o ricominciare da sola
  const scompiglio = async () => {
    if (Math.random() > (+process.env.SCOMPIGLIO < 1 ? +process.env.SCOMPIGLIO : 0.12)) return;
    const quale = [
      'entra',
      'pausa',
      'pausa',
      'rientra',
      'rientra',
      'togli',
      'squadra',
      'doppio',
      'tv',
      'telefono',
      'regole',
      'nome',
    ][Math.floor(Math.random() * 12)];
    if (process.env.V) console.log('   ~', quale);
    if (quale === 'tv') {
      await p.reload();
      await p.waitForFunction(() => typeof S !== 'undefined' && S.net && Tel.su);
      return p.evaluate(() => (Tel.pazienza = 1e12)); // un giro di ruota riparte da capo: si ricomincia a contare
    }
    if (quale === 'telefono') return void (tel.length && (await tel[Math.floor(Math.random() * tel.length)].reload()));
    await p.evaluate(quale => {
      const L = presenti().filter(x => !x.f),
        x = L[rnd(L.length)],
        pochi = L.length <= Math.max(4, minimo(S.R?.g || 'vero')),
        pannello = f => {
          if (side) ACT.side();
          ACT.side();
          render({});
          f();
          ACT.side();
          render({});
        };
      if (quale === 'entra' && S.people.length < 12) pannello(() => entra('Ospite ' + S.n, false));
      else if (quale === 'pausa' && !pochi) pannello(() => ACT.off(x.id));
      else if (quale === 'rientra') {
        const y = S.people.find(y => y.off && !y.f);
        if (y) pannello(() => ACT.off(y.id));
      } else if (quale === 'togli') {
        const o = L.find(y => /^Ospite/.test(y.name));
        if (o && !pochi) pannello(() => ((sure = o.id), ACT.del(o.id), (sure = '')));
      } else if (quale === 'squadra' && S.teams.length > 1) pannello(() => (x.team = S.teams[rnd(S.teams.length)].id));
      else if (quale === 'nome') pannello(() => (x.name = x.name.replace(/ bis$/, '') + (Math.random() < 0.5 ? ' bis' : '')));
      else if (quale === 'regole' && S.view === 'game') {
        ACT.regole();
        render({});
        document.querySelector('#regole').close();
      } else if (quale === 'doppio') {
        // due tocchi sullo stesso tasto prima che la pagina cambi: il secondo cade su un tasto già tolto
        const B = [...document.querySelectorAll('#app [data-a]:not([disabled])')].filter(
            e => !['next', 'go', 'side', 'impo', 'persone', 'pausa'].includes(e.dataset.a),
          ),
          e = B[rnd(B.length)];
        e?.click();
        e?.click();
      }
    }, quale);
  };
  // i comandi del telefono di chi: 0 l'admin, 1 il co-admin. Vero se il pulsante c'era ed è stato premuto
  const comanda = (chi, a, v) =>
    p.evaluate(
      ([chi, a, v]) => {
        const { k, v: L } = Comando.schermata(),
          x = L.flatMap(g => g.L).find(x => x[1] === a && (v == null || String(x[2]) === String(v)));
        if (!x || !Comando.puo(S.guide[chi])) return false;
        Comando.ultimo = null; // qui i due tocchi non sono insieme
        Comando.fa(S.guide[chi], { k, a, v: x[2] });
        return true;
      },
      [chi, a, v],
    );
  const soloPc = new Set();
  let g0 = '';
  // apre un gioco, prova tutte le sue scelte e lo avvia, solo dai comandi: una volta l'admin, una il co-admin
  let giro = 0;
  const avviaDalTelefono = async g => {
    const chi = giro++ % 2;
    g0 = g;
    await p.evaluate(() => {
      if (S.guide.length < 2) ACT.coadmin(S.people.find(x => x.tel && x.id !== S.guide[0]).id);
      render({});
    });
    if ((await p.evaluate(() => S.view)) !== 'home') await comanda(0, 'go', 'home');
    const tipi = await p.evaluate(() => Object.keys(TIPI));
    for (const t of [null, ...tipi]) {
      if (t && !(await comanda(chi, 'cat', t))) note(g, 'dal telefono manca il tipo ' + t);
      if (await comanda(chi, 'play', g)) break;
    }
    if (!(await p.evaluate(g => S.R?.g === g && S.R.s === 'prima', g))) return note(g, 'non si apre dal telefono');
    await comanda(chi, 'altreS');
    // ogni scelta si tocca e poi si rimette com'era
    const scelte = () =>
      p.evaluate(() =>
        Comando.schermata()
          .v.map(x => x.L)
          .map(L => L.map(x => [x[0], x[1], x[2], x[4]])),
      );
    for (const L of await scelte()) {
      const era = L.find(x => x[3]);
      for (const x of L) {
        if (!'sw'.includes(x[0]) || (x[0] === 's' && x[3])) continue;
        if (!(await comanda(chi, x[1], x[2]))) continue; // cambiando una scelta può sparirne un'altra
        const ora = (await scelte()).flat().find(y => y[1] === x[1] && y[2] === x[2]);
        // «Solo i capitani» dice di no se le squadre non bastano
        if (ora && !!ora[3] === !!x[3] && x[1] !== 'capiS') note(g, `dal telefono la scelta ${x[1]} ${x[2]} non cambia`);
        if (x[0] === 'w') await comanda(chi, x[1], x[2]);
      }
      if (era?.[0] === 's') await comanda(chi, era[1], era[2]);
    }
    // le regole lasciate aperte sul computer si chiudono da qui
    await p.click('[data-a=regole]', { timeout: 4000 }).catch(() => note(g, 'non trovo le regole'));
    if (!(await comanda(chi, 'chiudiF')) || (await p.evaluate(() => document.querySelector('#regole').open)))
      note(g, 'le regole non si chiudono dal telefono');
    if (!(await comanda(chi, 'avvia'))) return note(g, 'non si avvia dal telefono');
    if (await p.evaluate(() => !!S.R?.sqv)) {
      const squadre = () => p.evaluate(() => S.people.map(x => x.team).join()),
        prima = await squadre();
      await comanda(chi, 'sqSposta');
      if (prima === (await squadre())) note(g, 'dal telefono non si sposta una persona di squadra');
      await comanda(chi, 'sqMix');
      if (!(await comanda(chi, 'sqVia'))) note(g, 'dal telefono non si confermano le squadre');
    }
    if (!(await p.evaluate(() => S.view === 'game' && S.R.s !== 'prima' && !S.R.sqv)))
      note(g, 'dal telefono la partita non parte');
  };
  const click = async (a, v) =>
    (process.env.COMANDI && (await comanda(0, a, v))) ||
    p
      .evaluate(
        ([a, v, COMANDI]) => {
          if (COMANDI) render({}); // la partita può essere appena andata avanti da un telefono
          const e = [...document.querySelectorAll('#shot:not([hidden]) [data-a],#app [data-a]')].find(
            x => x.dataset.a === a && (v == null || x.dataset.v === String(v)),
          );
          if (e && !COMANDI) {
            e.click();
            return true;
          }
          // il pulsante è sul telefono di chi ha il turno: si passa da lì, con gli stessi controlli
          for (const t in S.phones) {
            const s = Tel.schermo(t),
              b = tastiDi(s).find(x => x[0] === a && (v == null || String(x[1]) === String(v)));
            if (!b) continue;
            Tel.fai(t, S.phones[t], { t: 'act', k: s.k, a, v: b[1] });
            render({});
            return true;
          }
          // né dai comandi né dal telefono di chi gioca: serve il mouse
          if (e) {
            const suo = turnoDi(turno(), a, e.dataset.v); // chi è di turno lo fa dalla sua schermata, che qui non si sa toccare
            e.click();
            return suo || (e.disabled ? 'spento' : 'mouse');
          }
          return false;
        },
        [a, v, !!process.env.COMANDI],
      )
      .then(x => {
        if (x === 'mouse') soloPc.add(g0 + ' ' + a);
        return !!x;
      });
  // un passo sensato: tempo → avanti veloce; voto → aspetta i telefoni e segna le voci; persone → sceglie; poi il pulsante principale
  const passo = async g => {
    const st = await p.evaluate(COMANDI => {
      const R = S.R;
      return {
        view: S.view,
        shot: !!shotOn,
        s: R?.s,
        end: R?.end ? Math.max(1, R.end - Date.now()) : 0,
        b: !!R?.b,
        man: R?.man,
        voce: R?.b
          ? chiVota(R.b).filter(
              // chi risponde per ultimo aspetta che abbiano votato tutti, anche dai telefoni
              (i, _, L) => !tel(i) && !(i in R.b.v) && (i !== R.b.ultimo || L.every(j => j === i || j in R.b.v)),
            )
          : [],
        b_n: R?.b ? chiVota(R.b).filter(i => i in R.b.v).length : 0,
        b_t: R?.b ? chiVota(R.b).length : 0,
        hold: !!document.querySelector('#hold'),
        nums: document.querySelectorAll('#app [data-num]').length,
        a: [
          ...[...document.querySelectorAll('#app [data-a]')]
            .filter(e => !COMANDI || e.dataset.a !== 'qui')
            .map(e => [e.dataset.a, e.dataset.v, e.classList.contains('pri'), e.getAttribute('aria-pressed'), e.disabled]),
          // i pulsanti che adesso stanno sui telefoni
          ...Object.keys(S.phones).flatMap(t =>
            tastiDi(Tel.schermo(t)).map(b => [b[0], String(b[1] ?? ''), /pri/.test(b[3] || ''), 'false', false]),
          ),
        ],
      };
    }, !!process.env.COMANDI);
    if (st.shot) {
      await click('drank');
      return;
    }
    // La corsa: chi è senza telefono dice il cavallo e si tocca la sua scheda
    if (g === 'cavalli' && st.s === 'punta' && st.a.some(x => x[0] === 'cavP')) {
      const x = st.a.filter(x => x[0] === 'cavP');
      await click('cavP', x[Math.floor(Math.random() * x.length)][1]);
      return;
    }
    // La Slot: chi è senza telefono sceglie il simbolo, poi incassa o rischia
    for (const a of ['slotP', 'slotK'])
      if (g === 'slot' && st.a.some(x => x[0] === a)) {
        const x = st.a.filter(x => x[0] === a);
        await click(a, x[Math.floor(Math.random() * x.length)][1]);
        return;
      }
    // Il Ruotone: chi è senza telefono mette le fiches sulla TV, poi sceglie il pacco e se scendere dal razzo
    for (const a of ['rnO', 'rnP', 'rnK', 'rnS'])
      if (g === 'ruotone' && st.a.some(x => x[0] === a) && (a !== 'rnO' || Math.random() < 0.6)) {
        const x = st.a.filter(x => x[0] === a);
        await click(a, x[Math.floor(Math.random() * x.length)][1]);
        return;
      }
    // La Roulette: chi è senza telefono mette le fiches sul tavolo della TV; nell'alcolica sceglie chi beve
    for (const a of ['roO', 'roP', 'roD'])
      if (g === 'roulette' && st.a.some(x => x[0] === a) && (a !== 'roO' || Math.random() < 0.5)) {
        const x = st.a.filter(x => x[0] === a);
        await click(a, x[Math.floor(Math.random() * x.length)][1]);
        return;
      }
    // Il Sic Bo: chi è senza telefono mette le fiches sul tavolo della TV
    for (const a of ['sbO', 'sbP'])
      if (g === 'sicbo' && st.a.some(x => x[0] === a) && (a !== 'sbO' || Math.random() < 0.6)) {
        const x = st.a.filter(x => x[0] === a);
        await click(a, x[Math.floor(Math.random() * x.length)][1]);
        return;
      }
    if (g === 'schedina' && st.s === 'punta' && st.a.some(x => x[0] === 'schP')) {
      const ok = st.a.find(x => x[0] === 'schOk'),
        L = st.a.filter(x => x[0] === 'schP'),
        x = ok && Math.random() < 0.5 ? ok : L[Math.floor(Math.random() * L.length)];
      await click(x[0], x[1]);
      return;
    }
    if (st.b) {
      if (st.man) {
        const f = await p.$('#manI');
        if (f) {
          await p.fill(
            '#manI',
            (await f.getAttribute('type')) === 'number'
              ? String(Math.floor(Math.random() * 300))
              : 'A voce ' + Math.floor(Math.random() * 999),
          );
          await p.click('#manF button');
        } else {
          const o = st.a.filter(x => x[0] === 'manV');
          if (o.length) await click('manV', o[Math.floor(Math.random() * o.length)][1]);
          else if (g === 'lupus')
            await att(300); // lo tocca il narratore dal suo telefono
          else await click('man', st.voce[0]); // la sua scelta non è più in vista: si ricomincia da lui
        }
        return;
      }
      if (st.voce.length) {
        await click('man', st.voce[0]);
        return;
      }
      if (st.b_n < st.b_t) {
        await att(300);
        return 'attesa';
      }
      await att(400);
      await p.clock.runFor(900);
      return;
    }
    if (st.hold) {
      await p.hover('#hold');
      await p.mouse.down();
      await att(50);
      const r = await p.evaluate(() => document.querySelector('#role').innerText);
      if (/Nascosto/.test(r)) note('hold', 'non mostra');
      await foto();
      await p.mouse.up();
      await att(50);
      if (await p.evaluate(() => !/Nascosto/.test(document.querySelector('#role')?.innerText || 'Nascosto')))
        note('hold', 'resta visibile');
      await click(g === 'disegna' ? 'disV' : 'visto');
      return;
    }
    if (st.nums) {
      for (const e of await p.$$('#app [data-num]')) await e.fill(String(Math.floor(Math.random() * 400)));
      await click('numero');
      return;
    }
    const R = x => x[Math.floor(Math.random() * x.length)],
      A = st.a.filter(x => x[0] !== 'go'),
      has = k => A.filter(x => x[0] === k);
    if (
      ((g === 'carte' && st.s === 'gioca') || (g === 'meme' && ['scrive', 'sceglie'].includes(st.s) && NT)) &&
      Math.random() < 0.95
    ) {
      await att(250);
      return 'attesa';
    }
    // i quiz: si lascia ai telefoni il tempo di rispondere, prima di toccare «Mostra la risposta»
    if (['trivia', 'lingua', 'fake'].includes(g) && st.s === 'dom' && NT && Math.random() < 0.85) {
      await att(250);
      return 'attesa';
    }
    // il buzzer: si dà il tempo di premere, prima di toccare «Nessuno la sa»
    if (
      (g === 'buzzer' || (g === 'conosci' && st.s === 5)) &&
      NT &&
      Math.random() < 0.85 &&
      (await p.evaluate(() => S.R?.bz?.st === 'su'))
    ) {
      await att(250);
      return 'attesa';
    }
    // Nomi, cose e città: chi ha il telefono scrive e vota da solo; per gli altri si segnano i punti sulla TV
    if (
      g === 'nomi' &&
      ((st.s === 'set' && Math.random() < 0.5) || (st.s === 'scrive' && NT)) &&
      Math.random() < (st.end ? 0.8 : 0.97)
    ) {
      if (st.s === 'set') await click('nomZ');
      else await att(250);
      return st.s === 'set' ? undefined : 'attesa';
    }
    if (g === 'nomi' && st.s === 'vota' && Math.random() < 0.7) {
      if (NT && !NV) await att(250);
      else await click('nomT', R(has('nomT'))?.[1]);
      return NV ? undefined : 'attesa';
    }
    // giochi di carte: chi ha il telefono gioca da lì, per gli altri passa il tempo e gioca il computer
    if (GIOCO_CARTE.includes(g)) {
      if (st.s === 'fine') return 'fine';
      if (st.s === 'gioco' && NT && Math.random() < 0.6) {
        await att(250);
        return 'attesa';
      }
      // chi può giocare una carta quasi sempre la gioca, se no a Uno si pesca all'infinito
      const x = R(has('unoG')) || R(has('tavG'));
      if (x && Math.random() < 0.9) return void (await click(x[0], x[1]));
    }
    // L’oca: mentre i dadi volano e le oche camminano si aspetta; con i telefoni tira e sceglie chi è di turno
    if (g === 'oca') {
      if (['tiro', 'anda'].includes(st.s)) {
        await p.clock.fastForward(2500);
        await att(30);
        return 'attesa';
      }
      if (NT && ['tira', 'casella'].includes(st.s) && Math.random() < 0.6) {
        await att(150);
        return 'attesa';
      }
      const x = R(has('ocaS'));
      if (x) return void (await click(x[0], x[1]));
    }
    // La corsa: si corre a salti, disegnare ogni fotogramma qui sarebbe lentissimo
    if (g === 'cavalli' && st.s === 'corsa') {
      await p.evaluate(() => {
        Pista.t += 2.5;
        Pista.muovi();
      });
      await p.clock.runFor(40);
      return 'attesa';
    }
    // La Slot: i rulli si fermano da soli, e a turno si passa da soli al prossimo
    if (g === 'slot' && ['gira', 'ferma', 'esito'].includes(st.s) && !st.a.some(x => x[0] === 'slotA')) {
      await p.clock.runFor(400);
      return 'attesa';
    }
    // Il Ruotone: ruota, pacchi, pallina, tori e razzo vanno da soli
    if (g === 'ruotone' && ['gira', 'esce', 'apre', 'cade', 'corsa', 'vola'].includes(st.s)) {
      await p.clock.runFor(400);
      return 'attesa';
    }
    // La Roulette: la pallina corre e si ferma da sola
    if (g === 'roulette' && ['gira', 'esce'].includes(st.s)) {
      await p.clock.runFor(400);
      return 'attesa';
    }
    // Il Sic Bo: i dadi vanno da soli
    if (g === 'sicbo' && ['lancia', 'conta'].includes(st.s)) {
      await p.clock.runFor(400);
      return 'attesa';
    }
    // La Schedina: come la corsa, si guarda a salti; chi è senza telefono la fa sulla TV
    if (g === 'schedina' && st.s === 'gioca') {
      await p.evaluate(
        n => {
          for (let i = 0; i < n && S.R?.s === 'gioca'; i++) Campo.avanti(S.R, 0.05);
          Campo.muovi();
        },
        process.env.GUIDA ? 14 : 40,
      );
      await p.clock.runFor(40);
      return 'attesa';
    }
    // Taboo: chi ha la carta sul telefono la gioca da lì; se nessuno preme lo si fa sulla TV
    if (g === 'tabu' && st.s === 2 && Math.random() < 0.9) {
      const x = R(has('tabuE'));
      if (x && Math.random() < 0.5) await click(x[0], x[1]);
      else await att(200);
      return;
    }
    if (g === 'tabu' && st.s === 3 && has('tabuC').length && Math.random() < 0.5) {
      await click('tabuC', R(has('tabuC'))[1]);
      return;
    }
    // Indovina la parola: chi ha il telefono scrive da lì, per gli altri sulla TV. Una su cinque è quella giusta
    if (g === 'lettere') {
      if (st.s === 'fine') return Math.random() < 0.5 ? 'fine' : void (await click('letA'));
      if (st.s === 'gira') return (await p.clock.runFor(700), 'attesa');
      if (!has('letI').length && (await p.evaluate(() => !S.R.ins))) await p.clock.runFor(400);
      if (!has('letI').length) return Math.random() < 0.02 ? void (await click('letF')) : (await att(250), 'attesa');
      if (NT && Math.random() < 0.7 && (await p.evaluate(() => S.R.lib))) return (await att(250), 'attesa');
      const w = await p.evaluate(() => {
        const R = S.R,
          L = letRighe(R),
          va = VOCABOLI[R.n].filter(x => !R.r.includes(x) && !(R.ob && Lettere.manca(x, L)));
        return rnd(5) ? va[rnd(va.length)] : R.w;
      });
      for (let i = 0; i < 8; i++) await click('letI', '-');
      for (const x of w) await click('letK', x);
      return void (await click('letI', 'invio'));
    }
    // Chi sono io?: chi ha il telefono fa da lì; sulla TV si tocca un nome e si dice che cosa è successo
    if (g === 'fronte' && st.s === 'gioco') {
      if (NT && Math.random() < 0.7) return void (await att(250));
      if (Math.random() < 0.08) return void (await click('froF'));
      const x = R([...has('froO'), ...has('froO'), ...has('froR'), ...has('froN'), ...has('froE')]) || R(has('froT'));
      return void (await click(x[0], x[1]));
    }
    // Mimi: come Taboo. Con il cronometro la prima indovinata chiude il turno
    if (g === 'mimi' && st.s === 2 && Math.random() < 0.9) {
      const x = R(has('mimE'));
      if (x && Math.random() < 0.5) await click(x[0], x[1]);
      else await att(200);
      return;
    }
    if (g === 'mimi' && st.s === 3 && Math.random() < 0.4) {
      const x = R([...has('mimX'), ...has('mimZ')]);
      if (x) return void (await click(x[0], x[1]));
    }
    // Otto al volo e Tutto sbagliato: chi legge segna dal telefono; ogni tanto lo fa il computer
    if (['raffica', 'rovescio'].includes(g) && st.s === 2 && Math.random() < 0.95) {
      const x = R([...has('rafE1'), ...has('rovE')]);
      if (x && Math.random() < 0.6) await click(x[0], x[1]);
      else await att(200);
      return;
    }
    if (g === 'raffica' && st.s === 3 && Math.random() < 0.3) {
      const x = R(has('rafX'));
      if (x) return void (await click(x[0], x[1]));
    }
    // Freccette: chi ha il telefono lancia da lì; dalla TV il mirino scorre e si ferma due volte
    if (g === 'frecce' && st.s !== 'fine') {
      if (st.s === 'vola' || st.s === 'turno') return (await p.clock.fastForward(st.s === 'vola' ? 1750 : 3100), 'attesa');
      // chi tira a caso un doppio lo prende di rado: dopo sei giri si chiude dai tre puntini
      if (st.s === 'tira' && has('freF').length && Math.random() < (await p.evaluate(() => (S.R.giro > 6 ? 0.1 : 0.008)))) {
        if (!has('freC').length) await click('altroA');
        return void (await click('freC'));
      }
      if (st.s === 'tira' && !has('freF').length) return (await att(120), 'attesa');
      if (st.s === 'tira') {
        await p.clock.runFor(150 + Math.floor(Math.random() * 900));
        return void (await click('freF'));
      }
    }
    // Binario morto: le carte si giocano e la leva si tira dai telefoni; ogni tanto il tempo finisce davvero
    if (g === 'binari' && st.s !== 'fine') {
      if (st.s === 'treno') return (await p.clock.fastForward(5200), 'attesa');
      if (['inn', 'col', 'mod', 'arringa', 'decidi'].includes(st.s) && NT && Math.random() < (NV ? 0.88 : 0.96))
        return (await att(250), 'attesa');
      if (['inn', 'col', 'mod', 'arringa'].includes(st.s) && st.end && (NT || Math.random() < 0.3))
        return void (await p.clock.fastForward(st.end + 50));
    }
    // Sintonia: chi ha il telefono fa da lì; ogni tanto si va avanti dal computer
    if (g === 'sintonia' && [1, 2, 3, 4, 5].includes(st.s)) {
      if (NT && Math.random() < 0.7) return (await att(250), 'attesa');
      const x = R(has(st.s === 3 && Math.random() < 0.5 ? 'sinSp' : 'sinLato'));
      if (x && Math.random() < 0.8) return void (await click(x[0], x[1]));
      if (st.s === 4) return void (await p.clock.runFor(1200));
    }
    if (g === 'conosci' && st.s === 3 && Math.random() < 0.6) {
      const x = R(has('conosciT'));
      if (x) await click(x[0], x[1]);
      return;
    }
    if (g === 'disegna' && st.s === 'scegli' && NT) {
      await att(300);
      return 'attesa';
    }
    if (g === 'disegna' && st.s === 'disegna' && Math.random() < 0.7) {
      await click('disOk');
      return;
    }
    if (g === 'disegna' && st.s === 'chi') {
      const x = R(has('disChi'));
      if (!x) return (await att(300), 'attesa'); // sceglie chi disegna, dal telefono
      await click(x[0], x[1]);
      return;
    }
    if (g === 'lupus' && ['notte', 'strega'].includes(st.s) && st.end) {
      if (st.s === 'notte' && Math.random() < 0.85) {
        await att(400);
        return 'attesa';
      }
      if (st.s === 'strega' && Math.random() < 0.6) {
        await att(300);
        return 'attesa';
      }
    }
    if (g === 'lupus' && st.s === 'chi') {
      const x = R(has('lupN').length ? has('lupN') : has('lupM').filter(x => !x[4]));
      await click(x[0], x[1]);
      return;
    }
    if (g === 'lupus' && !st.end && !A.some(x => !['lupNarr', 'lupSp', 'pausa', 'lupPc', 'lupCorr'].includes(x[0]))) {
      await att(300); // il narratore sta guidando dal suo telefono
      return 'attesa';
    }
    if (g === 'lupus' && has('contaV').length && Math.random() < 0.85) {
      const x = R(has('contaV'));
      await click(x[0], x[1]);
      return;
    }
    if (g === 'chi' && st.s === 'gioco' && Math.random() < 0.12) {
      // si abbassano tante caselle e si tenta: così la partita finisce
      await p.evaluate(() => {
        const R = S.R,
          a = R.sq[R.t];
        if (R.f !== 'chiede') return;
        ACT.chiP();
        chiProva(R, Math.random() < 0.5 ? R.seg[dopo(R, a)] : 0);
        render({});
      });
      return;
    }
    if (g === 'navale' && st.s === 'gioco') {
      // metà dei tiri va a segno, così la partita finisce
      const fatto = await p.evaluate(() => {
        const R = S.R;
        if (R.f !== 'tira' || Math.random() < 0.3) return 0;
        const b = dopo(R, navTurno(R)),
          L = R.navi[b].flatMap(n => Flotta.celle(n).map(([x, y]) => y * R.lato + x)).filter(i => !R.tiri[b].includes(i));
        ACT.navT(Math.random() < 0.7 ? L[0] : rnd(R.lato ** 2));
        render({});
        return 1;
      });
      if (fatto) return;
    }
    if (g === 'sapientoni') {
      if (st.s === 'doppio' || st.s === 'finP') {
        for (const i of await p.$$eval('#app input[type=number]', L => L.map(x => x.id)))
          // intanto può aver risposto il capitano dal telefono: il campo sparisce
          await p
            .fill('#' + i, String(10 + Math.floor(Math.random() * 90)), {
              timeout: 1500,
            })
            .catch(() => {});
        if (st.s === 'doppio') return void (await p.click('#sapF button').catch(() => {}));
      }
      const q = has('sapQ');
      if (q.length) {
        const x = R(q);
        await click(x[0], x[1]);
        return;
      }
      // una partita su due con tutte le categorie insieme
      if (st.s === 'set' && !visti.has('categorie')) {
        visti.add('categorie');
        await click('sapTutte', Math.random() < 0.5 ? 1 : 0);
        return;
      }
      if (st.s === 'set' && has('sapC').length && has('sapC').filter(x => x[3] === 'true').length < 3) {
        await click('sapL', 1);
        const x = R(has('sapC').filter(x => x[3] !== 'true'));
        await click(x[0], x[1]);
        return;
      }
      for (const k of ['sapG', 'sapPr', 'sapS'])
        if (has(k).length && Math.random() < 0.9) {
          const x = R(has(k));
          await click(x[0], x[1]);
          return;
        }
    }
    if (
      ['chi', 'navale', 'sapientoni', 'tris', 'forza4', 'dama', 'scacchi'].includes(g) &&
      st.s === 'set' &&
      has('sfida').filter(x => x[3] === 'true').length < 2
    ) {
      const x = R(has('sfida').filter(x => x[3] !== 'true'));
      if (!x) return (await att(120), 'attesa'); // sono rimasti in uno
      await click(x[0], x[1]);
      return;
    }
    if (['segreti', 'navi'].includes(st.s) && NT && Math.random() < 0.8) {
      await att(300);
      return;
    }
    // Forza 4, dama e scacchi: muove il telefono di chi è di turno; dalla TV se non ce l'ha
    if (['forza4', 'dama', 'scacchi'].includes(g)) {
      if (st.s === 'fine')
        return Math.random() < 0.6
          ? 'fine'
          : void (await click(...(R([...has('tvlV'), ...has('tvlX')]) || ['next', '']).slice(0, 2)));
      if (st.s === 'esito') return void (await click('tvlA', ''));
      if (st.s === 'gioco') {
        // le partite a caso possono durare centinaia di mosse: ogni tanto qualcuno si arrende
        if (Math.random() < 0.006 && (await p.evaluate(() => S.R.storia.length > 60)))
          return void (await p.evaluate(() => ACT.tvlR('1')));
        const x =
          R(has('tvlP')) || R(has('tvlT')) || (Math.random() < 0.03 && R([...has('tvlD'), ...has('tvlR'), ...has('altroA')]));
        return x ? void (await click(x[0], x[1])) : (await att(120), 'attesa');
      }
    }
    if (g === 'tris' && st.s === 'fine' && Math.random() < 0.7) return 'fine';
    if (g === 'tris' && st.s === 'gioco' && has('trisT').length) {
      await click('trisT', R(has('trisT'))[1]);
      return;
    }
    // La più ovvia: di solito decide chi presenta dal suo telefono; ogni tanto finisce il tempo, che da solo non decide niente
    if (g === 'ovvia' && ['sfida', 'gioca', 'furto', 'finG'].includes(st.s) && Math.random() < 0.93) {
      const x = R([...has('ovvS'), ...has('ovvF'), ...has('ovvP')]);
      if (x && Math.random() < 0.6) await click(x[0], x[1]);
      else await att(200);
      return;
    }
    if (g === 'bomba' && st.s === 1 && has('bombaP').length && Math.random() < 0.7) {
      await click('bombaP', has('bombaP')[0][1]);
      return;
    }
    if (
      g === 'tombola' &&
      st.s === 'vinto' &&
      has('sel').length &&
      !has('sel').some(x => x[3] === 'true') &&
      Math.random() < 0.7
    ) {
      const x = R(has('sel'));
      await click(x[0], x[1]);
      return;
    }
    // giochi a parole continue: qualche risposta, poi tempo
    for (const k of ['hit', 'stress', 'passo', 'nuova'])
      if (has(k).length && Math.random() < 0.8) {
        const x = R(has(k));
        await click(x[0], x[1]);
        return;
      }
    if (st.end) {
      await p.clock.fastForward(Math.min(st.end + 50, 200000));
      await p.clock.runFor(200);
      return;
    }
    const sel = [...has('sel')];
    if (sel.length && sel.filter(x => x[3] === 'true').length < 3 && Math.random() < 0.6) {
      const x = R(sel);
      await click(x[0], x[1]);
      return;
    }
    for (const k of ['bomba', 'uno', 'sfide', 'rogo', 'cac', 'nPick', 'stPick', 'lupUn'])
      if (
        has(k).length &&
        !(k === 'nPick' && has(k).some(x => x[3] === 'true')) &&
        (!['stPick', 'nPick'].includes(k) || Math.random() < 0.6)
      ) {
        const x = R(has(k));
        await click(x[0], x[1]);
        return;
      }
    if (g === 'tris' && st.s === 'fine') return 'fine'; // il pulsante grande è la rivincita
    const pri = A.filter(x => x[2]);
    if (pri.length) {
      const x = R(pri);
      if (x[0] === 'next') return 'fine';
      await click(x[0], x[1]);
      return;
    }
    const o = A.filter(
      x =>
        ![
          'swap',
          'cambia',
          'altroA',
          'ocaC',
          'tabuC',
          'rafX',
          'rafAltra',
          'rafU',
          'rovU',
          'mimX',
          'mimZ',
          'probN',
          'probR',
          'hint',
          'liv',
          'meta',
          'sec',
          'pausa',
          'lupM',
          'lupN',
          'lupi',
          'lupR',
          'lupC',
          'lupA',
          'lupChi',
          'lupF',
          'lupVo',
          'lupI',
          'lupNarr',
          'contaX',
          'chiudi',
          'gara',
          'diff',
          'caso',
          'quanti',
          'volume',
          'sound',
          'provaS',
          'sfidaM',
          'chiF',
          'chiQ',
          'chiAl',
          'chiX',
          'chiNoi',
          'navF',
          'tomT',
          'tomP',
          'tomV',
          'tomQ',
          'sapL',
          'sapP',
          'sapX',
          'bombaM',
          'ovvPc',
          'ovvPr',
          'ovvC',
          'ovvU',
          'ovvFc',
          'bombaC',
          'disS',
          'carS',
          'memN',
          'memG',
          'impM',
          'solR',
          'linX',
          'linV',
          'carR',
          'memR',
          'disX',
          'disN',
          'disC',
          'triX',
          'trisB',
          'trisM',
          'trisR',
        ].includes(x[0]),
    );
    if (o.length) {
      const x = R(o);
      if (x[0] === 'next') return 'fine';
      await click(x[0], x[1]);
      return;
    }
    return 'bloccato';
  };
  // OPZ='S.ril=true;S.imp.inf=1' accende le scelte che di partenza sono spente
  if (process.env.OPZ) await p.evaluate(x => (0, eval)(x), process.env.OPZ);
  const giochi = await p.evaluate(
    ([L, n]) => (L.length ? L : TILES.filter(k => G[k])).filter(g => n || (!G[g].parola && g !== 'lupus')), // senza neanche un telefono le parole e le carte segrete non si vedono
    [GIOCHI, NT],
  );
  for (const g of giochi) {
    const t0 = Date.now();
    await p.evaluate(() => {
      sure = 'zero';
      ACT.zero();
      sure = '';
    });
    for (let r = 0; r < GIRI; r++) {
      if (process.env.COMANDI) await avviaDalTelefono(g);
      else
        await p.evaluate(g => {
          start(g);
          render({ a: 'play' });
        }, g);
      let n = 0,
        fermo = 0,
        votoPrima,
        vuoti = 0,
        seq = [];
      for (;;) {
        await foto();
        if (process.env.GUIDA && require('./guida').finito(g)) break;
        if (process.env.STACCA) await stacca();
        if (process.env.SCOMPIGLIO && (await scompiglio())) fermo = 0;
        await inv(g);
        const x = await passo(g);
        const s = await p.evaluate(() => (S.view === 'game' ? S.R.g + ':' + S.R.s : S.view));
        if (seq.at(-1) !== s) {
          seq.push(s);
          fermo = 0; // da una fase all'altra si va: slot e roulette passano anche dieci turni di fila da sole
        }
        if (x === 'attesa') {
          // un voto nuovo (la parità si rivota) riparte da capo; se manca solo chi è scollegato, dopo un po’ qualcuno chiude il voto
          const [voto, soloVia] = await p.evaluate(() => {
            const b = S.view === 'game' && S.R.b,
              L = b ? chiVota(b).filter(i => !(i in b.v)) : [];
            return [b?.k, L.length > 0 && L.every(i => Tel.perso(P(i)))];
          });
          if (voto !== votoPrima) fermo = 0;
          votoPrima = voto;
          // il narratore si è scollegato di notte e nessuno riaccende il telefono: si continua dal computer
          if (g === 'lupus' && fermo > 30 && (await p.evaluate(() => S.R.s === 'notte' && !lupTel() && !lupPc() && !narrTel()))) {
            await click('lupPc');
            fermo = 0;
            continue;
          }
          if (soloVia && fermo > 30 && (await p.locator('#app [data-a=chiudiV]').count())) {
            await click('chiudiV');
            fermo = 0;
            continue;
          }
          if (
            ++fermo >
            ({
              nomi: 240,
              oca: 240,
              frecce: 200,
              lettere: 200,
              binari: 200,
              forza4: 300,
              dama: 600,
              scacchi: 900,
              lupus: 200,
              schedina: 200,
            }[g] || 60) *
              (DUE || process.env.INSIEME ? 5 : 1)
          ) {
            for (const [i, f] of tel.entries()) {
              // uno per riquadro, se sul telefono sono in più d’uno
              const T = await Promise.all(f.frames().map(x => x.innerText('#m', { timeout: 500 }).catch(() => '')));
              console.log(`   telefono ${i}: ${T.join(' ').replace(/\s+/g, ' ').slice(0, 160)}`);
              if (/narratore|Notte|Vota|voti|Ballott|ballott/.test(T.join(' ')))
                await f.screenshot({ path: `${OUT}/fermo${i}.png` });
            }
            note(
              g,
              'telefoni fermi: ' +
                (await p.evaluate(() =>
                  JSON.stringify([
                    S.R.s,
                    S.R.b &&
                      chiVota(S.R.b)
                        .filter(i => !(i in S.R.b.v))
                        .map(name),
                    [side, inPausa(), !!shotOn, S.R.att, hold.on].join(),
                    S.R.L && S.R.L.vivi.filter(i => !(i in S.R.L.sc)).map(name),
                  ]),
                )),
            );
            break;
          }
          continue;
        }
        // il pulsante ce l'ha solo chi è di turno, sul suo telefono, e lì il dito finto non si decide: si preme al posto suo
        if (x === 'bloccato' && vuoti > 8)
          await p.evaluate(() => {
            const T = Object.keys(S.phones).flatMap(t =>
                P(S.phones[t].pid) && !Tel.perso(P(S.phones[t].pid)) ? tastiDi(Tel.schermo(t)) : [],
              ),
              L = T.filter(b => !['hint', 'swap'].includes(b[0])),
              b = L[rnd(L.length)];
            if (!b) return;
            ACT[b[0]](b[1]);
            render({});
          });
        if (x === 'bloccato' && ++vuoti < (NT ? 60 : 4)) {
          await att(400); // un telefono ha appena cambiato la partita: la TV si ridisegna un attimo dopo, oppure il pulsante ce l'ha solo chi è di turno
          continue;
        }
        fermo = 0;
        if (x !== 'bloccato') vuoti = 0;
        else {
          await p.screenshot({ path: `${OUT}/bloccato_${g}.png` });
          note(g, 'bloccato in ' + s + ' ' + (await p.evaluate(() => JSON.stringify({ ...S.R, fila: 0 }))).slice(0, 1500));
          break;
        }
        if (x === 'fine') {
          await foto();
          await inv(g);
          break;
        }
        if (
          ++n >
          (g === 'completa' && !NT
            ? 40
            : g === 'uno'
              ? 6000
              : ['lupus', 'impostore', 'ruotone', 'roulette', 'sicbo'].includes(g) ||
                  GIOCO_CARTE.includes(g) ||
                  ['dama', 'scacchi'].includes(g)
                ? 1500
                : 400)
        ) {
          if (g !== 'completa' || NT)
            note(
              g,
              'non finisce: ' +
                seq.slice(-12) +
                ' ' +
                (await p.evaluate(() => JSON.stringify({ ...S.R, fila: 0 }))).slice(0, 1500),
            ); // con i bigliettini si legge finché si vuole
          break;
        }
        if (s === 'score' || s === 'home') {
          break;
        }
      }
      if (r === 0 || process.env.V) console.log(g, n, seq.map(x => x.split(':')[1]).join('>'));
    }
    console.log(
      g,
      'ok',
      Math.round((Date.now() - t0) / 1000) + 's',
      'punti',
      await p.evaluate(() => S.people.reduce((a, x) => a + x.pts, 0)),
    );
    if (process.env.MEMORIA) {
      const m = [];
      for (const x of [p, tel[0]].filter(Boolean)) {
        const c = await x.context().newCDPSession(x);
        await c.send('HeapProfiler.collectGarbage');
        const d = await c.send('Memory.getDOMCounters');
        m.push(`${((await c.send('Runtime.getHeapUsage')).usedSize / 1048576).toFixed(1)} MB, ${d.nodes} nodi, ${d.jsEventListeners} ascolti`); // prettier-ignore
        await c.detach();
      }
      console.log(
        `   memoria: ${m.join(' | ')} | serata ${await p.evaluate(() => (JSON.stringify(S).length / 1024).toFixed(0))} KB`,
      );
    }
  }
  if (soloPc.size) note('COMANDI', 'solo dal computer: ' + [...soloPc].join(', '));
  if (process.env.SPAZI) console.log('spazi confrontati:', spaziVisti);
  if (process.env.SEGRETI)
    console.log(
      'segreti provati:',
      Object.entries(await p.evaluate(() => window.__segretiVisti))
        .map(x => `${x[0]} ${x[1]}`)
        .join(', '),
    );
  if (DUE) {
    const spenti = new Set();
    for (const f of tel) Object.keys(await f.evaluate(() => window.__spenti)).forEach(x => spenti.add(x));
    console.log('linguetta spenta:\n  ' + [...spenti].sort().join('\n  '));
  }
  console.log('ERRORI', err.length);
  await b.close();
})().catch(e => {
  console.log('CRASH', e);
  process.exit(1);
});
