/* Academia SHANI — scripts comunes */

/* ===== Configuración ===== */
const PIXEL_ID = "4499703800272918";   // el mismo pixel que el sitio del retiro
const WA_NUMERO = "525591913244";
/* ========================= */

/* Meta Pixel: sólo en el dominio definitivo (no en el borrador ni en GitHub Pages) */
const DOMINIOS_PIXEL = [];   // p. ej. ["shaniofficial.com", "www.shaniofficial.com"]
if (PIXEL_ID && DOMINIOS_PIXEL.includes(location.hostname)) {
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
  n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}
  (window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', PIXEL_ID);
  fbq('track', 'PageView');
  const vc = document.body.dataset.contenido;
  if (vc) fbq('track', 'ViewContent', {content_name: vc});
}
function evento(nombre, datos){
  if (window.fbq) fbq('track', nombre, datos || {});
}

/* Enlaces de WhatsApp con mensaje: <a data-wa-texto="..."> */
document.querySelectorAll('[data-wa-texto]').forEach(a => {
  a.href = `https://wa.me/${WA_NUMERO}?text=${encodeURIComponent(a.dataset.waTexto)}`;
  a.target = '_blank'; a.rel = 'noopener';
});
document.addEventListener('click', e => {
  const a = e.target.closest('a');
  if (!a) return;
  if (a.href.includes('wa.me')) evento('Contact');
  if (a.dataset.pago) evento('InitiateCheckout', {content_name: a.dataset.pago});
});

/* Cabecera: sólida al bajar; menú móvil */
const cab = document.querySelector('.cabecera');
const onScroll = () => cab.classList.toggle('solida', scrollY > 40);
onScroll(); addEventListener('scroll', onScroll, {passive: true});
const mb = document.querySelector('.menu-btn');
mb.addEventListener('click', () => {
  const abierto = cab.classList.toggle('abierta');
  mb.setAttribute('aria-expanded', abierto);
});
document.querySelectorAll('.menu a').forEach(a => a.addEventListener('click', () => {
  cab.classList.remove('abierta'); mb.setAttribute('aria-expanded', false);
}));

/* Barra inferior: aparece después del primer pantallazo */
const barra = document.querySelector('.barra-movil');
if (barra) {
  const destino = document.querySelector(barra.dataset.ocultarEn || '#tarifas');
  let enDestino = false;
  const actualizar = () => barra.classList.toggle('visible', scrollY > innerHeight * .8 && !enDestino);
  if (destino) new IntersectionObserver(([e]) => { enDestino = e.isIntersecting; actualizar(); }).observe(destino);
  addEventListener('scroll', actualizar, {passive: true});
}

/* Aparición suave de bloques */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('vista'); io.unobserve(e.target); }
}), {rootMargin: '0px 0px -10% 0px'});
document.querySelectorAll('.aparece').forEach(el => io.observe(el));

/* Selector de plan: un solo botón para varios planes */
document.querySelectorAll('[data-selector-plan]').forEach(sel => {
  const boton = sel.parentElement.querySelector('[data-plan-boton]');
  const aplicar = () => {
    const r = sel.querySelector('input:checked');
    if (!r || !boton) return;
    boton.href = r.dataset.href || '#';
    boton.dataset.pago = r.dataset.pago || '';
  };
  sel.addEventListener('change', aplicar); aplicar();
});

/* Enlaces todavía sin destino: no saltar arriba */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href="#"]');
  if (a) e.preventDefault();
});

/* Temporal: selector de foto en el bloque 2 */
document.querySelectorAll('.foto-selector').forEach(sel => {
  const marco = sel.parentElement.querySelector('.foto');
  const img = marco.querySelector('img');
  sel.addEventListener('click', e => {
    const b = e.target.closest('button[data-foto]');
    if (!b) return;
    sel.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    img.src = b.dataset.foto; img.alt = b.dataset.alt; img.width = b.dataset.w; img.height = b.dataset.h;
    marco.style.aspectRatio = b.dataset.ar;
  });
});

/* Video final: se carga solo cuando el bloque se acerca a la pantalla (no pesa en la carga inicial).
   Vertical en móvil, versión ancha (bordes difuminados) en pantallas horizontales. */
document.querySelectorAll('video.final-video').forEach(v => {
  const ancho = matchMedia('(min-aspect-ratio: 1/1)').matches;
  const cargar = () => { v.poster = ancho ? v.dataset.posterAncho : v.dataset.posterVertical; v.src = ancho ? v.dataset.ancho : v.dataset.vertical; v.play().catch(() => {}); };
  if (!('IntersectionObserver' in window)) return cargar();
  const ob = new IntersectionObserver(([e]) => { if (e.isIntersecting) { ob.disconnect(); cargar(); } }, {rootMargin: '600px 0px'});
  ob.observe(v);
  // Temporal: selector de video. El segundo se descarga solo al pulsar su botón
  const sel = v.parentElement.querySelector('.video-selector');
  if (sel) sel.addEventListener('click', e => {
    const b = e.target.closest('button[data-vertical]');
    if (!b || b.getAttribute('aria-pressed') === 'true') return;
    sel.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    Object.assign(v.dataset, b.dataset);
    ob.disconnect(); cargar();
  });
});

// Подвал: соцсети по очереди вспыхивают своими цветами, пока подвал на экране (это смена цвета, не движение)
document.querySelectorAll('.pie .redes').forEach(redes => {
  const iconos = [...redes.querySelectorAll('a')];
  const PASO = 560;     // сколько горит каждая иконка, мс
  const PAUSA = 2500;   // пауза между волнами, мс
  let timer = null, visible = false;
  const ola = () => {
    iconos.forEach((a, i) => {
      setTimeout(() => a.classList.add('encendido'), i * PASO);
      setTimeout(() => a.classList.remove('encendido'), (i + 1) * PASO);
    });
    timer = setTimeout(() => { if (visible) ola(); else timer = null; }, iconos.length * PASO + PAUSA);
  };
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !timer) ola();
  }).observe(redes);
});

// Растянутый заголовок: резервируем сверху место, которое он занимает после растяжения
(() => {
  const h = document.querySelector('.f-hero h1'), sp = h && h.querySelector('.estirado');
  if (!sp) return;
  const fix = () => { h.style.paddingTop = sp.offsetHeight + 'px'; };
  fix(); addEventListener('resize', fix); addEventListener('load', fix);
  if (document.fonts) document.fonts.ready.then(fix);
})();
