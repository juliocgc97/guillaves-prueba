/* Texto de los mensajes de WhatsApp y unión entre el scroll y el mando 3D. */
(() => {
  const TELEFONO = '34640207071';
  // "Vengo de la web" permite contar cuántos contactos trae la página, sin analítica.
  for (const a of document.querySelectorAll('[data-wa]')) {
    const texto = `Hola, vengo de la web. Quiero ${a.dataset.wa}.\nMarca, modelo y año: \n(Adjunto foto de la llave)`;
    a.href = `https://wa.me/${TELEFONO}?text=${encodeURIComponent(texto)}`;
  }

  // Notas de lo que falta: solo para el dueño, abriendo la web con ?notas
  if (new URLSearchParams(location.search).has('notas')) document.documentElement.classList.add('notas');

  // Mensaje a medida: se ve tal como llegará a WhatsApp
  const pedido = document.getElementById('pedido');
  function escribir() {
    const d = new FormData(pedido), coche = [d.get('marca'), d.get('modelo')].map((t) => t.trim()).filter(Boolean).join(' ');
    const que = d.get('que'), moto = que.includes('moto');
    const sinVehiculo = que.includes('garaje') || que === 'copiar una llave';
    document.getElementById('campos').hidden = sinVehiculo;
    pedido.marca.placeholder = moto ? 'Honda' : 'Renault';
    pedido.modelo.placeholder = moto ? 'SH 125, 2016' : 'Clio, 2014';
    pedido.marca.toggleAttribute('list', !moto);
    if (!moto) pedido.marca.setAttribute('list', 'marcas'); // las marcas sugeridas son de coche
    const foto = /mando de|mi mando/.test(que) && !que.includes('sin mando') ? 'del mando' : 'de la llave';
    const texto = `Hola, vengo de la web. Quiero ${que}${coche && !sinVehiculo ? `: ${coche}` : ''}. Adjunto foto ${foto}.`;
    document.getElementById('burbuja').textContent = texto;
    document.getElementById('enviar').href = `https://wa.me/${TELEFONO}?text=${encodeURIComponent(texto)}`;
  }
  pedido.addEventListener('input', escribir);
  pedido.addEventListener('submit', (ev) => ev.preventDefault());
  escribir();

  // Puerta del garaje
  const abrir = document.getElementById('abrir');
  const suave = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  for (const b of document.querySelectorAll('[data-puerta]')) {
    b.hidden = false;
    b.addEventListener('click', moverPuerta);
  }
  function moverPuerta() {
    document.querySelector('.cochera').scrollIntoView({ block: 'nearest', behavior: suave }); // en móviles bajos queda fuera de la vista
    const abierta = document.getElementById('garaje').classList.toggle('abierta');
    abrir.textContent = abierta ? 'Cerrar la puerta' : 'Abrir la puerta';
  }

  // Las llaves colgadas se balancean una vez, al llegar a ellas
  const llavero = document.querySelector('.llavero');
  [...llavero.children].forEach((li, n) => li.style.setProperty('--n', n));
  new IntersectionObserver(([e], o) => {
    if (e.isIntersecting) { llavero.classList.add('suena'); o.disconnect(); }
  }, { threshold: 0.4 }).observe(llavero);

  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !window.montarMando) return;
  const raiz = document.documentElement;
  const historia = document.getElementById('historia');
  const canvas = document.getElementById('mando');
  const destello = document.querySelector('.destello');
  const pasos = [...document.querySelectorAll('.paso')];
  const textos = document.getElementById('textos');

  function parpadear() {
    destello.classList.remove('on');
    void destello.offsetWidth; // reinicia la animación
    destello.classList.add('on');
  }

  let mando;
  raiz.classList.add('con3d');
  try {
    mando = window.montarMando(canvas, (que, abierta) => {
      if (que === 'cerrar') parpadear();
      else document.getElementById('plegar').textContent = abierta ? 'Plegar la llave' : 'Sacar la llave';
    });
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
