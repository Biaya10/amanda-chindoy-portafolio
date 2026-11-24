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

// Capturas de proyecto: si la imagen no existe, mostrar el nombre del proyecto
document.querySelectorAll('.thumb img').forEach((img) => {
  img.addEventListener('error', () => {
    const texto = document.createElement('span');
    texto.textContent = img.alt;
    img.replaceWith(texto);
  });
});

// Año del footer
document.getElementById('anio').textContent = new Date().getFullYear();
