/* ============================================
   Navigation
   ============================================ */
const header = document.getElementById('header');
const navToggle = document.getElementById('nav-toggle');
const navMenu = document.getElementById('nav-menu');
const navLinks = document.querySelectorAll('.nav__link');

// Sticky header on scroll
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 50);
});

// Mobile menu toggle
navToggle.addEventListener('click', () => {
  navToggle.classList.toggle('active');
  navMenu.classList.toggle('open');
});

// Close mobile menu on link click
navLinks.forEach(link => {
  link.addEventListener('click', () => {
    navToggle.classList.remove('active');
    navMenu.classList.remove('open');
  });
});

/* ============================================
   Active nav link on scroll
   ============================================ */
const sections = document.querySelectorAll('.section[id]');

function setActiveLink() {
  const scrollY = window.scrollY + 80;

  sections.forEach(section => {
    const sectionTop = section.offsetTop - 100;
    const sectionHeight = section.offsetHeight;
    const sectionId = section.getAttribute('id');

    if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
      navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${sectionId}`) {
          link.classList.add('active');
        }
      });
    }
  });
}

window.addEventListener('scroll', setActiveLink);

/* ============================================
   Smooth scroll for anchor links
   ============================================ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const targetId = this.getAttribute('href');
    if (targetId === '#') return;

    const target = document.querySelector(targetId);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

/* ============================================
   Scroll reveal animation
   ============================================ */
const revealElements = document.querySelectorAll(
  '.section__title, .section__divider, .about__text, .timeline__item, ' +
  '.hobby-card, .skills__group, .project-card, .contact__text, .contact__links'
);

revealElements.forEach(el => el.classList.add('reveal'));

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
);

revealElements.forEach(el => revealObserver.observe(el));

/* ============================================
   Stagger hobby & project cards
   ============================================ */
document.querySelectorAll('.hobbies__grid .hobby-card, .projects__grid .project-card').forEach((card, i) => {
  card.style.transitionDelay = `${i * 0.08}s`;
});

/* ============================================
   Page-wide AI background (all sections)
   ============================================ */
(function initPageBackgrounds() {
  const SHARED_GRID = 48;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const THEMES = {
    hero:       { accent: '108, 99, 255',  nodes: 30, connect: 155, gridOp: 0.045, lineOp: 0.13, speed: 0.16, pulse: 0.09 },
    about:      { accent: '99, 130, 255',  nodes: 20, connect: 115, gridOp: 0.03,  lineOp: 0.09, speed: 0.08, pulse: 0.06 },
    background: { accent: '108, 99, 255',  nodes: 24, connect: 135, gridOp: 0.038, lineOp: 0.11, speed: 0.11, pulse: 0.07, diagonal: true },
    hobbies:    { accent: '99, 217, 184',  nodes: 22, connect: 125, gridOp: 0.035, lineOp: 0.10, speed: 0.13, pulse: 0.08 },
    skills:     { accent: '108, 99, 255',  nodes: 28, connect: 140, gridOp: 0.04,  lineOp: 0.12, speed: 0.12, pulse: 0.08 },
    projects:   { accent: '130, 99, 255',  nodes: 26, connect: 150, gridOp: 0.038, lineOp: 0.11, speed: 0.10, pulse: 0.07 },
    contact:    { accent: '108, 99, 255',  nodes: 14, connect: 110, gridOp: 0.028, lineOp: 0.08, speed: 0.06, pulse: 0.05 },
  };

  const instances = [];
  const visibleSet = new Set();
  let rafId = null;
  let timeOffset = 0;

  function sharedGridOffset() {
    return reducedMotion ? 0 : (window.scrollY * 0.15 + timeOffset) % SHARED_GRID;
  }

  function createSectionBackground(section) {
    const canvas = section.querySelector('.section-bg');
    const themeName = section.dataset.sectionTheme;
    const config = THEMES[themeName];
    if (!canvas || !config) return null;

    const ctx = canvas.getContext('2d');
    const nodeCount = reducedMotion ? Math.ceil(config.nodes * 0.65) : config.nodes;
    let width = 0;
    let height = 0;
    const nodes = [];

    function seedNodes() {
      nodes.length = 0;
      for (let i = 0; i < nodeCount; i++) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: 1 + Math.random() * 1.5,
          vx: (Math.random() - 0.5) * config.speed,
          vy: (Math.random() - 0.5) * config.speed,
          pulse: Math.random() * Math.PI * 2,
        });
      }
    }

    function resize() {
      width = section.offsetWidth;
      height = section.offsetHeight;
      canvas.width = width;
      canvas.height = height;
      if (nodes.length === 0) seedNodes();
    }

    function drawGrid(offset) {
      ctx.strokeStyle = `rgba(${config.accent}, ${config.gridOp})`;
      ctx.lineWidth = 1;

      for (let x = -SHARED_GRID + offset; x < width + SHARED_GRID; x += SHARED_GRID) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }

      for (let y = -SHARED_GRID + offset; y < height + SHARED_GRID; y += SHARED_GRID) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      if (config.diagonal) {
        ctx.strokeStyle = `rgba(${config.accent}, ${config.gridOp * 0.6})`;
        const step = SHARED_GRID * 2;
        for (let d = -height; d < width + height; d += step) {
          ctx.beginPath();
          ctx.moveTo(d, 0);
          ctx.lineTo(d + height, height);
          ctx.stroke();
        }
      }
    }

    function drawConnections() {
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < config.connect) {
            const alpha = (1 - dist / config.connect) * config.lineOp;
            ctx.strokeStyle = `rgba(${config.accent}, ${alpha})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }
      }
    }

    function drawNodes(time) {
      nodes.forEach(node => {
        const glow = reducedMotion
          ? 0.22
          : 0.18 + Math.sin(time * 0.001 + node.pulse) * config.pulse;

        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${config.accent}, ${glow})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius + 3, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${config.accent}, ${glow * 0.15})`;
        ctx.fill();
      });
    }

    function update() {
      if (reducedMotion) return;

      nodes.forEach(node => {
        node.x += node.vx;
        node.y += node.vy;
        if (node.x < 0 || node.x > width) node.vx *= -1;
        if (node.y < 0 || node.y > height) node.vy *= -1;
        node.x = Math.max(0, Math.min(width, node.x));
        node.y = Math.max(0, Math.min(height, node.y));
      });
    }

    function draw(time) {
      ctx.clearRect(0, 0, width, height);
      drawGrid(sharedGridOffset());
      drawConnections();
      drawNodes(time);
    }

    resize();

    const instance = { section, resize, seedNodes, update, draw };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) visibleSet.add(instance);
        else visibleSet.delete(instance);
        syncLoop();
      },
      { threshold: 0.05, rootMargin: '50px 0px' }
    );

    observer.observe(section);
    return instance;
  }

  function syncLoop() {
    if (visibleSet.size === 0) {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      return;
    }
    if (rafId) return;

    function frame(time) {
      if (visibleSet.size === 0) {
        rafId = null;
        return;
      }
      if (!reducedMotion) timeOffset += 0.1;
      visibleSet.forEach(inst => {
        inst.update();
        inst.draw(time);
      });
      rafId = requestAnimationFrame(frame);
    }

    if (reducedMotion) {
      visibleSet.forEach(inst => inst.draw(0));
      return;
    }

    rafId = requestAnimationFrame(frame);
  }

  document.querySelectorAll('.section--bg[data-section-theme]').forEach(section => {
    const instance = createSectionBackground(section);
    if (instance) instances.push(instance);
  });

  window.addEventListener('resize', () => {
    instances.forEach(inst => {
      inst.resize();
      inst.seedNodes();
    });
    if (reducedMotion) {
      visibleSet.forEach(inst => inst.draw(0));
    }
  });
})();
