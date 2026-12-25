// Il nostro punto di collegamento tra la TV e i telefoni (Cloudflare Workers + Durable Objects).
// Ogni serata ha la sua stanza, un oggetto solo che passa i messaggi da uno all'altro: non li legge (sono già cifrati) e non salva niente.
// Parla lo stesso MQTT ridotto di js/comune/posta.js, così i server pubblici restano come riserva senza cambiare altro.
import { DurableObject } from 'cloudflare:workers';

const NOSTRI = ['https://lrantucci52.github.io', 'https://giochidinatale.lrantucci52.workers.dev'],
  STANZA = /^\/mqtt\/([0-9a-f]{32})$/,
  POSTI = 90, // trenta persone, con i doppioni di chi cambia rete
  PESO = 256 * 1024, // byte: il messaggio più grande che passa
  FRETTA = 300; // messaggi in un secondo da un solo telefono: oltre non è uno dei nostri

const testo = (b, i) => {
    const n = (b[i] << 8) | b[i + 1];
    if (i + 2 + n > b.length) throw 0;
    return [new TextDecoder().decode(b.subarray(i + 2, i + 2 + n)), i + 2 + n];
  },
  diCasa = o => NOSTRI.includes(o) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o || '');

export default {
  async fetch(q, env) {
    const u = new URL(q.url);
    if (u.pathname === '/') return env.SITO.fetch(new URL('/index.html', u));
    const s = u.pathname.match(STANZA);
    if (!s) return new Response('Qui non c’è niente', { status: 404 });
    if (q.headers.get('Upgrade') !== 'websocket') return new Response('Solo per i telefoni della serata', { status: 426 });
    if (!diCasa(q.headers.get('Origin'))) return new Response('No', { status: 403 });
    return env.STANZE.get(env.STANZE.idFromName(s[1])).fetch(q);
  },
};

export class Stanza extends DurableObject {
  ritmo = new WeakMap(); // quanti messaggi nell'ultimo secondo: se la stanza si addormenta si riparte da zero, va bene

  fetch(q) {
    if (this.ctx.getWebSockets().length >= POSTI) return new Response('Stanza piena', { status: 503 });
    const { 0: fuori, 1: dentro } = new WebSocketPair();
    this.ctx.acceptWebSocket(dentro); // così la stanza dorme quando nessuno parla, e i telefoni restano collegati
    dentro.serializeAttachment({ s: new URL(q.url).pathname.slice(6), c: [] });
    return new Response(null, { status: 101, webSocket: fuori, headers: { 'Sec-WebSocket-Protocol': 'mqtt' } });
  }

  webSocketMessage(ws, dati) {
    try {
      if (typeof dati === 'string' || dati.byteLength > PESO || this.corre(ws)) throw 0;
      const b = new Uint8Array(dati);
      for (let i = 0; i < b.length;) i = this.pacchetto(ws, b, i);
    } catch {
      ws.close(1003, 'non capisco'); // il telefono si ricollega da solo
    }
  }

  corre(ws) {
    const ora = Date.now(),
      r = this.ritmo.get(ws);
    if (!r || ora - r.t > 1000) this.ritmo.set(ws, { t: ora, n: 1 });
    else r.n++;
    return r?.n > FRETTA;
  }

  // legge il pacchetto che comincia in i e dice dove comincia il prossimo
  pacchetto(ws, b, i) {
    let n = 0,
      j = i + 1,
      peso = 1;
    do {
      if (j >= b.length || j > i + 4) throw 0;
      n += (b[j] & 127) * peso;
      peso *= 128;
    } while (b[j++] > 127);
    const fine = j + n,
      tipo = b[i] >> 4,
      p = b.subarray(j, fine);
    if (fine > b.length) throw 0;
    if (tipo === 1)
      ws.send(new Uint8Array([0x20, 2, 0, 0])); // «eccomi»
    else if (tipo === 12)
      ws.send(new Uint8Array([0xd0, 0])); // «ci sei?»
    else if (tipo === 14) ws.close(1000);
    else if (tipo === 3) this.passa(testo(p, 0)[0], b.subarray(i, fine));
    else if (tipo === 8) this.iscrive(ws, p);
    else throw 0;
    return fine;
  }

  iscrive(ws, p) {
    const a = ws.deserializeAttachment(),
      esiti = [];
    for (let i = 2; i < p.length;) {
      const [canale, dopo] = testo(p, i);
      i = dopo + 1;
      // solo i canali di questa stanza, e pochi
      const buono = canale.startsWith(`gdn/${a.s}/`) && canale.length < 200 && a.c.length < 8;
      if (buono && !a.c.includes(canale)) a.c.push(canale);
      esiti.push(buono ? 0 : 128);
    }
    ws.serializeAttachment(a);
    ws.send(new Uint8Array([0x90, 2 + esiti.length, p[0], p[1], ...esiti]));
  }

  passa(canale, intero) {
    for (const w of this.ctx.getWebSockets())
      if (w.deserializeAttachment()?.c.includes(canale))
        try {
          w.send(intero);
        } catch {} // si è appena scollegato
  }

  webSocketClose(ws) {
    ws.close();
  }
  webSocketError() {}
}
