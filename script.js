/* ══════════════════════════════════════════════════════════
   INTERACTION ENGINE v3 — Stable, Production-Ready Base
══════════════════════════════════════════════════════════ */

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

/* ─────────────────────────────────────────────────────────
   1. HERO CANVAS BACKGROUND (Reduced complexity)
───────────────────────────────────────────────────────── */
// This runs a very lightweight particle effect exclusively on the Hero section to maintain aesthetic polish without performance cost globally.
function startHeroCanvas() {
  const canvas = $('#hero-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  const count = 40; // Reduced node count for performance
  const maxDist = 120;
  let points = [], W, H, raf;

  function resize() {
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  function createPoints() {
    points = Array.from({length: count}, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 1.5 + 0.5
    }));
  }

  function frame() {
    ctx.clearRect(0, 0, W, H);
    
    // Update and draw points
    ctx.fillStyle = 'rgba(20, 184, 166, 0.4)';
    points.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      // Bounce off walls
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw connecting lines
    ctx.lineWidth = 0.5;
    for (let i = 0; i < points.length; i++) {
      for (let j = i + 1; j < points.length; j++) {
        const dx = points[i].x - points[j].x;
        const dy = points[i].y - points[j].y;
        const distSq = dx*dx + dy*dy;
        
        if (distSq < maxDist * maxDist) {
          const dist = Math.sqrt(distSq);
          ctx.strokeStyle = `rgba(20, 184, 166, ${(1 - dist/maxDist) * 0.15})`;
          ctx.beginPath();
          ctx.moveTo(points[i].x, points[i].y);
          ctx.lineTo(points[j].x, points[j].y);
          ctx.stroke();
        }
      }
    }
    raf = requestAnimationFrame(frame);
  }

  window.addEventListener('resize', () => { resize(); createPoints(); });
  resize();
  createPoints();
  frame();
}

/* ─────────────────────────────────────────────────────────
   2. INTERSECTION OBSERVER FOR FADE-INS
───────────────────────────────────────────────────────── */
// Respect user preferences for reduced motion automatically by CSS, JS just controls the triggers
function initScrollReveals() {
  if (!('IntersectionObserver' in window)) {
    // Fallback if browser doesn't support IntersectionObserver
    $$('.fade-in').forEach(el => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target); // Animate only once for performance
      }
    });
  }, { 
    rootMargin: '0px 0px -10% 0px', // Trigger slightly before it hits the exact bottom
    threshold: 0.1 
  });

  $$('.fade-in').forEach(el => observer.observe(el));
}

/* ─────────────────────────────────────────────────────────
   3. NAVIGATION PROGRESS BAR
───────────────────────────────────────────────────────── */
function initProgressBar() {
  const prog = $('.nav-progress');
  const nav = $('#nav');
  
  if (!prog) return;

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    
    // Update progress bar
    const progress = maxScroll > 0 ? (scrollY / maxScroll) * 100 : 0;
    prog.style.width = `${progress}%`;
    
    // Shrink nav bar on scroll
    if (nav) {
      if (scrollY > 50) nav.classList.add('scrolled');
      else nav.classList.remove('scrolled');
    }
  }, { passive: true }); // passive flag improves scroll performance
}

/* ─────────────────────────────────────────────────────────
   4. LAZY LOAD FIGMA IFRAMES (User Interaction Required)
───────────────────────────────────────────────────────── */
function initFigmaReveals() {
  $$('.figma-load-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const iframe = document.getElementById(targetId);
      const curtain = btn.closest('.figma-curtain');
      
      if (!iframe || !curtain) return;

      // Swap UI state instantly for responsiveness
      btn.textContent = 'Loading Canvas…';
      btn.style.opacity = '0.5';
      btn.disabled = true;

      // Enable and show iframe
      iframe.style.display = 'block';
      iframe.style.position = 'absolute';
      iframe.style.inset = '0';
      
      // When iframe confirms load, lift the curtain
      iframe.addEventListener('load', () => {
        curtain.classList.add('lifted');
      }, { once: true });
      
      // Fallback timeout in case iframe blocks onload
      setTimeout(() => curtain.classList.add('lifted'), 3500);
    });
  });
}

/* ─────────────────────────────────────────────────────────
   5. IFRAME LOAD STATES
───────────────────────────────────────────────────────── */
// Removes the loading spinner once prototype iframes have fully loaded
function initIframeLoaders() {
  $$('.ph-iframe').forEach(iframe => {
    iframe.addEventListener('load', () => {
      const loader = iframe.parentElement?.querySelector('.ph-iframe-loader');
      if (loader) {
        loader.style.opacity = '0';
        setTimeout(() => loader.style.display = 'none', 300);
      }
    });
  });
}

/* ─────────────────────────────────────────────────────────
   BOOTSTRAP ENVIRONMENT
───────────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  // Clear any JS loading blockers now that script parse is complete
  document.documentElement.classList.replace('js-loading', 'js-ready');
  
  // Initialize systems
  startHeroCanvas();
  initScrollReveals();
  initProgressBar();
  initFigmaReveals();
  initIframeLoaders();
});
