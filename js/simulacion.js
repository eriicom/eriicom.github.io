// Ficha de Cartomeiga: futuros posibles de 1.000 € en Bitcoin, remezclando trozos de cinco días reales.
{
  const VECES = 4000, BLOQUE = 5, DIAS = 90, CANTIDAD = 1000;
  const COSTE = .003;                    // comprar y vender: 0,10 % de comisión y 0,05 % de peor precio cada vez
  const caja = document.getElementById('abanico');
  const lienzo = caja.querySelector('canvas');
  const formulario = document.getElementById('plazos');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');

  // Se resta la media: que haya subido o bajado no se cuenta como algo que vaya a repetirse.
  const media = VARIACIONES.reduce((s, x) => s + x, 0) / VARIACIONES.length;
  const dias = VARIACIONES.map(x => (x - media) / 1e4);
  let caminos, pedido = 0;

  function simular() {
    caminos = Array.from({ length: VECES }, () => {
      const c = new Float32Array(DIAS + 1);
      c[0] = -COSTE;
      for (let d = 0; d < DIAS; d += BLOQUE) {
        const inicio = Math.floor(Math.random() * (dias.length - BLOQUE + 1));
        for (let k = 0; k < BLOQUE; k++) c[d + k + 1] = c[d + k] + dias[inicio + k];
      }
      return c;
    });
  }

  function mostrar(desde = performance.now()) {
    cancelAnimationFrame(pedido);
    const plazo = +new FormData(formulario).get('plazo');
    const enDia = d => Float32Array.from(caminos, c => c[d]).sort();
    const corte = (v, q) => v[Math.round(q * (VECES - 1))] * CANTIDAD;
    const banda = Array.from({ length: plazo + 1 }, (_, d) => { const v = enDia(d); return [.05, .5, .95].map(q => corte(v, q)); });
    const [malo, medio, bueno] = banda[plazo];
    const gana = Math.round(enDia(plazo).filter(x => x > 0).length / VECES * 100);
    const euros = n => (n > 0 ? '+' : n < 0 ? '−' : '') + TEXTOS.euros(Math.abs(Math.round(n)).toLocaleString(TEXTOS.region));
    document.getElementById('ganar').textContent = TEXTOS.porcentaje(gana);
    for (const [k, v] of Object.entries({ malo, medio, bueno })) document.getElementById(k).textContent = euros(v);

    const w = caja.clientWidth, h = caja.clientHeight, r = Math.min(devicePixelRatio, 2);
    lienzo.width = w * r; lienzo.height = h * r;
    const c = lienzo.getContext('2d');
    c.scale(r, r);
    const tope = Math.max(-malo, bueno) * 1.45, derecha = 84;
    const X = d => d / plazo * (w - derecha), Y = v => h / 2 - v / tope * h / 2;
    const linea = (puntos, hasta) => { c.beginPath(); for (let d = 0; d <= hasta; d++) c.lineTo(X(d), Y(puntos(d))); };

    (function cuadro(ahora) {
      const u = quieto.matches ? 1 : Math.min(1, Math.max(0, (ahora - desde) / 900));
      const hasta = Math.max(1, Math.round(plazo * (1 - (1 - u) ** 3)));
      c.clearRect(0, 0, w, h);
      c.beginPath();
      for (let d = 0; d <= hasta; d++) c.lineTo(X(d), Y(banda[d][2]));
      for (let d = hasta; d >= 0; d--) c.lineTo(X(d), Y(banda[d][0]));
      c.fillStyle = '#e3e7fd'; c.fill();
      c.lineWidth = 1; c.strokeStyle = '#1f3df038';
      for (let i = 0; i < 60; i++) { linea(d => caminos[i][d] * CANTIDAD, hasta); c.stroke(); }
      c.strokeStyle = '#111210'; c.beginPath(); c.moveTo(0, Y(0)); c.lineTo(w - derecha, Y(0)); c.stroke();
      c.lineWidth = 2.5; c.strokeStyle = '#1f3df0'; linea(d => banda[d][1], hasta); c.stroke();
      c.fillStyle = '#111210'; c.font = '600 14px Schibsted, sans-serif'; c.textBaseline = 'middle';
      if (u === 1) for (const [k, v] of Object.entries({ malo, medio, bueno })) c.fillText(TEXTOS.lados[k], w - derecha + 10, Y(v));
      else pedido = requestAnimationFrame(cuadro);
    })(desde);
  }

  formulario.addEventListener('input', () => mostrar());
  formulario.addEventListener('submit', e => { e.preventDefault(); simular(); mostrar(); });
  simular();
  const alVer = new IntersectionObserver(([e]) => { if (e.isIntersecting) { alVer.disconnect(); mostrar(); } }, { threshold: .3 });
  alVer.observe(caja);
  let ancho = caja.clientWidth;
  addEventListener('resize', () => { if (caja.clientWidth !== ancho) { ancho = caja.clientWidth; mostrar(-1e4); } });
}
