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

// Carrusel de proyectos: flechas, puntos y arrastrar con el mouse
const slider = document.getElementById('slider');
if (slider) {
  const slides = [...slider.querySelectorAll('.slide')];
  const dots = document.getElementById('dots');
  slides.forEach((_, i) => {
    const d = document.createElement('button');
    d.type = 'button';
    d.setAttribute('aria-label', 'Ir al proyecto ' + (i + 1));
    d.addEventListener('click', () => slider.scrollTo({ left: slides[i].offsetLeft - slider.offsetLeft, behavior: 'smooth' }));
    dots.appendChild(d);
  });
  const paso = () => slides[0].getBoundingClientRect().width + 24;
  document.getElementById('prev').addEventListener('click', () => slider.scrollBy({ left: -paso(), behavior: 'smooth' }));
  document.getElementById('next').addEventListener('click', () => slider.scrollBy({ left: paso(), behavior: 'smooth' }));
  const marcar = () => {
    const i = Math.round(slider.scrollLeft / paso());
    [...dots.children].forEach((d, k) => d.classList.toggle('on', k === Math.min(i, slides.length - 1)));
  };
  slider.addEventListener('scroll', marcar, { passive: true });
  marcar();
  slider.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') slider.scrollBy({ left: paso(), behavior: 'smooth' });
    if (e.key === 'ArrowLeft') slider.scrollBy({ left: -paso(), behavior: 'smooth' });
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
}
