// Taboo, L’oca ubriaca, Quanto mi conosci scritto, chi salta un gioco, Intesa senza tempo, tempi: le regole, una per una: node aggiunte.js
const L = require('./lib');
const { note, att, NOMI } = L;
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n);
  } else note('FALLITO', n + ' ' + x);
};
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { calm: 1, clock: false, vp: { width: 1366, height: 768 } });
  const J = (f, a) => p.evaluate(f, a),
    cod = await J(() => S.net.codice);
  const fino = async (f, a, ms = 9000) => {
    for (let i = 0; i < ms / 100; i++) {
      if (await J(f, a)) return true;
      await att(100);
    }
    return false;
  };
  const F = [];
  for (const n of NOMI.slice(0, 6)) {
    const f = await L.phone(b, cod, n, { bot: false });
    await f.waitForSelector('#nome');
    await f.fill('#nome', n);
    await f.click('form .btn');
    await f.waitForSelector('.edav .pri');
    await f.click('.edav .pri');
    F.push(f);
    await fino(n => S.people.some(x => x.name === n), n);
  }
  const id = await J(() => S.people.map(x => x.id)),
    testo = f => f.locator('#m').innerText(),
    vede = (f, t) =>
      f
        .waitForFunction(t => document.querySelector('#m').innerText.includes(t), t, { timeout: 6000 })
        .then(() => true)
        .catch(() => false);

  /* TABOO: 0 1 2 contro 3 4 5 */
  await J(id => {
    makeTeams(2);
    id.forEach((i, k) => (P(i).team = k < 3 ? 't0' : 't1'));
    start('tabu');
    Object.assign(S.R, { team: 't0', ps: [id[0]] });
    ACT.tabuVia();
    S.R.s = 2;
    clock(60);
    render();
  }, id);
  const carta = () => J(() => tx(S.R).t);
  const c0 = await carta();
  T('la carta è sul telefono di chi parla', await vede(F[0], c0));
  T('e su quelli degli avversari, con il pulsante', (await vede(F[3], c0)) && /Taboo!/.test(await testo(F[3])));
  T('la sua squadra non la vede', !(await testo(F[1])).includes(c0) && !(await testo(F[2])).includes(c0));
  T('sulla TV non c’è', !(await p.locator('#app').innerText()).includes(c0));
  await F[0].click('.btn.ok');
  T('indovinata: un punto e carta nuova', await fino(c => tabuPunti(S.R) === 1 && tx(S.R).t !== c, c0));
  await vede(F[4], await carta());
  await F[4].click('.btn.pri');
  T('gli avversari segnano il taboo', await fino(() => tabuPunti(S.R) === 1 && tabuAltri(S.R) === 1));
  await J(() => {
    for (let k = 0; k < 9; k++) ACT.tabuE('passo');
    render();
  });
  T('i passo finiscono', await J(() => tabuConta(S.R, 'passo') === passiDi('tabu')));
  await J(() => {
    basta(S.R);
    G.tabu.end(S.R);
    ACT.tabuE('tempo');
    render();
  });
  await p.click('.tabufine button.no');
  T('a fine turno si corregge toccando', await J(() => S.R.usc.filter(x => x.e === 'no').length === 0));
  await p.click('[data-a=tabuN]');
  T('poi tocca all’altra squadra', await J(() => S.R.team === 't1' && S.R.s === 0));
  T('45, 60 o 90 secondi', await J(() => G.tabu.tempi.L.join() === '45,60,90'));
  T(
    'nessuna carta contiene la parola tra le vietate',
    await J(() => TESTI.tabu.every(x => x.v.length === 5 && !x.v.some(v => v.toLowerCase() === x.t.toLowerCase()))),
  );

  /* CHI SALTA UN GIOCO */
  await J(() => {
    apri('vero');
    render();
  });
  await p.click('[data-a=chiGioca]');
  await p.click(`[data-a=saltaG][data-v="${id[1]}"]`);
  await p.click('[data-a=chiGioca].pri');
  T('chi salta resta fuori da questo gioco', await J(i => P(i).off && P(i).solo && here().length === 5, id[1]));
  T('il suo telefono lo dice', await vede(F[1], 'Questo gioco lo salti'));
  await p.click('[data-a=avvia]');
  T('anche a partita iniziata', await J(i => here().length === 5 && !S.R.ps.includes(i), id[1]));
  await J(() => {
    ACT.go('home');
    render();
  });
  T('all’uscita rientra da solo, con punti e squadra', await J(i => !P(i).off && !P(i).solo && !!T(P(i).team), id[1]));

  /* QUANTO MI CONOSCI, SCRITTO */
  await J(id => {
    S.con = 'scrivi';
    S.quanti.conosci = 1;
    start('conosci');
    S.R.ps = [id[0]];
    conNuova(S.R);
    ACT.voti();
    render();
  }, id);
  T('chi è estratto non scrive', !(await J(i => S.R.b.who.includes(i), id[0])));
  for (const [k, t] of ['La pizza', 'pizza', 'Il mare', 'Niente', 'Dorme'].entries()) {
    await F[k + 1].waitForSelector('#txt');
    await F[k + 1].fill('#txt', t);
    await F[k + 1].click('form .btn');
  }
  T('risposte uguali insieme', await fino(() => S.R.s === 3 && S.R.gr.length === 4));
  T('sulla TV senza nomi', !/Giulia|Luca/.test(await p.locator('.risp').innerText()));
  await F[0].waitForSelector('.o button');
  await F[0].locator('.o button', { hasText: /pizza/i }).click();
  await fino(() => S.R.sel.length === 1);
  await F[0].locator('.btn.pri').click();
  T(
    'premia dal telefono: un punto a tutti e due gli autori',
    await fino(i => S.R.s === 4 && P(i[1]).pts === 1 && P(i[2]).pts === 1 && P(i[3]).pts === 0, id),
  );
  await J(() => {
    S.vostre.conosci = 1;
    S.R.giro = 1;
    ACT.conosciN();
    render();
  });
  const au = await J(() => S.people.findIndex(p => p.id === S.R.autore));
  await F[au].waitForSelector('#txt');
  await F[au].fill('#txt', 'Che cosa ruberebbe in albergo?');
  await F[au].click('form .btn');
  T('domanda scritta da uno di voi: arriva sulla TV', await fino(() => app.innerText.includes('Che cosa ruberebbe in albergo?')));
  await J(() => {
    S.vostre = {};
    S.con = 'scegli';
  });

  /* INTESA SENZA TEMPO, PASSO A SCELTA */
  await J(() => {
    S.sec = 0;
    S.passi.intesa = 0;
    start('intesa');
    ACT.turno();
    basta(S.R);
    G.intesa.end(S.R);
    render();
  });
  await att(300);
  T('senza tempo non c’è l’orologio', await J(() => S.R.s === 2 && !S.R.end && !$('#clock')));
  T('si finisce quando si vuole', (await p.locator('[data-a=fineT]').count()) === 1);
  await J(() => {
    ACT.fermaI();
    render();
  });
  T('con zero passo il pulsante non c’è', (await p.locator('[data-a=passo]').count()) === 0);
  await J(() => {
    ACT.hit('1');
    ACT.fineT();
    render();
  });
  T('il turno si chiude a mano', await J(() => S.R.s === 3 && S.R.n === 1));
  await J(() => (S.sec = 60));

  /* L’OCA */
  await J(id => {
    S.teams = [];
    S.people.forEach(p => (p.team = null));
    S.oca = { p: 'uno', n: 50 };
    start('oca');
    ocaTocca(S.R, id[0]);
    render();
  }, id);
  T('una a testa, colori diversi', await J(() => S.R.ped.length === 6 && new Set(S.R.ped.map(p => p.c)).size === 6));
  T(
    'caselle speciali al loro posto',
    await J(() => Object.entries(OCA_FISSO[50]).every(([k, L]) => L.every(n => TESTI.oca[S.R.tab[n - 1]].p === k))),
  );
  T(
    'mai due uguali di fila',
    await J(() => S.R.tab.every((i, k) => !k || TESTI.oca[i].p || TESTI.oca[i].k !== TESTI.oca[S.R.tab[k - 1]].k)),
  );
  await F[0].waitForSelector('.btn.grande');
  T('gli altri aspettano', await vede(F[1], 'Tocca a Marco'));
  await F[0].click('.btn.grande');
  T(
    'si tira dal telefono e l’oca arriva dove deve',
    await fino(i => S.R.s === 'casella' && S.R.d.length === 2 && ocaDi(S.R, i).pos === S.R.ris, id[0]),
  );
  // mette l’oca di turno su una casella e la fa succedere
  const casella = async (pos, ris = 7) => {
    await J(
      ([i, pos, ris]) => {
        ocaTocca(S.R, i);
        S.R.ped.forEach(p => Object.assign(p, { pos: p.id === i ? pos : 20, salta: 0, fila: 0, posto: 0 }));
        S.R.s = 'casella';
        S.R.ris = ris;
        S.R.fermi = 0;
        render();
        ACT.ocaF();
        render();
      },
      [id[0], pos, ris],
    );
    await fino(() => S.R.s === 'casella' || S.R.s === 'tira');
  };
  const pos = () => J(i => ocaDi(S.R, i).pos, id[0]);
  await casella(6);
  T('il taxi porta alla 12 e il turno passa', (await pos()) === 12 && (await J(i => S.R.t !== i && S.R.s === 'tira', id[0])));
  await casella(5, 6);
  T('sull’oca si rifanno gli stessi passi', (await pos()) === 11);
  await casella(37);
  T('dalla 37 si torna alla 30', (await pos()) === 30);
  await casella(48);
  T('il messaggio all’ex riporta all’inizio', (await pos()) === 0);
  await casella(19);
  T('l’after fa saltare un turno', await J(i => ocaDi(S.R, i).salta === 1, id[0]));
  await J(() => {
    for (let k = 0; k < 6; k++) ocaProssimo(S.R);
  });
  T('saltato una volta sola, poi gioca', await J(i => !ocaDi(S.R, i).salta, id[0]));
  await casella(44);
  const posto = async d => {
    await J(
      ([i, d]) => {
        ocaTocca(S.R, i);
        S.R.d = d;
        S.R.s = 'tiro';
        ocaTirato(S.R);
        render();
      },
      [id[0], d],
    );
    await fino(() => ['casella', 'tira', 'fine'].includes(S.R.s));
  };
  await posto([2, 3]);
  T('al posto di blocco con i dispari non si passa', (await pos()) === 44 && (await J(() => S.R.fermi === 1)));
  await J(() => {
    ACT.ocaF();
    render();
  });
  await posto([2, 1]);
  T('dopo due turni si passa comunque', (await pos()) === 47);
  await J(i => {
    ocaTocca(S.R, i);
    ocaDi(S.R, i).pos = 48;
    S.R.d = [5];
    S.R.s = 'tiro';
    ocaTirato(S.R);
  }, id[0]);
  await fino(() => S.R.s === 'casella');
  T('chi supera l’arrivo torna indietro', (await pos()) === 47);
  T('negli ultimi sei passi un dado solo', await J(() => ocaDadi(S.R) === 1));
  // scambio e «scegli un altro»
  await J(i => {
    ocaTocca(S.R, i);
    S.R.ped.forEach(p => ((p.pos = p.id === i ? 7 : 25), (p.posto = p.id === i ? 0 : 1)));
    S.R.tab[6] = TESTI.oca.findIndex(x => x.m === 'scambio');
    S.R.s = 'casella';
    render();
  }, id[0]);
  await F[0].locator('.o button', { hasText: 'Luca' }).click();
  await fino(() => S.R.s === 'tira');
  T('scambio di posto dal telefono', await J(i => ocaDi(S.R, i[0]).pos === 25 && ocaDi(S.R, i[2]).pos === 7, id));
  T('chi viene spostato non è più al posto di blocco', await J(i => !ocaDi(S.R, i).posto, id[2]));
  // qualcuno va via mentre tocca a lui, qualcuno arriva
  await J(i => {
    ocaTocca(S.R, i);
    ACT.off(i);
    fixup();
    render();
  }, id[2]);
  T('chi va via toglie l’oca e il gioco continua', await J(i => !ocaDi(S.R, i) && S.R.t !== i && S.R.s === 'tira', id[2]));
  await J(i => {
    ACT.off(i);
    fixup();
    render();
  }, id[2]);
  T('chi rientra riparte dall’ultimo posto', await J(i => ocaDi(S.R, i).pos === Math.min(...S.R.ped.map(p => p.pos)), id[2]));
  const prima = await J(i => P(i).pts, id[0]);
  await J(i => {
    ocaTocca(S.R, i);
    ocaDi(S.R, i).pos = 47;
    S.R.d = [3];
    S.R.s = 'tiro';
    ocaTirato(S.R);
  }, id[0]);
  await fino(() => S.R.s === 'fine');
  T('numero esatto: vince e prende 3 punti', (await J(i => P(i).pts, id[0])) === prima + 3);
  T(
    'in Soft niente caselle hard',
    await J(() => {
      S.sera = 's';
      start('oca');
      const r = S.R.tab.every(i => TESTI.oca[i].l !== 'h');
      S.sera = 'n';
      return r;
    }),
  );

  /* I DADI */
  T(
    'dadi: da uno a sei, tutte le facce',
    await J(() => {
      const c = {};
      for (let i = 0; i < 6000; i++) dadiTira(2).forEach(x => (c[x] = (c[x] || 0) + 1));
      return Object.keys(c).join() === '1,2,3,4,5,6' && Object.values(c).every(n => n > 1700 && n < 2300);
    }),
  );

  /* IL TEMPO SI SCEGLIE OVUNQUE CE NE SIA UNO */
  T(
    'ogni tempo scelto si legge nelle regole',
    await J(
      () =>
        Object.keys(G)
          .filter(g => G[g].tempi)
          .every(g => !conTempo(g, G[g].how.join()).includes('{')) && Object.keys(G).filter(g => G[g].tempi).length > 6,
    ),
  );
  /* L'oca: chi comincia lo decidono i dadi */
  const ordine = (come, tiri) =>
    J(
      ([come, tiri]) => {
        S.oca = { p: 'uno', n: 30, o: come };
        S.teams = [];
        start('oca');
        const R = S.R,
          chi = [],
          fatti = {};
        for (const t of tiri) {
          if (R.s !== 'tira') break;
          chi.push(R.t);
          (fatti[R.t] ||= []).push(t);
          R.d = [t - 1, 1];
          ocaTirato(R);
        }
        return { s: R.s, chi, fatti, fila: R.ped.map(p => p.id), t: R.t, n: R.ped.length };
      },
      [come, tiri],
    );
  let o = await ordine('alto', [4, 9, 7, 9, 2, 5, 3, 8]);
  T('chi comincia: tirano tutti una volta', new Set(o.chi.slice(0, 6)).size === 6);
  T('i due pari, e solo loro, ritirano', o.chi.slice(6).sort().join() === [o.chi[1], o.chi[3]].sort().join() && o.s === 'ordine');
  T(
    'dal più alto al più basso, con lo spareggio',
    o.fila.join() === [3, 1, 2, 5, 0, 4].map(i => o.chi[i]).join() && o.t === o.chi[3],
    JSON.stringify(o),
  );
  o = await ordine('basso', [4, 9, 7, 10, 2, 5]);
  T('oppure dal più basso', o.fila.join() === [4, 0, 5, 2, 1, 3].map(i => o.chi[i]).join());
  T('poi comincia davvero il primo', await J(() => (ACT.ocaI(), S.R.s === 'tira' && !S.R.ord && S.R.t === S.R.ped[0].id)));
  T(
    'tira per tutti: ordine completo in un tocco, anche con i pari',
    await J(() => {
      for (let i = 0; i < 300; i++) {
        start('oca');
        ACT.ocaU();
        if (S.R.s !== 'ordine' || S.R.ord.L.length !== S.R.ped.length || new Set(S.R.ped.map(p => p.id)).size !== S.R.ped.length)
          return false;
      }
      return true;
    }),
  );
  T(
    'uno esce mentre si tira: si va avanti senza di lui',
    await J(() => {
      start('oca');
      const via = S.R.t;
      P(via).off = true;
      G.oca.uscito(S.R);
      const ok = S.R.t !== via && !S.R.ord.L.flat().includes(via);
      ACT.ocaU();
      P(via).off = false;
      return ok && S.R.s === 'ordine' && S.R.ped.length === here().length - 1;
    }),
  );
  await J(() => {
    S.oca = { p: '', n: 50, o: '' };
    ACT.go('home');
  });
  console.log(`aggiunte: ${ok} giuste, errori ${L.err.length}`);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.stack);
  process.exit(1);
});
