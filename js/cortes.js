// Ficha de CutintheMiddle: el mismo cálculo que hace el editor para quitar silencios, con una voz real del corto.
{
  const PASO = 0.04, AIRE = 0.15;
  const control = document.getElementById('minimo');
  const arriba = document.getElementById('original');
  const abajo = document.getElementById('montaje');
  const total = VOZ.length * PASO;

  /** Los trozos que se conservan, en segundos: lo que no es silencio, con algo de aire a cada lado. */
  function conservar(minimo) {
    const trozos = [];
    let voz = 0, i = 0;
    const cerrar = hasta => {
      if (hasta <= voz) return;
      const a = Math.max(0, voz * PASO - AIRE), b = Math.min(total, hasta * PASO + AIRE);
      const ultimo = trozos.at(-1);
      if (ultimo && a <= ultimo[1]) ultimo[1] = b; else trozos.push([a, b]);
    };
    while (i < VOZ.length) {
      if (VOZ[i]) { i++; continue; }
      let fin = i;
      while (fin < VOZ.length && !VOZ[fin]) fin++;
      if ((fin - i) * PASO >= minimo) { cerrar(i); voz = fin; }
      i = fin;
    }
    cerrar(VOZ.length);
    return trozos;
  }

  const onda = (a, b) => {
    let d = '';
    for (let i = Math.floor(a / PASO); i < Math.min(VOZ.length, Math.ceil(b / PASO)); i++) {
      const alto = Math.max(1, VOZ[i] * .92);
      d += `M${i} ${50 - alto / 2}V${50 + alto / 2}`;
    }
    return d;
  };
  const svg = dentro => `<svg viewBox="0 0 ${VOZ.length} 100" preserveAspectRatio="none" aria-hidden="true">${dentro}</svg>`;

  function dibujar() {
    const trozos = conservar(+control.value);
    let x = 0;
    arriba.innerHTML = svg(`<path class="quitado" d="${onda(0, total)}"/>` +
      trozos.map(([a, b]) => `<rect x="${a / PASO}" width="${(b - a) / PASO}" height="100"/><path d="${onda(a, b)}"/>`).join(''));
    abajo.innerHTML = svg(trozos.map(([a, b]) => {
      const g = `<g style="--de:${(a / PASO).toFixed(1)}px;--a:${(x / PASO).toFixed(1)}px"><rect width="${(b - a) / PASO - 1.5}" height="100"/><path transform="translate(${-a / PASO})" d="${onda(a, b)}"/></g>`;
      x += b - a;
      return g;
    }).join(''));
    const n = v => TEXTOS.segundos(v.toLocaleString(TEXTOS.region, { minimumFractionDigits: 1, maximumFractionDigits: 1 }));
    document.getElementById('minimoTexto').textContent = n(+control.value);
    document.getElementById('antes').textContent = n(total);
    document.getElementById('despues').textContent = n(x);
  }
  control.addEventListener('input', dibujar);
  dibujar();
}
