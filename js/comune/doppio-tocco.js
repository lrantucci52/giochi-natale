// Su iPhone due tocchi veloci ingrandiscono la pagina, che poi resta grande con i tasti fuori dallo schermo: succede a chi batte in fretta.
// Safari lo fa quando il tocco non preme niente: su una scritta, o su un tasto appena spento (il buzzer già premuto). Non lo ferma
// `touch-action: manipulation`, che vale solo per l'altro suo riconoscimento del doppio tocco (WKContentViewInteraction.mm,
// `_didNotHandleTapAsClick`). Lo si ferma prima: il tocco su un tasto spento, e il secondo vicino al primo, a Safari non arrivano; il
// click del secondo lo facciamo noi. Con due dita si ingrandisce ancora.
if ('ongesturestart' in window) {
  let prima = null, // l'ultimo tocco finito: { x, y, t }
    giu = null;
  addEventListener(
    'touchstart',
    e => {
      const d = e.changedTouches[0];
      giu = e.touches.length === 1 ? { x: d.clientX, y: d.clientY, t: e.timeStamp } : null;
    },
    { capture: true, passive: true },
  );
  addEventListener(
    'touchend',
    e => {
      const d = e.changedTouches[0],
        // trascinare e tenere premuto non sono tocchi
        tocco = giu && Math.hypot(d.clientX - giu.x, d.clientY - giu.y) < 12 && e.timeStamp - giu.t < 500,
        secondo = tocco && prima && giu.t - prima.t < 400 && Math.hypot(d.clientX - prima.x, d.clientY - prima.y) < 60;
      prima = tocco ? { x: d.clientX, y: d.clientY, t: e.timeStamp } : null;
      giu = null;
      const spento = e.target.closest?.('button:disabled');
      if (!tocco || !(secondo || spento) || !e.cancelable || e.target.closest?.('input,textarea,select,label')) return;
      e.preventDefault();
      if (spento) return;
      e.target.dispatchEvent(
        new MouseEvent('click', {
          bubbles: true,
          cancelable: true,
          view: window,
          detail: 1,
          clientX: d.clientX,
          clientY: d.clientY,
        }),
      );
    },
    { capture: true, passive: false },
  );
}
