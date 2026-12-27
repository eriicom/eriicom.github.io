// La portada: un hilo en movimiento, visto como imagen a un lado y como máscara de segmentación al otro.
{
  const portada = document.getElementById('inicio');
  const lienzo = document.getElementById('imagen');
  const lienzoMascara = document.getElementById('mascara');
  const c = lienzo.getContext('2d');
  const m = lienzoMascara.getContext('2d', { willReadFrequently: true });
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const PUNTOS = innerWidth < 720 ? 130 : 200;
  const ARRIBA = .32; // el lienzo del hilo empieza a esta altura: más arriba nunca llega
  const PIXEL = 7; // lado de cada píxel de la máscara, en píxeles de pantalla
  let ancho, alto, escala, grosor;

  // Tejido: pliegues muy suaves, casi del mismo gris que el hilo. Va en su propio lienzo y solo se dibuja al cambiar de tamaño.
  function pintarFondo() {
    const fondo = document.getElementById('fondo');
    fondo.width = ancho; fondo.height = alto;
    const f = fondo.getContext('2d');
    f.fillStyle = '#d3d3ce';
    f.fillRect(0, 0, ancho, alto);
    const pliegues = [[.46, .10, '#dcdcd7', 0], [.60, .12, '#cacac4', 1.4], [.76, .09, '#d6d6d1', 2.9], [.90, .07, '#c3c3bd', 4.1]];
    for (const [base, onda, color, fase] of pliegues) {
      f.beginPath();
      f.moveTo(0, alto);
      for (let x = 0; x <= ancho + 20; x += 20) f.lineTo(x, alto * (base + onda * Math.sin(x / Math.max(ancho, 700) * 5 + fase)));
      f.lineTo(ancho, alto);
      f.fillStyle = color;
      f.fill();
    }
  }

  function medir() {
    ancho = portada.clientWidth; alto = portada.clientHeight;
    escala = Math.min(devicePixelRatio || 1, 2);
    grosor = Math.max(11, Math.min(20, ancho * .0125));
    lienzo.width = ancho * escala; lienzo.height = alto * (1 - ARRIBA) * escala;
    lienzoMascara.width = Math.ceil(ancho / PIXEL); lienzoMascara.height = Math.ceil(alto / PIXEL);
    // Se estira a un número entero de píxeles, para que la máscara y la imagen coincidan.
    lienzoMascara.style.width = lienzoMascara.width * PIXEL + 'px';
    lienzoMascara.style.height = lienzoMascara.height * PIXEL + 'px';
    pintarFondo();
  }

  // El hilo es una curva en el espacio. Hace una lazada entera donde la vuelta va más deprisa que el avance.
  // Los mínimos caen justo en los bordes, donde no hay vuelta, para que nunca se forme un pico.
  function hilo(t) {
    const estrecha = ancho < 720;
    const vueltas = estrecha ? 2 : 3;
    const cy = alto * (estrecha ? .74 : .7), ry = alto * (estrecha ? .13 : .16);
    const puntos = [];
    for (let i = 0; i <= PUNTOS; i++) {
      const u = i / PUNTOS, a = (u * vueltas * 2 + 1) * Math.PI;
      const abrir = Math.sin(Math.PI * u);
      const x = ancho * (-.06 + 1.12 * u) + ancho * (estrecha ? .24 : .125) * abrir * Math.sin(a + .2 * Math.sin(t * .5));
      const y = cy + ry * (Math.cos(a + .25 * Math.sin(t * .37 + 1)) * abrir + .45 * Math.sin(u * 5 + t * .3));
      puntos.push([x, y, Math.sin(a)]);
    }
    return puntos;
  }

  // Dónde se cruza el hilo consigo mismo, y qué tramo de los dos queda delante.
  function cruces(p) {
    const lado = (a, b, q) => (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]);
    const lista = [];
    for (let i = 0; i < PUNTOS; i++) for (let k = i + 6; k < PUNTOS; k++) {
      const a = p[i], b = p[i + 1], d = p[k], e = p[k + 1];
      if (Math.abs(a[0] - d[0]) + Math.abs(a[1] - d[1]) > 90) continue;
      if (lado(a, b, d) * lado(a, b, e) < 0 && lado(d, e, a) * lado(d, e, b) < 0) lista.push(a[2] > d[2] ? i : k);
    }
    return lista;
  }

  function trazo(ctx, p, desde, hasta, color, grueso, dx = 0, dy = 0) {
    ctx.beginPath();
    ctx.moveTo(p[desde][0] + dx, p[desde][1] + dy);
    for (let i = desde + 1; i <= hasta; i++) ctx.lineTo(p[i][0] + dx, p[i][1] + dy);
    ctx.strokeStyle = color; ctx.lineWidth = grueso;
    ctx.stroke();
  }

  function pintarHilo(p, desde, hasta) {
    trazo(c, p, desde, hasta, '#85857f', grosor + 2.5);
    trazo(c, p, desde, hasta, '#aeaea8', grosor);
    trazo(c, p, desde, hasta, '#c9c9c4', grosor * .56, -grosor * .1, -grosor * .14);
    trazo(c, p, desde, hasta, '#ededea', grosor * .16, -grosor * .16, -grosor * .24);
  }

  function dibujar(t) {
    const p = hilo(t);
    c.setTransform(escala, 0, 0, escala, 0, -alto * ARRIBA * escala);
    c.clearRect(0, 0, ancho, alto);
    c.lineCap = c.lineJoin = 'round';
    // Sombra sobre el tejido, en dos pasadas para que el borde no sea duro.
    trazo(c, p, 0, PUNTOS, '#0000000f', grosor * 1.7, grosor * .5, grosor * 1.1);
    trazo(c, p, 0, PUNTOS, '#00000018', grosor, grosor * .5, grosor * 1.1);
    pintarHilo(p, 0, PUNTOS);
    // En cada cruce se repinta el tramo de delante, con su borde, encima del de detrás.
    c.lineCap = 'butt';
    for (const i of cruces(p)) {
      const lejos = Math.ceil(grosor * 1.6 / Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]));
      pintarHilo(p, Math.max(0, i - lejos), Math.min(PUNTOS, i + 1 + lejos));
    }
    // La máscara se dibuja diminuta y el navegador la amplía sin suavizar.
    m.setTransform(1, 0, 0, 1, 0, 0);
    m.fillStyle = '#000';
    m.fillRect(0, 0, lienzoMascara.width, lienzoMascara.height);
    m.setTransform(1 / PIXEL, 0, 0, 1 / PIXEL, 0, 0);
    m.lineCap = m.lineJoin = 'round';
    trazo(m, p, 0, PUNTOS, '#fff', grosor);
    // Una máscara es sí o no: los grises del borde se redondean.
    const datos = m.getImageData(0, 0, lienzoMascara.width, lienzoMascara.height);
    for (let i = 0; i < datos.data.length; i += 4) datos.data[i] = datos.data[i + 1] = datos.data[i + 2] = datos.data[i] > 127 ? 255 : 0;
    m.putImageData(datos, 0, 0);
  }

  // El límite barre la portada al llegar. Luego sigue al ratón o, sin ratón, va y viene despacio.
  let limite = 1.02, raton = null, visible = true, pedido = 0, antes = 0, reloj = 0;
  function fotograma(ahora) {
    pedido = 0;
    const paso = Math.min(.05, (ahora - antes) / 1000 || 0);
    antes = ahora; reloj += paso;
    const destino = raton ?? .58 + .2 * Math.sin(reloj * .32);
    limite += (destino - limite) * (1 - Math.exp(-paso * (raton === null ? 1.6 : 7)));
    portada.style.setProperty('--x', (limite * ancho).toFixed(1) + 'px');
    dibujar(reloj);
    seguir();
  }
  function seguir() { if (visible && !quieto.matches) pedido ||= requestAnimationFrame(fotograma); }

  portada.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    raton = Math.min(.97, Math.max(.03, e.clientX / ancho));
  });
  portada.addEventListener('pointerleave', () => { raton = null; });
  const alVer = new IntersectionObserver(([e]) => { visible = e.isIntersecting; antes = performance.now(); seguir(); });
  alVer.observe(portada);
  const alMedir = new ResizeObserver(() => { medir(); dibujar(reloj); });
  medir(); dibujar(0);
  alMedir.observe(portada);
  seguir();
}
