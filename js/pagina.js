// Lo común a todas las páginas: menú del móvil, sección actual, vídeos e hilos que se tensan.
{
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');

  const menu = document.getElementById('menu');
  const abrir = document.getElementById('abrir');
  function mostrar(si) { menu.classList.toggle('abierto', si); abrir.setAttribute('aria-expanded', si); }
  abrir.addEventListener('click', () => mostrar(!menu.classList.contains('abierto')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) mostrar(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') mostrar(false); });

  const enlaces = new Map([...menu.querySelectorAll('a[href^="#"]')].map(a => [a.hash.slice(1), a]));
  const alPasar = new IntersectionObserver(entradas => {
    for (const e of entradas) enlaces.get(e.target.id)?.toggleAttribute('aria-current', e.isIntersecting);
  }, { rootMargin: '-45% 0px -54% 0px' });
  document.querySelectorAll('main > section').forEach(s => alPasar.observe(s));

  const alVer = new IntersectionObserver(entradas => {
    for (const e of entradas) if (e.isIntersecting) { e.target.classList.add('vista'); alVer.unobserve(e.target); }
  }, { threshold: .15 });
  document.querySelectorAll('.ventana, #grafica').forEach(n => alVer.observe(n));

  // Un hilo delante de cada título. Vibra como una cuerda: un seno que pierde fuerza con el tiempo.
  for (const titulo of document.querySelectorAll('h2')) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const linea = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    svg.setAttribute('class', 'hilo');
    svg.setAttribute('aria-hidden', 'true');
    svg.append(linea);
    titulo.before(svg);
    let fuerza = 0, inicio = 0, pedido = 0;
    function curva(a, b) {
      const w = svg.clientWidth;
      let d = 'M0 1';
      for (let i = 1; i <= 40; i++) {
        const u = i / 40;
        d += `L${(u * w).toFixed(1)} ${(1 + a * Math.sin(Math.PI * u) + b * Math.sin(Math.PI * 3 * u)).toFixed(2)}`;
      }
      linea.setAttribute('d', d);
    }
    function vibrar(ahora) {
      const t = (ahora - inicio) / 1000, queda = fuerza * Math.exp(-t * 2.6);
      pedido = 0;
      if (Math.abs(queda) < .2) return curva(0, 0);
      curva(queda * Math.cos(t * 13), queda * .35 * Math.cos(t * 31));
      pedido = requestAnimationFrame(vibrar);
    }
    function pulsar(cuanto) {
      if (quieto.matches) return;
      fuerza = cuanto; inicio = performance.now();
      pedido ||= requestAnimationFrame(vibrar);
    }
    curva(0, 0);
    const alLlegar = new IntersectionObserver(([e]) => { if (e.isIntersecting) { pulsar(30); alLlegar.disconnect(); } }, { rootMargin: '0px 0px -12% 0px' });
    alLlegar.observe(svg);
    titulo.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') pulsar(12); });
    const alMedir = new ResizeObserver(() => { if (!pedido) curva(0, 0); });
    alMedir.observe(svg);
  }

  // Los vídeos van sin sonido, solo mientras se ven, y siempre se pueden parar.
  for (const video of document.querySelectorAll('video')) {
    const boton = document.createElement('button');
    let parado = quieto.matches;
    boton.type = 'button';
    boton.className = 'pausa';
    boton.textContent = TEXTOS.reproducir;
    video.after(boton);
    // El navegador puede negarse, por ejemplo con el ahorro de batería: el botón sigue ahí.
    const arrancar = () => video.play().catch(() => {});
    const alternar = () => { parado = !video.paused; parado ? video.pause() : arrancar(); };
    boton.addEventListener('click', alternar);
    video.addEventListener('click', alternar);
    video.addEventListener('play', () => { boton.textContent = TEXTOS.pausar; });
    video.addEventListener('pause', () => { boton.textContent = TEXTOS.reproducir; });
    const alAsomar = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) video.pause();
      else if (!parado) arrancar();
    }, { threshold: .25 });
    alAsomar.observe(video);
  }

  // Al abrir una ficha, su imagen viaja de una página a la otra.
  for (const enlace of document.querySelectorAll('.proyecto a')) enlace.addEventListener('click', () => {
    enlace.closest('.proyecto').querySelector('.medio').style.viewTransitionName = 'medio';
  });
}
