// Los textos que escribe JavaScript, en los dos idiomas. Los demás están en cada página.
const TEXTOS = {
  es: {
    region: 'es-ES', porcentaje: n => `${n} %`,
    euros: n => `${n} €`, segundos: n => `${n} s`, pausar: 'Pausar', reproducir: 'Reproducir',
    lados: { malo: 'Muy mal', medio: 'Lo normal', bueno: 'Muy bien' },
  },
  en: {
    region: 'en-GB', porcentaje: n => `${n}%`,
    euros: n => `€${n}`, segundos: n => `${n} s`, pausar: 'Pause', reproducir: 'Play',
    lados: { malo: 'Very bad', medio: 'Typical', bueno: 'Very good' },
  },
}[document.documentElement.lang];
