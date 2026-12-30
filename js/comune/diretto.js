// Filo diretto tra un telefono e la TV (WebRTC), per il disegno: sulla stessa rete il tratto arriva in pochi millesimi di secondo.
// Le due parti si accordano con i messaggi cifrati di sempre; se il filo non si apre si continua con quelli.
// Con { ordered: false, maxRetransmits: 0 } un messaggio perso non fa aspettare quelli dopo: va bene per la lancetta, non per il disegno.
// Uso: Diretto.chiama(manda, arriva, come) sul telefono, Diretto.rispondi(offerta, manda, arriva) sulla TV: danno { pronto, manda, chiudi }.
const Diretto = (() => {
  const crea = () =>
    new RTCPeerConnection({ iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] });
  // si aspettano gli indirizzi, ma non più di un secondo
  const indirizzi = pc =>
    new Promise(ok => {
      const fine = () => ok(pc.localDescription?.sdp);
      setTimeout(fine, 1000);
      pc.addEventListener('icecandidate', e => e.candidate || fine());
    });
  const filo = (pc, arriva) => {
    let c = null;
    return {
      usa(x) {
        c = x;
        c.onmessage = e => {
          try {
            arriva(JSON.parse(e.data));
          } catch {}
        };
      },
      // il canale resta «aperto» anche quando la rete è caduta: si guarda se le due parti si sentono ancora
      get pronto() {
        return c?.readyState === 'open' && (pc.connectionState || 'connected') === 'connected';
      },
      manda: o => c.send(JSON.stringify(o)),
      chiudi: () => pc.close(),
    };
  };
  const chiama = async (manda, arriva, come) => {
    if (!self.RTCPeerConnection) return null;
    const pc = crea(),
      f = filo(pc, arriva);
    f.usa(pc.createDataChannel('d', come));
    f.accetta = sdp => pc.setRemoteDescription({ type: 'answer', sdp }).catch(() => {});
    await pc.setLocalDescription(await pc.createOffer());
    manda(await indirizzi(pc));
    return f;
  };
  const rispondi = async (sdp, manda, arriva) => {
    if (!self.RTCPeerConnection) return null;
    const pc = crea(),
      f = filo(pc, arriva);
    pc.ondatachannel = e => f.usa(e.channel);
    await pc.setRemoteDescription({ type: 'offer', sdp });
    await pc.setLocalDescription(await pc.createAnswer());
    manda(await indirizzi(pc));
    return f;
  };
  return { chiama, rispondi };
})();
