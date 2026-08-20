/**
 * NEXAWARE — Smart Warehouse & Supply Chain Solutions
 * Motion Design & Interactive Engine (Vanilla JS + GSAP + ScrollTrigger)
 */

document.addEventListener('DOMContentLoaded', () => {
  // Register ScrollTrigger plugin if available
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }

  initHeaderScroll();
  initMobileNavigation();
  initCustomCursor();
  initGsapAnimations();
  initNumberCounters();
  initSupplyChainInteractions();
  initRackVisualizerSimulation();
  initEstimatorModal();
  initInnerPageTabs();
  initScrollTopBtn();
  initFaqAccordion();
  initGoogleMapToggle();
});

/**
 * Header Scroll Class Toggle & Progress Bar
 */
function initHeaderScroll() {
  const header = document.querySelector('.site-header');
  const progressBar = document.querySelector('.scroll-progress-bar');

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    
    // Header styling
    if (header) {
      if (scrollY > 30) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }

    // Scroll progress bar
    if (progressBar && docHeight > 0) {
      const progressPercent = (scrollY / docHeight) * 100;
      progressBar.style.width = `${progressPercent}%`;
    }
  }, { passive: true });
}

/**
 * Mobile Navigation Drawer Toggle
 */
/**
 * Mobile Navigation Drawer Toggle
 */
function initMobileNavigation() {
  const hamburgerBtn = document.querySelector('.hamburger-btn');
  const mobileDrawer = document.querySelector('.mobile-nav-drawer');
  const drawerCloseBtn = document.querySelector('.mobile-drawer-close');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link, .mobile-nav-footer .btn, .mobile-nav-footer a');

  if (!hamburgerBtn || !mobileDrawer) return;

  function toggleMenu(isOpen) {
    const active = typeof isOpen === 'boolean' ? isOpen : !hamburgerBtn.classList.contains('active');
    hamburgerBtn.classList.toggle('active', active);
    mobileDrawer.classList.toggle('open', active);
    document.body.style.overflow = active ? 'hidden' : '';
  }

  hamburgerBtn.addEventListener('click', () => toggleMenu());

  if (drawerCloseBtn) {
    drawerCloseBtn.addEventListener('click', () => toggleMenu(false));
  }

  mobileLinks.forEach(link => {
    link.addEventListener('click', () => toggleMenu(false));
  });
}

/**
 * Custom Smooth Magnetic Cursor (Desktop Only)
 */
function initCustomCursor() {
  // Disable on touch or small devices
  if (window.matchMedia('(max-width: 1024px)').matches || 'ontouchstart' in window) {
    return;
  }

  const cursor = document.createElement('div');
  cursor.className = 'custom-cursor';
  const follower = document.createElement('div');
  follower.className = 'custom-cursor-follower';
  document.body.appendChild(cursor);
  document.body.appendChild(follower);

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let followerX = mouseX;
  let followerY = mouseY;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor.style.left = `${mouseX}px`;
    cursor.style.top = `${mouseY}px`;
  }, { passive: true });

  function renderFollower() {
    followerX += (mouseX - followerX) * 0.15;
    followerY += (mouseY - followerY) * 0.15;
    follower.style.left = `${followerX}px`;
    follower.style.top = `${followerY}px`;
    requestAnimationFrame(renderFollower);
  }
  requestAnimationFrame(renderFollower);

  // Hover effects on interactive elements
  const hoverTargets = document.querySelectorAll('a, button, .btn, .network-node-card, .tech-module-card, .metric-stat-card, .solution-card-detailed');
  hoverTargets.forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
  });
}

/**
 * GSAP ScrollTrigger Animations & Responsive MatchMedia (Non-blocking & Safe)
 */
function initGsapAnimations() {
  if (typeof gsap === 'undefined') return;

  // Check prefers-reduced-motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  // Mouse Parallax on Hero Image
  const heroSection = document.querySelector('.hero-section');
  const heroBgImg = document.querySelector('.hero-section .section-bg-image img');
  if (heroSection && heroBgImg) {
    heroSection.addEventListener('mousemove', (e) => {
      const xPercent = (e.clientX / window.innerWidth - 0.5) * 15;
      const yPercent = (e.clientY / window.innerHeight - 0.5) * 15;
      gsap.to(heroBgImg, { x: xPercent, y: yPercent, duration: 1.2, ease: 'power1.out' });
    });
  }

  // Safe Hero animation that never permanently hides content
  if (window.innerWidth > 1024) {
    gsap.fromTo('.hero-content', 
      { y: 25, opacity: 0 }, 
      { y: 0, opacity: 1, duration: 0.8, ease: 'power2.out' }
    );
    gsap.fromTo('.telemetry-card', 
      { x: 30, opacity: 0 }, 
      { x: 0, opacity: 1, duration: 0.6, stagger: 0.12, ease: 'power2.out', delay: 0.2 }
    );
  }
}

/**
 * Animated Number Counters
 */
function initNumberCounters() {
  const counterElements = document.querySelectorAll('[data-counter]');
  if (!counterElements.length) return;

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const targetVal = parseFloat(el.getAttribute('data-counter'));
        const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
        const prefix = el.getAttribute('data-prefix') || '';
        const suffix = el.getAttribute('data-suffix') || '';
        
        let startVal = 0;
        const duration = 1800;
        const startTime = performance.now();

        function updateCounter(currentTime) {
          const elapsed = currentTime - startTime;
          const progress = Math.min(elapsed / duration, 1);
          // Ease Out Quad
          const easeProgress = 1 - (1 - progress) * (1 - progress);
          const currentNum = startVal + (targetVal - startVal) * easeProgress;
          
          el.textContent = `${prefix}${decimals > 0 ? currentNum.toFixed(decimals) : Math.round(currentNum).toLocaleString()}${suffix}`;

          if (progress < 1) {
            requestAnimationFrame(updateCounter);
          } else {
            el.textContent = `${prefix}${decimals > 0 ? targetVal.toFixed(decimals) : targetVal.toLocaleString()}${suffix}`;
          }
        }

        requestAnimationFrame(updateCounter);
        obs.unobserve(el);
      }
    });
  }, { threshold: 0.2 });

  counterElements.forEach(el => observer.observe(el));
}

