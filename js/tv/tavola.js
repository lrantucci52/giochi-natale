/* QUELLO CHE DI SOLITO SI VEDE SULLA TV. Nella serata senza TV ogni telefono riceve, oltre alla sua schermata, le cose di tutti: la frase,
   chi ha votato che cosa, la classifica. Si leggono da sole dalla pagina della TV, che nel riquadro invisibile c'è sempre (Tavola.leggi):
   sulla TV i segreti non ci vanno mai, quindi quello che c'è lì lo possono sapere tutti. Un gioco che ha bisogno di altro (un tabellone,
   un disegno) dice le sue righe con tavola(R); se risponde null si torna a leggere la pagina. Le righe, dall'alto in basso:
     ['su', testo]              piccolo, in cima alla pagina
     ['t', testo]               la frase o la parola di cui si parla, grande
     ['p', testo] ['m', testo]  una riga; una riga meno importante
     ['h', testo]               il titolo di un gruppo
     ['chi', titolo, facce]     un gruppo di persone: volti([...])
     ['ruoli', [[compito, faccia], …]]  chi fa che cosa
     ['lati', [[testo, facce], …]]  due o più gruppi uno accanto all'altro, con il numero
     ['voti', [[testo, quanti, facce, 1 se è quella giusta], …]]  le barre dei voti
     ['punti', [[nome, punti, colore, 1 se tocca a loro, nota], …]]  i punti delle squadre
     ['cl', righe, titolo]      una classifica: Tavola.graduatoria(R) o Tavola.serata()
     ['vince', titolo, nomi, facce]  chi ha vinto
     ['timbro', testo, 1 bene 0 male]
     ['righe', [[faccia, testo, 1 se in evidenza o 2 se tocca a lui, nota], …]]  di ognuno che cosa ha detto o fatto
     ['passi', ['si' | 'no' | 'ora' | '', …]]  a che punto si è, un pallino per volta
     ['tab', [[numero, testo, punti, 'su' | 'persa' | 'ora' | ''], …]]  un tabellone da scoprire
     ['meme', foto, battuta]    la foto con le scritte
     ['mari', lato, [[nome, colore, 1 se è il bersaglio, caselle, navi, ultima], …]]  le griglie della battaglia navale
     ['tela', turno]            il disegno di Disegna e indovina, dal vivo (js/tv/viva.js)
     ['corsa', [[nome, colore, numero, facce], …]]  la corsa dei cavalli, dal vivo
     ['pista', caselle (una lettera l'una: js/comune/oca-caselle.js), [[posto, faccia o 0, colore, 1 se tocca a lui], …]]  il percorso dell'oca
     ['binari', i due binari di Binario morto, quello investito o null]
     ['bersaglio', [[x, y], …]] le freccette piantate in questo turno
     ['quadrante', dov'è la lancetta, sinistra, destra, turno, { t, w, ins, vale } il bersaglio, solo quando è scoperto]  Sintonia
     ['rulli', [simbolo o -1 se gira, …]]   la slot
     ['gare', [[casa, colore, fuori, colore, punteggio, facce di chi ci ha puntato], …]]  le partite della schedina
     ['ruota', [[testo, quanta], …], a che angolo è ferma, che cosa è uscito]  e ['dadi', [numeri], quale lancio]: fuori dai giochi
     ['facce', [[nome, disegno, tipo, 1 se escluso], …]]  la scacchiera di Indovina chi
     ['voci', [testo, …]]       un elenco
     ['esiti', [[testo, sotto, 1 giusta 0 sbagliata], …]]
     ['puntini']                sta per succedere qualcosa
     ['carta', [righe]]         un cartoncino con altre righe dentro
   Il grassetto sta tra \u0002 e \u0003. Le disegna js/telefono/tavola.js. */
