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
  const PASO = 380;     // сколько горит каждая иконка, мс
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

/* Nombres de los formatos: la brasa se enciende cada vez que el nombre entra en pantalla */
(() => {
  const nombres = document.querySelectorAll('.formato h3');
  if (!nombres.length || !('IntersectionObserver' in window)) return;
  const ver = new IntersectionObserver(es => es.forEach(e => {
    if (e.intersectionRatio >= .9 && e.target.classList.contains('apagado')) e.target.classList.add('enciende');
  }), { threshold: .9, rootMargin: '-80px 0px -18% 0px' });      // ni bajo la cabecera ni en el borde inferior
  const salir = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) { e.target.classList.remove('enciende'); e.target.classList.add('apagado'); }   // salió del todo: lista para repetirse
  }));
  nombres.forEach(h => {
    h.classList.add('apagado');
    h.addEventListener('animationend', () => h.classList.remove('apagado', 'enciende'));
    ver.observe(h); salir.observe(h);
  });
})();

/* VIP: la primera vez, un foco pasa por detrás del título; después queda el brillo dorado (CSS) */
(() => {
  const titulo = document.querySelector('.vip-titulo');
  if (!titulo || !('IntersectionObserver' in window)) return;
  const PASADA = 4727;     // ms: recorrido de la luz
  const cabeza = titulo.parentElement;
  const nuevo = () => document.createElement('canvas');
  const luz = nuevo(), brillo = nuevo();     // rayos (poca resolución) y letras encendidas (nítidas)
  const letras = nuevo(), sombra = nuevo();   // el título en blanco, nítido y reducido
  let a = nuevo(), b = nuevo();
  const cx = luz.getContext('2d'), cb = brillo.getContext('2d');
  if (!cx || !cb) return;
  [luz, brillo].forEach(k => { k.className = 'vip-luz'; k.setAttribute('aria-hidden', 'true'); cabeza.append(k); });
  titulo.classList.add('espera');
  let W = 0, H = 0, D = 1, R = 1, caja = null, vivo = false, t0 = 0, pend = 0;

  const medir = () => {
    const c = cabeza.getBoundingClientRect(), t = titulo.getBoundingClientRect();
    const rango = document.createRange(), nodo = titulo.firstChild, st = getComputedStyle(titulo);
    // aire alrededor del título para los rayos
    const pantalla = document.documentElement.clientWidth;
    W = Math.min(pantalla, 2000);
    const aire = Math.min(230, W * .4);
    H = Math.round(t.height + aire * 2);
    D = Math.min(devicePixelRatio || 1, 2);
    R = Math.min(1, 900 / W);               // los rayos son difusos: menos resolución
    const x0 = Math.round((pantalla - W) / 2), y0 = t.top - aire;
    const M = 24, bx = Math.round(t.left) - M, by = Math.round(t.top) - M, bw = Math.round(t.width) + M * 2, bh = Math.round(t.height) + M * 2;
    luz.style.cssText = `left:${x0 - c.left}px;top:${y0 - c.top}px;width:${W}px;height:${H}px`;
    brillo.style.cssText = `left:${bx - c.left}px;top:${by - c.top}px;width:${bw}px;height:${bh}px`;
    letras.width = brillo.width = Math.round(bw * D); letras.height = brillo.height = Math.round(bh * D);
    [luz, sombra, a, b].forEach(k => { k.width = Math.round(W * R); k.height = Math.round(H * R); });
    const l = letras.getContext('2d');
    l.setTransform(D, 0, 0, D, 0, 0);
    l.font = `${st.fontWeight} ${st.fontSize} ${st.fontFamily}`;
    l.fillStyle = '#fff';
    const sube = l.measureText('I').fontBoundingBoxAscent;
    let izq = 1e9, der = 0, ultima = 0;
    for (let i = 0; i < nodo.length; i++) {
      const s = nodo.data[i];
      if (!s.trim()) continue;
      rango.setStart(nodo, i); rango.setEnd(nodo, i + 1);
      const r = rango.getBoundingClientRect();
      l.fillText(s, r.left - bx, r.top - by + sube);
      ultima = r.left + r.width / 2 - x0;
      izq = Math.min(izq, r.left - x0); der = Math.max(der, r.right - x0);
    }
    sombra.getContext('2d').drawImage(letras, (bx - x0) * R, (by - y0) * R, bw * R, bh * R);
    caja = { dx: bx - x0, dy: by - y0, izq, der, ultima, alto: t.height, medio: aire + t.height / 2, linea: parseFloat(st.lineHeight) };
  };

  const pintar = ahora => {
    pend = 0;
    if (!vivo) return;
    if (!t0) t0 = ahora;
    const f = (ahora - t0) / PASADA;
    if (f >= 1) return terminar();
    [cx, cb].forEach(k => {
      k.globalCompositeOperation = 'source-over'; k.globalAlpha = 1;
      k.clearRect(0, 0, k.canvas.width, k.canvas.height);
    });
    {
      const ancho = caja.der - caja.izq, borde = ancho * .16;
      const s = f * .7 + (f * f * (3 - 2 * f)) * .3;
      const x = caja.izq - borde + s * (ancho + borde * 2), y = caja.medio + caja.linea * .42;
      if (x >= caja.ultima - ancho * .1) titulo.classList.add('con-estrella');
      // los rayos nacen más cerca del centro que el foco: así también barren de izquierda a derecha
      const centro = (caja.izq + caja.der) / 2, ox = centro + (x - centro) * .35;
      const fuerza = Math.min(1, Math.sin(Math.PI * f) * 1.7);
      const radio = Math.max(130, ancho * .34);
      // 1. solo las letras cercanas al foco dejan pasar la luz
      const alumbrar = (k, gx, gy, r, col, molde) => {
        k.setTransform(1, 0, 0, 1, 0, 0); k.globalAlpha = 1; k.globalCompositeOperation = 'source-over';
        k.clearRect(0, 0, k.canvas.width, k.canvas.height);
        const g = k.createRadialGradient(gx, gy, 0, gx, gy, r);
        col.forEach(([p, c]) => g.addColorStop(p, c));
        k.fillStyle = g; k.fillRect(0, 0, k.canvas.width, k.canvas.height);
        k.globalCompositeOperation = 'destination-in';
        k.drawImage(molde, 0, 0);
      };
      alumbrar(a.getContext('2d'), x * R, y * R, radio * R, [[0, '#FFE2A0'], [.3, '#FFB955'], [.65, 'rgba(255,128,38,.6)'], [1, 'rgba(217,70,26,0)']], sombra);
      // 2. desenfoque radial desde el foco: cada pasada duplica el largo del rayo
      let paso = .021;
      for (let i = 0; i < 6; i++) {
        const o = b.getContext('2d'), z = 1 + paso;
        o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over';
        o.clearRect(0, 0, b.width, b.height);
        o.globalCompositeOperation = 'lighter';
        o.globalAlpha = .54; o.drawImage(a, 0, 0);
        o.globalAlpha = .5;
        o.setTransform(z, 0, 0, z, ox * R * (1 - z), y * R * (1 - z));
        o.drawImage(a, 0, 0);
        [a, b] = [b, a]; paso *= 2;
      }
      // 3. rayos + letras encendidas
      cx.globalCompositeOperation = 'lighter';
      cx.globalAlpha = fuerza; cx.drawImage(a, 0, 0);
      cx.globalAlpha = fuerza * .7; cx.drawImage(a, 0, 0);
      alumbrar(cb, (x - caja.dx) * D, (y - caja.dy) * D, radio * .85 * D, [[0, '#FFFEFA'], [.45, 'rgba(255,243,212,.9)'], [1, 'rgba(255,205,120,0)']], letras);
      brillo.style.opacity = fuerza;
    }
    pend = requestAnimationFrame(pintar);
  };
  const tamano = new ResizeObserver(medir);
  const terminar = () => {
    vivo = false;
    tamano.disconnect(); removeEventListener('resize', medir);
    luz.remove(); brillo.remove();
    titulo.classList.remove('espera');
  };

  const st = getComputedStyle(titulo);
  document.fonts.load(`${st.fontWeight} 60px ${st.fontFamily}`, titulo.textContent).catch(() => {}).then(() => {
    medir();
    tamano.observe(cabeza);
    addEventListener('resize', medir);
    const ver = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      ver.disconnect(); vivo = true; pend = requestAnimationFrame(pintar);
    }, { threshold: 1, rootMargin: '-72px 0px -20% 0px' });
    ver.observe(titulo);
  });
})();

