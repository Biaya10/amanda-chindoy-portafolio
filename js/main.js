// Sombra en la barra de navegación al hacer scroll
const nav = document.querySelector('.navbar');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 10);
});

// Animación de entrada al aparecer cada bloque
const observer = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

// Cerrar el menú móvil al elegir un enlace
document.querySelectorAll('.navbar-nav .nav-link').forEach((link) => {
  link.addEventListener('click', () => {
    const menu = document.getElementById('navbarNav');
    if (menu.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(menu).hide();
  });
});

// Foto: si no existe la imagen, mostrar iniciales
const foto = document.getElementById('foto-amanda');
if (foto) {
  foto.addEventListener('error', () => {
    foto.style.display = 'none';
    document.getElementById('foto-fallback').style.display = 'flex';
  });
}

// Capturas de proyecto: si la imagen no existe, queda la portada decorativa
document.querySelectorAll('.slide-img img').forEach((img) => {
  img.addEventListener('error', () => img.remove());
});

// Año del footer
document.getElementById('anio').textContent = new Date().getFullYear();

// Barra de progreso de lectura
const barra = document.getElementById('progreso');
window.addEventListener('scroll', () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  barra.style.width = (max > 0 ? (scrollY / max) * 100 : 0) + '%';
});

// Texto que se escribe solo en el hero
const typing = document.getElementById('rol-typing');
if (typing && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const roles = JSON.parse(typing.dataset.roles);
  let r = 0, c = roles[0].length, borrando = true;
  const paso = () => {
    const rol = roles[r];
    c += borrando ? -1 : 1;
    typing.textContent = rol.slice(0, c);
    let espera = borrando ? 45 : 90;
    if (!borrando && c === rol.length) { borrando = true; espera = 1600; }
    else if (borrando && c === 0) { borrando = false; r = (r + 1) % roles.length; espera = 300; }
    setTimeout(paso, espera);
  };
  setTimeout(paso, 1800);
}

// Contadores animados
document.querySelectorAll('[data-count]').forEach((el) => {
  const meta = +el.dataset.count;
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return;
    o.disconnect();
    let n = 0;
    const t = setInterval(() => { el.textContent = ++n; if (n >= meta) clearInterval(t); }, 350);
  }).observe(el);
});

// Brillo que sigue al cursor en las tarjetas
document.querySelectorAll('.card-proyecto').forEach((card) => {
  card.addEventListener('pointermove', (e) => {
    const b = card.getBoundingClientRect();
    card.style.setProperty('--mx', (e.clientX - b.left) + 'px');
    card.style.setProperty('--my', (e.clientY - b.top) + 'px');
  });
});

