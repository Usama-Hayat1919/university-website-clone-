/* ==============================================================
   PAF-IAST | script.js
   ============================================================== */

(function () {
  'use strict';

  /* ---------------------------------------------------------------
     1. EmailJS Init  — replace with YOUR public key & template IDs
  --------------------------------------------------------------- */
  emailjs.init('YOUR_EMAILJS_PUBLIC_KEY'); // ← paste your EmailJS public key here

  const EMAILJS_SERVICE = 'YOUR_SERVICE_ID';   // ← e.g. 'service_xxxxxx'
  const EMAILJS_TEMPLATE = 'YOUR_TEMPLATE_ID';  // ← e.g. 'template_xxxxxx'

  /* ---------------------------------------------------------------
     2. DOM Helpers
  --------------------------------------------------------------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /* ---------------------------------------------------------------
     3. Navbar — scroll behaviour + hamburger
  --------------------------------------------------------------- */
  const navbar = $('#navbar');
  const hamburger = $('#hamburger');
  const navLinks = $('#navLinks');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
    updateScrollProgress();
    updateActiveNav();
    revealOnScroll();
    toggleBackToTop();
    triggerCounters();
    triggerStatBars();
  }, { passive: true });

  hamburger.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', open);
  });

  // Close mobile nav on link click
  $$('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------------------------------------------------------------
     4. Scroll Progress Bar
  --------------------------------------------------------------- */
  const progressBar = $('#scrollProgress');

  function updateScrollProgress() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = pct + '%';
  }

  /* ---------------------------------------------------------------
     5. Active Nav Link on Scroll
  --------------------------------------------------------------- */
  const sections = $$('section[id]');

  function updateActiveNav() {
    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 90) {
        current = sec.getAttribute('id');
      }
    });
    $$('.nav-link').forEach(link => {
      link.classList.toggle('active', link.dataset.section === current);
    });
  }

  /* ---------------------------------------------------------------
     6. Dark Mode Toggle
  --------------------------------------------------------------- */
  const darkToggle = $('#darkToggle');
  const darkIcon = $('#darkIcon');

  const savedTheme = localStorage.getItem('paf-theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateDarkIcon(savedTheme);

  darkToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('paf-theme', next);
    updateDarkIcon(next);
  });

  function updateDarkIcon(theme) {
    darkIcon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
  }

  /* ---------------------------------------------------------------
     7. Hero Particles
  --------------------------------------------------------------- */
  const particleContainer = $('#heroParticles');

  function createParticles() {
    const count = window.innerWidth < 768 ? 12 : 24;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      const size = Math.random() * 6 + 3;
      p.className = 'particle';
      Object.assign(p.style, {
        width: size + 'px',
        height: size + 'px',
        left: Math.random() * 100 + '%',
        opacity: Math.random() * 0.5 + 0.1,
        animationDuration: (Math.random() * 12 + 8) + 's',
        animationDelay: (Math.random() * 8) + 's',
      });
      particleContainer.appendChild(p);
    }
  }
  createParticles();

  /* ---------------------------------------------------------------
     8. Animated Number Counters
  --------------------------------------------------------------- */
  let countersStarted = false;

  function triggerCounters() {
    if (countersStarted) return;
    const statsSection = $('#stats');
    if (!statsSection) return;
    const rect = statsSection.getBoundingClientRect();
    if (rect.top < window.innerHeight - 80) {
      countersStarted = true;
      animateCounters();
    }
  }

  function animateCounters() {
    $$('.stat-card').forEach(card => {
      const target = parseInt(card.dataset.target, 10);
      const suffix = card.dataset.suffix || '';
      const el = card.querySelector('.stat-number');
      if (!el) return;

      // Set to 0 at start of animation to avoid flicker
      el.textContent = '0' + suffix;

      const duration = target > 1000 ? 2400 : 1600;
      const start = performance.now();

      function tick(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3);
        const value = Math.floor(ease * target);
        el.textContent = value.toLocaleString() + (progress >= 1 ? suffix : '');
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  /* ---------------------------------------------------------------
     9. Stat Bar Fill Animation
  --------------------------------------------------------------- */
  let barsStarted = false;

  function triggerStatBars() {
    if (barsStarted) return;
    const statsSection = $('#stats');
    if (!statsSection) return;
    const rect = statsSection.getBoundingClientRect();
    if (rect.top < window.innerHeight - 80) {
      barsStarted = true;
      $$('.stat-bar-fill').forEach(bar => {
        const w = bar.style.width;
        bar.style.width = '0';
        setTimeout(() => { bar.style.width = w; }, 400);
      });
    }
  }

  /* ---------------------------------------------------------------
     10. Programs Filter Tabs
  --------------------------------------------------------------- */
  const tabs = $$('.prog-tab');
  const progCards = $$('.prog-card');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      const filter = tab.dataset.filter;
      progCards.forEach(card => {
        const cats = card.dataset.category || '';
        const show = filter === 'all' || cats.split(' ').includes(filter);
        card.style.display = show ? '' : 'none';
      });
    });
  });

  /* ---------------------------------------------------------------
     11. Countdown Timer — Admissions 2026  (target: April 15 2026)
  --------------------------------------------------------------- */
  const deadline = new Date('2026-04-15T23:59:59+05:00').getTime();

  function updateCountdown() {
    const diff = deadline - Date.now();
    if (diff <= 0) {
      $('#cd-days').textContent = '00';
      $('#cd-hours').textContent = '00';
      $('#cd-mins').textContent = '00';
      $('#cd-secs').textContent = '00';
      return;
    }
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);

    const pad = n => String(n).padStart(2, '0');
    $('#cd-days').textContent = pad(days);
    $('#cd-hours').textContent = pad(hours);
    $('#cd-mins').textContent = pad(mins);
    $('#cd-secs').textContent = pad(secs);
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ---------------------------------------------------------------
     12. Scroll Reveal Animations
  --------------------------------------------------------------- */
  function revealOnScroll() {
    $$('[data-aos]').forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight - 60) {
        el.classList.add('aos-animate');
      }
    });
  }

  // Initial check
  setTimeout(revealOnScroll, 100);

  /* ---------------------------------------------------------------
     13. Back to Top
  --------------------------------------------------------------- */
  const backToTop = $('#backToTop');

  function toggleBackToTop() {
    backToTop.classList.toggle('visible', window.scrollY > 400);
  }

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------------------------------------------------------------
     14. Smooth scroll for anchor links
  --------------------------------------------------------------- */
  $$('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = $(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 72;
      const top = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ---------------------------------------------------------------
     15. Footer Year
  --------------------------------------------------------------- */
  const yearEl = $('#footerYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------------------------------------------------------------
     16. Chatbot / Virtual Assistant
  --------------------------------------------------------------- */
  const chatToggle = $('#chatbotToggle');
  const chatPanel = $('#chatbotPanel');
  const chatClose = $('#chatbotClose');
  const chatBody = $('#chatbotBody');
  const chatInput = $('#chatInput');
  const chatSend = $('#chatSend');

  const chatFAQ = {
    admissions: 'Admissions for 2026 are open! Visit <a href="https://admissions.paf-iast.edu.pk/" target="_blank">admissions.paf-iast.edu.pk</a> to apply. The last date is April 15, 2026.',
    programs: 'PAF-IAST offers 45+ programs across Computing, Engineering, Health Sciences, Design, Pharmacy and more. Check the Programs section above for details.',
    location: 'We are located at Khanpur Road, Mang, Haripur, Khyber Pakhtunkhwa, Pakistan. <a href="https://goo.gl/maps/PAFiast" target="_blank">View on Map</a>.',
    contact: 'You can reach us at <strong>0995-111 723 278</strong> or email <strong>info@paf-iast.edu.pk</strong>. Office hours: Mon–Fri 8AM–5PM.',
    scholarship: 'PAF-IAST offers need-based, merit-based and need-cum-merit scholarships. Female students enjoy special concessions. Contact the finance office for details.',
    fee: 'Fee structures vary by program. Please visit the official admissions portal or contact the accounts office at +92-995-645117.',
    hostel: 'PAF-IAST provides affordable on-campus hostels for both male and female students. Contact the student affairs office for availability.',
    default: 'Thank you for your question! For detailed information please email <strong>info@paf-iast.edu.pk</strong> or call <strong>0995-111 723 278</strong>.',
  };

  function addChatMessage(text, sender = 'bot') {
    const div = document.createElement('div');
    div.className = `chat-msg ${sender}`;
    const icon = sender === 'bot' ? '<i class="fas fa-robot chat-avatar"></i>' : '';
    div.innerHTML = `${icon}<span>${text}</span>`;
    chatBody.appendChild(div);
    chatBody.scrollTop = chatBody.scrollHeight;
  }

  function getBotReply(input) {
    const q = input.toLowerCase();
    if (q.includes('admission') || q.includes('apply') || q.includes('enroll')) return chatFAQ.admissions;
    if (q.includes('program') || q.includes('course') || q.includes('degree') || q.includes('department')) return chatFAQ.programs;
    if (q.includes('locat') || q.includes('address') || q.includes('where') || q.includes('map')) return chatFAQ.location;
    if (q.includes('contact') || q.includes('phone') || q.includes('email')) return chatFAQ.contact;
    if (q.includes('scholar') || q.includes('financial') || q.includes('aid')) return chatFAQ.scholarship;
    if (q.includes('fee') || q.includes('cost') || q.includes('tuition')) return chatFAQ.fee;
    if (q.includes('hostel') || q.includes('accommodation') || q.includes('boarding')) return chatFAQ.hostel;
    return chatFAQ.default;
  }

  chatToggle.addEventListener('click', () => {
    chatPanel.classList.toggle('open');
    if (chatPanel.classList.contains('open')) chatInput.focus();
  });

  chatClose.addEventListener('click', () => chatPanel.classList.remove('open'));

  function sendChat() {
    const msg = chatInput.value.trim();
    if (!msg) return;
    addChatMessage(msg, 'user');
    chatInput.value = '';
    setTimeout(() => addChatMessage(getBotReply(msg), 'bot'), 600);
  }

  chatSend.addEventListener('click', sendChat);
  chatInput.addEventListener('keydown', e => { if (e.key === 'Enter') sendChat(); });

  $$('.quick-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const q = btn.dataset.q;
      const ans = chatFAQ[q] || chatFAQ.default;
      addChatMessage(btn.textContent, 'user');
      setTimeout(() => addChatMessage(ans, 'bot'), 500);
    });
  });

  /* ---------------------------------------------------------------
     17. Contact Form — Validation + EmailJS Send
  --------------------------------------------------------------- */
  const form = $('#contactForm');
  const submitBtn = $('#submitBtn');
  const btnText = submitBtn.querySelector('.btn-text');
  const btnLoading = submitBtn.querySelector('.btn-loading');
  const successBox = $('#formSuccess');
  const errorBox = $('#formError');
  const charCount = $('#charCount');
  const msgArea = $('#cf-message');

  // Real-time character count
  msgArea.addEventListener('input', () => {
    const len = msgArea.value.length;
    charCount.textContent = `${len} / 20 minimum chars`;
    charCount.style.color = len >= 20 ? 'var(--green, #22c55e)' : 'var(--text-light)';
  });

  // Field validators
  const validators = {
    'cf-name': v => v.trim().length >= 2 ? '' : 'Please enter your full name (at least 2 characters).',
    'cf-email': v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Please enter a valid email address.',
    'cf-subject': v => v !== '' ? '' : 'Please select a subject.',
    'cf-message': v => v.trim().length >= 20 ? '' : 'Message must be at least 20 characters.',
    'cf-privacy': v => v ? '' : 'You must agree to the privacy policy.',
  };

  function validateField(id) {
    const el = $(`#${id}`);
    const err = $(`#err-${id.replace('cf-', '')}`);
    if (!el) return true;

    const val = el.type === 'checkbox' ? el.checked : el.value;
    const errMsg = validators[id] ? validators[id](val) : '';

    if (err) err.textContent = errMsg;
    el.classList.toggle('error', !!errMsg);
    return !errMsg;
  }

  // Live validation on blur
  ['cf-name', 'cf-email', 'cf-subject', 'cf-message'].forEach(id => {
    const el = $(`#${id}`);
    if (el) el.addEventListener('blur', () => validateField(id));
  });
  const privacyCb = $('#cf-privacy');
  if (privacyCb) privacyCb.addEventListener('change', () => validateField('cf-privacy'));

  form.addEventListener('submit', async e => {
    e.preventDefault();

    // Validate all fields
    const fields = ['cf-name', 'cf-email', 'cf-subject', 'cf-message', 'cf-privacy'];
    const allOk = fields.every(id => validateField(id));
    if (!allOk) return;

    // Show loading state
    submitBtn.disabled = true;
    btnText.style.display = 'none';
    btnLoading.style.display = 'flex';
    successBox.style.display = 'none';
    errorBox.style.display = 'none';

    // Build template params
    const params = {
      from_name: $('#cf-name').value.trim(),
      from_email: $('#cf-email').value.trim(),
      phone: $('#cf-phone').value.trim() || 'Not provided',
      subject: $('#cf-subject').value,
      message: msgArea.value.trim(),
      reply_to: $('#cf-email').value.trim(),
      to_email: 'info@paf-iast.edu.pk',
    };

    try {
      await emailjs.send(EMAILJS_SERVICE, EMAILJS_TEMPLATE, params);
      successBox.style.display = 'flex';
      form.reset();
      charCount.textContent = '0 / 20 minimum chars';
      // Scroll to success message
      successBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (err) {
      console.error('EmailJS error:', err);
      errorBox.style.display = 'flex';
    } finally {
      submitBtn.disabled = false;
      btnText.style.display = 'flex';
      btnLoading.style.display = 'none';
    }
  });

  /* ---------------------------------------------------------------
     18. Gallery lightbox  (simple overlay)
  --------------------------------------------------------------- */
  $$('.gallery-item').forEach(item => {
    item.addEventListener('click', () => {
      const img = item.querySelector('img');
      const cap = item.querySelector('.gallery-overlay span');
      if (!img) return;

      const overlay = document.createElement('div');
      overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.92);z-index:9999;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:16px;cursor:zoom-out;padding:24px;';

      const image = document.createElement('img');
      image.src = img.src;
      image.style.cssText = 'max-width:90vw;max-height:80vh;object-fit:contain;border-radius:12px;box-shadow:0 8px 40px rgba(0,0,0,.8);';

      const caption = document.createElement('p');
      caption.textContent = cap ? cap.textContent : '';
      caption.style.cssText = 'color:rgba(255,255,255,.8);font-size:.9rem;font-family:Inter,sans-serif;';

      const closeBtn = document.createElement('button');
      closeBtn.innerHTML = '<i class="fas fa-times"></i>';
      closeBtn.style.cssText = 'position:absolute;top:20px;right:20px;background:rgba(255,255,255,.15);color:#fff;border:none;width:40px;height:40px;border-radius:50%;cursor:pointer;font-size:1rem;display:flex;align-items:center;justify-content:center;';

      overlay.appendChild(image);
      overlay.appendChild(caption);
      overlay.appendChild(closeBtn);
      document.body.appendChild(overlay);
      document.body.style.overflow = 'hidden';

      const close = () => { overlay.remove(); document.body.style.overflow = ''; };
      overlay.addEventListener('click', close);
      closeBtn.addEventListener('click', e => { e.stopPropagation(); close(); });
      document.addEventListener('keydown', function onEsc(ev) {
        if (ev.key === 'Escape') { close(); document.removeEventListener('keydown', onEsc); }
      });
    });
  });

  /* ---------------------------------------------------------------
     19. Animate About Cards on Scroll (simple intersection)
  --------------------------------------------------------------- */
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }
      });
    }, { threshold: 0.15 });

    $$('.about-card, .campus-feat, .prog-card, .news-card, .stat-card').forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(24px)';
      el.style.transition = 'opacity .5s ease, transform .5s ease';
      observer.observe(el);
    });
  }

  /* ---------------------------------------------------------------
     20. Ticker duplicate check (ensure enough items for seamless loop)
  --------------------------------------------------------------- */
  const tickerTrack = $('#tickerTrack');
  if (tickerTrack) {
    // Clone items to fill at least 2× the container width for seamless scroll
    const items = tickerTrack.innerHTML;
    tickerTrack.innerHTML = items + items;
  }

  /* ---------------------------------------------------------------
     21. Auto-close mobile menu on outside click
  --------------------------------------------------------------- */
  document.addEventListener('click', e => {
    if (!navbar.contains(e.target)) {
      navLinks.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    }
  });

})();
