// Che cosa è segreto in ogni momento di ogni gioco, e chi lo può sapere. Gira dentro la pagina della TV: lo usano segreti.js e gioca.js (SEGRETI=1).
// Non cerca parole nella pagina: cambia il segreto di nascosto (un'altra parola, un altro impostore, un altro voto) e ridisegna.
// Se la TV o il telefono di chi non deve sapere cambiano anche di una lettera, da lì si capisce qualcosa: trova anche gli indizi indiretti.
// Per un gioco nuovo: SEGRETI.nome = R => [{ che, vede, fa }]. che: che cosa è segreto; vede: gli id di chi lo può sapere;
// fa(R): cambia il segreto in R, che è una copia, oppure con testo() nei testi. Quando non è più segreto non si mette nell'elenco.
// tv: 1 se in quel momento la TV lo può mostrare, ma i telefoni no.
module.exports = () => {
  const FINTO = 'zzsegretozz',
    disfa = [];
  // cambia un campo dei testi e lo rimette a posto dopo il confronto
  const testo = (x, campo, v = FINTO) => {
    const prima = x[campo];
    x[campo] = v;
    disfa.push(() => (x[campo] = prima));
  };
  // al posto di una parola, un'altra lunga uguale: quante lettere ha si può sapere
  const lunga = w => w.replace(/[a-zà-ù]/gi, x => (x.toLowerCase() === 'q' ? 'w' : 'q'));
  // chi ha scritto che cosa: due autori si scambiano le frasi, ma ogni frase resta al suo posto
  const scambiaAutori = (R, testi, elenchi) => {
    const [a, b] = elenchi[0].slice(-2),
      gira = i => (i === a ? b : i === b ? a : i);
    [testi[a], testi[b]] = [testi[b], testi[a]];
    for (const L of elenchi) L.splice(0, L.length, ...L.map(gira));
    if (R.b?.o && !R.b.nomi) R.b.o = R.b.o.map(([v, ...t]) => [gira(v), ...t]);
    if (R.b?.mio) for (const i in R.b.mio) R.b.mio[i] = gira(R.b.mio[i]);
  };
  const lato = (R, a) => S.people.filter(p => p.id === a || p.team === a || latoDi(R, p.id) === a).map(p => p.id);

  // giochi in cui la TV fa vedere i voti mentre arrivano: lì è segreto solo chi ha votato che cosa. In Lupus si vede anche quello
  const PALESI = ['lupus', 'cavalli']; // nella corsa le puntate si vedono apposta: è una scommessa davanti a tutti
  const voti = R => {
    const b = R.b;
    if (!b || PALESI.includes(R.g) || b.type === 'rnP' || b.type === 'rnR' || b.type === 'ro') return []; // e nel Ruotone ognuno vede quale pacco o quale renna hanno preso gli altri, nella Roulette le fiches sul tavolo
    const L = Object.keys(b.v),
      r = [];
    if (b.barre) {
      const a = L.find(i => b.v[i] !== b.v[L[0]]);
      if (a && opzioni(b, a).some(o => o[0] === b.v[L[0]]) && opzioni(b, L[0]).some(o => o[0] === b.v[a]))
        r.push({
          che: 'chi ha votato che cosa',
          vede: [a, L[0]],
          fa: r => ([r.b.v[a], r.b.v[L[0]]] = [r.b.v[L[0]], r.b.v[a]]),
        });
      return r;
    }
    if (L.length)
      r.push({
        che: b.type === 'scegli' ? 'il voto già dato' : 'la risposta già scritta',
        vede: [L[0]],
        fa: r => {
          const v = r.b.v[L[0]];
          r.b.v[L[0]] =
            b.type === 'scegli'
              ? (opzioni(b, L[0]).find(o => o[0] !== v) || [v])[0]
              : b.type === 'numero'
                ? v + 7
                : b.type === 'meme'
                  ? { ...v, t: FINTO }
                  : FINTO;
        },
      });
    return r;
  };

  const prestito = (devono, no) => porta(devono, no)?.su || [];
  // giochi di carte: chi ha preso in mano il telefono di un altro ci guarda le sue carte
  const inMano = (R, k) => (R.passa?.ok && R.passa.t === k && R.t === k ? [R.passa.su] : []);
  // le mani, il mazzo, e che cosa c'è nei mucchietti coperti: quante carte e quanti denari ha preso un lato si sa solo al conto
  const scopaSegreti = R => {
    if (R.s !== 'gioco' || !['tira', 'presa', 'resto'].includes(R.p)) return [];
    const L = R.mani.flatMap((H, k) => {
      const j = (k + 1) % R.po.length;
      return H.length && R.mani[j].length
        ? [
            {
              che: 'le carte in mano',
              vede: [R.po[k], R.po[j], ...inMano(R, k), ...inMano(R, j)],
              fa: r => {
                const [a, b] = [r.mani[k][0], r.mani[j][0]];
                [r.mani[k][0], r.mani[j][0]] = [b, a];
                if (r.nuove) [r.nuove[a], r.nuove[b]] = [r.nuove[b], r.nuove[a]];
              },
            },
          ]
        : [];
    });
    if (R.mz.length > 1) L.push({ che: 'il mazzo', vede: [], fa: r => (r.mz = [...r.mz].reverse()) });
    const coperte = R.prese.map((P, l) => P.filter(c => !R.sco[l].includes(c)));
    if (coperte[0].length > 12 && coperte[1].length > 12)
      L.push({
        che: 'quante carte ha preso un lato',
        vede: [],
        fa: r => {
          const c = coperte[0].at(-1);
          r.prese[0] = r.prese[0].filter(x => x !== c);
          r.prese[1].push(c);
        },
      });
    return L;
  };
  const SEGRETI = {
    // il risultato è già estratto quando si comincia: finché non si arriva a quel minuto nessuno lo può sapere
    schedina: R =>
      R.s === 'gioca' && R.e < R.via.length - 1
        ? [
            {
              che: 'i gol che devono ancora arrivare',
              vede: [],
              fa: r => {
                r.via.slice(r.e + 1).forEach(x => (x.e = x.e === 'gol' ? 'palo' : 'gol'));
                r.m.forEach(m => (m.ris = [m.ris[1] + 2, m.ris[0]]));
              },
            },
          ]
        : [],
    // Binario morto: le carte in mano, le proposte e la carta già giocata, finché non si scoprono insieme
    binari: R => {
      if (!binAdesso(R)) return [];
      const altra = i => {
          const L = numeri(TESTI.passeggeri).filter(j => TESTI.passeggeri[j].m === TESTI.passeggeri[i].m);
          return L[(L.indexOf(i) + 1) % L.length];
        },
        r = [];
      for (const t of [0, 1]) {
        const su = binPresta(R)?.t === t && R.pas.ok ? R.pas.su : null,
          gioca = [binAttore(R, t), su].filter(Boolean),
          k = binK(R, t);
        if (R.gio[t]) r.push({ che: 'la carta già giocata', vede: [], fa: r => (r.gio[t].c = altra(r.gio[t].c)) });
        r.push({
          che: 'le carte del capitano',
          vede: S.bin.m === 'loro' ? gioca : [...R.sq[t], ...gioca],
          fa: r => (r.ma['t' + t] = r.ma['t' + t].map(altra)),
        });
        for (const i of R.sq[t].filter(i => R.ma[i]).slice(0, 1))
          r.push({ che: 'le carte di un compagno', vede: [i], fa: r => (r.ma[i] = r.ma[i].map(altra)) });
        for (const i of Object.keys(R.pro?.[k] || {}).slice(0, 1))
          r.push({
            che: 'la proposta di un compagno',
            vede: [i, ...gioca],
            fa: r => (r.pro[k][i] = { ...r.pro[k][i], n: FINTO }),
          });
      }
      return r;
    },
    // i dadi sono già estratti mentre rotolano
    sicbo: R => (R.s === 'lancia' ? [{ che: 'che dadi escono', vede: [], fa: r => (r.d = r.d.map(x => 7 - x)) }] : []),
    // dove si ferma la ruota, dove cade la pallina e se la slitta regge sono già estratti mentre si guarda l'animazione
    ruotone: R =>
      R.s === 'gira'
        ? [{ che: 'dove si ferma la ruota', vede: [], fa: r => (r.f = (r.f + 7) % 48) }]
        : R.s === 'cade'
          ? [{ che: 'dove cade la pallina', vede: [], fa: r => (r.per = r.per.map(x => 24 - x)) }]
          : R.s === 'vola'
            ? [{ che: 'se la slitta cade', vede: [], fa: r => (r.su = r.su ? 0 : 1) }]
            : R.s === 'corsa'
              ? [{ che: 'chi vince la corsa delle renne', vede: [], fa: r => (r.arr = [...r.arr].reverse()) }]
              : R.s === 'apre'
                ? [{ che: 'che cosa c’è nei pacchi', vede: [], fa: r => ((r.pac = [...r.pac].reverse()), (r.mul = {})) }]
                : [],
    // il numero è già estratto mentre la pallina gira
    roulette: R => (R.s === 'gira' ? [{ che: 'che numero esce', vede: [], fa: r => (r.f = (r.f + 11) % 37) }] : []),
    // dove si ferma il terzo rullo è già estratto mentre si sceglie se incassare
    slot: R =>
      R.s === 'terzo'
        ? [{ che: 'dove si ferma il terzo rullo', vede: [], fa: r => (r.f[2] = (r.f[2] + 7) % 20) }]
        : R.s === 'gira'
          ? [{ che: 'dove si fermano i rulli', vede: [], fa: r => (r.f = r.f.map(x => (x + 7) % 20)) }]
          : [],
    vero: R =>
      R.ver != null && [0, 1, 2, 3, 'svela'].includes(R.s)
        ? [
            {
              che: 'se la frase è vera',
              vede: R.ps,
              fa: r => (r.ver = r.tre ? (r.ver % 3) + 1 : !r.ver),
            },
          ]
        : [],
    completa: R => (R.s === 3 || R.s === 4 || R.s === 6 ? completaAutori(R) : []),
    meme: R => (['leggi', 'voto'].includes(R.s) ? lettura(R) : []),
    carte: R => [
      ...(['leggi', 'voto'].includes(R.s) ? lettura(R) : []),
      ...(['gioca', 'leggi', 'voto'].includes(R.s) && R.mani
        ? Object.keys(R.mani)
            .slice(0, 1)
            .map(i => ({
              che: 'le carte in mano',
              vede: [i],
              fa: r => (r.mani[i] = r.mani[i].map(c => (c + 1) % RISPOSTE.length)),
            }))
        : []),
      ...(R.s === 'gioca' && Object.keys(R.gio).length
        ? [
            {
              che: 'la frase già giocata',
              vede: Object.keys(R.gio).slice(0, 1),
              fa: r => (r.gio[Object.keys(r.gio)[0]] = r.gio[Object.keys(r.gio)[0]].map(() => FINTO)),
            },
          ]
        : []),
    ],
    impostore: R => {
      if (R.s === 5) return [];
      // chi è già fuori si è scoperto: lo scambio si fa tra chi è ancora in gioco
      const vivi = R.ps.filter(i => !R.fuori.includes(i)),
        a = R.imp.find(i => vivi.includes(i)),
        b = vivi.find(i => !R.imp.includes(i)),
        r = [
          ...parolaImp(R),
          {
            che: 'chi è l’impostore',
            vede: [a, b, ...ospiti(R)],
            fa: r => (r.imp = r.imp.map(i => (i === a ? b : i))),
          },
        ];
      if (!a) return parolaImp(R); // si è appena scoperto l'ultimo: resta segreta solo la parola
      // scritte tutti insieme: finché non ci sono tutte, ognuno sa solo la sua
      const k = impK(R);
      if (impCoperta(R, k))
        for (const i of vivi)
          if (R.par[i]?.[k])
            r.push({
              che: 'la parola scritta da uno',
              vede: [i, ...ospiti(R)],
              fa: r => (r.par[i][k] = lunga(r.par[i][k])),
            });
      if (R.boh)
        r.push({
          che: 'quanti sono gli impostori',
          vede: [b, ...ospiti(R)],
          fa: r => (r.imp = [...r.imp, b]),
        });
      return r;
    },
    intesa: R => (R.s < 3 ? parola(R, prestito(R.ps.slice(0, 2), [R.ps[2]]), 'intesa', ['t', 'es']) : []),
    // la lista ce l’ha solo chi presenta; nella finale le risposte del primo sono coperte finché risponde il secondo
    ovvia: R => {
      const vede = [R.pres],
        F = R.fin,
        L = [];
      if (['sfida', 'scegli', 'gioca', 'furto'].includes(R.s)) {
        const r = TESTI.ovvia[R.i].r,
          k = r.findIndex((_, i) => !R.d.tro.includes(i));
        if (k >= 0)
          L.push({ che: 'una risposta ancora coperta', vede, fa: () => (testo(r[k], 0), testo(r[k], 1, 1), testo(r[k], 2)) });
      }
      if (['finP', 'finG', 'finR'].includes(R.s)) {
        const j = F.g || R.s === 'finR' ? 0 : F.coda[0],
          r = TESTI.ovvia[F.L[j]].r;
        if (R.s !== 'finR') L.push({ che: 'le risposte della finale', vede, fa: () => r.forEach(x => testo(x, 0)) });
        if (R.s === 'finP') L.push({ che: 'le domande della finale', vede, fa: () => testo(TESTI.ovvia[F.L[1]], 't') });
      }
      return L;
    },
    tabu: R =>
      R.s < 3
        ? parola(R, [...(tabuPorta(R)?.su || []), ...S.people.filter(p => p.team !== R.team).map(p => p.id)], 'tabu', ['t'])
        : [],
    // le domande ancora da fare, con la risposta, le vede solo chi legge
    raffica: R =>
      R.s < 3 && R.cat != null
        ? R.coda.flatMap(k =>
            ['t', 'c'].map(c => ({
              che: c === 't' ? 'la domanda' : 'la risposta',
              vede: rafPorta(R)?.su || [],
              fa: () => testo(TESTI.raffica[R.L[k]], c),
            })),
          )
        : [],
    // le domande non ancora sentite le vede solo chi legge
    rovescio: R =>
      R.s < 3
        ? R.L.slice(R.top + (R.giu.includes(R.top) ? 1 : 0)).flatMap(i =>
            ['t', 'c', 'x'].map(c => ({
              che: { t: 'la domanda', c: 'la risposta giusta', x: 'la risposta sbagliata' }[c],
              vede: rovPorta(R)?.su || [],
              fa: () => testo(TESTI.rovescio[i], c),
            })),
          )
        : [],
    // la parola, finché non si trova; ognuno per sé, anche le parole provate dagli altri. I colori si vedono:
    // al loro posto un'altra parola che darebbe gli stessi colori, se c'è
    // chi lo ha in fronte lo riceve sul suo telefono, che però non lo fa mai vedere a lui (tests/fronte.js); sulla TV e sugli altri no
    fronte: R => {
      const i = R.s === 'gioco' && R.ps.find(i => !R.ok.includes(i));
      return i
        ? [{ che: 'il personaggio in fronte', vede: S.people.map(p => p.id), fa: r => (r.ch[i] = lunga(froChi(r, i).t)) }]
        : [];
    },
    lettere: R => {
      if (R.s === 'fine') return [];
      const tutte = R.ins ? R.r : Object.values(R.tab).flat(),
        T = Vocabolario.t[R.n] || '',
        cerca = va => {
          for (let i = 0; i < T.length; i += R.n) if (va(T.substr(i, R.n))) return T.substr(i, R.n);
        },
        w = tutte.includes(R.w)
          ? ''
          : cerca(x => x !== R.w && !tutte.includes(x) && tutte.every(y => Lettere.colora(y, x) === Lettere.colora(y, R.w))),
        r = w ? [{ che: 'la parola', vede: [], fa: r => (r.w = w) }] : [],
        chi = !R.ins && Object.keys(R.tab).find(i => R.tab[i].length),
        L = chi && R.tab[chi],
        v = chi && cerca(x => !L.includes(x) && Lettere.colora(x, R.w) === Lettere.colora(L[0], R.w));
      if (v) r.push({ che: 'la parola provata da un altro', vede: [chi], fa: r => (r.tab[chi][0] = v) });
      return r;
    },
    mimi: R =>
      R.s < 3
        ? parola(
            R,
            [...(mimPorta(R)?.su || []), ...S.people.filter(p => T(p.team) && p.team !== R.team).map(p => p.id)],
            'mimi',
            ['t'],
          )
        : [],
    // dov'è il bersaglio lo sa solo chi dà l'indizio; da che parte hanno detto le altre squadre, in tre o più, si vede quando si scopre
    sintonia: R => {
      if (R.s < 1 || R.s > 5) return [];
      // sulla TV per qualche secondo, con gli altri girati: lì si deve vedere, prima e dopo no, e sui telefoni mai
      if (R.tv && R.s === 2 && R.occhi === 2) return [];
      const r = [
        {
          che: 'dov’è il bersaglio',
          vede: R.s > 2 ? [R.ps[0]] : R.tv ? [] : sinPorta(R)?.su || [],
          fa: r => (r.t = (r.t + 700) % 1801),
        },
      ];
      if (R.s === 1 && !R.tv)
        r.push({
          che: 'le coppie tra cui sceglie',
          vede: sinPorta(R)?.su || [],
          fa: r => (r.due = r.due.map(i => (i + 9) % TESTI.sintonia.length)),
        });
      const [x] = Object.keys(R.lr);
      if (R.s === 5 && x && sinSquadre().length > 2)
        r.push({
          che: 'il lato scelto da una squadra',
          vede: team(x).map(p => p.id),
          fa: r => (r.lr[x] = r.lr[x] === 's' ? 'd' : 's'),
        });
      return r;
    },
    stress: R =>
      R.s < 2
        ? R.qs.slice(R.s ? R.k : 0).map(i => ({
            che: 'la risposta',
            vede: R.ps.slice(R.tutti ? 1 : 2),
            fa: () => testo(TESTI.stress[i], 'c'),
          }))
        : [],
    emoji: R =>
      !R.s
        ? [
            {
              che: 'il titolo',
              vede: R.ve ? [emoChi(R)] : [],
              fa: () => testo(tx(R), 't', R.h ? tx(R).t.replace(/(?<=\S)\S/g, 'q') : FINTO),
            },
          ]
        : [],
    numero: R =>
      R.s < 3
        ? [
            {
              che: 'la risposta',
              vede: [],
              fa: () => testo(tx(R), 'c', tx(R).c + 13),
            },
          ]
        : [],
    conosci: R =>
      R.f === 'b' && R.s === 5 && R.giu != null
        ? [{ che: 'la risposta di chi è estratto', vede: [R.ps[0]], fa: r => (r.giu = (r.giu + 1) % 4) }]
        : R.s === 3 && R.gr?.length > 1
          ? [
              {
                che: 'chi ha scritto la frase',
                vede: [],
                fa: r => scambiaGruppi(r),
              },
            ]
          : [],
    // col buzzer chi ha premuto risponde davanti a tutti: la sua risposta sbagliata si vede
    trivia: R => (R.s === 'dom' ? quiz(R).slice(0, R.m === 'buzzer' ? 1 : 9) : []),
    // vera o falsa, e da dove viene, si sa solo dopo che hanno risposto tutti
    fake: R =>
      R.s === 'dom'
        ? [
            ...quiz(R),
            {
              che: 'se la notizia è vera',
              vede: [],
              fa: () =>
                fakNotizie(R).forEach(d => {
                  testo(d, 'v', 1 - d.v);
                  for (const k of ['x', 'u', 'da', 'f']) testo(d, k);
                }),
            },
          ]
        : [],
    lingua: R => [
      ...(R.s === 'dom' ? quiz(R) : []),
      ...(['dom', 'ris'].includes(R.s)
        ? [
            {
              che: 'la traduzione',
              vede: [],
              fa: () => testo(linFrase(R), 'x'),
            },
          ]
        : []),
    ],
    sapientoni: R => {
      const r = [];
      if (['doppio', 'dom'].includes(R.s))
        r.push({
          che: 'la risposta',
          vede: [R.pres],
          fa: () => testo(TESTI.sapientoni[R.d.i], 'c'),
        });
      if (R.s === 'doppio')
        r.push({
          che: 'la domanda, prima della puntata',
          vede: [],
          fa: () => testo(TESTI.sapientoni[R.d.i], 't'),
        });
      if (R.s === 'tab' && R.dop != null)
        r.push({
          che: 'dove sta il Doppio rischio',
          vede: [],
          fa: r => (r.dop = '9.9'),
        });
      if (R.s === 'finP' || R.s === 'finD') {
        r.push({
          che: 'la risposta finale',
          vede: [],
          fa: () => testo(FINALI[R.fin], 'c'),
        });
        const a = Object.keys(R.pu)[0],
          b = Object.keys(R.ris)[0];
        if (a)
          r.push({
            che: 'quanto ha puntato una squadra',
            vede: lato(R, a),
            fa: r => (r.pu[a] += 1),
          });
        if (b)
          r.push({
            che: 'la risposta scritta da una squadra',
            vede: lato(R, b),
            fa: r => (r.ris[b] = FINTO),
          });
      }
      if (R.s === 'finP')
        r.push({
          che: 'la domanda finale, prima della puntata',
          vede: [],
          fa: () => testo(FINALI[R.fin], 't'),
        });
      return r;
    },
    disegna: R =>
      R.carta && R.s !== 'scegli'
        ? []
        : R.s === 'scegli'
          ? R.tre.map(i => ({
              che: 'le parole tra cui scegliere',
              vede: [disSu(R)],
              fa: () => testo(TESTI.disegna[i], 't'),
            }))
          : R.s === 'disegna'
            ? [
                {
                  che: 'la parola',
                  vede: [disSu(R)],
                  fa: r => (r.w = R.meta ? r.w.replace(/(?<=[a-zà-ù])[a-zà-ù]/gi, 'q') : lunga(r.w)),
                },
              ]
            : [],
    chi: R =>
      R.s === 'segreti'
        ? Object.keys(R.sc).map(a => ({
            che: 'il personaggio scelto',
            vede: [...lato(R, a), ...(R.pren?.lato === a ? [R.pren.su] : [])],
            fa: r => (r.sc[a] = R.rosa.find(k => k !== R.sc[a])),
          }))
        : R.s === 'gioco'
          ? R.sq
              .filter(a => !R.vinti.length && R.f !== 'esito')
              .map(a => ({
                che: 'il personaggio segreto',
                vede: lato(R, a),
                fa: r => (r.seg[a] = (r.seg[a] + 1) % r.c.length),
              }))
          : [],
    navale: R =>
      R.s === 'navi' || R.s === 'gioco'
        ? R.sq.flatMap(a => {
            const n = altreNavi(R, a);
            return n
              ? [
                  {
                    che: 'dove sono le navi',
                    vede: lato(R, a),
                    fa: r => (r.navi[a] = n),
                  },
                ]
              : [];
          })
        : [],
    nomi: R =>
      ['scrive', 'raccoglie'].includes(R.s)
        ? Object.keys(R.w)
            .slice(0, 1)
            .map(i => ({
              che: 'le parole scritte',
              vede: [i],
              fa: r => (r.w[i].w = r.w[i].w.map(x => (x ? R.let + FINTO : x))),
            }))
        : [],
    // le carte in mano a uno si scambiano con quelle in fondo al mazzo: lo deve vedere solo lui, e il compagno a mazzo finito
    briscola: R =>
      R.s === 'gioco' && R.p !== 'conta' && R.p !== 'dopo' && !R.guarda
        ? R.mani.flatMap((L, k) => {
            const sanno = [R.po[k], ...inMano(R, k), ...(R.cop && !R.mz.length ? R.po.filter((_, j) => j % 2 === k % 2) : [])],
              con = R.mz.length > 1 ? r => [r.mz, 1] : r => [r.mani[(k + 1) % R.po.length], 0];
            return L.length && con(R)[0].length > con(R)[1]
              ? [
                  {
                    che: 'le carte in mano',
                    vede: R.mz.length > 1 ? sanno : [...R.po, ...R.po.flatMap((_, j) => inMano(R, j))],
                    fa: r => {
                      const [M, j] = con(r);
                      [r.mani[k][0], M[j]] = [M[j], r.mani[k][0]];
                    },
                  },
                ]
              : [];
          })
        : [],
    // le carte in mano e quelle già prese: quante carte e quanti denari ha un lato si sa solo al conto. Il mazzo non lo vede nessuno
    scopa: scopaSegreti,
    scopone: scopaSegreti,
    // le mani, il tallone e i pozzetti. Chi ha preso il pozzetto scartando non lo vede finché non scarta il compagno
    burraco: R =>
      R.s === 'gioco' && R.p === 'tira'
        ? [
            ...R.mani.flatMap((H, k) =>
              H.length && R.mz.length
                ? [
                    {
                      che: R.cieco[k] ? 'il pozzetto ancora da guardare' : 'le carte in mano',
                      vede: R.cieco[k] ? [] : [R.po[k], ...inMano(R, k)],
                      // si cambia con una del tallone, ma non quella appena presa dal monte, che hanno visto tutti
                      fa: r => {
                        const i = r.mani[k].findIndex(c => c !== r.vieta);
                        if (i >= 0) [r.mani[k][i], r.mz[0]] = [r.mz[0], r.mani[k][i]];
                      },
                    },
                  ]
                : [],
            ),
            ...(R.mz.length > 1 ? [{ che: 'il tallone', vede: [], fa: r => (r.mz = [...r.mz].reverse()) }] : []),
            ...(R.poz.length
              ? [{ che: 'i pozzetti', vede: [], fa: r => ([r.poz[0][0], r.mz[0]] = [r.mz[0], r.poz[0][0]]) }]
              : []),
          ]
        : [],
    // due carte in mano a due persone si scambiano. Quella appena pescata si mostra a tutti, quindi non si tocca. Le scambiate
    // hanno lo stesso valore e nessuna delle due deve cambiare le accuse o le carte permesse di chi non c'entra
    tressette: R =>
      ['scarta', 'tira', 'presa'].includes(R.p) && R.s === 'gioco' && !R.guarda
        ? R.mani.flatMap((L, k) => {
            const j = (k + 1) % R.po.length,
              libera = q => R.mani[q].findIndex(c => R.nuova?.[q] !== c),
              a = libera(k),
              b = libera(j);
            return a < 0 || b < 0
              ? []
              : [
                  {
                    che: 'le carte in mano',
                    vede: [R.po[k], R.po[j], ...inMano(R, k), ...inMano(R, j)],
                    fa: r => ([r.mani[k][a], r.mani[j][b]] = [r.mani[j][b], r.mani[k][a]]),
                  },
                ];
          })
        : [],
    // due carte in mano si scambiano di posto, il colpo buono si sposta, le carte coperte sul tavolo cambiano: se ne accorge solo chi le ha
    bugia: R =>
      R.s === 'gioco' && R.p === 'tira' && !R.guarda
        ? [
            ...bugVivi(R).flatMap(k => {
              const j = bugVivi(R).find(j => j !== k && R.mani[j].length);
              return R.mani[k].length && j != null
                ? [
                    {
                      che: 'le carte in mano',
                      vede: [R.po[k], R.po[j], ...inMano(R, k), ...inMano(R, j)],
                      fa: r => ([r.mani[k][0], r.mani[j][0]] = [r.mani[j][0], r.mani[k][0]]),
                    },
                  ]
                : [];
            }),
            // una carta messa coperta si scambia con una ancora in mano a un altro
            ...bugVivi(R)
              .filter(j => R.last && j !== R.last.k && R.mani[j].length)
              .slice(0, 1)
              .map(j => ({
                che: 'le carte messe coperte',
                vede: [R.po[j], ...inMano(R, j)],
                fa: r => {
                  const c = r.mani[j][0],
                    L = r.last.c;
                  r.mani[j][0] = L[0];
                  r.last = r.mu[r.mu.length - 1] = { k: r.last.k, c: [c, ...L.slice(1)] };
                },
              })),
            { che: 'dov’è il colpo buono', vede: [], fa: r => r.tam.forEach(t => (t.b = 5 - t.b)) },
          ]
        : [],
    // un dado sotto il bicchiere cambia numero: lo sa solo chi lo ha
    bugiad: R =>
      R.s === 'gioco' && R.p === 'tira' && !R.guarda
        ? bugVivi(R).map(k => ({
            che: 'i dadi',
            vede: [R.po[k], ...inMano(R, k)],
            fa: r => (r.dadi[k][0] = 7 - r.dadi[k][0]),
          }))
        : [],
    // la carta scambiata è una del mazzo: la TV non deve cambiare. Chi ha contestato un +4 vede le carte di chi l'ha giocato
    uno: R =>
      R.s === 'gioco' && !['conta', 'dopo'].includes(R.p) && !R.guarda && R.mz.length
        ? R.mani.flatMap((L, k) =>
            L.length
              ? [
                  {
                    che: 'le carte in mano',
                    vede: [R.po[k], ...inMano(R, k), ...(R.p === 'svela' && R.sfida.da === k ? [R.po[R.sfida.k]] : [])],
                    fa: r => {
                      const c = r.mani[k][0];
                      [r.mani[k][0], r.mz[0]] = [r.mz[0], c];
                      if (r.presa === c) r.presa = r.mani[k][0];
                      if (r.nuove?.[0] === k) r.nuove = [k, r.nuove[1].map(x => (x === c ? r.mani[k][0] : x))];
                    },
                  },
                ]
              : [],
          )
        : [],
    // le due carte in mano: chi ha lasciato o non le ha mostrate non le fa vedere mai. Si cambiano con altre due del mazzo;
    // a carte scoperte la percentuale di vittoria è già scritta e non cambia
    poker: R =>
      R.s === 'gioco' && R.mz?.length > 9
        ? R.mani.flatMap((L, k) =>
            L?.length && !(R.scop[k] && !R.lascia[k])
              ? [
                  {
                    che: 'le carte in mano',
                    vede: [R.po[k], ...inMano(R, k)],
                    fa: r => {
                      [r.mani[k][0], r.mz[0]] = [r.mz[0], r.mani[k][0]];
                      [r.mani[k][1], r.mz[1]] = [r.mz[1], r.mani[k][1]];
                    },
                  },
                ]
              : [],
          )
        : [],
    // la carta coperta del banco: non la vede nessuno, neanche dopo che il banco l'ha guardata
    blackjack: R =>
      R.s === 'gioco' && R.bn.length > 1 && !R.scop
        ? [
            {
              che: 'la carta coperta del banco',
              vede: [],
              fa: r => {
                const ventuno = bjBanco21(r),
                  k = r.mz.findIndex(
                    c => c !== r.bn[1] && Francese.num(c) !== Francese.num(r.bn[1]) && (bjTot([r.bn[0], c]).n === 21) === ventuno,
                  );
                if (k >= 0 && k < r.mz.length - 8) [r.bn[1], r.mz[k]] = [r.mz[k], r.bn[1]];
              },
            },
          ]
        : [],
    bomba: R => (R.s === 1 && R.end ? [{ che: 'quando scoppia', vede: [], fa: r => (r.end += 7000) }] : []),
    lupus: R => {
      const L = R.L;
      if (!L?.r || ['fine', 'chi', 'set'].includes(R.s) || L.cac || !(lupTel() || narrTel())) return [];
      const v = L.vivi.filter(i => i !== S.lup.narr),
        a = v.find(i => L.r[i] === 'lupo'),
        b = v.find(i => L.r[i] === 'contadino'),
        sa = [
          S.lup.modo === 'narr' ? S.lup.narr : '',
          ...R.ps.filter(i => ['lupo', 'massoni', 'indemoniato'].includes(L.r[i]) || !vivo(R, i)),
        ],
        r = [];
      if (a && b)
        r.push({
          che: 'chi è il lupo',
          vede: [a, b, ...sa, ...ospiti(R)],
          fa: r => ([r.L.r[a], r.L.r[b]] = [r.L.r[b], r.L.r[a]]),
        });
      const c = R.s === 'notte' && Object.keys(L.sc)[0];
      if (c)
        r.push({
          che: 'chi ha scelto di notte',
          vede: [c, ...sa],
          fa: r => (r.L.sc[c] = v.find(i => i !== L.sc[c])),
        });
      return r;
    },
  };
  // in L'impostore e in Lupus chi non ha il telefono guarda quello di un altro
  function ospiti(R) {
    return R.s === 0 || R.s === 'ruoli' ? [ospite(R)] : [];
  }
  function parolaImp(R) {
    const x = tx(R),
      sanno = R.ps.filter(i => R.reg.inf || !R.imp.includes(i));
    if (R.s === 3)
      return [
        {
          che: 'la parola, mentre prova a dirla',
          vede: [...sanno.filter(i => i !== R.top), ...(R.detta ? [R.top] : []), ...ospiti(R)], // se resta un altro impostore, lui no
          fa: () => testo(x, 't'),
        },
      ];
    return [
      {
        che: 'la parola',
        vede: [...sanno, ...ospiti(R)],
        fa: () => testo(x, 't'),
      },
    ];
  }
  function parola(R, vede, g, campi, che = 'la parola') {
    return campi
      .filter(c => TESTI[g][R.i]?.[c])
      .map(c => ({
        che,
        vede,
        fa: () => testo(TESTI[g][R.i], c, c === 'es' ? [FINTO] : FINTO),
      }));
  }
  function quiz(R) {
    return [
      {
        che: 'la risposta giusta',
        vede: [],
        fa: r => (r.giu = (r.giu + 1) % r.o.length),
      },
      ...Object.keys(R.v)
        .slice(0, 1)
        .map(i => ({
          che: 'la risposta data',
          vede: [i],
          fa: r => (r.v[i] = (r.v[i] + 1) % r.o.length),
        })),
    ];
  }
  function completaAutori(R) {
    const L = R.a.slice(-2);
    return L.length < 2
      ? []
      : [
          {
            che: 'chi ha scritto la frase',
            vede: L,
            fa: r => scambiaAutori(r, r.vt, [r.a, r.q]),
          },
        ];
  }
  function lettura(R) {
    const L = R.let.slice(-2);
    return L.length < 2
      ? []
      : [
          {
            che: 'chi ha scritto la frase',
            vede: L,
            fa: r => scambiaAutori(r, r.gio, [r.let]),
          },
        ];
  }
  function scambiaGruppi(r) {
    const k = Object.keys(r.gr[0]).filter(k => k !== 't');
    for (const c of k) [r.gr[0][c], r.gr[1][c]] = [r.gr[1][c], r.gr[0][c]];
  }
  // altre posizioni per le navi non ancora colpite, senza toccare le caselle già sparate: per chi gioca non deve cambiare niente
  function altreNavi(R, a) {
    const n = structuredClone(R.navi[a]),
      tiri = R.tiri?.[a] || [],
      casella = x => Flotta.celle(x).map(([x, y]) => y * R.lato + x);
    for (let k = 0; k < n.length; k++) {
      if (casella(n[k]).some(i => tiri.includes(i))) continue;
      const altre = n.filter((_, j) => j !== k);
      for (let y = 0; y < R.lato; y++)
        for (let x = 0; x < R.lato; x++) {
          const q = [x, y, n[k][2], n[k][3]];
          if (`${q}` === `${n[k]}` || !Flotta.libera(q, altre, R.lato) || casella(q).some(i => tiri.includes(i))) continue;
          n[k] = q;
          return n;
        }
    }
    return null;
  }

  // quello che si vede: i valori dei pulsanti (data-v) non si leggono, ma tutto il resto sì, anche i colori e le etichette
  const pulisci = h => h.replace(/ data-(v|chi)="[^"]*"/g, '');
  // il tavolo dei giochi di carte non è nella pagina ma in un disegno: di una carta coperta si vede solo il dorso
  const tavolo = R => {
    const t = R && G[R.g].scena?.(R, { w: 1200, h: 800, rem: 16 });
    return t ? JSON.stringify([t.carte.map(({ id, c, ...x }) => (x.giu ? x : { c, ...x })), t.pezzi]) : '';
  };
  const tvAdesso = () =>
    pulisci(
      `${S.R?.s === 'gioco' ? tavolo(S.R) : ''}|${S.R ? soloSuo(VIEW.game()) : VIEW[S.view]()}|${sottoView()}|${topView()}|${assentiView()}`,
    );
  const telAdesso = t => {
    const s = Tel.schermo(t);
    // nella serata senza TV sul telefono arrivano anche le cose di tutti, lette dalla pagina com'è adesso (js/tv/tavola.js)
    if (SOLO) Tavola.veste(s, S.phones[t].pid);
    // le scelte viaggiano con un numero che nessuno vede
    return JSON.stringify({
      ...s,
      o: Array.isArray(s.o) ? s.o.map(x => (Array.isArray(x) ? x.slice(1) : x)) : s.o,
    });
  };
  const differenza = (a, b) => {
    let i = 0;
    while (a[i] === b[i]) i++;
    return `…${a.slice(Math.max(0, i - 50), i + 50)}… → …${b.slice(Math.max(0, i - 10), i + 50)}…`;
  };
  // la missione segreta gira sotto a tutti i giochi: chi ce l'ha e con che parola non si deve capire da nessuna parte
  const missione = tel => {
    const M = S.mis,
      chi = [...new Set(tel.map(t => S.phones[t].pid))].slice(0, 2),
      r = [];
    if (chi.length < 2) return r;
    const prove = chi.map((id, i) => {
      S.mis = {
        ...M,
        on: true,
        cur: { n: 1, id, i, s: 'corso', fino: Date.now() + 1e5, cambi: 0 },
      };
      return [tvAdesso(), ...tel.map(telAdesso)];
    });
    S.mis = M;
    if (prove[0][0] !== prove[1][0]) r.push(`missione segreta: si capisce dalla TV ${differenza(prove[0][0], prove[1][0])}`);
    tel.forEach((t, k) => {
      if (!chi.includes(S.phones[t].pid) && prove[0][k + 1] !== prove[1][k + 1])
        r.push(`missione segreta: si capisce dal telefono di ${P(S.phones[t].pid).name}`);
    });
    return r;
  };
  const visti = (window.__segretiVisti ||= {});

  window.__segreti = () => {
    const vero = S.R,
      err = [];
    if (S.view !== 'game' || !vero || vero.s === 'prima' || !G[vero.g] || shotOn || hold.on) return err;
    // Senza nemmeno un telefono chi prova il gioco da solo legge sulla TV: è l'unico caso, e in Taboo mai
    const sullaTvPerScelta = !anyTel() && !G[vero.g].soloTel;
    if (!sullaTvPerScelta && (document.querySelector('#hold') || (vero.g === 'chi' && vero.apre)))
      err.push(`${vero.g}: il segreto si guarda sulla TV (momento ${vero.s})`);
    let L;
    try {
      L = [...voti(vero), ...(SEGRETI[vero.g]?.(vero) || [])];
    } catch (e) {
      return [`${vero.g}: elenco dei segreti non riuscito in ${vero.s}: ${e.message}`];
    }
    const tel = Object.keys(S.phones).filter(t => P(S.phones[t].pid)),
      ora = Date.now,
      adesso = ora();
    Date.now = () => adesso; // il tempo sta fermo durante il confronto
    const pagina = app.fatto,
      guarda = () => {
        const tv = tvAdesso();
        if (SOLO) app.fatto = `<div class="stage">${VIEW.game()}</div>`;
        return [tv, ...tel.map(telAdesso)];
      };
    try {
      S.R = structuredClone(vero);
      err.push(...missione(tel));
      const prima = guarda();
      for (const x of L) {
        S.R = structuredClone(vero);
        try {
          x.fa(S.R);
          const dopo = guarda(),
            chiave = `${vero.g}: ${x.che}`;
          visti[chiave] = (visti[chiave] || 0) + 1;
          if (!(x.tv || (sullaTvPerScelta && (G[vero.g].parola || vero.g === 'disegna'))) && prima[0] !== dopo[0])
            err.push(`${chiave} si capisce dalla TV (momento ${vero.s}) ${differenza(prima[0], dopo[0])}`);
          tel.forEach((t, k) => {
            const p = P(S.phones[t].pid);
            if (x.vede.includes(p.id) || x.vede.includes(latoId(p)) || prima[k + 1] === dopo[k + 1]) return;
            err.push(
              `${chiave} si capisce dal telefono di ${p.name} (momento ${vero.s}) ${differenza(prima[k + 1], dopo[k + 1])}`,
            );
          });
        } catch (e) {
          err.push(`${vero.g}: ${x.che}: la prova si è rotta in ${vero.s}: ${e.message}`);
        }
        while (disfa.length) disfa.pop()();
      }
    } finally {
      while (disfa.length) disfa.pop()();
      S.R = vero;
      app.fatto = pagina;
      Date.now = ora;
    }
    return err;
  };
};
