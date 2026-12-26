// Un collegamento a un server di messaggi MQTT 3.1.1 dentro un WebSocket: solo quello che serve qui
// (iscriversi, mandare e ricevere senza conferma), al posto di una libreria di 350 KB che rallentava l'apertura.
// Si ricollega da solo. Uso: const p = Posta(indirizzo, nome, canali, { su, giu, arriva }); poi p.manda, p.sveglia, p.chiudi
const Posta = (() => {
  const te = new TextEncoder(),
    td = new TextDecoder(),
    VIVO = 10000, // ogni quanto si controlla che il collegamento sia vivo davvero
    ATTESA = 9000, // oltre, il tentativo è fallito
    PAUSA = 2500, // prima di riprovare: ogni volta un po’ di più, fino a PAUSA_MAX
    PAUSA_MAX = 6000,
    PAUSA_SPENTO = 30000, // un server che non ha mai risposto: si prova ogni tanto
    PROVA = 4000, // un collegamento che non si apre entro questo tempo si rifà
    FRETTA = 12000, // dopo un risveglio si riprova quasi subito, per questo tempo
    SEGNO = 1500, // al segno di vita si risponde in meno di mezzo secondo: oltre questo tempo è morto
    SEGNO_LENTO = 4000; // lo stesso, nei controlli di tutti i giorni: una rete lenta non si butta giù
  const testo = s => {
    const b = te.encode(s);
    return [b.length >> 8, b.length & 255, ...b];
  };
  const pacchetto = (tipo, testa, corpo = new Uint8Array()) => {
    let n = testa.length + corpo.length;
    const lungo = [];
    do {
      lungo.push((n % 128) + (n > 127 ? 128 : 0));
      n = Math.floor(n / 128);
    } while (n);
    const p = new Uint8Array(1 + lungo.length + testa.length + corpo.length);
    p.set([tipo, ...lungo, ...testa]);
    p.set(corpo, 1 + lungo.length + testa.length);
    return p;
  };
  return (indirizzo, nome, canali, { su, giu, arriva }) => {
    let ws = null,
      pronto = false,
      finito = false,
      resto = new Uint8Array(),
      sentito = 0,
      riprova = 0,
      scade = 0,
      battito = 0,
      nato = 0,
      falliti = 0,
      fretta = 0, // fino a quando si riprova di corsa
      vivoDa = 0; // da quando risponde; 0 se non ha mai risposto
    const spedisci = p => ws?.readyState === 1 && ws.send(p);
    const cade = (perche = '') => {
      if (!ws) return;
      const w = ws,
        era = pronto;
      ws = null;
      pronto = false;
      clearTimeout(scade);
      clearInterval(battito);
      w.onopen = w.onmessage = w.onclose = w.onerror = null;
      try {
        w.close();
      } catch {}
      if (era) giu(perche);
      if (finito) return;
      // se cade appena aperto non conta come riuscito: non si bussa di continuo a un server che chiude la porta
      if (era && Date.now() - vivoDa > 5000) falliti = 0;
      const n = falliti++,
        corsa = Date.now() < fretta && n < 5,
        pausa = corsa ? 250 * 2 ** n : era && !n ? 600 : Math.min(PAUSA * 1.4 ** n, vivoDa || n < 6 ? PAUSA_MAX : PAUSA_SPENTO);
      // un po’ a caso: trenta telefoni non devono bussare tutti nello stesso istante
      clearTimeout(riprova);
      riprova = setTimeout(apri, pausa * (0.8 + Math.random() * 0.4));
    };
    // un collegamento può sembrare aperto ed essere morto (succede passando dal Wi-Fi al 4G, o dopo lo schermo spento):
    // si chiede un segno di vita e, se non arriva, si rifà subito
    const controlla = (entro, prove = 0) => {
      const w = ws,
        t = Date.now();
      spedisci(new Uint8Array([0xc0, 0]));
      setTimeout(() => {
        if (ws !== w || sentito >= t) return;
        // la pagina è rimasta bloccata (una TV lenta): la risposta può essere arrivata e non ancora letta. Si richiede, non si butta
        if (Date.now() - t > entro + 400 && prove < 2) return controlla(entro, prove + 1);
        cade('nessuna risposta');
        apri();
      }, entro);
    };
    const leggi = (tipo, b) => {
      if (tipo === 2) {
        if (b[1]) return cade(); // il server non ci vuole
        spedisci(pacchetto(0x82, [0, 1, ...canali.flatMap(c => [...testo(c), 0])]));
      } else if (tipo === 9) {
        if (b[2] > 2) return cade();
        clearTimeout(scade);
        pronto = true;
        vivoDa = Date.now();
        su();
      } else if (tipo === 3) {
        const n = (b[0] << 8) | b[1];
        arriva(b.slice(2 + n), td.decode(b.subarray(2, 2 + n)));
      }
    };
    // un messaggio del WebSocket può portare mezzo pacchetto, o più di uno
    const ricevi = dati => {
      sentito = Date.now();
      const b = new Uint8Array(resto.length + dati.byteLength);
      b.set(resto);
      b.set(new Uint8Array(dati), resto.length);
      let i = 0;
      while (ws && i + 1 < b.length) {
        let n = 0,
          j = i + 1,
          peso = 1;
        while (j < b.length && b[j] > 127 && j < i + 4) {
          n += (b[j++] & 127) * peso;
          peso *= 128;
        }
        if (j >= b.length) break;
        n += b[j++] * peso;
        if (n > 1e6) return cade();
        if (j + n > b.length) break;
        leggi(b[i] >> 4, b.subarray(j, j + n));
        i = j + n;
      }
      resto = b.slice(i);
    };
    const apri = () => {
      clearTimeout(riprova);
      if (ws || finito) return;
      resto = new Uint8Array();
      nato = Date.now();
      try {
        ws = new WebSocket(indirizzo, 'mqtt');
      } catch {
        riprova = setTimeout(apri, PAUSA);
        return;
      }
      ws.binaryType = 'arraybuffer';
      scade = setTimeout(() => cade('non si apre'), ATTESA);
      ws.onopen = () => {
        sentito = Date.now();
        spedisci(pacchetto(0x10, [...testo('MQTT'), 4, 2, 0, 50, ...testo(nome())]));
        battito = setInterval(() => pronto && controlla(SEGNO_LENTO), VIVO);
      };
      ws.onmessage = e => ricevi(e.data);
      ws.onerror = () => cade('errore di rete');
      ws.onclose = e => cade(`chiuso, codice ${e.code}`);
    };
    apri();
    return {
      get pronto() {
        return pronto;
      },
      manda: (canale, corpo) => pronto && spedisci(pacchetto(0x30, testo(canale), corpo)),
      // schermo riacceso, rete cambiata o silenzio sospetto: niente attese
      sveglia: () => {
        if (vivoDa) {
          falliti = 0;
          fretta = Date.now() + FRETTA;
        }
        if (ws && !pronto && Date.now() - nato > PROVA) cade();
        if (!ws) return vivoDa || Date.now() - nato > PROVA ? apri() : undefined;
        if (pronto) controlla(SEGNO);
      },
      chiudi: () => {
        finito = true;
        clearTimeout(riprova);
        spedisci(new Uint8Array([0xe0, 0]));
        cade();
      },
    };
  };
})();