/* Acordeones: apertura suave, un solo punto abierto por bloque y efecto según data-entra */
(() => {
  const acs = document.querySelectorAll('details.acordeon');
  if (!acs.length || !Element.prototype.animate) return;
  const vivos = new WeakMap();       // details -> animación de altura en curso
  const marcoDe = d => d.querySelector('.ac-marco');

  const mover = (d, hasta, ms, fin) => {
    const m = marcoDe(d), desde = m.offsetHeight, previa = vivos.get(d);
    if (previa) previa.cancel();
    m.classList.add('mueve');
    const a = m.animate([{ height: desde + 'px' }, { height: hasta + 'px' }], { duration: ms, easing: 'cubic-bezier(.3,.1,.2,1)', fill: 'both' });
    vivos.set(d, a);
    a.onfinish = () => { vivos.delete(d); if (fin) fin(); m.classList.remove('mueve'); a.cancel(); };
  };

  // rayo: una sola línea que avanza a la derecha y ondula de forma irregular; cada vez es distinta
  const rayo = m => {
    const w = m.offsetWidth, az = (a, b) => a + Math.random() * (b - a);
    // nudos a distancias irregulares (tramos tendidos y otros empinados), unidos por una curva continua
    const xs = [0], ys = [0], f1 = az(0, 6), f2 = az(0, 6), f3 = az(0, 6);
    let lado = Math.random() < .5 ? 1 : -1;
    while (xs.at(-1) < w - 16) {
      const x = xs.at(-1) + (Math.random() < .4 ? az(11, 20) : az(26, 62));
      lado = Math.random() < .82 ? -lado : lado;
      xs.push(x); ys.push(lado * az(1, 5) + 2 * Math.sin(x / 85 + f1));
    }
    xs[xs.length - 1] = w; ys[ys.length - 1] = 0;
    const pend = xs.map((x, i) => i && i < xs.length - 1 ? (ys[i + 1] - ys[i - 1]) / (xs[i + 1] - xs[i - 1]) : 0);
    const alt = x => {
      let i = 0; while (i < xs.length - 2 && x > xs[i + 1]) i++;
      const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, t2 = t * t, t3 = t2 * t;
      const y = (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * pend[i] + (3 * t2 - 2 * t3) * ys[i + 1] + (t3 - t2) * h * pend[i + 1];
      // temblor finísimo que va y viene, para que no parezca una onda dibujada
      const vivo = .5 + .5 * Math.sin(x / 47 + f2);
      return 30 + y + vivo * (.55 * Math.sin(x / 2.9 + f3) + .4 * Math.sin(x / 1.9 + f1)) * Math.min(1, x / 20, (w - x) / 20);
    };
    const n = Math.max(8, Math.round(w / 3)), q = v => v.toFixed(1);
    let d = 'M0 30';
    for (let i = 1; i < n; i++) {
      const a = i * w / n, b = (i + 1) * w / n;
      d += `Q${q(a)} ${q(alt(a))} ${q((a + b) / 2)} ${q((alt(a) + alt(b)) / 2)}`;
    }
    d += `L${w} 30`;
    m.insertAdjacentHTML('beforeend', `<svg class="rayo" aria-hidden="true"><defs><linearGradient id="rayo-c" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${w}" y2="0"><stop offset="0" stop-color="#D9461A" stop-opacity=".35"/><stop offset=".4" stop-color="#E8501A"/><stop offset=".85" stop-color="#FF9A2B"/><stop offset="1" stop-color="#FFE9A8"/></linearGradient></defs>`
      + `<path class="halo" pathLength="1000" d="${d}"/><path class="halo" pathLength="1000" d="${d}"/><path class="hilo" pathLength="1000" stroke="url(#rayo-c)" d="${d}"/><path class="punta" pathLength="1000" d="${d}"/></svg>` + `<svg class="rayo velo" aria-hidden="true"><path stroke="url(#rayo-c)" d="${d}"/></svg>`.repeat(3));
  };
  const limpiar = m => { m.classList.remove('entra'); m.querySelectorAll('.rayo').forEach(r => r.remove()); };
  const efecto = m => {
    limpiar(m); void m.offsetWidth;
    m.classList.add('entra');
    if (m.closest('[data-entra="fuego"]')) {
      document.querySelectorAll('.rayo').forEach(r => r.remove());
      rayo(m);
    }
    // al terminar, el texto queda normal, sin máscaras
    Promise.all(m.getAnimations({ subtree: true }).filter(a => a.animationName).map(a => a.finished)).then(() => limpiar(m), () => {});
  };

  const abrir = d => {
    const m = marcoDe(d), nueva = !d.open;
    d.classList.remove('cerrando');
    m.firstElementChild.style.marginTop = '';
    d.open = true;
    const alto = m.offsetHeight && nueva ? m.offsetHeight : m.firstElementChild.offsetHeight;
    if (nueva) m.style.height = '0px';
    mover(d, alto, 420);
    m.style.height = '';
    efecto(m);
  };
  const cerrar = d => {
    d.classList.add('cerrando');
    mover(d, 0, 420, () => { d.open = false; d.classList.remove('cerrando'); d.querySelector('.ac-cuerpo').style.marginTop = ''; limpiar(marcoDe(d)); });
  };

  // al cerrarse el texto anterior, el título pulsado sube con él. Si fuera a esconderse bajo la cabecera,
  // antes de empezar se recorta la parte del texto que ya no se ve: un solo ajuste de scroll, sin saltos
  let ancla = 0;
  const preparar = (s, previos) => {
    const raiz = document.documentElement, TOPE = 92;
    raiz.style.overflowAnchor = 'none';
    clearTimeout(ancla); ancla = setTimeout(() => { raiz.style.overflowAnchor = ''; }, 700);
    const y = s.getBoundingClientRect().top;
    previos.forEach(o => {
      const m = marcoDe(o), alto = m.offsetHeight;
      m.style.height = '0px';
      const falta = Math.min(alto, Math.ceil(TOPE - s.getBoundingClientRect().top));
      m.style.height = '';
      if (falta <= 0 || vivos.has(o)) return;
      m.firstElementChild.style.marginTop = -falta + 'px';
      const dif = s.getBoundingClientRect().top - y;
      if (dif) scrollBy({ top: dif, behavior: 'instant' });
    });
  };

  acs.forEach(d => {
    const cuerpo = d.querySelector('.ac-cuerpo'), s = d.querySelector('summary');
    if (!cuerpo || !s) return;
    const marco = document.createElement('div');
    marco.className = 'ac-marco'; cuerpo.before(marco); marco.append(cuerpo);
    let i = 0;
    [...cuerpo.children].forEach(n => (n.matches('ul,ol') ? [...n.children] : [n]).forEach(x => { x.classList.add('paso'); x.style.setProperty('--i', i++); }));
    s.addEventListener('click', e => {
      e.preventDefault();
      if (d.open && !d.classList.contains('cerrando')) return cerrar(d);
      const previos = [...d.parentElement.children].filter(o => o !== d && o.matches('details.acordeon[open]:not(.cerrando)'));
      preparar(s, previos);
      previos.forEach(cerrar);
      abrir(d);
    });
  });
})();
