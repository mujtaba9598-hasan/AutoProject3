/* ============================================
   AUTO PROJECT GARAGE - Main JS
   Landing Page 2 - Exploded Car Frame Sequence
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ===================== PRELOADER & FRAME PRELOADING =====================
  const preloader = document.getElementById('preloader');
  document.body.style.overflow = 'hidden';

  const TOTAL_FRAMES = 240;
  const frames = [];
  let loadedCount = 0;

  for (let i = 1; i <= TOTAL_FRAMES; i++) {
    const img = new Image();
    const num = String(i).padStart(3, '0');
    img.src = `frames/frame-${num}.jpg`;
    img.onload = () => {
      loadedCount++;
      const pct = Math.round((loadedCount / TOTAL_FRAMES) * 100);
      const textEl = document.querySelector('.preloader-text');
      if (textEl) textEl.textContent = `Loading ${pct}%`;

      if (loadedCount === TOTAL_FRAMES) {
        setTimeout(() => {
          preloader.classList.add('hidden');
          document.body.style.overflow = 'auto';
          // Wait for layout to settle after overflow change
          setTimeout(() => {
            resizeCanvas();
            drawFrame(0);
            initFrameScroll();
          }, 300);
        }, 500);
      }
    };
    img.onerror = () => { loadedCount++; };
    frames.push(img);
  }

  setTimeout(() => {
    if (!preloader.classList.contains('hidden')) {
      preloader.classList.add('hidden');
      document.body.style.overflow = 'auto';
      setTimeout(() => {
        resizeCanvas();
        drawFrame(0);
        initFrameScroll();
      }, 300);
    }
  }, 15000);

  // Canvas setup
  const scrollCanvas = document.getElementById('scroll-canvas');
  const ctx = scrollCanvas.getContext('2d');

  let currentFrame = 0;
  let frameScrollInitialized = false;

  function resizeCanvas() {
    const container = scrollCanvas.parentElement;
    scrollCanvas.width = container.clientWidth || window.innerWidth;
    scrollCanvas.height = container.clientHeight || window.innerHeight;
    if (currentFrame >= 0 && frames[currentFrame] && frames[currentFrame].complete) {
      drawFrame(currentFrame);
    }
  }

  // Delay initial resize until layout is ready
  setTimeout(resizeCanvas, 100);

  window.addEventListener('resize', () => {
    resizeCanvas();
    if (frameScrollInitialized) ScrollTrigger.refresh();
  });

  function drawFrame(index) {
    const img = frames[index];
    if (!img || !img.complete) return;
    ctx.clearRect(0, 0, scrollCanvas.width, scrollCanvas.height);

    const imgRatio = img.naturalWidth / img.naturalHeight;
    const canvasRatio = scrollCanvas.width / scrollCanvas.height;
    let drawW, drawH, drawX, drawY;

    if (canvasRatio > imgRatio) {
      drawH = scrollCanvas.height;
      drawW = drawH * imgRatio;
    } else {
      drawW = scrollCanvas.width;
      drawH = drawW / imgRatio;
    }
    drawX = (scrollCanvas.width - drawW) / 2;
    drawY = (scrollCanvas.height - drawH) / 2;
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
  }

  // ===================== NAVBAR =====================
  const navbar = document.getElementById('navbar');
  const navToggle = document.querySelector('.nav-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  const topBar = document.getElementById('top-bar');
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY > 80;
    navbar.classList.toggle('scrolled', scrolled);
    topBar.classList.toggle('hidden', scrolled);
  });

  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    mobileMenu.classList.toggle('active');
  });

  document.querySelectorAll('#mobile-menu a').forEach(link => {
    link.addEventListener('click', () => {
      navToggle.classList.remove('active');
      mobileMenu.classList.remove('active');
    });
  });

  // ===================== SCROLL PROGRESS =====================
  const scrollProgress = document.getElementById('scroll-progress');
  const fuelFill = document.querySelector('.fuel-fill');
  const floatingBar = document.getElementById('floating-bar');

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = (scrollTop / docHeight) * 100;
    fuelFill.style.height = scrollPercent + '%';
    scrollProgress.classList.toggle('visible', scrollTop > 300);
    floatingBar.classList.toggle('visible', scrollTop > 500);
  });

  gsap.registerPlugin(ScrollTrigger);

  // ===================== FRAME SCROLL - PLAIN SCROLL LISTENER =====================
  const partLabels = document.querySelectorAll('.part-label');
  const frameSection = document.getElementById('frame-scroll');

  window.addEventListener('scroll', () => {
    if (!frameSection) return;

    const rect = frameSection.getBoundingClientRect();
    const sectionHeight = frameSection.offsetHeight - window.innerHeight;

    // Only scrub when section is in view
    if (rect.top <= 0 && rect.bottom >= window.innerHeight) {
      const scrolledInSection = -rect.top;
      const progress = Math.max(0, Math.min(1, scrolledInSection / sectionHeight));

      const frameIndex = Math.min(Math.floor(progress * TOTAL_FRAMES), TOTAL_FRAMES - 1);
      if (frameIndex !== currentFrame) {
        currentFrame = frameIndex;

        // Ensure canvas is sized
        if (scrollCanvas.width === 0 || scrollCanvas.height === 0) {
          resizeCanvas();
        }

        drawFrame(frameIndex);
      }

      // Show/hide service labels
      partLabels.forEach(label => {
        const showAt = parseFloat(label.dataset.show);
        const hideAt = parseFloat(label.dataset.hide);
        label.classList.toggle('visible', progress >= showAt && progress <= hideAt);
      });
    }
  });

  // No longer need initFrameScroll
  function initFrameScroll() {
    resizeCanvas();
    drawFrame(0);
  }

  // ===================== GSAP SCROLL ANIMATIONS =====================

  // About bars
  document.querySelectorAll('.bar-fill').forEach(bar => {
    ScrollTrigger.create({
      trigger: bar, start: 'top 85%',
      onEnter: () => { bar.style.width = bar.dataset.width + '%'; }
    });
  });

  // Stats gauges
  document.querySelectorAll('.rpm-gauge').forEach(gauge => {
    const fill = gauge.querySelector('.gauge-fill');
    ScrollTrigger.create({
      trigger: gauge, start: 'top 85%',
      onEnter: () => { fill.style.strokeDashoffset = 339 * 0.15; }
    });
  });

  // Counter animation
  document.querySelectorAll('.counter').forEach(counter => {
    ScrollTrigger.create({
      trigger: counter, start: 'top 85%',
      onEnter: () => {
        const target = parseInt(counter.dataset.target);
        const start = performance.now();
        function update(now) {
          const progress = Math.min((now - start) / 2000, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          counter.textContent = Math.floor(eased * target);
          if (progress < 1) requestAnimationFrame(update);
        }
        requestAnimationFrame(update);
      },
      once: true
    });
  });

  // Reveal on scroll
  document.querySelectorAll('.service-card, .vision-card, .gallery-item, .contact-item, .more-service-item').forEach(el => {
    el.classList.add('reveal-up');
    ScrollTrigger.create({
      trigger: el, start: 'top 90%',
      onEnter: () => el.classList.add('revealed'),
    });
  });

  // ===================== SYMPTOM CHECKER =====================
  const selectedSymptoms = [];
  const symptomBtns = document.querySelectorAll('.symptom-btn');
  const step1 = document.getElementById('step-1');
  const step2 = document.getElementById('step-2');
  const selectedContainer = document.getElementById('selected-symptoms');
  const recommendedBox = document.getElementById('recommended-service');
  const checkerBack = document.getElementById('checker-back');
  const checkerWA = document.getElementById('checker-whatsapp');

  const symptomServiceMap = {
    'Strange noise while driving': { service: 'Suspension & Shock Absorber Check', desc: 'Noises often indicate worn suspension components, loose parts, or exhaust issues.' },
    'AC not cooling properly': { service: 'AC Repair & Gas Refilling', desc: 'Could be low refrigerant, a faulty compressor, or blocked condenser.' },
    'Car vibrating or shaking': { service: 'Suspension & Wheel Alignment', desc: 'Vibrations may stem from unbalanced wheels, worn shocks, or brake issues.' },
    'Engine overheating': { service: 'Cooling System Repair', desc: 'Check radiator, thermostat, water pump, and coolant levels immediately.' },
    'Brakes feel soft or noisy': { service: 'Brake Pads Replacement', desc: 'Worn pads, low fluid, or warped rotors. Needs immediate attention.' },
    'Oil leak under the car': { service: 'Oil Leak & Gasket Repair', desc: 'Leaks from valve cover, oil pan, or rear main seal need prompt repair.' },
    'Check engine light is on': { service: 'Computer Diagnostics', desc: 'OBD scan to identify fault codes and pinpoint the exact issue.' },
    'Steering feels heavy or loose': { service: 'Steering Rack & Power Steering Repair', desc: 'Could be low fluid, a failing pump, or worn steering components.' },
    "Car won't start": { service: 'Battery & Electrical Diagnostics', desc: 'Test battery, alternator, starter motor, and ignition system.' },
    'Gear shifting problems': { service: 'Transmission & Gearbox Repair', desc: 'Fluid check, solenoid test, or full gearbox inspection needed.' },
    'General service/checkup needed': { service: 'Full Car Service', desc: 'Oil change, filters, fluid top-up, brake check, and multi-point inspection.' },
    'Pre-purchase inspection needed': { service: 'Pre-Purchase Inspection', desc: 'Comprehensive mechanical, electrical, and body check before buying.' }
  };

  symptomBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      btn.classList.toggle('selected');
      const symptom = btn.dataset.symptom;
      if (btn.classList.contains('selected')) {
        if (selectedSymptoms.indexOf(symptom) === -1) selectedSymptoms.push(symptom);
      } else {
        const idx = selectedSymptoms.indexOf(symptom);
        if (idx > -1) selectedSymptoms.splice(idx, 1);
      }
    });
  });

  const nextBtn = document.createElement('button');
  nextBtn.className = 'btn btn-primary';
  nextBtn.style.marginTop = '20px';
  nextBtn.innerHTML = 'Get Recommendation <i class="fas fa-arrow-right"></i>';
  nextBtn.addEventListener('click', () => {
    if (selectedSymptoms.length === 0) {
      nextBtn.textContent = 'Please select at least one symptom';
      setTimeout(() => { nextBtn.innerHTML = 'Get Recommendation <i class="fas fa-arrow-right"></i>'; }, 2000);
      return;
    }
    showStep2();
  });
  step1.appendChild(nextBtn);

  function showStep2() {
    step1.classList.remove('active');
    step2.classList.add('active');
    selectedContainer.innerHTML = selectedSymptoms.map(s => `<span>${s}</span>`).join('');
    const primary = symptomServiceMap[selectedSymptoms[0]];
    recommendedBox.innerHTML = `<strong>${primary.service}</strong><p>${primary.desc}</p>`;
    const msg = `Hi, I'm contacting from your website.\n\nMy car has the following issues:\n${selectedSymptoms.map(s => '- ' + s).join('\n')}\n\nRecommended: ${primary.service}\n\nPlease advise on the next steps.`;
    const waUrl = `https://wa.me/971556449127?text=${encodeURIComponent(msg)}`;
    checkerWA.href = waUrl;
    checkerWA.onclick = function(e) { e.preventDefault(); window.open(waUrl, '_blank'); };
  }

  checkerBack.addEventListener('click', () => {
    step2.classList.remove('active');
    step1.classList.add('active');
  });

  // ===================== LIGHTBOX =====================
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const galleryItems = document.querySelectorAll('.gallery-item img');
  let currentLightboxIndex = 0;
  const gallerySrcs = Array.from(galleryItems).map(img => img.src);

  galleryItems.forEach((img, i) => {
    img.style.cursor = 'pointer';
    img.addEventListener('click', () => {
      currentLightboxIndex = i;
      lightboxImg.src = gallerySrcs[i];
      lightbox.classList.add('active');
    });
  });

  document.querySelector('.lightbox-close').addEventListener('click', () => lightbox.classList.remove('active'));
  document.querySelector('.lightbox-prev').addEventListener('click', () => {
    currentLightboxIndex = (currentLightboxIndex - 1 + gallerySrcs.length) % gallerySrcs.length;
    lightboxImg.src = gallerySrcs[currentLightboxIndex];
  });
  document.querySelector('.lightbox-next').addEventListener('click', () => {
    currentLightboxIndex = (currentLightboxIndex + 1) % gallerySrcs.length;
    lightboxImg.src = gallerySrcs[currentLightboxIndex];
  });
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.classList.remove('active'); });
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('active')) return;
    if (e.key === 'Escape') lightbox.classList.remove('active');
    if (e.key === 'ArrowLeft') document.querySelector('.lightbox-prev').click();
    if (e.key === 'ArrowRight') document.querySelector('.lightbox-next').click();
  });

  // ===================== SMOOTH SCROLL =====================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        const top = target.getBoundingClientRect().top + window.scrollY - 70;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

});
