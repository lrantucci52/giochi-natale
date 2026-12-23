// Collegamento tra TV e telefoni: messaggi cifrati su server MQTT pubblici, usati tutti insieme così ne basta uno acceso.
// Il codice della stanza (nel QR) cifra tutto; in più ogni telefono ha una chiave sua, quindi ruoli e voti non li leggono gli altri telefoni.
const Rete = (() => {
  const LOCALE = ['localhost', '127.0.0.1'].includes(location.hostname) && new URLSearchParams(location.search).get('server');
  const SERVER = LOCALE
    ? [LOCALE]
    : [
        'wss://mqtt.eclipseprojects.io/mqtt',
        'wss://broker.emqx.io:8084/mqtt',
        'wss://broker.hivemq.com:8884/mqtt',
        'wss://test.mosquitto.org:8081/mqtt',
      ];
  const LETTERE = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789',
    te = new TextEncoder(),
    td = new TextDecoder(),
    C = self.crypto;
  const caso = n =>
    [...C.getRandomValues(new Uint8Array(n * 2))]
      .filter(b => b < 248)
      .map(b => LETTERE[b % 31])
      .join('')
      .slice(0, n)
      .padEnd(n, 'A');
  const b64 = u => {
      let s = '';
      for (const b of new Uint8Array(u)) s += String.fromCharCode(b);
      return btoa(s);
    },
    un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const cifra = async (k, o) => {
    const iv = C.getRandomValues(new Uint8Array(12)),
      c = new Uint8Array(await C.subtle.encrypt({ name: 'AES-GCM', iv }, k, te.encode(JSON.stringify(o)))),
      r = new Uint8Array(12 + c.length);
    r.set(iv);
    r.set(c, 12);
    return r;
  };
  const apri = async (k, u) =>
    JSON.parse(td.decode(await C.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, k, u.slice(12))));
  const EC = { name: 'ECDH', namedCurve: 'P-256' };
  const nuoveChiavi = async () => {
    const k = await C.subtle.generateKey(EC, true, ['deriveKey']);
    return { priv: await C.subtle.exportKey('jwk', k.privateKey), pub: b64(await C.subtle.exportKey('raw', k.publicKey)) };
  };
  const coppia = async (priv, pub) =>
    C.subtle.deriveKey(
      { name: 'ECDH', public: await C.subtle.importKey('raw', un64(pub), EC, false, []) },
      await C.subtle.importKey('jwk', priv, EC, false, ['deriveKey']),
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt'],
    );
  const stanza = async codice => {
    const m = await C.subtle.importKey('raw', te.encode(codice), 'PBKDF2', false, ['deriveBits']);
    const b = new Uint8Array(
      await C.subtle.deriveBits(
        { name: 'PBKDF2', hash: 'SHA-256', salt: te.encode('giochi-natale'), iterations: 150000 },
        m,
        384,
      ),
    );
    return {
      k: await C.subtle.importKey('raw', b.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']),
      t: 'gdn/' + [...b.slice(32)].map(x => x.toString(16).padStart(2, '0')).join(''),
    };
  };
  // apre i collegamenti; ricevi(oggetto) una volta sola per messaggio, anche se arriva da più server
  const collega = async (codice, canale, ricevi, stato) => {
    const st = await stanza(codice),
      visti = new Set(),
      su = new Set();
    const cl = SERVER.map(u => {
      const c = mqtt.connect(u, {
        clientId: 'gdn' + caso(14),
        reconnectPeriod: 2500,
        connectTimeout: 9000,
        keepalive: 25,
        clean: true,
      });
      c.on('connect', () =>
        c.subscribe(
          canale.map(x => `${st.t}/${x}`),
          e => {
            if (!e) {
              su.add(u);
              stato(su.size);
            }
          },
        ),
      );
      c.on('close', () => {
        if (su.delete(u)) stato(su.size);
      });
      c.on('error', () => {});
      c.on('message', async (_, p) => {
        let o;
        try {
          // le copie arrivate dagli altri server hanno gli stessi primi 12 byte: si scartano prima di decifrarle
          const u = new Uint8Array(p),
            firma = String.fromCharCode(...u.slice(0, 12));
          if (visti.has(firma)) return;
          visti.add(firma);
          if (visti.size > 1500) visti.delete(visti.values().next().value);
          o = await apri(st.k, u);
        } catch {
          return; // non è un messaggio nostro
        }
        ricevi(o);
      });
      return c;
    });
    return {
      manda: async (dove, o) => {
        const p = await cifra(st.k, o);
        cl.forEach(c => c.connected && c.publish(`${st.t}/${dove}`, p, { qos: 0 }));
      },
      sveglia: () => cl.forEach(c => !c.connected && c.reconnect()),
      quali: () => [...su],
      chiudi: () => cl.forEach(c => c.end(true)),
    };
  };
  const pronta = !!(C?.subtle && self.mqtt);
  return { caso, cifra, apri, b64, un64, nuoveChiavi, coppia, collega, pronta };
})();
