// Ficha de Jobeira: la fórmula de la aplicación con una oferta inventada.
{
  // En cuántas de 400 ofertas, también inventadas, aparece cada habilidad.
  const OFERTAS = 400;
  const APARECE = { Python: 260, Docker: 150, 'C++': 110, PyTorch: 60, OpenCV: 18 };
  const peso = h => 1 + Math.log((OFERTAS + 1) / (APARECE[h] + 1));
  const NIVEL = { 0: 1, 1: .6, 2: .3 };
  const formulario = document.getElementById('nota');

  function calcular() {
    const datos = new FormData(formulario);
    const tiene = datos.getAll('habilidad'), anios = +datos.get('anios');
    const suma = lista => lista.reduce((s, h) => s + peso(h), 0);
    const partes = {
      // El 6 hace que acertar 1 de 1 valga menos que acertar 8 de 9.
      habilidades: suma(tiene) / (suma(Object.keys(APARECE)) + 6) * 55,
      puesto: 30,
      nivel: (NIVEL[anios] ?? 0) * 15,
    };
    let total = partes.habilidades + partes.puesto + partes.nivel;
    if (anios > 2) total *= .7;
    if (datos.has('idioma')) total *= .6;
    document.getElementById('total').textContent = Math.round(total);
    for (const [k, v] of Object.entries(partes)) {
      document.getElementById(k).textContent = Math.round(v);
      document.getElementById(k).closest('div').style.setProperty('--v', v);
    }
    document.getElementById('porAnios').hidden = anios <= 2;
    document.getElementById('porIdioma').hidden = !datos.has('idioma');
  }
  formulario.addEventListener('input', calcular);
  formulario.addEventListener('submit', e => e.preventDefault());
  calcular();
}