const Tavola = {
  riga: (pos, i, n) => [pos, name(i), i, P(i)?.av, n],
  graduatoria: (R, quanti = 30) =>
    ordinati(R)
      .slice(0, quanti)
      .map(i => Tavola.riga(posto(R, i), i, R.pt[i])),
  serata() {
    const L = presenti().sort((a, b) => b.pts - a.pts);
    return L.some(p => p.pts) ? L.map(p => Tavola.riga(1 + L.filter(x => x.pts > p.pts).length, p.id, p.pts)) : [];
  },
  // una scritta della TV, senza i suoi segni
  puro(h) {
    const e = document.createElement('p');
    e.innerHTML = h;
    return e.textContent.trim();
  },
  faccia: i => [name(i), i, P(i)?.av],
  // a un tavolo di carte: i posti degli altri, in ordine di turno a partire da chi viene dopo; chi guarda li vede tutti
  altri: (R, io) => R.po.map((_, k) => (Math.max(io, -1) + 1 + k) % R.po.length).filter(i => i !== io),
  // ai tavoli di carte e dadi: la pagina, senza quello che il telefono dice già da sé, e poi gli altri. f(posto) → [testo, nota]
  tavolo: (R, id, f) => {
    const io = seduto(R, id),
      L = Tavola.altri(R, io);
    return [
      ...Tavola.leggi().filter(
        ([k, t]) =>
          !['p', 'm'].includes(k) ||
          !/^(Tocca a|Colore|Sceglie il colore) |dadi in gioco$/.test(String(t).replace(/[\u0002\u0003]/g, '')),
      ),
      ...(L.length
        ? [['righe', L.map(i => [Tavola.faccia(R.po[i]), f(i)[0], R.p === 'tira' && R.t === i ? 2 : 0, f(i)[1] || ''])]]
        : []),
    ];
  },
  // i lati che si sfidano (squadre o persone), con un numero o un segno, e chi è di turno
  lati: (R, f, su) => ['punti', R.sq.map(i => [name(i), String(f(i)), col(i), su === i ? 1 : 0, ''])],
  /* LA PAGINA, LETTA. Ogni pezzo di js/tv/pezzi.js diventa una riga; i pulsanti li ha già chi comanda, il tempo c'è già in alto */
  VIA: '#clock,button,form,input,svg,canvas,script,img,.tempo,.clock,.assenti,.fascia,.aspettatel,.qrpoco,.daltel,.avviso,.vota,.barre,.gradu,.podio,.es,#role',
  // le frasi che servono solo a chi è davanti alla TV, o a chi la tocca
  INUTILI:
    /telefon|\bTV\b|schermo|inquadra|^(tocca|toccate|segna|scegli chi)\b(?! a )|tocca il suo nome|^manca(no)? solo|^boom!$|^fonte:/i,
  testo(e) {
    const giro = n => {
      if (n.nodeType === 3) return n.nodeValue;
      if (n.nodeType !== 1 || n.matches('svg,button,.av,script,[hidden]')) return ' ';
      if (!n.textContent.trim()) return n.getAttribute('aria-label') ? ` ${n.getAttribute('aria-label')} ` : ' '; // i cuori delle vite, le stelle
      const t = [...n.childNodes].map(giro).join('');
      return n.matches('b,strong') && t.trim() ? `\u0002${t}\u0003` : n.matches('p,div,br,small,h2,h3,li') ? ` ${t} ` : t;
    };
    return [...e.childNodes]
      .map(giro)
      .join('')
      .replace(/\s+/g, ' ')
      .replace(/ ([,.;:!?])/g, '$1')
      .replace(/([\p{L}\p{N}])\u0002/gu, '$1 \u0002')
      .replace(/\u0003([\p{L}\p{N}])/gu, '\u0003 $1')
      .trim();
  },
  // tante righe con una persona per una: chi è e che cosa c'è scritto accanto. Una può essere senza (la risposta giusta tra le altre)
  elenco(e) {
    const L = [...e.children].filter(x => !x.matches(Tavola.VIA)),
      F = L.map(Tavola.visi);
    if (L.length < 2 || F.some(x => x.length > 1) || F.filter(x => x.length).length < Math.max(2, L.length - 1)) return null;
    if (L.some(x => x.matches('.mid,.big,.card,.chip,.vincitori'))) return null;
    return L.map((x, k) => {
      const f = F[k][0],
        P = [];
      // le scritte della riga, una alla volta: il nome c'è già, e il numero d'ordine non serve
      const giro = e =>
        e.childNodes.forEach(n => {
          if (
            n.nodeType === 1 &&
            !n.matches('svg,button,.av') &&
            [...n.children].some(y => !y.matches('b,i,small,br')) &&
            !n.matches('b')
          )
            return giro(n);
          const t =
            n.nodeType === 3
              ? n.nodeValue.replace(/\s+/g, ' ').trim()
              : n.nodeType === 1 && !n.matches('svg,button,.av')
                ? Tavola.testo(n)
                : '';
          if (t && !(f && t.replace(/[\u0002\u0003]/g, '').trim() === f[0]) && !(t === String(k + 1) && !P.length))
            P.push(t.replace(/[\u0002\u0003]/g, ''));
        });
      giro(x);
      const parole = f ? P.map(t => t.split(f[0]).join(' ').replace(/\s+/g, ' ').trim()).filter(t => /[\p{L}\p{N}]/u.test(t)) : P;
      return [f || 0, parole.join(', '), f ? 0 : 1];
    });
  },
  // il cartellino di una squadra con i suoi punti
  squadra(e) {
    const n = e.querySelector('b'),
      t = Tavola.testo(e)
        .replace(/\u0002.*\u0003/, '')
        .trim(),
      sq = n && S.teams.find(x => x.name === t);
    if (!sq && !(n && t && t.length < 40 && /^−?\d+$/.test(n.textContent.trim()) && !Tavola.visi(e).length)) return null;
    return [
      t,
      n.textContent.trim(),
      sq?.col || e.style.getPropertyValue('--h') || 'var(--tx)',
      e.matches('.attivo,.su') ? 1 : 0,
      '',
    ];
  },
  visi: e => [...e.querySelectorAll('.av[data-i]')].map(a => Tavola.faccia(a.dataset.i)),
  leggi() {
    if (Tavola.di === app.fatto) return Tavola.letta;
    Tavola.di = app.fatto;
    Tavola.letta = [];
    const q = document.createElement('template');
    q.innerHTML = app.fatto || '';
    const s = q.content.querySelector('.stage');
    if (s) {
      const P = Tavola.punteggi(s);
      Tavola.pezzo(s, Tavola.letta);
      Tavola.letta.push(...P);
    }
    return Tavola.letta;
  },
  // i punti dei lati a un tavolo di carte: riquadri, non righe di testo. Li toglie dalla pagina e li restituisce. In tanti restano un elenco
  punteggi(s) {
    const e = s.querySelector('.tavvinte'),
      R = e ? [...e.querySelectorAll('p')] : [];
    if (R.length < 2 || R.length > 4 || !R.every(p => p.querySelector('span') && p.querySelector('b'))) return [];
    e.remove();
    const L = R.map(p => {
        const n = p.querySelector('span'),
          nota = [...n.querySelectorAll('small'), ...p.querySelectorAll('em')].map(x => (x.remove(), Tavola.testo(x))).join(', ');
        return [Tavola.testo(n), Tavola.testo(p.querySelector('b')), '', 0, nota];
      }),
      t = e.querySelector('small');
    return [['punti', L], ...(t ? [['m', Tavola.testo(t)]] : [])];
  },
  pezzo(casa, L) {
    const T = Tavola,
      di = (k, t) => {
        const x = t.replace(/[\u0002\u0003]/g, '');
        if (!x || T.INUTILI.test(x)) return;
        // «2 di 4», «Domanda 3 di 10»: a che punto si è, sta in cima
        if (k !== 't' && x.length < 32 && /^([\p{L}]+ )?\d+ di \d+$/u.test(x)) L.unshift(['su', x]);
        else if (!/[\p{L}\p{N}]/u.test(x))
          L.push(['t', x]); // solo emoji
        else if (k !== 'r') L.push([k, t]);
        else if (L.at(-1)?.[0] === 'voci') L.at(-1)[1].push(t);
        else L.push(['voci', [t]]);
      };
    for (const e of casa.childNodes) {
      if (e.nodeType === 3) {
        di('r', e.nodeValue.replace(/\s+/g, ' ').trim());
        continue;
      }
      if (e.nodeType !== 1 || e.matches(T.VIA) || e.hidden) continue;
      const c = e.classList,
        t = () => T.testo(e);
      if (c.contains('attesa3')) L.push(['puntini']);
      else if (c.contains('vincitori')) {
        const [a, b] = e.querySelectorAll('.mid,.big');
        L.push(['vince', T.testo(a), T.testo(b), T.visi(e)]);
      } else if (c.contains('cast'))
        L.push([
          'ruoli',
          [...e.children].map(x => [T.testo(x.querySelector('.mid')), T.visi(x)[0] || [T.testo(x.querySelector('.big'))]]),
        ]);
      else if (c.contains('halves')) L.push(['lati', [...e.children].map(x => [T.testo(x.querySelector('.big')), T.visi(x)])]);
      else if (c.contains('scala')) {
        const R = [...e.children].filter(x => x.matches('.si'));
        if (R.length) L.push(['voti', R.map(x => [T.testo(x.querySelector('.g')), T.testo(x.querySelector('.v')), T.visi(x)])]);
      } else if (c.contains('timbrata')) L.push(['timbro', t(), c.contains('no') ? 0 : 1]);
      else if (c.contains('mimsq')) {
        const r = ['punti', []],
          u = L.find(x => x[0] === 'punti') || (L.push(r), r);
        u[1].push([
          T.testo(e.querySelector('h3')),
          T.testo(e.querySelector('.mimn')),
          e.style.getPropertyValue('--h'),
          c.contains('su') ? 1 : 0,
          T.testo(e.querySelector('small') || e),
        ]);
      } else if (c.contains('card')) {
        const D = [];
        T.pezzo(e, D);
        if (D.length) L.push(['carta', D]);
      } else if (c.contains('ritti'))
        // chi sta in piedi sul palco: le facce, che cosa c'è scritto sotto, chi è di turno
        L.push([
          'righe',
          [...e.querySelectorAll('.uno')].map(x => [
            T.faccia(x.dataset.chi),
            [...x.querySelectorAll('.nastro > :not(b)')].map(T.testo).join(' '),
            x.matches('.ora') ? 2 : 0,
            '',
          ]),
        ]);
      else if (c.contains('mano')) L.push(['chi', '', T.visi(e)]);
      else if (c.contains('big')) di('t', t());
      else if (c.contains('mid') || c.contains('rule') || e.matches('p,li'))
        di(c.contains('mu') || c.contains('rule') ? 'm' : 'p', t());
      else if (e.matches('h2,h3')) di('h', t());
      else if (e.matches('.chip') && T.squadra(e)) {
        const r = ['punti', []];
        (L.find(x => x[0] === 'punti') || (L.push(r), r))[1].push(T.squadra(e));
      } else if (e.matches('span.chip,.row > span,span.pop')) {
        const F = T.visi(e),
          x = t(),
          u = L.at(-1);
        // tante persone di fila sono un gruppo solo
        if (F.length === 1 && x === F[0][0])
          u?.[0] === 'chi' && u.fila ? u[2].push(F[0]) : L.push(Object.assign(['chi', '', F], { fila: 1 }));
        else di('p', x);
      } else if (T.elenco(e)) L.push(['righe', T.elenco(e)]);
      else if (e.children.length) T.pezzo(e, L);
      else di('r', t());
    }
  },
  // il voto in corso: chi manca, e le barre dove si dice un'opinione. Le risposte no: si scoprono alla fine
  voto(R) {
    const b = R.b;
    if (!b) return [];
    const w = chiVota(b),
      M = w.filter(i => !(i in b.v)),
      n = w.length - M.length,
      L = [];
    if (b.barre === 1 && n) {
      const c = conta(b);
      L.push(['voti', b.o.map(([v, t]) => [t, String(c[v] || 0), []])]);
    }
    if (n && M.length)
      L.push([
        'm',
        M.length < 4 ? `${M.length > 1 ? 'Mancano' : 'Manca'} solo ${names(M)}` : `${n} di ${w.length} hanno risposto`,
      ]);
    return L;
  },
  // le cose comuni a tutti i giochi con i punti dentro la partita (js/tv/gara.js)
  gara: R =>
    R.pt && ordinati(R).length && !Podio.sale() && app.querySelector('.gradu,.podio') ? [['cl', Tavola.graduatoria(R)]] : [],
  // quello che un telefono legge già nella sua schermata non si ripete
  nuove(L, s) {
    const piatto = t =>
        ` ${t
          .toLowerCase()
          .replace(/[^\p{L}\p{N}]+/gu, ' ')
          .trim()} `,
      // quello che si legge già sulla pagina: non chi è, non i comandi
      tutto = JSON.stringify({ ...s, me: 0, cm: 0, inv: 0, tb: 0 }).replace(/\\n/g, ' '),
      gia = piatto(tutto),
      // le emoji non hanno lettere: si confrontano così come sono
      detto = t => (piatto(t).trim() ? gia.includes(piatto(t)) : tutto.includes(t)),
      sta = s.v === 'attesa',
      tieni = r => {
        const [k, x] = r;
        if ('t p m h su'.split(' ').includes(k)) return !detto(x);
        if (k === 'carta') return x.some(tieni);
        if (k === 'voci' && x.length < 2) return !detto(x[0]);
        if (k === 'facce') return !['facce', 'personaggio'].includes(s.v);
        if (k === 'mari') return s.v !== 'mira';
        if (k === 'tab') return s.v !== 'ovvia';
        if (k === 'tela') return s.v !== 'tela';
        if (k === 'binari') return !s.tr;
        if (k === 'quadrante') return s.v !== 'sintonia';
        if (k === 'corsa' || k === 'pista' || k === 'bersaglio') return sta;
        if (sta) return true;
        // chi sta facendo qualcosa vede solo quello che gli serve
        return !(k === 'voci' || (k === 'chi' && !x) || (k === 'ruoli' && x.length < 2));
      };
    // di un testo lungo resta solo la frase che non si è già letta
    const corta = r => {
      if (!'pm'.includes(r[0]) || r[1].length < 60) return r;
      const F = r[1].match(/[^.!?]+[.!?»)]*\s*/g) || [];
      return [
        r[0],
        F.filter(x => !detto(x))
          .join('')
          .trim() || r[1],
      ];
    };
    return L.filter(tieni)
      .map(corta)
      .filter(r => r[0] === 'carta' || typeof r[1] !== 'string' || !Tavola.INUTILI.test(r[1].replace(/[\u0002\u0003]/g, '')));
  },
  // aggiunge a una schermata s quello che la TV mostrerebbe in quel momento
  veste(s, id) {
    const R = S.view === 'game' && S.R;
    if (!R) {
      s.inv = S.people.filter(p => p.tel).length; // da qui si fanno entrare gli altri: quanti sono già dentro
      const v = S.view,
        L = !Podio.sale() && ['home', 'fine', 'score', 'libero'].includes(v) ? Tavola.serata() : [],
        righe = Podio.sale() ? [] : ['fine', 'ruota', 'dadi', 'parole', 'premi', 'santa'].includes(v) ? TavolaPagine[v](id) : [];
      // il saluto, la faccia grande e l'invito lasciano il posto a quello che succede
      if (s.v === 'attesa' && righe.length) {
        s.inv = undefined;
        s.pag = 1;
        if (/^Ciao /.test(s.t)) s.t = s.s = '';
      } else if (v === 'home' && s.v === 'attesa' && id !== Comando.admin() && P(Comando.admin()))
        s.s = `Il gioco lo sceglie ${name(Comando.admin())}.`;
      const N = [...Tavola.nuove(righe, s), ...(L.length ? [['cl', L, 'Classifica']] : [])];
      if (N.length) s.tb = N;
      return;
    }
    if (shotOn) {
      if (!shotOn.mis) {
        if (s.v === 'attesa') s.t = s.s = '';
        s.tb = Tavola.nuove([['p', shotOn.t], ['chi', '', volti(shotOn.ids)], ...(shotOn.pen ? [['t', shotOn.pen]] : [])], s);
      }
      return;
    }
    if (R.s === 'set' && !G[R.g].tavolaPrima) {
      // si stanno decidendo le regole: lo fa chi comanda, dal suo telefono
      if (s.v === 'attesa' && /^Guarda la TV/.test(s.s)) s.s = 'Tra poco si comincia.';
      return;
    }
    if (R.sqv && s.v === 'attesa') s.tb = TavolaPagine.squadre();
    if (R.s === 'prima' || R.sqv || inPausa() || mancaTel(R)) return;
    // ai tavoli di chi è il turno sta già scritto in grande, in cima
    const turno = r => R.po && r[0] === 'p' && /^Tocca a /.test(r[1]) && /^Tocca a |^Cala|^Scarta/.test(s.t || ''),
      L = [...(prova(() => G[R.g].tavola?.(R, id)) || Tavola.leggi()), ...Tavola.voto(R), ...Tavola.gara(R)].filter(
        r => !turno(r),
      ),
      N = Tavola.nuove(L, s);
    if (!N.length) return;
    s.tb = N;
    if (s.v !== 'attesa') return;
    // chi gioca e che cosa fa: una volta basta
    const chi = N.find(r => r[0] === 'ruoli');
    if (chi && s.chi) {
      if (chi[1].length > 1) Object.assign(s, { chi: undefined, s: /^Tocca a /.test(s.s) ? '' : s.s });
      else s.tb = N.filter(r => r !== chi);
    }
    if (/^Vince /.test(s.t) && N.some(r => r[0] === 'vince')) s.t = '';
    if (s.t === G[R.g].n) s.t = ''; // il nome del gioco lascia il posto a quello che succede
  },
};
