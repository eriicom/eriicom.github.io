// Demostración de la IoU de la sección de investigación.
{
  // Dos bandas iguales de ancho w, separadas d: coinciden en w - d y cubren w + d.
  const control = document.getElementById('desvio');
  const bandas = document.querySelector('.bandas');
  const iou = (w, d) => TEXTOS.porcentaje(Math.round(Math.max(0, w - d) / (w + d) * 100));
  function calcular() {
    const d = +control.value;
    bandas.querySelectorAll('.tira').forEach(t => t.style.setProperty('--d', d));
    document.getElementById('pixeles').textContent = d.toLocaleString(TEXTOS.region) + ' px';
    document.getElementById('iouAncho').textContent = iou(80, d);
    document.getElementById('iouFino').textContent = iou(8, d);
  }
  control.addEventListener('input', calcular);
  calcular();
}