// Modo oscuro (recuerda la elección)
const btnTema = document.getElementById('tema');
const aplicarTema = (t) => {
  document.documentElement.dataset.theme = t;
  btnTema.innerHTML = t === 'dark' ? '<i class="bi bi-sun"></i>' : '<i class="bi bi-moon-stars"></i>';
  btnTema.setAttribute('aria-label', t === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
};
aplicarTema(localStorage.getItem('tema') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
btnTema.addEventListener('click', () => {
  const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('tema', t);
  aplicarTema(t);
});

// Carrusel de proyectos: lista numerada, avance automático, arrastre y vuelta al inicio
const slider = document.getElementById('slider');
if (slider) {
  const slides = [...slider.querySelectorAll('.slide')];
  const caja = document.getElementById('proy');
  const lista = document.getElementById('indice');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) caja.classList.add('sin-auto');

  const paso = () => slides[0].getBoundingClientRect().width + 24;
  const indice = () => Math.min(Math.round(slider.scrollLeft / paso()), slides.length - 1);
  const ir = (i) => {
    const n = (i + slides.length) % slides.length;
    if (n === indice()) reiniciar();
    slider.scrollTo({ left: slides[n].offsetLeft - slider.offsetLeft, behavior: 'smooth' });
  };

  // Lista de proyectos (se arma con los datos de cada tarjeta)
  const items = slides.map((sl, i) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = '<span class="num"></span><span class="txt"><strong></strong><em></em></span><span class="barra"></span>';
    b.querySelector('.num').textContent = String(i + 1).padStart(2, '0');
    const nombre = sl.querySelector('h3').textContent;
    b.querySelector('strong').textContent = nombre;
    b.querySelector('em').textContent = [...sl.querySelectorAll('.tag')].slice(0, 3).map((x) => x.textContent).join(' · ');
    b.setAttribute('aria-label', 'Ir al proyecto ' + (i + 1) + ': ' + nombre);
    b.addEventListener('click', () => ir(i));
    li.appendChild(b);
    lista.appendChild(li);
    return b;
  });

  let actual = -1;
  const marcar = () => {
    const i = indice();
    if (i === actual) return;
    actual = i;
    items.forEach((b, k) => {
      b.classList.remove('on');
      b.removeAttribute('aria-current');
      if (k === i) { void b.offsetWidth; b.classList.add('on'); b.setAttribute('aria-current', 'true'); }
    });
  };
  const reiniciar = () => { actual = -1; marcar(); };
  slider.addEventListener('scroll', marcar, { passive: true });

  // Avance automático: la barra de la lista dura 6 s y al terminar pasa al siguiente
  lista.addEventListener('animationend', (e) => {
    if (e.target.classList.contains('barra')) ir(actual + 1);
  });
  const razones = new Set();
  const pausar = (r, on) => {
    on ? razones.add(r) : razones.delete(r);
    caja.classList.toggle('pausa', razones.size > 0);
  };
  pausar('fuera', true);
  new IntersectionObserver(([e]) => pausar('fuera', !e.isIntersecting), { threshold: 0.35 }).observe(caja);
  document.addEventListener('visibilitychange', () => pausar('pestana', document.hidden));
  caja.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') pausar('mouse', true); });
  caja.addEventListener('pointerleave', () => pausar('mouse', false));
  caja.addEventListener('focusin', () => pausar('foco', true));
  caja.addEventListener('focusout', () => pausar('foco', false));
  caja.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') pausar('toque', true); });
  ['pointerup', 'pointercancel'].forEach((ev) => caja.addEventListener(ev, () => pausar('toque', false)));

  // Flechas, teclado y arrastre con el mouse
  document.getElementById('prev').addEventListener('click', () => ir(indice() - 1));
  document.getElementById('next').addEventListener('click', () => ir(indice() + 1));
  slider.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') ir(indice() + 1);
    if (e.key === 'ArrowLeft') ir(indice() - 1);
  });
  let down = false, x0 = 0, s0 = 0, moved = false;
  slider.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; moved = false; x0 = e.clientX; s0 = slider.scrollLeft; });
  window.addEventListener('pointermove', (e) => {
    if (!down) return;
    if (Math.abs(e.clientX - x0) > 4) { moved = true; slider.classList.add('arrastrando'); }
    slider.scrollLeft = s0 - (e.clientX - x0);
  });
  window.addEventListener('pointerup', () => { down = false; slider.classList.remove('arrastrando'); });
  slider.addEventListener('click', (e) => { if (moved) { e.preventDefault(); moved = false; } }, true);

  marcar();
}

// Foto de Lua: si todavía no existe, se queda la huellita
document.querySelectorAll('.lua-foto').forEach((img) => img.addEventListener('error', () => img.remove()));

// Currículum: pestañas (clic y flechas del teclado)
const cvTabs = [...document.querySelectorAll('.cv-indice button')];
if (cvTabs.length) {
  const mostrar = (i) => {
    cvTabs.forEach((b, k) => {
      const on = k === i;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on);
      b.tabIndex = on ? 0 : -1;
      document.getElementById(b.getAttribute('aria-controls')).classList.toggle('on', on);
    });
  };
  cvTabs.forEach((b, i) => {
    b.addEventListener('click', () => mostrar(i));
    b.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      const n = (i + d + cvTabs.length) % cvTabs.length;
      mostrar(n);
      cvTabs[n].focus();
    });
  });
  mostrar(0);
}
