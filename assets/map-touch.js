// The browser owns one-finger scrolling. Two contacts control the SVG.
function enableMapTouch(svg, bounds, setView) {
  const hint = svg.parentElement.querySelector('.map-touch-hint');
  let gesture = null, single = null, shown = false;
  const midpoint = (a, b) => ({
    x: (a.clientX + b.clientX) / 2,
    y: (a.clientY + b.clientY) / 2,
    distance: Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY))
  });
  const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
  function limit(pos, span, start, size) {
    // At low magnification keep the whole short axis in view.
    const extra = size - span;
    const inset = Math.min(size, span) * .1;
    return clamp(pos, start + Math.min(0, extra) - inset, start + Math.max(0, extra) + inset);
  }
  const contacts = event => Array.from(event.touches).filter(touch => svg.contains(touch.target));
  function begin(event) {
    const fingers = contacts(event);
    single = fingers.length === 1 ? fingers[0].clientY : null;
    gesture = null;
    if (fingers.length !== 2) return;
    if (event.cancelable) event.preventDefault();
    shown = true;
    hint.hidden = true;
    const center = midpoint(...fingers);
    const matrix = svg.getScreenCTM();
    if (!matrix) return;
    const anchor = new DOMPoint(center.x, center.y).matrixTransform(matrix.inverse());
    gesture = {anchor, distance: center.distance, scale: matrix.a};
  }
  svg.addEventListener('touchstart', begin, {passive: false});
  svg.addEventListener('touchmove', event => {
    const fingers = contacts(event);
    if (!shown && single !== null && fingers.length === 1 && Math.abs(fingers[0].clientY - single) > 10) {
      single = null;
      hint.hidden = false;
      shown = true;
      setTimeout(() => { hint.hidden = true; }, 1650);
    }
    if (!gesture || fingers.length !== 2) return;
    if (event.cancelable) event.preventDefault();
    const center = midpoint(...fingers);
    const rect = svg.getBoundingClientRect();
    const fit = Math.min(rect.width / bounds.w, rect.height / bounds.h);
    const scale = clamp(gesture.scale * center.distance / gesture.distance, fit, Math.max(2.5, fit));
    const w = rect.width / scale, h = rect.height / scale;
    const x = gesture.anchor.x - (center.x - rect.left) / scale;
    const y = gesture.anchor.y - (center.y - rect.top) / scale;
    setView({
      x: limit(x, w, bounds.x, bounds.w),
      y: limit(y, h, bounds.y, bounds.h), w, h
    }, scale === fit);
  }, {passive: false});
  function end(event) {
    if (contacts(event).length === 2) begin(event);
    else { gesture = null; single = null; }
  }
  svg.addEventListener('touchend', end, {passive: false});
  svg.addEventListener('touchcancel', () => { gesture = null; single = null; });
}
