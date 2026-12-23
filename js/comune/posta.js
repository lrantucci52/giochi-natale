// Un collegamento a un server di messaggi MQTT 3.1.1 dentro un WebSocket: solo quello che serve qui
// (iscriversi, mandare e ricevere senza conferma), al posto di una libreria di 350 KB che rallentava l'apertura.
// Si ricollega da solo. Uso: const p = Posta(indirizzo, nome, canali, { su, giu, arriva }); poi p.manda, p.sveglia, p.chiudi
const Posta = (() => {
  const te = new TextEncoder(),
    td = new TextDecoder(),
    VIVO = 25, // secondi: un segno di vita al server
    ATTESA = 9000, // oltre, il tentativo è fallito
    PAUSA = 2500; // prima di riprovare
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
      battito = 0;
    const spedisci = p => ws?.readyState === 1 && ws.send(p);
    const cade = () => {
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
      if (era) giu();
      if (!finito) riprova = setTimeout(apri, PAUSA);
    };
    const leggi = (tipo, b) => {
      if (tipo === 2) {
        if (b[1]) return cade(); // il server non ci vuole
        spedisci(pacchetto(0x82, [0, 1, ...canali.flatMap(c => [...testo(c), 0])]));
      } else if (tipo === 9) {
        if (b[2] > 2) return cade();
        clearTimeout(scade);
        pronto = true;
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
      try {
        ws = new WebSocket(indirizzo, 'mqtt');
      } catch {
        riprova = setTimeout(apri, PAUSA);
        return;
      }
      ws.binaryType = 'arraybuffer';
      scade = setTimeout(cade, ATTESA);
      ws.onopen = () => {
        sentito = Date.now();
        spedisci(pacchetto(0x10, [...testo('MQTT'), 4, 2, 0, VIVO * 2, ...testo(nome())]));
        battito = setInterval(() => {
          if (Date.now() - sentito > VIVO * 2000) return cade();
          spedisci(new Uint8Array([0xc0, 0]));
        }, VIVO * 1000);
      };
      ws.onmessage = e => ricevi(e.data);
      ws.onclose = ws.onerror = cade;
    };
    apri();
    return {
      get pronto() {
        return pronto;
      },
      manda: (canale, corpo) => pronto && spedisci(pacchetto(0x30, testo(canale), corpo)),
      // il telefono si è riacceso: niente attese, e un collegamento rimasto a metà si rifà
      sveglia: () => {
        if (ws && !pronto && Date.now() - sentito > ATTESA) cade();
        if (ws && pronto && Date.now() - sentito > VIVO * 1500) cade();
        if (!ws) apri();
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
