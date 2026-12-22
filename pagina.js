/* Texto de los mensajes de WhatsApp y unión entre el scroll y el mando 3D. */
(() => {
  const TELEFONO = '34640207071';
  // "Vengo de la web" permite contar cuántos contactos trae la página, sin analítica.
  for (const a of document.querySelectorAll('[data-wa]')) {
    const texto = `Hola, vengo de la web. Quiero ${a.dataset.wa}.\nMarca, modelo y año: \n(Adjunto foto de la llave)`;
    a.href = `https://wa.me/${TELEFONO}?text=${encodeURIComponent(texto)}`;
  }

  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !window.montarMando) return;
  const raiz = document.documentElement;
  const historia = document.getElementById('historia');
  const canvas = document.getElementById('mando');
  const destello = document.querySelector('.destello');
  const pasos = [...document.querySelectorAll('.paso')];
  const barra = document.querySelector('.progreso i');
  const textos = document.getElementById('textos');

  function parpadear() {
    destello.classList.remove('on');
    void destello.offsetWidth; // reinicia la animación
    destello.classList.add('on');
  }

  let mando;
  raiz.classList.add('con3d');
  try {
    mando = window.montarMando(canvas, parpadear);
  } catch (error) {
    raiz.classList.remove('con3d'); // sin WebGL: se queda la versión de solo texto
    console.warn('3D no disponible', error);
    return;
  }
  textos.append(...pasos);
  canvas.addEventListener('webglcontextlost', () => {
    raiz.classList.remove('con3d');
    document.getElementById('pasos').append(...pasos);
  });
  for (const b of document.querySelectorAll('[data-accion]')) {
    b.addEventListener('click', () => mando[b.dataset.accion]());
  }

  let activo = -1;
  function alDesplazar() {
    const recorrido = historia.offsetHeight - canvas.parentElement.offsetHeight;
    const p = Math.min(1, Math.max(0, -historia.getBoundingClientRect().top / recorrido));
    const paso = p * (pasos.length - 1);
    mando.ir(paso);
    barra.style.transform = `scaleY(${p})`;
    const n = Math.round(paso);
    if (n !== activo) {
      pasos[activo]?.classList.remove('activo');
      pasos[(activo = n)].classList.add('activo');
      // Portada y final: ámbar. Por dentro (pasos 2 a 7): banco de taller oscuro.
      const banco = n >= 2 && n <= pasos.length - 2;
      raiz.classList.toggle('banco', banco);
      document.querySelector('meta[name="theme-color"]').content = banco ? '#15232b' : '#f2a900';
    }
  }
  addEventListener('scroll', alDesplazar, { passive: true });
  addEventListener('resize', alDesplazar);
  alDesplazar();
  window.mandoApi = mando;
})();