/**
 * Interactive Supply Chain Flow Node Tooltips & Route Highlights
 */
function initSupplyChainInteractions() {
  const nodes = document.querySelectorAll('.network-node-card, .mobile-node-item');
  if (!nodes.length) return;

  nodes.forEach(node => {
    node.addEventListener('mouseenter', () => {
      nodes.forEach(n => n.classList.remove('active'));
      node.classList.add('active');
    });
  });
}

/**
 * Interactive Warehouse Stock Rack Simulation
 */
function initRackVisualizerSimulation() {
  const rackContainer = document.querySelector('.rack-slots-grid');
  if (!rackContainer) return;

  // Create 32 simulated rack slots if empty
  if (rackContainer.children.length === 0) {
    for (let i = 0; i < 32; i++) {
      const slot = document.createElement('div');
      slot.className = 'rack-slot';
      if (Math.random() > 0.3) slot.classList.add('active');
      if (Math.random() > 0.85) slot.classList.add('warning');
      rackContainer.appendChild(slot);
    }
  }

  // Periodic random pulse simulation
  setInterval(() => {
    const slots = rackContainer.querySelectorAll('.rack-slot');
    if (!slots.length) return;
    const randomIdx = Math.floor(Math.random() * slots.length);
    const slot = slots[randomIdx];
    slot.classList.toggle('active');
    slot.classList.add('pulse');
    setTimeout(() => slot.classList.remove('pulse'), 2000);
  }, 1400);
}



/**
 * Interactive Estimator & Consultation Modal
 */
function initEstimatorModal() {
  const modal = document.querySelector('#contactModal');
  const openButtons = document.querySelectorAll('[data-open-modal]');
  const closeBtn = document.querySelector('.modal-close-btn');

  if (!modal) return;

  function openModal() {
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  openButtons.forEach(btn => btn.addEventListener('click', (e) => {
    e.preventDefault();
    openModal();
  }));

  if (closeBtn) closeBtn.addEventListener('click', closeModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  // Modal Form Submission Simulation
  const modalForm = modal.querySelector('form');
  if (modalForm) {
    modalForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const submitBtn = modalForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;
      submitBtn.textContent = 'Transmitting Telemetry...';
      submitBtn.disabled = true;

      setTimeout(() => {
        modalForm.innerHTML = `
          <div style="text-align: center; padding: 20px 0;">
            <div style="width: 56px; height: 56px; background: rgba(183, 243, 74, 0.15); border: 1px solid var(--accent-lime); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 16px; color: var(--accent-lime); font-size: 1.6rem;">✓</div>
            <h3 style="margin-bottom: 8px; font-family: var(--font-display);">Inquiry Synchronized</h3>
            <p style="color: var(--text-muted); font-size: 0.95rem; margin-bottom: 20px;">Your warehouse parameters have been ingested into NexaOS™. A logistics engineer will contact you within 2 business hours.</p>
            <button type="button" class="btn btn-primary" onclick="document.querySelector('#contactModal').classList.remove('open'); document.body.style.overflow='';">Close Window</button>
          </div>
        `;
      }, 1200);
    });
  }
}

/**
 * Filter Tabs for Inner Pages (Solutions / Insights)
 */
function initInnerPageTabs() {
  const tabButtons = document.querySelectorAll('.tab-btn');
  const filterCards = document.querySelectorAll('[data-category]');
  if (!tabButtons.length) return;

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      tabButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const category = btn.getAttribute('data-tab');

      filterCards.forEach(card => {
        const cardCat = card.getAttribute('data-category');
        if (category === 'all' || cardCat === category) {
          card.style.display = '';
          if (typeof gsap !== 'undefined') {
            gsap.fromTo(card, { opacity: 0, y: 15 }, { opacity: 1, y: 0, duration: 0.4 });
          }
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

/**
 * Floating Bidirectional Top-to-Bottom / Scroll-to-Top Button
 */
function initScrollTopBtn() {
  const btn = document.querySelector('#scrollTopBtn');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 300) {
      btn.classList.add('scrolled-down');
      btn.setAttribute('title', 'Scroll to Top');
      btn.setAttribute('aria-label', 'Scroll to Top');
    } else {
      btn.classList.remove('scrolled-down');
      btn.setAttribute('title', 'Scroll to Bottom');
      btn.setAttribute('aria-label', 'Scroll to Bottom');
    }
  }, { passive: true });

  btn.addEventListener('click', () => {
    if (window.scrollY > 300) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
    }
  });
}

/**
 * FAQ Accordion Toggle Interaction
 */
function initFaqAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');
  if (!faqItems.length) return;

  faqItems.forEach(item => {
    const questionBtn = item.querySelector('.faq-question');
    if (!questionBtn) return;

    questionBtn.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      faqItems.forEach(i => i.classList.remove('active'));
      if (!isActive) {
        item.classList.add('active');
      }
    });
  });
}

/**
 * Google Map Location Switcher
 */
function initGoogleMapToggle() {
  const mapBtns = document.querySelectorAll('.map-toggle-btn');
  const iframe = document.querySelector('#googleMapIframe');
  if (!mapBtns.length || !iframe) return;

  mapBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      mapBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const src = btn.getAttribute('data-map-src');
      if (src) {
        iframe.src = src;
      }
    });
  });
}

